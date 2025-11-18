import { create } from "zustand";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  deriveEncryptionKey,
  encryptWithAesGcm,
  decryptWithAesGcm,
  uint8ToBase64,
  base64ToUint8,
} from "../utils/cryptoUtils";
import toast from "react-hot-toast";

const useAppStore = create((set, get) => ({
  // Auth state
  user: null,
  authChecked: false,
  setUser: (user) => set({ user }),
  setAuthChecked: (val) => set({ authChecked: val }),

  // Security State
  encryptionKey: null,
  masterPasswordSalt: null,
  masterPasswordIterations: 300000, // Default, can be overridden if loaded from profile
  vaultUnlocked: false,

  fetchMasterPasswordProfile: async () => {
    const { user } = get();
    if (!user) {
      set({ masterPasswordSalt: null }); // Clear salt if no user
      return;
    }

    try {
      const userProfileRef = doc(
        db,
        "lockbyte",
        user.uid,
        "profile",
        "masterPassword"
      );
      const profileSnapshot = await getDoc(userProfileRef);

      if (profileSnapshot.exists()) {
        const profileData = profileSnapshot.data();
        set({
          masterPasswordSalt: profileData.salt,
          masterPasswordIterations: profileData.iterations || 300000, // Use stored or default
        });
        console.log("Master password profile loaded.");
      } else {
        set({ masterPasswordSalt: null }); // Explicitly null if not found
        console.log("No master password profile found (first-time user).");
      }
    } catch (error) {
      console.error("Error fetching master password profile:", error);
      set({ masterPasswordSalt: null }); // Ensure it's null on error
      // toast.error("Failed to load vault configuration."); // Consider if this is too noisy
    }
  },
  setAndDeriveEncryptionKey: async (masterPassword) => {
    const {
      user,
      masterPasswordSalt: existingSalt,
      masterPasswordIterations: existingIterations,
    } = get(); // Get existing salt and iterations

    if (!user) {
      throw new Error("User not authenticated.");
    }

    try {
      let saltBytes;
      let iterationsToUse = existingIterations; // Start with existing iterations from store or default

      const userProfileRef = doc(
        db,
        "lockbyte",
        user.uid,
        "profile",
        "masterPassword"
      );
      let profileSnapshot = null; // Declare outside for scope

      // --- Optimization: Check if salt is already in Zustand state ---
      if (existingSalt) {
        console.log(
          "Master password salt already in state. Skipping Firestore read."
        );
        saltBytes = base64ToUint8(existingSalt); // Use the salt from the store
        // If salt is in state, we assume the profile data might also be needed for verification.
        // In a truly optimized flow, if the key is already derived and vault is unlocked,
        // this entire function might be skipped earlier by the calling component.
        // For verification, we still need the `profileSnapshot` even if salt exists in state.
        profileSnapshot = await getDoc(userProfileRef); // Still fetch to get encryptedVerification
        if (!profileSnapshot.exists()) {
          // Should not happen if existingSalt is true
          throw new Error(
            "Local salt exists, but no profile found in Firestore."
          );
        }
      } else {
        // Salt is not in state, so fetch the profile from Firestore
        profileSnapshot = await getDoc(userProfileRef);
        if (profileSnapshot.exists()) {
          const profileData = profileSnapshot.data();
          saltBytes = base64ToUint8(profileData.salt);
          // Update iterations if stored in profile
          if (profileData.iterations) {
            iterationsToUse = profileData.iterations;
          }
          // Set the salt in the Zustand store for future calls
          set({
            masterPasswordSalt: profileData.salt,
            masterPasswordIterations: iterationsToUse,
          });
        } else {
          // First-time setup: No salt found in Firestore or state
          saltBytes = window.crypto.getRandomValues(new Uint8Array(16)); // Generate new salt
          const newSaltBase64 = uint8ToBase64(saltBytes);

          // Update the Zustand store immediately with the new salt
          set({
            masterPasswordSalt: newSaltBase64,
            masterPasswordIterations: iterationsToUse,
          });

          // Derive the key with the new salt
          const tempDerivedKey = await deriveEncryptionKey(
            masterPassword,
            saltBytes,
            iterationsToUse
          );

          // Create and encrypt a verification string
          const verificationString = "LockbyteVerification";
          const { encryptedData: encryptedVerification, iv: verificationIv } =
            await encryptWithAesGcm(verificationString, tempDerivedKey);

          // Save to Firebase
          await setDoc(userProfileRef, {
            salt: newSaltBase64,
            iterations: iterationsToUse,
            encryptedVerification: encryptedVerification,
            iv: verificationIv,
            createdAt: serverTimestamp(),
          });

          set({ encryptionKey: tempDerivedKey, vaultUnlocked: true });
          toast.success("New vault created and unlocked!");
          return true; // Exit early for new vault setup
        }
      }

      // --- This part only runs if it's an existing vault (whether salt was in state or fetched) ---

      // Derive the key using the provided masterPassword and (fetched or existing) salt/iterations
      const currentDerivedKey = await deriveEncryptionKey(
        masterPassword,
        saltBytes,
        iterationsToUse
      );

      // We need profileData for verification, so ensure profileSnapshot is available
      if (!profileSnapshot || !profileSnapshot.exists()) {
        throw new Error("Vault profile unexpectedly missing for verification.");
      }
      const profileData = profileSnapshot.data(); // Get data from the fetched snapshot

      // Verify the derived key by decrypting the verification string
      if (!profileData.encryptedVerification || !profileData.iv) {
        throw new Error("Vault verification data missing or corrupted.");
      }

      const decryptedVerification = await decryptWithAesGcm(
        profileData.encryptedVerification,
        profileData.iv,
        currentDerivedKey
      );

      if (decryptedVerification !== "LockbyteVerification") {
        throw new Error("Incorrect Master Password. Please try again.");
      }

      // If verification successful, store the derived CryptoKey in the Zustand store (in-memory)
      set({ encryptionKey: currentDerivedKey, vaultUnlocked: true });
      toast.success("Vault unlocked successfully!");
      return true;
    } catch (error) {
      console.error("Error in setAndDeriveEncryptionKey:", error);
      set({ encryptionKey: null, vaultUnlocked: false }); // Clear key and lock vault on error
      let userErrorMessage = "Failed to perform vault operation.";
      if (error.message.includes("Incorrect Master Password")) {
        userErrorMessage = "Incorrect Master Password. Please try again.";
      } else if (error.message.includes("Vault verification data missing")) {
        userErrorMessage =
          "Vault data corrupted. Please contact support or reset your vault.";
      } else if (error.message.includes("User not authenticated")) {
        userErrorMessage = "You must be logged in to access the vault.";
      } else if (
        error.message.includes("Local salt exists, but no profile found")
      ) {
        userErrorMessage =
          "Vault configuration error. Please try again or log out/in.";
      }
      throw new Error(userErrorMessage);
    }
  },

  // ... rest of your store actions (clearEncryptionKey, passwords, links) ...

  // Action to clear the encryption key (on logout or session end)
  clearEncryptionKey: () => {
    set({
      encryptionKey: null,
      vaultUnlocked: false,
      passwords: [],
      links: [],
    });
  },

  // -------------------
  // Passwords
  // -------------------
  passwords: [],
  passwordsFetched: false,
  resetStore: () =>
    set({
      user: null,
      passwords: [],
      links: [],
      encryptionKey: null,
      masterPasswordSalt: null,
      vaultUnlocked: false,
      authChecked: false, // Ensure authChecked is also reset on full store reset
    }),

  setPasswords: (list) => set({ passwords: list }),

  fetchPasswords: async () => {
    const {
      user,
      encryptionKey,
      vaultUnlocked,
      setPasswords,
      passwordsFetched,
    } = get();

    if (!user) {
      console.warn("User not authenticated. Cannot fetch passwords.");
      setPasswords([]);
      set({ passwordsFetched: false }); // Reset flag if user logs out or is not authenticated
      return;
    }
    if (!vaultUnlocked || !encryptionKey) {
      console.warn(
        "Vault not unlocked or encryption key missing. Cannot fetch/decrypt passwords."
      );
      setPasswords([]);
      set({ passwordsFetched: false }); // Reset flag if vault is locked
      return;
    }

    if (passwordsFetched) {
      console.log("Passwords already fetched. Skipping Firestore call.");
      return;
    }

    setPasswords([]);

    const ref = collection(db, "lockbyte", user.uid, "passwords");
    try {
      const snapshot = await getDocs(ref);
      const list = [];

      for (const docSnapshot of snapshot.docs) {
        const data = docSnapshot.data();
        // Skip if essential encryption fields are missing
        if (!data.encryptedPassword || !data.iv) {
          console.warn(
            `Skipping password ID ${docSnapshot.id}: Missing encrypted data or IV.`
          );
          toast.error(
            `A password entry (ID: ${docSnapshot.id}) is incomplete.`
          );
          continue;
        }

        try {
          const decryptedPassword = await decryptWithAesGcm(
            data.encryptedPassword,
            data.iv,
            encryptionKey
          );
          list.push({
            id: docSnapshot.id,
            site: data.site,
            username: data.username,
            decryptedPassword: decryptedPassword,
            encryptedPassword: data.encryptedPassword,
            iv: data.iv,
            createdAt: data.createdAt,
          });
        } catch (decryptError) {
          console.error(
            `Failed to decrypt password ID ${docSnapshot.id}:`,
            decryptError
          );
          toast.error(
            `Could not decrypt a password entry (ID: ${docSnapshot.id}). It might be corrupted.`
          );
        }
      }
      setPasswords(list);
      set({ passwordsFetched: true }); // Mark passwords as fetched successfully
    } catch (error) {
      console.error("Error fetching passwords from Firestore:", error);
      toast.error("Failed to fetch passwords. Please try again.");
      setPasswords([]);
      set({ passwordsFetched: false }); // Reset flag on error
    }
  },

  addPassword: async ({ site, username, password }) => {
    const { user, encryptionKey, vaultUnlocked } = get(); // Get fetchPasswords to re-fetch if needed
    if (!user) {
      toast.error("You must be logged in to add a password.");
      return;
    }
    if (!vaultUnlocked || !encryptionKey) {
      toast.error("Vault not unlocked. Please unlock your vault first.");
      return;
    }

    try {
      const { encryptedData, iv } = await encryptWithAesGcm(
        password,
        encryptionKey
      );

      const ref = collection(db, "lockbyte", user.uid, "passwords");
      const docRef = await addDoc(ref, {
        site,
        username,
        encryptedPassword: encryptedData,
        iv: iv,
        createdAt: serverTimestamp(),
      });

      // Instead of manually adding, re-fetch to ensure consistency with Firestore
      // This is safer as Firestore will return the canonical state, including server timestamps
      const newEntry = {
        id: docRef.id, // Get the ID generated by Firestore
        site,
        username,
        decryptedPassword: password, // Store the original plaintext password
        encryptedPassword: encryptedData, // Keep for internal consistency/debugging
        iv: iv,
        createdAt: {
          seconds: Math.floor(new Date().getTime() / 1000),
          nanoseconds: 0,
        }, // Simulate server timestamp structure
      };

      set((state) => ({
        passwords: [...state.passwords, newEntry],
      }));

      toast.success("Password added successfully!");
    } catch (error) {
      console.error("Error adding password:", error);
      toast.error("Failed to add password.");
    }
  },

  removePassword: async (id) => {
    const { user, passwords, fetchPasswords } = get();
    if (!user) return;

    // Optimistically update UI first
    set((state) => ({
      passwords: state.passwords.filter((p) => p.id !== id),
    }));

    try {
      const ref = doc(db, "lockbyte", user.uid, "passwords", id);
      await deleteDoc(ref);
      toast.success("Password deleted!");
    } catch (error) {
      console.error("Error removing password:", error);
      toast.error("Failed to delete password.");
      // If delete fails, revert UI state by re-fetching
      await fetchPasswords();
    }
  },

  decryptPasswordById: (id) => {
    const { passwords } = get();
    const target = passwords.find((p) => p.id === id);
    return target ? target.decryptedPassword : null;
  },

  // -------------------
  // Links (Apply similar encryption/decryption logic as passwords)
  // -------------------
  links: [],
  linksFetched: false, // NEW: Add linksFetched flag

  setLinks: (list) => set({ links: list }),

  fetchLinks: async () => {
    const { user, encryptionKey, vaultUnlocked, setLinks, linksFetched } = get(); // NEW: Get linksFetched
    if (!user) {
        console.warn('User not authenticated. Cannot fetch links.');
        setLinks([]);
        set({ linksFetched: false }); // NEW: Reset flag
        return;
    }
    if (!vaultUnlocked || !encryptionKey) {
      console.warn('Vault not unlocked or encryption key missing. Cannot fetch/decrypt links.');
      setLinks([]);
      set({ linksFetched: false }); // NEW: Reset flag
      return; 
    }

    // NEW: Optimization to avoid redundant Firebase call
    if (linksFetched) {
        console.log('Links already fetched. Skipping Firestore call.');
        return; 
    }
    
    // Clear existing links before fetching new ones
    setLinks([]); 

    const ref = collection(db, "lockbyte", user.uid, "links");
    try {
        const snapshot = await getDocs(ref);
        const list = [];
        
        for (const docSnapshot of snapshot.docs) {
          const data = docSnapshot.data();
          // Skip if essential encryption fields are missing
          if (!data.encryptedUrl || !data.iv) { // Assuming 'encryptedUrl' for links
              console.warn(`Skipping link ID ${docSnapshot.id}: Missing encrypted data or IV.`);
              toast.error(`A link entry (ID: ${docSnapshot.id}) is incomplete.`);
              continue; 
          }

          try {
            // Decrypt each link entry
            const decryptedUrl = await decryptWithAesGcm(
              data.encryptedUrl, // Assuming encryptedUrl
              data.iv,
              encryptionKey
            );
            list.push({
              id: docSnapshot.id,
              title: data.title,
              url: decryptedUrl, // Store decrypted URL
              encryptedUrl: data.encryptedUrl,
              iv: data.iv,
              createdAt: data.createdAt,
            });
          } catch (decryptError) {
            console.error(
              `Failed to decrypt link ID ${docSnapshot.id}:`,
              decryptError
            );
            toast.error(`Could not decrypt a link entry (ID: ${docSnapshot.id}). It might be corrupted.`);
          }
        }
        setLinks(list);
        set({ linksFetched: true }); // NEW: Mark links as fetched successfully
    } catch (error) {
        console.error("Error fetching links from Firestore:", error);
        toast.error("Failed to fetch links. Please try again.");
        setLinks([]);
        set({ linksFetched: false }); // NEW: Reset flag on error
    }
  },

  addLink: async ({ title, url }) => {
    const { user, encryptionKey, vaultUnlocked } = get(); // Removed fetchLinks
    
    if (!user) {
        toast.error("You must be logged in to add a link.");
        return;
    }
    if (!vaultUnlocked || !encryptionKey) {
      toast.error("Vault not unlocked. Please unlock your vault first.");
      return;
    }

    try {
      // Encrypt the URL and generate IV
      const { encryptedData, iv } = await encryptWithAesGcm(url, encryptionKey); // Encrypt URL
      
      const ref = collection(db, "lockbyte", user.uid, "links"); // 'links' collection
      
      const docRef = await addDoc(ref, {
        title,
        encryptedUrl: encryptedData, // Store encrypted URL
        iv: iv,
        createdAt: serverTimestamp(),
      });

      // Optimistically update the local state
      const newEntry = {
        id: docRef.id,
        title,
        url: url, // Store the original plaintext URL for display
        encryptedUrl: encryptedData,
        iv: iv,
        createdAt: { seconds: Math.floor(new Date().getTime() / 1000), nanoseconds: 0 },
      };

      set((state) => ({
        links: [...state.links, newEntry],
      }));
      
      toast.success("Link added successfully!");
    } catch (error) {
      console.error("Error adding link:", error);
      toast.error("Failed to add link.");
    }
  },

  removeLink: async (id) => {
    const { user, vaultUnlocked, links } = get();
    if (!user || !vaultUnlocked) {
      toast.error("Vault not unlocked or user not authenticated.");
      return;
    }
    try {
      const docRef = doc(db, "lockbyte", user.uid, "links", id); // 'links' collection
      await deleteDoc(docRef);
      set({ links: links.filter((l) => l.id !== id) });
      toast.success("Link deleted successfully!");
    } catch (error) {
      console.error("Error deleting link:", error);
      toast.error("Failed to delete link.");
    }
  },

  decryptLinkById: (id) => {
    const { links } = get();
    const target = links.find((l) => l.id === id);
    return target ? target.decryptedUrl : null;
  },
}));

export default useAppStore;

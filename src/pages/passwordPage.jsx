import { useEffect, useState } from "react";
import useAppStore from "../store/useAppStore";
import AddPasswordModal from "../components/AddPassword";
import { Copy, Eye, EyeOff, Trash2, Loader2 } from "lucide-react"; // Added Loader2
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function PasswordPage() {
  const {
    user, // Firebase user from your store
    vaultUnlocked, // State to check if vault is unlocked
    masterPasswordSalt, // State to determine if master password has been set
    passwords, // List of decrypted passwords
    fetchPasswords, // Action to fetch and decrypt passwords
    decryptPasswordById, // Action to get decrypted password from state
    removePassword, // Action to remove a password
    setAndDeriveEncryptionKey, // Action to set/derive encryption key
    authChecked, // To know if Firebase auth state has been determined
    addPassword, // Action to add a password
  } = useAppStore();

  const navigate = useNavigate();

  // State for adding a new password modal
  const [showAddModal, setShowAddModal] = useState(false);

  // State for master password input and its process
  const [masterPasswordInput, setMasterPasswordInput] = useState("");
  const [unlockLoading, setUnlockLoading] = useState(false); // Renamed for clarity
  const [unlockError, setUnlockError] = useState(""); // Renamed for clarity

  // State for revealing individual passwords
  const [revealedId, setRevealedId] = useState(null);

  // State for search functionality
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.title = "Passwords | Lockbyte";
  }, []);

  // --- Core Logic: Authentication and Vault Unlocking/Data Fetching ---
  useEffect(() => {
    // 1. Wait until Firebase authentication state is determined
    if (!authChecked) {
      return; // Still loading auth state
    }

    // 2. If user is not authenticated, redirect to login
    if (!user) {
      navigate('/login');
      toast.error("Please log in to access Lockbyte.");
      return;
    }

    // 3. If user is authenticated, check vault status
    if (user && !unlockLoading) { // Only proceed if not already in an unlock/set process
      if (vaultUnlocked) {
        // Vault is already unlocked, fetch data if not loaded
        // We ensure fetch is only called if passwords are empty, to prevent excessive re-fetches
        if (passwords.length === 0) { 
            fetchPasswords();
        }
        setUnlockError(""); // Clear any previous errors if vault is now unlocked
        setMasterPasswordInput(""); // Clear master password input on successful unlock
      } else if (masterPasswordSalt === null) {
        // This is a new user or salt hasn't been fetched/loaded yet.
        // The UI will show "Set Your Master Password" prompt.
        setUnlockError(""); // Clear errors
      } else {
        // Vault is locked, but masterPasswordSalt exists (user has set one before)
        // The UI will show "Unlock Your Lockbyte Vault" prompt.
        setUnlockError("Please unlock your vault to view your passwords.");
      }
    }
  }, [user, vaultUnlocked, masterPasswordSalt, unlockLoading, authChecked, fetchPasswords, navigate, passwords.length]);


  // --- Master Password Handler (Set or Unlock) ---
  const handleUnlockOrSetMasterPassword = async (e) => {
    e.preventDefault();
    setUnlockError("");
    setUnlockLoading(true);

    if (!masterPasswordInput) {
      setUnlockError("Please enter a master password.");
      setUnlockLoading(false);
      return;
    }

    try {
      // setAndDeriveEncryptionKey handles:
      // 1. Fetching/creating masterPasswordSalt from Firebase.
      // 2. Deriving the actual encryption key using the input.
      // 3. Storing the encryption key in Zustand's global state (`encryptionKey`).
      await setAndDeriveEncryptionKey(masterPasswordInput);
      
      // If the above line succeeds, the vault is now unlocked.
      // Fetch the decrypted passwords.
      await fetchPasswords();

      toast.success("Vault unlocked successfully!");
      setMasterPasswordInput(""); // Clear input
      // UI will automatically update based on vaultUnlocked state
    } catch (err) {
      console.error("Master Password operation failed:", err);
      // The `setAndDeriveEncryptionKey` function in useAppStore throws specific error messages.
      setUnlockError(err.message || "An unexpected error occurred. Please try again.");
      toast.error(err.message || "Operation failed.");
    } finally {
      setUnlockLoading(false);
    }
  };


  // --- CRUD Operations for Passwords (unchanged, but now tied to vaultUnlocked) ---
  const filteredPasswords = passwords.filter(
    (p) =>
      p.site.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (id) => {
    // This will only work if vault is unlocked and passwords are decrypted in state
    const decrypted = decryptPasswordById(id);
    if (decrypted) {
      navigator.clipboard.writeText(decrypted);
      toast.success("Password Copied");
    } else {
      toast.error("Password not available for copy. Vault might be locked.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this password?")) {
      await removePassword(id);
    }
  };

  // --- Add Password Handler ---
  const handleAddPassword = async ({ site, username, password }) => {
    // This calls the addPassword action from your store
    await addPassword({ site, username, password });
    setShowAddModal(false); // Close the modal after adding
  };

  // --- Conditional Rendering for Loading/Unlock vs. Content ---

  // Show a loading state while authentication state is being determined
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="ml-3 text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  // If user is not authenticated, useEffect above will redirect, but this prevents flashing
  if (!user) {
    return null; 
  }

  // If vault is NOT unlocked, show the Master Password setup/unlock form
  if (!vaultUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-white">
        <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            {masterPasswordSalt === null ? "Set Your Master Password" : "Unlock Your Lockbyte Vault"}
          </h2>
          <p className="text-center text-gray-600 mb-6">
            {masterPasswordSalt === null
              ? "This is your vault's key. Choose a strong password and remember it. We cannot recover it for you."
              : "Enter your master password to unlock your vault."}
          </p>
          <form onSubmit={handleUnlockOrSetMasterPassword}>
            <div className="mb-4">
              <label htmlFor="masterPassword" className="block text-gray-700 text-sm font-bold mb-2">
                Master Password
              </label>
              <input
                type="password"
                id="masterPassword"
                value={masterPasswordInput}
                onChange={(e) => setMasterPasswordInput(e.target.value)}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter your master password"
                disabled={unlockLoading}
              />
            </div>
            {unlockError && <p className="text-red-500 text-sm mb-4">{unlockError}</p>}
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-colors flex items-center justify-center"
              disabled={unlockLoading}
            >
              {unlockLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {masterPasswordSalt === null
                ? (unlockLoading ? 'Setting...' : 'Set Master Password')
                : (unlockLoading ? 'Unlocking...' : 'Unlock Vault')}
            </button>
          </form>
          {masterPasswordSalt !== null && (
              <p className="text-center text-sm text-gray-500 mt-4">
                  <a href="#" className="hover:underline">Forgot your master password?</a>
                  {/* This would ideally lead to a separate recovery flow/page */}
              </p>
          )}
        </div>
      </div>
    );
  }

  // --- Main Content when Vault is Unlocked ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4f5ff] via-indigo-100 to-white relative">
      {/* Background Blobs */}
      <div className="absolute -top-20 -left-20 w-[300px] h-[300px] bg-indigo-300/30 rounded-full blur-3xl opacity-40 animate-pulse"></div>
      <div className="absolute -bottom-20 -right-20 w-[300px] h-[300px] bg-purple-400/30 rounded-full blur-3xl opacity-20 animate-pulse"></div>

      <div className="max-w-5xl mx-auto px-4 py-10 relative z-10">
        {/* Header & Add Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h1 className="text-2xl font-extrabold text-gray-800">
            🔐 Your Password Vault
          </h1>
          <button
            onClick={() => setShowAddModal(true)} // Now uses showAddModal
            className="border border-indigo-600  text-gray-800 px-5 py-2.5 rounded-lg shadow hover:bg-indigo-700 hover:text-gray-50 transition"
          >
            + Add Password
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by site or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white shadow-sm"
          />
        </div>

        {/* Password List */}
        <div className="grid gap-5 max-h-[65vh] overflow-y-auto pr-2">
          {filteredPasswords.length === 0 ? ( // Use filteredPasswords
            <p className="text-center text-gray-500">No matching passwords.</p>
          ) : (
            filteredPasswords.map((item) => ( // Use filteredPasswords
              <div
                key={item.id}
                className="bg-white/60 backdrop-blur-lg border border-white/30 rounded-2xl shadow-md p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {item.site}
                  </h2>
                  <p className="text-sm text-gray-600">{item.username}</p>
                  <p className="text-base mt-1 font-mono text-gray-900 break-all">
                    {revealedId === item.id
                      ? decryptPasswordById(item.id) // This will pull from decrypted state
                      : "••••••••"}
                  </p>
                </div>

                <div className="flex items-center justify-start sm:justify-end gap-4">
                  <button
                    onClick={() =>
                      setRevealedId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="text-sm text-indigo-600 hover:underline"
                    title={revealedId === item.id ? "Hide Password" : "Show Password"}
                  >
                    {revealedId === item.id ? <EyeOff/> : <Eye/>}
                  </button>

                  <button
                    onClick={() => handleCopy(item.id)}
                    className="text-gray-600 hover:text-indigo-600 transition"
                    title="Copy Password"
                  >
                    <Copy size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-500 hover:text-red-600 transition"
                    title="Delete Password"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <AddPasswordModal
          open={showAddModal} // Use showAddModal
          onClose={() => setShowAddModal(false)}
          onAddPassword={handleAddPassword} // Pass the handler for adding password
        />
      </div>
    </div>
  );
}
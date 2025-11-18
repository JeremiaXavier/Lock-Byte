// src/pages/LinkPage.jsx
import { useEffect, useState } from "react";
import useAppStore from "../store/useAppStore";
import { Copy, Trash2, ExternalLink, Loader2 } from "lucide-react"; // Added Loader2
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom"; // Added useNavigate

export default function LinkPage() {
  const {
    user, // Firebase user from your store
    vaultUnlocked, // State to check if vault is unlocked
    masterPasswordSalt, // State to determine if master password has been set
    links, // List of decrypted links
    fetchLinks, // Action to fetch and decrypt links
    addLink, // Action to add a link
    removeLink, // Action to remove a link
    setAndDeriveEncryptionKey, // Action to set/derive encryption key
    authChecked, // To know if Firebase auth state has been determined
    fetchMasterPasswordProfile, // Action to fetch master password salt
  } = useAppStore();

  const navigate = useNavigate();

  // State for adding a new link form
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  // State for master password input and its process
  const [masterPasswordInput, setMasterPasswordInput] = useState("");
  const [unlockLoading, setUnlockLoading] = useState(false); // Renamed for clarity
  const [unlockError, setUnlockError] = useState(""); // Renamed for clarity

  // State for search functionality
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.title = "Links | Lockbyte";
  }, []);

  // --- Core Logic: Authentication and Vault Unlocking/Data Fetching ---
  useEffect(() => {
    const loadMasterPasswordProfileAndLinks = async () => {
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

      // 3. If user is authenticated, ensure master password profile is fetched
      if (masterPasswordSalt===null) {
        await fetchMasterPasswordProfile(); // Call the new action here!
      }

      // 4. Now, based on vaultUnlocked, show UI or fetch data
      if (user && !unlockLoading) { // Only proceed if not already in an unlock/set process
        if (vaultUnlocked) {
          // Vault is already unlocked, fetch data if not loaded
          if (links.length === 0) { 
              fetchLinks();
          }
          setUnlockError(""); // Clear any previous errors if vault is now unlocked
          setMasterPasswordInput(""); // Clear master password input on successful unlock
        } else {
          // Vault is locked, but masterPasswordSalt should now be correctly populated (null or value)
          setUnlockError("Please unlock your vault to view your links.");
        }
      }
    };

    loadMasterPasswordProfileAndLinks();

  }, [user, vaultUnlocked, masterPasswordSalt, unlockLoading, authChecked, fetchLinks, navigate, links.length, fetchMasterPasswordProfile]);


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
      await setAndDeriveEncryptionKey(masterPasswordInput);
      await fetchLinks(); // Fetch links after successful unlock
      toast.success("Vault unlocked successfully!");
      setMasterPasswordInput(""); // Clear input
    } catch (err) {
      console.error("Master Password operation failed:", err);
      setUnlockError(err.message || "An unexpected error occurred. Please try again.");
      toast.error(err.message || "Operation failed.");
    } finally {
      setUnlockLoading(false);
    }
  };


  // --- CRUD Operations for Links ---
  const filteredLinks = links.filter(
    (l) =>
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.url.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title || !url) {
        toast.error("Title and URL are required.");
        return;
    }
    if (!vaultUnlocked) { // Ensure vault is unlocked before adding
        toast.error("Vault not unlocked. Please unlock your vault first.");
        return;
    }
    await addLink({ title, url });
    setTitle("");
    setUrl("");
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!vaultUnlocked) { // Ensure vault is unlocked before deleting
        toast.error("Vault not unlocked. Please unlock your vault first.");
        return;
    }
    if (window.confirm("Delete this link?")) {
        await removeLink(id);
    }
  };

  const handleCopy = (text) => {
    if (!vaultUnlocked) { // Ensure vault is unlocked before copying
        toast.error("Vault not unlocked. Please unlock your vault first.");
        return;
    }
    navigator.clipboard.writeText(text);
    toast.success("Link successfully copied");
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
              </p>
          )}
        </div>
      </div>
    );
  }

  // --- Main Content when Vault is Unlocked ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-pink-50 p-6 relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-[300px] h-[300px] bg-pink-200/30 rounded-full blur-3xl opacity-30 animate-pulse" />
      <div className="absolute -bottom-32 -right-32 w-[300px] h-[300px] bg-indigo-300/30 rounded-full blur-3xl opacity-30 animate-pulse" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">🔗 Your Links</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="border border-pink-600 text-pink-800 px-4 py-2 rounded-3xl text-sm font-medium hover:bg-pink-700 hover:text-white transition"
          >
            {showForm ? "Cancel" : "Add Link"}
          </button>
        </div>

        {/* Add Form */}
        {showForm && (
          <form
          onSubmit={handleAdd}
          className="bg-white shadow-md p-4 space-y-4 mb-6 rounded-lg" // Added rounded-lg
        >
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border-b border-gray-300 px-4 py-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
          <input
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full border-b border-gray-300 px-4 py-2 focus:ring-indigo-500 focus:outline-none"
            required
          />
          <button
            type="submit"
            className="py-2 px-4 bg-indigo-600 text-white rounded-3xl hover:bg-indigo-700 transition"
          >
            Save Link
          </button>
        </form>
        )}

        {/* Search */}
        <input
          type="text"
          placeholder="Search links..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full p-3 rounded-lg border border-gray-300 mb-6 focus:ring-2 focus:ring-indigo-500 outline-none bg-white shadow-sm" // Added bg-white shadow-sm
        />

        {/* Link List */}
        <div className="grid gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {filteredLinks.length === 0 ? (
            <p className="text-gray-500 text-center">No matching links.</p>
          ) : (
            filteredLinks.map((link) => (
              <div
                key={link.id}
                className="bg-white/60 backdrop-blur-md border border-white/20 shadow rounded-xl p-4 flex justify-between items-center"
              >
                <div>
                  <h2 className="font-semibold text-gray-800">{link.title}</h2>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-indigo-600 hover:underline break-all flex items-center gap-1"
                  >
                    {link.url}
                    <ExternalLink size={14} />
                  </a>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleCopy(link.url)}
                    title="Copy"
                    className="text-gray-600 hover:text-indigo-600 transition" // Added transition
                  >
                    <Copy size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
                    title="Delete"
                    className="text-red-500 hover:text-red-600 transition" // Added transition
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
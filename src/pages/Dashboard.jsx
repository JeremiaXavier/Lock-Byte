import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAppStore from "../store/useAppStore"; // Your Zustand store
// No longer need Loader2 or toast here, as the Dashboard will always render immediately
// Also no need for VaultUnlockModal here, as it's for data-access pages.

export default function Dashboard() {
  const {
    user, // Firebase user from your store (for welcome message)
    passwords, // For displaying password count
    links, // For displaying link count
    vaultUnlocked, // For displaying vault status (locked/unlocked)
    authChecked, // To know if Firebase auth state has been determined
    // Removed: masterPasswordSalt, setAndDeriveEncryptionKey, fetchPasswords, fetchLinks
  } = useAppStore();

  const navigate = useNavigate();

  // Removed: masterPasswordInput, loading, error state

  useEffect(() => {
    document.title = "Dashboard | Lockbyte";
  }, []);

  // --- Authenticated User Check (Moved to top for clarity) ---
  useEffect(() => {
    // Wait until Firebase authentication state is determined
    if (!authChecked) {
      // Option: Show a very basic full-screen loader if authChecked is still false
      // For now, we'll just return null or a simple message.
      return; 
    }

    // If user is not authenticated after check, redirect to login
    if (!user) {
      navigate('/login');
      // No toast here usually, as navigation happens quickly.
      // If you had a global auth context, it would typically handle this.
    }
  }, [user, authChecked, navigate]);


  // Show a simple loader while authentication state is being determined
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  // If authChecked is true but no user, it means they are not logged in.
  // The useEffect above will handle redirection, but this prevents flashing content.
  if (!user) {
      return null; // Or a simple "Redirecting..." message
  }

  // If user is logged in, always render the dashboard content.
  // The vault status (locked/unlocked) no longer prevents the dashboard from showing.
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-pink-100 px-4 py-10 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute -top-32 -left-32 w-[280px] h-[280px] bg-indigo-300/30 rounded-full blur-3xl opacity-40 animate-pulse" />
      <div className="absolute -bottom-32 -right-32 w-[280px] h-[280px] bg-pink-300/30 rounded-full blur-3xl opacity-40 animate-pulse" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Welcome Card */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/20 shadow-md rounded-2xl p-6 sm:p-10 text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800">
            👋 Welcome, {user?.displayName || user?.email}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Your secure vault is ready to use.
          </p>
          {/* Optional: Add a small status indicator if vault is locked */}
          {!vaultUnlocked && (
            <p className="text-sm text-red-500 mt-2">
              Your vault is currently locked. Unlock it in the Password or Links section to view your items.
            </p>
          )}
        </div>

        {/* Vault Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Password Vault */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300">
            <img
              src="/password.png"
              alt="Password Vault"
              className="mx-auto h-48 object-cover"
            />
            <div className="p-5 flex flex-col justify-between">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Password Vault
              </h2>
              <p className="text-sm text-gray-600 mb-3">
                Store and manage all your passwords securely.
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {/* These counts will only show correctly if vault is unlocked and data fetched on their page */}
                  {vaultUnlocked ? `${passwords.length} saved passwords` : "Vault locked"}
                </span>
                <button
                  onClick={() => navigate("/passwords")}
                  className="bg-indigo-600 text-white px-4 py-1.5 rounded-xl text-sm hover:bg-indigo-700 transition"
                >
                  Manage
                </button>
              </div>
            </div>
          </div>

          {/* Links Vault */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300">
            <img
              src="/link.png"
              alt="Link Vault"
              className="mx-auto h-44 object-cover"
            />
            <div className="p-5 flex flex-col justify-between">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Link Vault
              </h2>
              <p className="text-sm text-gray-600 mb-3">
                Save your bookmarks, tools, and secret URLs.
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {vaultUnlocked ? `${links.length} saved links` : "Vault locked"}
                </span>
                <button
                  onClick={() => navigate("/links")}
                  className="bg-pink-600 text-white px-4 py-1.5 rounded-xl text-sm hover:bg-pink-700 transition"
                >
                  Manage
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
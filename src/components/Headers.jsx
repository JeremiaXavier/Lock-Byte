// src/components/Header.jsx
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import useAppStore from "../store/useAppStore";

export default function Header() {
  const navigate = useNavigate();
  const { resetStore } = useAppStore();

  const handleLogout = async () => {
    const auth = getAuth();
    await signOut(auth);       // Firebase signs out
    resetStore();              // Zustand resets
    navigate("/login", { replace: true }); // force replace history
  };
  return (
    <header className="w-full px-4 py-3 md:px-8 bg-white/80 backdrop-blur border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
        <img src="/lockbyte.png" alt="Lockbyte Logo" className=" h-9   mx-auto mb-2" />
        </Link>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="text-sm md:text-base border border-indigo-600 text-gray-700 px-4 py-2 rounded-xl shadow hover:bg-indigo-700 hover:text-white transition"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import useAppStore from "./store/useAppStore";
import Dashboard from "./pages/Dashboard";
import PasswordPage from "./pages/passwordPage";
import { Toaster } from "react-hot-toast";
import { auth } from "./firebase";
import LinkPage from "./pages/LinkPage";
import CustomLogoLoader from "./components/Loader";

function App() {
  const location = useLocation();
  const {
    user,
    setUser,
    authChecked,
    setAuthChecked,
    fetchMasterPasswordProfile,
  } = useAppStore();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthChecked(true);
    });
    return unsub;
  }, [setUser, setAuthChecked]);
  useEffect(() => {
    const loadMasterPasswordProfile = async () => {
      if (user) {
        await fetchMasterPasswordProfile();
      }
    };

    // Call the async function
    loadMasterPasswordProfile();
  }, [user, fetchMasterPasswordProfile]); // Add fetchMasterPasswordProfile to dependencies
  // Wait until auth check completes
  if (!authChecked) {
    return (
      <div>
        <CustomLogoLoader />
      </div>
    );
  }
  // or show loading spinner

  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={user ? <Navigate to="/dashboard" replace /> : <Home />}
        />
        <Route path="/login" element={<Login />} />

        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              user ? (
                <Dashboard />
              ) : (
                <Navigate to="/login" state={{ from: location }} replace />
              )
            }
          />
          <Route
            path="/passwords"
            element={user ? <PasswordPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/links"
            element={user ? <LinkPage /> : <Navigate to="/login" />}
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;

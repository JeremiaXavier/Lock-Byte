// src/components/ProtectedRoute.jsx
import { getAuth } from "firebase/auth";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { app } from "../firebase";

export default function ProtectedRoute({ children }) {
  const [authChecked, setAuthChecked] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setLoggedIn(!!user);
      setAuthChecked(true);
    });
    return unsubscribe;
  }, []);

  if (!authChecked) return null; // or a loading spinner
  return loggedIn ? children : <Navigate to="/login" replace />;
}

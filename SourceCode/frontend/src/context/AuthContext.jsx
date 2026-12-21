import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase";
import api from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null); // { id, email, fullName, role: 'USER' | 'ADMIN' }
  const [loading, setLoading] = useState(true);
  const skipNextSyncRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        if (skipNextSyncRef.current) {
          skipNextSyncRef.current = false;
          setLoading(false);
          return;
        }
        try {
          const res = await api.post("/auth/sync", {
            fullName: user.displayName || "",
          });
          setProfile(res.data);
        } catch (err) {
          console.error("Kullanıcı senkronizasyon hatası:", err);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const register = async (email, password, fullName) => {
    skipNextSyncRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      const res = await api.post("/auth/sync", { fullName });
      setFirebaseUser(cred.user);
      setProfile(res.data);
      return res.data;
    } catch (err) {
      skipNextSyncRef.current = false;
      throw err;
    }
  };

  const login = async (email, password) => {
    skipNextSyncRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const res = await api.post("/auth/sync", {});
      setFirebaseUser(cred.user);
      setProfile(res.data);
      return res.data;
    } catch (err) {
      skipNextSyncRef.current = false;
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        isAdmin: profile?.role === "ADMIN",
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
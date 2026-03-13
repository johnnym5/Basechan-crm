
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, onSnapshot, updateDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { UserProfile, UserRole } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isFinance: boolean;
  isCounselor: boolean;
  isStudent: boolean;
  theme: 'light' | 'dark' | 'amoled';
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
  viewAs: UserRole | null;
  setViewAs: (role: UserRole | null) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  isSuperAdmin: false,
  isFinance: false,
  isCounselor: false,
  isStudent: false,
  theme: 'light',
  setTheme: () => {},
  viewAs: null,
  setViewAs: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'amoled'>('light');
  const [viewAs, setViewAs] = useState<UserRole | null>(null);

  const setTheme = (newTheme: 'light' | 'dark' | 'amoled') => {
    setThemeState(newTheme);
    localStorage.setItem('bsihub-theme', newTheme);
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark', 'amoled');
    if (newTheme === 'dark' || newTheme === 'amoled') {
      root.classList.add('dark');
    }
    if (newTheme === 'amoled') {
      root.classList.add('amoled');
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('bsihub-theme') as any;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        updateDoc(userRef, { lastActive: Timestamp.now() }).catch(() => {});

        if (firebaseUser.email?.toLowerCase() === 'jegbase@gmail.com') {
          const snap = await getDoc(userRef);
          if (snap.exists() && snap.data().role !== 'superadmin') {
            await updateDoc(userRef, { 
              role: 'superadmin',
              isAdmin: true,
              isSuperAdmin: true,
              isActive: true
            });
          }
        }

        const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            setProfile({ id: docSnap.id, ...docSnap.data() } as UserProfile);
          }
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const realRole = profile?.role || 'user';
  const effectiveRole = viewAs || realRole;
  
  const isSuperAdmin = realRole === 'superadmin' || profile?.email?.toLowerCase() === 'jegbase@gmail.com';
  const isAdmin = realRole === 'admin' || isSuperAdmin;
  
  const isFinance = effectiveRole === 'finance' || effectiveRole === 'admin' || effectiveRole === 'superadmin';
  const isCounselor = effectiveRole === 'counselor' || effectiveRole === 'admin' || effectiveRole === 'superadmin';
  const isStudent = effectiveRole === 'student';

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      isAdmin, 
      isSuperAdmin, 
      isFinance, 
      isCounselor, 
      isStudent,
      theme,
      setTheme,
      viewAs,
      setViewAs
    }}>
      {loading ? (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#111621]">
          <div className="w-16 h-16 border-4 border-[#FFD700] border-t-white rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Initializing BSIhub Terminal...</p>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

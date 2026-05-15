
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile, UserRole } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { logSystemAction } from "@/lib/logger";

interface AuthContextType {
  user: { uid: string; email: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isFinance: boolean;
  isCounselor: boolean;
  isStudent: boolean;
  isAgent: boolean;
  isOperations: boolean;
  agencyId: string | null;
  theme: 'light' | 'dark' | 'amoled';
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
  viewAs: UserRole | null;
  setViewAs: (role: UserRole | null) => void;
  logout: () => void;
  login: (userData: UserProfile) => void;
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
  isAgent: false,
  isOperations: false,
  agencyId: null,
  theme: 'light',
  setTheme: () => {},
  viewAs: null,
  setViewAs: () => {},
  logout: () => {},
  login: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'amoled'>('light');
  const [viewAs, setViewAs] = useState<UserRole | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const setTheme = (newTheme: 'light' | 'dark' | 'amoled') => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bsihub-theme', newTheme);
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark', 'amoled');
      if (newTheme === 'dark' || newTheme === 'amoled') {
        root.classList.add('dark');
      }
      if (newTheme === 'amoled') {
        root.classList.add('amoled');
      }
    }
  };

  const logout = () => {
    const currentName = profile?.fullName || profile?.name || 'Unknown';
    logSystemAction("Session Terminated", "User manually disconnected from terminal.", currentName);
    
    localStorage.removeItem('bsihub_session_uid');
    setProfile(null);
    router.push('/login');
    toast({ title: "Session Terminated", description: "Identity node disconnected." });
  };

  const login = (userData: UserProfile) => {
    localStorage.setItem('bsihub_session_uid', userData.uid);
    setProfile(userData);
    logSystemAction("Entry Authorized", "User successfully established identity session.", userData.fullName || (userData as any).name || userData.email);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('bsihub-theme') as any;
      if (savedTheme) setTheme(savedTheme);

      const sessionUid = localStorage.getItem('bsihub_session_uid');
      if (sessionUid) {
        const userRef = doc(db, "users", sessionUid);
        
        // Activity Heartbeat
        updateDoc(userRef, { lastLoginAt: Date.now() }).catch(() => {});

        const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (data.status === 'Inactive' || data.status === 'Suspended') {
              logout();
            } else {
              setProfile({ ...data, id: docSnap.id });
            }
          } else {
            localStorage.removeItem('bsihub_session_uid');
            setProfile(null);
          }
          setLoading(false);
        }, (err) => {
          console.warn("Session retrieval fault:", err);
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const realRole = profile?.role || 'student';
  const effectiveRole = viewAs || realRole;
  
  const isSuperAdmin = realRole === 'superadmin';
  const isAdmin = ['admin', 'superadmin'].includes(realRole);
  
  const isFinance = ['finance', 'admin', 'superadmin'].includes(effectiveRole);
  const isCounselor = ['counselor', 'admin', 'superadmin'].includes(effectiveRole);
  const isOperations = ['operations', 'admin', 'superadmin'].includes(effectiveRole);
  const isAgent = ['agent', 'sub-agent'].includes(effectiveRole);
  const isStudent = effectiveRole === 'student';
  const agencyId = profile?.agencyId || null;

  const user = profile ? { uid: profile.uid, email: profile.email } : null;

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
      isAgent, 
      isOperations,
      agencyId,
      theme,
      setTheme,
      viewAs,
      setViewAs,
      logout,
      login
    }}>
      {loading && !profile ? (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#111621]">
          <div className="w-16 h-16 border-4 border-[#2563EB] border-t-white rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Establishing Terminal Link...</p>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

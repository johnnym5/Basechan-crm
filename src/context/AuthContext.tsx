"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { onAuthStateChanged, User, signOut, signInAnonymously } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { UserProfile, UserRole } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { logSystemAction } from "@/lib/logger";

interface AuthContextType {
  user: User | null;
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
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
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

  const logout = async () => {
    const currentName = profile?.fullName || "Authorized User";
    await logSystemAction("Session Terminated", "User disconnected from terminal.", currentName);
    
    // Clear local identifiers
    if (typeof window !== 'undefined') {
      localStorage.removeItem('bsihub_session_uid');
      localStorage.removeItem('bsihub_agency_id');
    }

    await signOut(auth);
    setProfile(null);
    setUser(null);
    router.push('/login');
    toast({ title: "Session Terminated", description: "Identity node disconnected." });
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('bsihub-theme') as any;
      if (savedTheme) setTheme(savedTheme);
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser && !firebaseUser.isAnonymous) {
        // Fetch Firestore Profile for REAL users
        const userRef = doc(db, "users", firebaseUser.uid);
        
        // Activity Heartbeat
        updateDoc(userRef, { lastLoginAt: Date.now() }).catch(() => {});

        const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (data.status === 'Inactive' || data.status === 'Suspended') {
              logout();
            } else {
              // Commit session to local storage for layout guards
              if (typeof window !== 'undefined') {
                localStorage.setItem('bsihub_session_uid', firebaseUser.uid);
                localStorage.setItem('bsihub_agency_id', data.agencyId || 'default');
              }
              setProfile({ ...data, id: docSnap.id, uid: firebaseUser.uid });
            }
          }
          setLoading(false);
        }, (err) => {
          console.error("Profile sync fault:", err);
          setLoading(false);
        });

        return () => unsubscribeProfile();
      } else if (firebaseUser?.isAnonymous) {
        // Guest mode for lookups
        setProfile(null);
        setLoading(false);
      } else {
        // Definitive Logout / No Session
        setProfile(null);
        // Trigger anonymous handshake to allow public data lookups (signup/login checks)
        signInAnonymously(auth).catch(() => setLoading(false));
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const realRole = profile?.role || (user?.isAnonymous ? 'guest' as any : 'student');
  const effectiveRole = viewAs || realRole;
  
  const isSuperAdmin = realRole === 'superadmin';
  const isAdmin = ['admin', 'superadmin'].includes(realRole);
  
  const isFinance = ['finance', 'admin', 'superadmin'].includes(effectiveRole);
  const isCounselor = ['counselor', 'admin', 'superadmin'].includes(effectiveRole);
  const isOperations = ['operations', 'admin', 'superadmin'].includes(effectiveRole);
  const isAgent = ['agent', 'sub-agent'].includes(effectiveRole);
  const isStudent = effectiveRole === 'student';
  const agencyId = profile?.agencyId || null;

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
      logout
    }}>
      {loading ? (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F9FAFB]">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Establishing Terminal Link...</p>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
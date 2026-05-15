"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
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
    try {
      const currentName = profile?.fullName || "User";
      await logSystemAction("Session Terminated", "User disconnected from terminal.", currentName);
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('bsihub_session_uid');
        localStorage.removeItem('bsihub_agency_id');
      }

      await signOut(auth);
      setProfile(null);
      setUser(null);
      router.push('/login');
      toast({ title: "Logged Out", description: "Identity session terminated." });
    } catch (error) {
      console.error("Logout fault:", error);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('bsihub-theme') as any;
      if (savedTheme) setTheme(savedTheme);
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser && !firebaseUser.isAnonymous) {
        const userRef = doc(db, "users", firebaseUser.uid);
        
        // Update heartbeat
        updateDoc(userRef, { lastLoginAt: Date.now() }).catch(() => {});

        const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            
            if (typeof window !== 'undefined') {
              localStorage.setItem('bsihub_session_uid', firebaseUser.uid);
              localStorage.setItem('bsihub_agency_id', data.agencyId || 'default');
            }
            setProfile({ ...data, id: docSnap.id, uid: firebaseUser.uid });
          } else {
            console.warn("[Auth Context] Profile document missing for UID:", firebaseUser.uid);
            setProfile(null);
          }
          setLoading(false);
        }, (err) => {
          console.error("Profile sync error:", err);
          setLoading(false);
        });

        return () => unsubscribeProfile();
      } else {
        setProfile(null);
        setLoading(false);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('bsihub_session_uid');
        }
      }
    });

    return () => unsubscribeAuth();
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
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { onIdTokenChanged, User, signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { UserProfile, UserRole } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { logSystemAction } from "@/lib/logger";
import { resolveTrustedIdentity, type TrustedIdentity } from "@/lib/security/auth-claims";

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
  active: boolean;
  accessState: "claimsLoading" | "ready" | "accessSetupRequired";
  trustedIdentity: TrustedIdentity | null;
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
  active: false,
  accessState: "claimsLoading",
  trustedIdentity: null,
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
  const [accessState, setAccessState] = useState<AuthContextType["accessState"]>("claimsLoading");
  const [trustedIdentity, setTrustedIdentity] = useState<TrustedIdentity | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark' | 'amoled'>('light');
  const [viewAs, setViewAs] = useState<UserRole | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const setTheme = (newTheme: 'light' | 'dark' | 'amoled') => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('basechan_theme', newTheme);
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
      const currentName = profile?.fullName || user?.email || "User";
      await logSystemAction("Session Terminated", "User disconnected from portal.", currentName).catch((error) => {
        console.warn("Session ended without a remote audit record:", error);
      });
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('basechan_session_uid');
        localStorage.removeItem('basechan_agency_id');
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
      const savedTheme = localStorage.getItem('basechan_theme') as any;
      if (savedTheme) setTheme(savedTheme);
    }

    let unsubscribeProfile: (() => void) | undefined;
    const unsubscribeAuth = onIdTokenChanged(auth, async (firebaseUser) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;
      setUser(firebaseUser);
      if (firebaseUser && !firebaseUser.isAnonymous) {
        setLoading(true);
        setAccessState("claimsLoading");
        try {
          const token = await firebaseUser.getIdTokenResult();
          const resolution = resolveTrustedIdentity(token.claims as Record<string, unknown>, null, firebaseUser.uid);
          if (resolution.state !== "ready") {
            setTrustedIdentity(null);
            setProfile(null);
            setAccessState("accessSetupRequired");
            setLoading(false);
            return;
          }

          setTrustedIdentity(resolution.identity);
          setAccessState("ready");
          if (typeof window !== "undefined") {
            localStorage.setItem("basechan_session_uid", firebaseUser.uid);
            localStorage.setItem("basechan_agency_id", resolution.identity.agencyId);
          }

          const userRef = doc(db, "users", firebaseUser.uid);
          unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as Partial<UserProfile>;
              setProfile({
                ...data,
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                role: resolution.identity.role,
                agencyId: resolution.identity.agencyId,
                status: "Active",
                fullName: typeof data.fullName === "string" ? data.fullName : "",
                email: firebaseUser.email || "",
                createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
                updatedAt: typeof data.updatedAt === "number" ? data.updatedAt : 0,
              } as UserProfile);
            } else {
              setProfile({
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                agencyId: resolution.identity.agencyId,
                fullName: "",
                email: firebaseUser.email || "",
                role: resolution.identity.role,
                status: "Active",
                createdAt: 0,
                updatedAt: 0,
              });
            }
            setLoading(false);
          }, (err) => {
            console.error("Profile sync error:", err);
            setProfile({
              id: firebaseUser.uid,
              uid: firebaseUser.uid,
              agencyId: resolution.identity.agencyId,
              fullName: "",
              email: firebaseUser.email || "",
              role: resolution.identity.role,
              status: "Active",
              createdAt: 0,
              updatedAt: 0,
            });
            setLoading(false);
          });
        } catch (error) {
          console.error("Unable to validate authenticated access claims:", error);
          setTrustedIdentity(null);
          setProfile(null);
          setAccessState("accessSetupRequired");
          setLoading(false);
        }
      } else {
        setProfile(null);
        setTrustedIdentity(null);
        setAccessState(firebaseUser?.isAnonymous ? "accessSetupRequired" : "claimsLoading");
        setLoading(false);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('basechan_session_uid');
          localStorage.removeItem('basechan_agency_id');
        }
      }
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  const realRole = trustedIdentity?.role;
  const isSuperAdmin = realRole === 'superadmin';
  const effectiveRole = isSuperAdmin && viewAs ? viewAs : realRole ?? "";
  const isAdmin = ['admin', 'superadmin'].includes(realRole ?? "") || isSuperAdmin;
  
  const isFinance = ['finance', 'admin', 'superadmin'].includes(effectiveRole) || isSuperAdmin;
  const isCounselor = ['counselor', 'admin', 'superadmin'].includes(effectiveRole) || isSuperAdmin;
  const isOperations = ['operations', 'admin', 'superadmin'].includes(effectiveRole) || isSuperAdmin;
  const isAgent = ['agent', 'sub-agent'].includes(effectiveRole);
  const isStudent = effectiveRole === 'student' && !isSuperAdmin;
  
  const agencyId = trustedIdentity?.agencyId || null;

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
      active: trustedIdentity?.active === true,
      accessState,
      trustedIdentity,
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

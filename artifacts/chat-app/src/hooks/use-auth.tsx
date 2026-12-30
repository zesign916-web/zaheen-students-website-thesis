import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setCustomHeadersGetter } from "@workspace/api-client-react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  username?: string | null;
  phone?: string | null;
  province?: string | null;
  avatarUrl?: string | null;
  birthday?: string | null;
  tagline?: string | null;
  gender?: string | null;
  genderCustom?: string | null;
  authProvider?: string | null;
  isGuest?: boolean | null;
  agreedToTerms?: boolean | null;
  createdAt: string;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function setCurrentUser(user: AuthUser | null, setUser: (value: AuthUser | null) => void) {
  setCustomHeadersGetter(user ? () => ({ "x-user-id": user.id }) : null);
  setUser(user);
}

async function loadAuthUser(authUser: User): Promise<AuthUser> {
  const { data } = await supabase.from("profiles").select("full_name, email, phone_number, created_at").eq("id", authUser.id).maybeSingle();
  return {
    id: authUser.id,
    name: data?.full_name || String(authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Student"),
    email: data?.email || authUser.email || "",
    phone: data?.phone_number || authUser.user_metadata?.phone_number || null,
    createdAt: data?.created_at || authUser.created_at,
    authProvider: "supabase",
    isGuest: false,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let authVersion = 0;
    const resolveSession = async (authUser: User | null) => {
      const currentVersion = ++authVersion;
      if (!authUser) {
        if (active && currentVersion === authVersion) {
          setCurrentUser(null, setUser);
          setIsLoading(false);
        }
        return;
      }
      try {
        const resolved = await loadAuthUser(authUser);
        if (active && currentVersion === authVersion) {
          setCurrentUser(resolved, setUser);
          setIsLoading(false);
          void supabase.rpc("touch_user_activity");
        }
      } catch {
        if (active && currentVersion === authVersion) {
          setCurrentUser({
            id: authUser.id,
            name: String(authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Student"),
            email: authUser.email || "",
            phone: authUser.user_metadata?.phone_number || null,
            createdAt: authUser.created_at,
            authProvider: "supabase",
            isGuest: false,
          }, setUser);
          setIsLoading(false);
        }
      }
    };

    void supabase.auth.getSession().then(({ data }) => resolveSession(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoading(true);
      queueMicrotask(() => { void resolveSession(session?.user ?? null); });
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const login = (nextUser: AuthUser) => setCurrentUser(nextUser, setUser);
  const logout = () => { void supabase.auth.signOut(); };

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

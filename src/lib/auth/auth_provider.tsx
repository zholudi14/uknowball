"use client";

// Keeps track of who is logged in (and their profile) for the whole site.
// If Supabase isn't configured yet, everything still works as "logged out".

import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { create_client, SUPABASE_CONFIGURED } from "@/lib/supabase/client";

import type { Profile } from "./types";


type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  user: User | null;
  profile: Profile | null;
  set_profile: (profile: Profile) => void;
  refresh_profile: () => Promise<void>;
  sign_out: () => Promise<void>;
};


const AuthContext = createContext<AuthContextValue | null>(null);


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, set_loading] = useState(SUPABASE_CONFIGURED);
  const [user, set_user] = useState<User | null>(null);
  const [profile, set_profile] = useState<Profile | null>(null);


  const load_profile = useCallback(async (user_id: string | undefined) => {
    if (!user_id) {
      set_profile(null);
      return;
    }

    const { data } = await create_client()
      .from("profiles")
      .select("*")
      .eq("id", user_id)
      .maybeSingle();

    set_profile((data as Profile | null) ?? null);
  }, []);


  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      return;
    }

    const supabase = create_client();

    // Fires once on load with the current session, then on every login/logout.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      set_user(session?.user ?? null);

      // Run outside the callback, as Supabase recommends.
      setTimeout(async () => {
        await load_profile(session?.user.id);
        set_loading(false);
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  }, [load_profile]);


  const refresh_profile = useCallback(async () => {
    await load_profile(user?.id);
  }, [load_profile, user?.id]);


  const sign_out = useCallback(async () => {
    if (SUPABASE_CONFIGURED) {
      await create_client().auth.signOut();
    }
  }, []);


  return (
    <AuthContext.Provider
      value={{
        configured: SUPABASE_CONFIGURED,
        loading,
        user,
        profile,
        set_profile,
        refresh_profile,
        sign_out,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}

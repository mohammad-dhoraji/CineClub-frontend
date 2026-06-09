import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

interface AuthState {
  user: User | null;
  session: Session | null;
  /** true while we're still waiting for the initial getSession() call */
  loading: boolean;
  /** Initialise listener — call once from providers.tsx */
  init: () => () => void;
  /** Sign out and clear state */
  signOut: () => Promise<void>;
  /** Manually set session (used internally by the listener) */
  _setSession: (session: Session | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  loading: true,

  _setSession: (session) =>
    set({ session, user: session?.user ?? null, loading: false }),

  init: () => {
    // Hydrate from existing persisted session immediately
    supabase.auth.getSession().then(({ data }) => {
      set({
        session: data.session,
        user: data.session?.user ?? null,
        loading: false,
      });
    });

    // Subscribe to future changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null, loading: false });
    });

    return () => subscription.unsubscribe();
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, loading: false });
  },
}));

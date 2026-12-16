
import { useState, useEffect, useRef, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import { useToast } from './use-toast';

// Define the context type
type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithGithub: () => Promise<void>;
  signOut: () => Promise<void>;
};

// Create the context with a default value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider component
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location.pathname);
  const { toast } = useToast();

  useEffect(() => {
    locationRef.current = location.pathname;
  }, [location.pathname]);

  // Effect to handle auth state changes
  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    const setupAuth = async () => {
      if (!isSupabaseConfigured()) {
        setIsLoading(false);
        return;
      }

      try {
        const supabase = await getSupabaseClient();
        const { data: { session: initialSession }, error: sessionError } = await supabase.auth.getSession();

        if (cancelled) return;
        if (sessionError) {
          console.error('Error getting session:', sessionError);
          setIsLoading(false);
          return;
        }

        if (initialSession) {
          setSession(initialSession);
          setUser(initialSession.user);
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (event, currentSession) => {
            setSession(currentSession);
            setUser(currentSession?.user ?? null);

            if (event === 'SIGNED_IN') {
              if (locationRef.current === '/login') navigate('/');
              toast({ title: 'Signed in successfully', description: 'Welcome back!' });
            }

            if (event === 'SIGNED_OUT') {
              toast({ title: 'Signed out', description: 'You have been signed out successfully.' });
              if (locationRef.current === '/profile' || locationRef.current === '/api-vault') navigate('/');
            }
          }
        );

        if (cancelled) {
          subscription.unsubscribe();
          return;
        }
        unsubscribe = () => subscription.unsubscribe();
        setIsLoading(false);
      } catch (error) {
        // An unconfigured Supabase deployment is a supported static mode —
        // the tools all work without auth — not an error worth console noise
        // on every page load.
        if (error instanceof Error && error.message.includes('not configured')) {
          console.info('Auth features disabled: Supabase is not configured for this deployment.');
        } else {
          console.error('Error in auth setup:', error);
        }
        if (!cancelled) setIsLoading(false);
      }
    };

    setupAuth();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [navigate, toast]);

  function notifyAuthUnavailable() {
    toast({
      title: 'Authentication unavailable',
      description: 'This static demo deployment does not include Supabase credentials. Public tools remain usable without signing in.',
    });
  }

  // Sign in with Google
  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured()) {
      notifyAuthUnavailable();
      return;
    }

    try {
      setIsLoading(true);
      
      const supabase = await getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/login`,
        },
      });
      
      if (error) {
        console.error('Google sign-in error:', error);
        toast({
          title: "Sign in failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      
    } catch (error) {
      console.error('Error during Google sign-in:', error);
      toast({
        title: "Sign in failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in with GitHub
  const signInWithGithub = async () => {
    if (!isSupabaseConfigured()) {
      notifyAuthUnavailable();
      return;
    }

    try {
      setIsLoading(true);
      
      const supabase = await getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/login`,
        },
      });
      
      if (error) {
        console.error('GitHub sign-in error:', error);
        toast({
          title: "Sign in failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      
    } catch (error) {
      console.error('Error during GitHub sign-in:', error);
      toast({
        title: "Sign in failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    if (!isSupabaseConfigured()) {
      notifyAuthUnavailable();
      return;
    }

    try {
      setIsLoading(true);
      
      const supabase = await getSupabaseClient();
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Sign out error:', error);
        toast({
          title: "Sign out failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }
      
      // User is signed out automatically by the onAuthStateChange listener
    } catch (error) {
      console.error('Error during sign out:', error);
      toast({
        title: "Sign out failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Provide the auth context to children
  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signInWithGoogle,
        signInWithGithub,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

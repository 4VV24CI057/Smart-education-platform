import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

// Create the Auth Context
const AuthContext = createContext(null);

/**
 * Custom hook to easily consume the AuthContext in any component
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * AuthProvider Component
 * Manages Supabase authentication state and active user profile
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user profile from the PostgreSQL 'profiles' table
  const fetchProfile = async (userId, userEmail, userMeta) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error.message);
        return null;
      }

      if (data) {
        setProfile(data);
        return data;
      }

      // Fallback: If trigger hasn't fired yet, insert fallback profile
      if (!data && userId) {
        const defaultRole = userMeta?.role || 'student';
        const defaultName = userMeta?.full_name || userEmail?.split('@')[0] || 'User';
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert([
            { id: userId, email: userEmail, full_name: defaultName, role: defaultRole }
          ])
          .select()
          .single();

        if (!insertError && newProfile) {
          setProfile(newProfile);
          return newProfile;
        }
      }
    } catch (err) {
      console.error('Unexpected error fetching profile:', err);
    }
    return null;
  };

  // Sign in with email and password, optionally validating against selected login portal role
  const signIn = async (email, password, expectedRole) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
      expectedRole,
    });

    if (error) {
      setLoading(false);
      throw error;
    }

    if (data.user) {
      setUser(data.user);
      const userProfile = await fetchProfile(data.user.id, data.user.email, data.user.user_metadata);

      if (expectedRole && userProfile && userProfile.role !== 'admin' && userProfile.role !== expectedRole) {
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        setLoading(false);
        const portalLabel = userProfile.role === 'faculty' ? 'Teacher / Faculty Login' : 'Student Login';
        throw new Error(`This account is registered as ${userProfile.role === 'faculty' ? 'a Teacher' : 'a Student'}. Please select "${portalLabel}" above.`);
      }

      setLoading(false);
      return { user: data.user, profile: userProfile };
    }

    setLoading(false);
    return data;
  };

  // Register a new user with chosen role ('student' or 'faculty')
  const signUp = async (email, password, fullName, role) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
        },
      },
    });

    if (error) {
      setLoading(false);
      throw error;
    }

    if (data.user) {
      // Ensure profile exists in table
      await supabase.from('profiles').upsert([
        {
          id: data.user.id,
          email: email,
          full_name: fullName,
          role: role,
        },
      ]);
      setUser(data.user);
      await fetchProfile(data.user.id, email, { full_name: fullName, role });
    }

    setLoading(false);
    return data;
  };

  // Log out current user
  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setLoading(false);
  };

  // Initialize auth listener
  useEffect(() => {
    // 1. Get initial active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id, session.user.email, session.user.user_metadata).finally(() => {
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    // 2. Listen for auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id, session.user.email, session.user.user_metadata);
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const value = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile: () => user && fetchProfile(user.id, user.email, user.user_metadata),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

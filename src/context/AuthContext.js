import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth as firebaseAuth } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { getUserProfile, saveUserProfile } from '../services/db';
import { useToast } from './ToastContext';

const AuthContext = createContext();

const MOCK_USER_SESSION_KEY = '@foody_mock_session';
const MOCK_USERS_DB_KEY = '@foody_mock_users_db'; // For simulating a registered user database

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let unsubscribe = null;

    if (firebaseAuth) {
      // Real Firebase Session Subscriber
      unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);
          try {
            const userProfile = await getUserProfile(firebaseUser.uid);
            setProfile(userProfile);
          } catch (e) {
            console.error('Error fetching real user profile on load:', e);
          }
        } else {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      });
    } else {
      // Mock Session Loader
      const loadMockSession = async () => {
        try {
          const sessionRaw = await AsyncStorage.getItem(MOCK_USER_SESSION_KEY);
          if (sessionRaw) {
            const mockUser = JSON.parse(sessionRaw);
            setUser(mockUser);
            const userProfile = await getUserProfile(mockUser.uid);
            setProfile(userProfile);
          }
        } catch (e) {
          console.error('Failed to load mock session:', e);
        } finally {
          setLoading(false);
        }
      };
      loadMockSession();
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // ----------------------------------------------------
  // EMAIL / PASSWORD LOGIN
  // ----------------------------------------------------
  const login = async (email, password) => {
    setLoading(true);
    if (firebaseAuth) {
      try {
        const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
        const userProfile = await getUserProfile(userCredential.user.uid);
        setUser(userCredential.user);
        setProfile(userProfile);
        showToast('Welcome back to Foody!', 'success');
        return userCredential.user;
      } catch (error) {
        showToast(error.message || 'Login failed', 'danger');
        throw error;
      } finally {
        setLoading(false);
      }
    } else {
      // Mock Login
      try {
        const dbRaw = await AsyncStorage.getItem(MOCK_USERS_DB_KEY);
        const usersDb = dbRaw ? JSON.parse(dbRaw) : [];
        
        const matchedUser = usersDb.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (matchedUser) {
          const mockUserSession = { uid: matchedUser.uid, email: matchedUser.email };
          await AsyncStorage.setItem(MOCK_USER_SESSION_KEY, JSON.stringify(mockUserSession));
          
          setUser(mockUserSession);
          const userProfile = await getUserProfile(matchedUser.uid);
          setProfile(userProfile);
          showToast('Welcome back to Foody (Demo)!', 'success');
          return mockUserSession;
        } else {
          const errorMsg = 'Invalid email or password combination.';
          showToast(errorMsg, 'danger');
          throw new Error(errorMsg);
        }
      } catch (error) {
        throw error;
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------
  // EMAIL / PASSWORD SIGNUP
  // ----------------------------------------------------
  const signup = async (email, password, profileData) => {
    setLoading(true);
    if (firebaseAuth) {
      try {
        const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
        const savedProfile = await saveUserProfile(userCredential.user.uid, {
          email,
          name: profileData.name || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          avatar: profileData.avatar || '',
        });
        setUser(userCredential.user);
        setProfile(savedProfile);
        showToast('Account created successfully!', 'success');
        return userCredential.user;
      } catch (error) {
        showToast(error.message || 'Signup failed', 'danger');
        throw error;
      } finally {
        setLoading(false);
      }
    } else {
      // Mock Signup
      try {
        const dbRaw = await AsyncStorage.getItem(MOCK_USERS_DB_KEY);
        const usersDb = dbRaw ? JSON.parse(dbRaw) : [];

        const exists = usersDb.some((u) => u.email.toLowerCase() === email.toLowerCase());
        if (exists) {
          const errorMsg = 'Email is already registered.';
          showToast(errorMsg, 'danger');
          throw new Error(errorMsg);
        }

        const uid = `mock_uid_${Date.now()}`;
        
        // Save to Auth Mock Database
        usersDb.push({ uid, email, password });
        await AsyncStorage.setItem(MOCK_USERS_DB_KEY, JSON.stringify(usersDb));

        // Save profile in DB service
        const savedProfile = await saveUserProfile(uid, {
          email,
          name: profileData.name || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          avatar: profileData.avatar || '',
        });

        const mockUserSession = { uid, email };
        await AsyncStorage.setItem(MOCK_USER_SESSION_KEY, JSON.stringify(mockUserSession));
        
        setUser(mockUserSession);
        setProfile(savedProfile);
        showToast('Demo account registered successfully!', 'success');
        return mockUserSession;
      } catch (error) {
        throw error;
      } finally {
        setLoading(false);
      }
    }
  };

  // ----------------------------------------------------
  // GOOGLE OAUTH SIMULATOR
  // ----------------------------------------------------
  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const googleUid = `google_${Date.now()}`;
      const email = `google.user_${Math.floor(Math.random() * 1000)}@gmail.com`;
      const mockProfile = {
        name: 'Alex Johnson',
        email: email,
        phone: '+1 (555) 019-2834',
        address: '1600 Amphitheatre Pkwy, Mountain View, CA',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      };

      if (firebaseAuth) {
        try {
          const simPassword = 'GoogleSimulatedPassword123!';
          let fbUser;
          try {
            const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, simPassword);
            fbUser = userCredential.user;
          } catch (authErr) {
            const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, simPassword);
            fbUser = userCredential.user;
          }
          const savedProfile = await saveUserProfile(fbUser.uid, mockProfile);
          setUser(fbUser);
          setProfile(savedProfile);
          showToast('Google login simulated successfully!', 'success');
          return fbUser;
        } catch (firebaseErr) {
          console.warn('Firebase Google authentication simulation failed. Falling back to local offline mock login:', firebaseErr);
        }
      }

      // Local Mock Login Fallback
      const mockUserSession = { uid: googleUid, email: email };
      await AsyncStorage.setItem(MOCK_USER_SESSION_KEY, JSON.stringify(mockUserSession));
      const savedProfile = await saveUserProfile(googleUid, mockProfile);

      setUser(mockUserSession);
      setProfile(savedProfile);
      showToast('Successfully logged in with Google (Demo)!', 'success');
      return mockUserSession;
    } catch (e) {
      console.error('Google OAuth simulation crash:', e);
      showToast('Google OAuth failed. Operating in demo mode.', 'danger');
      
      const fallbackUid = `fb_${Date.now()}`;
      const fallbackUser = { uid: fallbackUid, email: 'demo.user@foody.com' };
      setUser(fallbackUser);
      setProfile({
        name: 'Demo User',
        email: 'demo.user@foody.com',
        phone: '',
        address: 'Set address in Profile',
        avatar: '',
      });
      return fallbackUser;
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------
  const logout = async () => {
    setLoading(true);
    if (firebaseAuth) {
      try {
        await firebaseSignOut(firebaseAuth);
      } catch (e) {
        console.error('Firebase Auth signout error:', e);
      }
    }
    
    // Clear Mock Session
    try {
      await AsyncStorage.removeItem(MOCK_USER_SESSION_KEY);
    } catch (e) {
      console.error('Error removing mock session:', e);
    }

    setUser(null);
    setProfile(null);
    setLoading(false);
    showToast('Logged out successfully.', 'info');
  };

  // ----------------------------------------------------
  // PROFILE UPDATE
  // ----------------------------------------------------
  const updateProfileDetails = async (updatedFields) => {
    if (!user) return;
    try {
      const saved = await saveUserProfile(user.uid, {
        ...profile,
        ...updatedFields,
      });
      setProfile(saved);
      showToast('Profile updated!', 'success');
      return saved;
    } catch (e) {
      showToast('Failed to update profile details', 'danger');
      throw e;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      login,
      signup,
      loginWithGoogle,
      logout,
      updateProfileDetails,
      isDemoMode: !firebaseAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;

import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, storage } from '../config/firebase';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { restaurants as seedRestaurants } from './seedData';

// Storage Keys for Mock Mode
const KEYS = {
  USERS: '@foody_mock_users',
  ORDERS: '@foody_mock_orders',
  RESTAURANTS: '@foody_mock_restaurants',
};

// ----------------------------------------------------
// HELPER: Initial Seed for Mock Mode
// ----------------------------------------------------
const initializeMockData = async () => {
  try {
    const existing = await AsyncStorage.getItem(KEYS.RESTAURANTS);
    if (!existing) {
      await AsyncStorage.setItem(KEYS.RESTAURANTS, JSON.stringify(seedRestaurants));
    }
  } catch (e) {
    console.error('Failed to initialize mock restaurants:', e);
  }
};
initializeMockData();

// ----------------------------------------------------
// FIREBASE AUTO-FALLBACK WRAPPER
// ----------------------------------------------------
let useFirebase = !!db;

const runWithTimeout = (promise, ms = 2500) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('[Firebase] Operation timed out after ' + ms + 'ms'));
    }, ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
};

const executeDbOperation = async (firestoreOp, mockOp) => {
  if (useFirebase) {
    try {
      return await runWithTimeout(firestoreOp(), 2500);
    } catch (error) {
      console.warn('[Firebase DB] Operation failed or timed out. Falling back to local mock database for this session.', error);
      useFirebase = false; // Disable for subsequent queries to prevent hangs
    }
  }
  return await mockOp();
};

// ----------------------------------------------------
// USER PROFILE METHODS
// ----------------------------------------------------
export const getUserProfile = async (uid) => {
  return executeDbOperation(
    async () => {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      }
      return null;
    },
    async () => {
      try {
        const usersRaw = await AsyncStorage.getItem(KEYS.USERS);
        const users = usersRaw ? JSON.parse(usersRaw) : {};
        return users[uid] || null;
      } catch (error) {
        console.error('Error fetching mock profile:', error);
        return null;
      }
    }
  );
};

export const saveUserProfile = async (uid, profileData) => {
  const completeProfile = {
    uid,
    ...profileData,
    updatedAt: new Date().toISOString(),
  };

  return executeDbOperation(
    async () => {
      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, completeProfile, { merge: true });
      return completeProfile;
    },
    async () => {
      try {
        const usersRaw = await AsyncStorage.getItem(KEYS.USERS);
        const users = usersRaw ? JSON.parse(usersRaw) : {};
        users[uid] = { ...users[uid], ...completeProfile };
        await AsyncStorage.setItem(KEYS.USERS, JSON.stringify(users));
        return users[uid];
      } catch (error) {
        console.error('Error saving mock profile:', error);
        throw error;
      }
    }
  );
};

// ----------------------------------------------------
// RESTAURANTS METHODS
// ----------------------------------------------------
export const getRestaurants = async () => {
  return executeDbOperation(
    async () => {
      const querySnapshot = await getDocs(collection(db, 'restaurants'));
      const list = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      if (list.length === 0) {
        return seedRestaurants;
      }
      return list;
    },
    async () => {
      try {
        const resRaw = await AsyncStorage.getItem(KEYS.RESTAURANTS);
        return resRaw ? JSON.parse(resRaw) : seedRestaurants;
      } catch (e) {
        return seedRestaurants;
      }
    }
  );
};

// ----------------------------------------------------
// ORDERS METHODS
// ----------------------------------------------------
export const placeOrder = async (userId, orderDetails) => {
  const newOrder = {
    userId,
    ...orderDetails,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };

  return executeDbOperation(
    async () => {
      const docRef = await addDoc(collection(db, 'orders'), newOrder);
      return { id: docRef.id, ...newOrder };
    },
    async () => {
      try {
        const ordersRaw = await AsyncStorage.getItem(KEYS.ORDERS);
        const orders = ordersRaw ? JSON.parse(ordersRaw) : [];
        const orderWithId = {
          id: `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          ...newOrder,
        };
        orders.unshift(orderWithId);
        await AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
        return orderWithId;
      } catch (error) {
        console.error('Error placing mock order:', error);
        throw error;
      }
    }
  );
};

export const getOrders = async (userId) => {
  return executeDbOperation(
    async () => {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const list = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      return list;
    },
    async () => {
      try {
        const ordersRaw = await AsyncStorage.getItem(KEYS.ORDERS);
        const orders = ordersRaw ? JSON.parse(ordersRaw) : [];
        return orders.filter(o => o.userId === userId);
      } catch (error) {
        console.error('Error fetching mock orders:', error);
        return [];
      }
    }
  );
};

// ----------------------------------------------------
// IMAGE STORAGE METHODS
// ----------------------------------------------------
export const uploadProfileAvatar = async (uid, fileUri) => {
  if (storage && fileUri && !fileUri.startsWith('data:')) {
    try {
      const response = await fetch(fileUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `avatars/${uid}_profile.jpg`);
      
      const uploadPromise = new Promise((resolve, reject) => {
        const uploadTask = uploadBytesResumable(storageRef, blob);
        
        uploadTask.on(
          'state_changed',
          null,
          (error) => {
            console.error('Firebase Avatar Upload failed:', error);
            reject(error);
          },
          async () => {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadUrl);
          }
        );
      });
      return await runWithTimeout(uploadPromise, 4000);
    } catch (error) {
      console.warn('Firebase Avatar Upload failed or timed out. Falling back to local URI.', error);
      return fileUri;
    }
  } else {
    return fileUri;
  }
};

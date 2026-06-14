import React, { createContext, useContext, useState, useRef } from 'react';
import { StyleSheet, Text, Animated, Dimensions, SafeAreaView } from 'react-native';
import colors from '../theme/colors';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const timeoutRef = useRef(null);

  const showToast = (message, type = 'success') => {
    // Clear any pending timeout to avoid overlapping dismisses
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setToast({ message, type, visible: true });
    
    // Animate slide-in and fade-in
    Animated.parallel([
      Animated.timing(fadeAnim, { 
        toValue: 1, 
        duration: 300, 
        useNativeDriver: true 
      }),
      Animated.timing(slideAnim, { 
        toValue: 50, // Top margin offset
        duration: 300, 
        useNativeDriver: true 
      })
    ]).start();

    timeoutRef.current = setTimeout(() => {
      hideToast();
    }, 3000);
  };

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, { 
        toValue: 0, 
        duration: 250, 
        useNativeDriver: true 
      }),
      Animated.timing(slideAnim, { 
        toValue: -100, 
        duration: 250, 
        useNativeDriver: true 
      })
    ]).start(() => {
      setToast(prev => ({ ...prev, visible: false }));
    });
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast.visible && (
        <Animated.View style={[
          styles.toastContainer,
          toast.type === 'success' && styles.successToast,
          toast.type === 'danger' && styles.dangerToast,
          toast.type === 'info' && styles.infoToast,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}>
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successToast: {
    backgroundColor: colors.success,
  },
  dangerToast: {
    backgroundColor: colors.danger,
  },
  infoToast: {
    backgroundColor: colors.primary,
  },
  toastText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  }
});

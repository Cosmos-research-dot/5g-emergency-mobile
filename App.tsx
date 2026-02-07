import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useStore } from '@src/context/store';
import { authService } from '@src/services/authService';
import { notificationService } from '@src/services/notificationService';
import { LoginScreen } from '@src/screens/LoginScreen';
import { MainNavigator } from '@src/navigation/MainNavigator';

export default function App() {
  const store = useStore();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(store.user);

  useEffect(() => {
    bootstrapAsync();
  }, []);

  const bootstrapAsync = async () => {
    try {
      // Check for existing user
      const currentUser = await authService.getCurrentUser();
      
      if (currentUser) {
        // Verify token is still valid
        const isValid = await authService.verifyToken();
        if (isValid) {
          store.setUser(currentUser);
          store.setAuthenticated(true);
          setUser(currentUser);
        } else {
          // Token expired, sign out
          await authService.signOut();
        }
      }

      // Register for push notifications
      await notificationService.registerForPushNotifications();

      // Setup notification listeners
      notificationService.setupNotificationListeners();
    } catch (error) {
      console.error('Bootstrap error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#e74c3c" />
      </View>
    );
  }

  return user ? <MainNavigator /> : <LoginScreen onSuccess={(u) => setUser(u)} />;
}

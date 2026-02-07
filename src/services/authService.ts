import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { ParamedicUser } from '@types/index';

const STORAGE_KEYS = {
  USER: 'paramedic_user',
  TOKEN: 'auth_token',
  SESSION: 'session_token',
  BIOMETRIC_ENABLED: 'biometric_enabled',
};

export const authService = {
  // Store credentials securely
  async storeCredentials(badge: string, password: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(`password_${badge}`, password);
    } catch (error) {
      console.error('Failed to store credentials:', error);
      throw new Error('Failed to store credentials securely');
    }
  },

  // Retrieve stored credentials
  async getCredentials(badge: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(`password_${badge}`);
    } catch (error) {
      console.error('Failed to retrieve credentials:', error);
      return null;
    }
  },

  // Sign in with badge and password
  async signIn(badge: string, password: string): Promise<ParamedicUser> {
    try {
      // Mock API call - Replace with real backend
      const response = await fetch('https://api.emergency5g.local/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ badge, password }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const data = await response.json();
      const { user, token } = data;

      // Store token securely
      await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN, token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      // Store credentials if user wants to enable biometric
      await this.storeCredentials(badge, password);

      return user as ParamedicUser;
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  },

  // Sign in with biometric
  async signInWithBiometric(): Promise<ParamedicUser | null> {
    try {
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (!userJson) {
        throw new Error('No stored user found');
      }

      // TODO: Implement actual biometric authentication
      // For now, just verify stored credentials exist
      const user = JSON.parse(userJson) as ParamedicUser;
      const token = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);

      if (!token) {
        throw new Error('Session expired, please sign in again');
      }

      return user;
    } catch (error) {
      console.error('Biometric sign in failed:', error);
      return null;
    }
  },

  // Get current user
  async getCurrentUser(): Promise<ParamedicUser | null> {
    try {
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return userJson ? (JSON.parse(userJson) as ParamedicUser) : null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  },

  // Get auth token
  async getAuthToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  },

  // Enable biometric login
  async enableBiometric(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, JSON.stringify(enabled));
    } catch (error) {
      console.error('Failed to set biometric preference:', error);
      throw error;
    }
  },

  // Check if biometric is enabled
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
      return value ? JSON.parse(value) : false;
    } catch (error) {
      console.error('Failed to check biometric status:', error);
      return false;
    }
  },

  // Sign out
  async signOut(): Promise<void> {
    try {
      // Clear secure storage
      await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
      await AsyncStorage.multiRemove([STORAGE_KEYS.USER, STORAGE_KEYS.SESSION]);

      // In production, call logout API endpoint
      await fetch('https://api.emergency5g.local/auth/logout', {
        method: 'POST',
      }).catch(() => {
        // Ignore network errors on logout
      });
    } catch (error) {
      console.error('Sign out failed:', error);
      throw error;
    }
  },

  // Auto-logout after inactivity
  async setupAutoLogout(timeoutMs: number = 15 * 60 * 1000): Promise<void> {
    // TODO: Implement auto-logout timer
    // Clear all sensitive data on timeout
  },

  // Verify token validity
  async verifyToken(): Promise<boolean> {
    try {
      const token = await this.getAuthToken();
      if (!token) return false;

      const response = await fetch('https://api.emergency5g.local/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Token verification failed:', error);
      return false;
    }
  },

  // Clear all sensitive data
  async clearAllData(): Promise<void> {
    try {
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (userJson) {
        const user = JSON.parse(userJson) as ParamedicUser;
        await SecureStore.deleteItemAsync(`password_${user.badge}`);
      }

      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.SESSION,
        STORAGE_KEYS.BIOMETRIC_ENABLED,
      ]);

      await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  },
};

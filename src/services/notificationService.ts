import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEY = 'push_token';

// Set notification handler
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    // Custom notification handling
    console.log('Notification received:', notification);

    return {
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    };
  },
});

class NotificationService {
  async registerForPushNotifications(): Promise<string | null> {
    try {
      if (!Device.isDevice) {
        console.log('Push notifications not supported on emulator');
        return null;
      }

      // Check existing permission
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Request permission if needed
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push notification permission');
        return null;
      }

      // Get token based on platform
      let token: string;

      if (Platform.OS === 'ios') {
        token = (await Notifications.getExpoPushTokenAsync()).data;
      } else {
        // For Android with Firebase
        token = (await Notifications.getExpoPushTokenAsync()).data;
      }

      // Store token locally
      await AsyncStorage.setItem(STORAGE_KEY, token);

      return token;
    } catch (error) {
      console.error('Failed to register for push notifications:', error);
      return null;
    }
  }

  async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to get stored token:', error);
      return null;
    }
  }

  // Setup notification listeners
  setupNotificationListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationTapped?: (notification: Notifications.Notification) => void
  ): void {
    // Listen for notifications when app is in foreground
    const foregroundSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received (foreground):', notification);
        if (onNotificationReceived) {
          onNotificationReceived(notification);
        }
      }
    );

    // Listen for notification taps
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification tapped:', response);
        const notification = response.notification;
        if (onNotificationTapped) {
          onNotificationTapped(notification);
        }

        // Handle deep linking based on notification data
        this.handleNotificationNavigation(notification);
      }
    );

    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
    };
  }

  // Send local notification
  async sendLocalNotification(title: string, body: string, data?: any): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
          badge: 1,
          ios: {
            sound: true,
          },
          android: {
            sound: true,
            priority: 'high',
            vibrate: [0, 250, 250, 250],
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Failed to send local notification:', error);
    }
  }

  // Send dispatch notification
  async sendDispatchNotification(callId: string, priority: 'low' | 'medium' | 'high' | 'critical'): Promise<void> {
    const priorityText = {
      low: 'Low Priority',
      medium: 'Medium Priority',
      high: 'High Priority',
      critical: 'CRITICAL - Life Threatening',
    };

    await this.sendLocalNotification(
      'New Dispatch Call',
      priorityText[priority],
      {
        type: 'dispatch',
        callId,
        priority,
      }
    );
  }

  // Send alert notification
  async sendAlertNotification(title: string, message: string): Promise<void> {
    await this.sendLocalNotification(title, message, {
      type: 'alert',
      timestamp: Date.now(),
    });
  }

  // Send vital signs warning
  async sendVitalSignsWarning(parameter: string, value: number): Promise<void> {
    await this.sendLocalNotification(
      'Vital Signs Alert',
      `${parameter} abnormal: ${value}`,
      {
        type: 'vitals-warning',
        parameter,
        value,
      }
    );
  }

  // Handle notification tap navigation
  private handleNotificationNavigation(notification: Notifications.Notification): void {
    const data = notification.request.content.data;

    switch (data.type) {
      case 'dispatch':
        // Navigate to dispatch details
        console.log('Navigate to dispatch:', data.callId);
        break;
      case 'alert':
        // Navigate to alerts screen
        console.log('Navigate to alerts');
        break;
      case 'vitals-warning':
        // Navigate to vital signs
        console.log('Navigate to vital signs');
        break;
      default:
        console.log('Unknown notification type');
    }
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.dismissAllNotificationsAsync();
    } catch (error) {
      console.error('Failed to cancel notifications:', error);
    }
  }

  // Set badge count
  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Failed to set badge count:', error);
    }
  }
}

export const notificationService = new NotificationService();

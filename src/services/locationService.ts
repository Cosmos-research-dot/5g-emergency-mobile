import * as Location from 'expo-location';
import { AppState, AppStateStatus } from 'react-native';
import { useStore } from '@context/store';
import { offlineService } from './offlineService';
import { apiService } from './apiService';

interface LocationWatchCallback {
  (location: Location.LocationObject): void;
}

class LocationService {
  private watchId: string | null = null;
  private isTracking = false;
  private trackingInterval: NodeJS.Timer | null = null;

  async requestPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request location permission:', error);
      return false;
    }
  }

  async requestBackgroundPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestBackgroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request background location permission:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<Location.LocationObject | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return location;
    } catch (error) {
      console.error('Failed to get current location:', error);
      return null;
    }
  }

  startTracking(ambulanceId: string, callback?: LocationWatchCallback): void {
    if (this.isTracking) {
      console.warn('Already tracking location');
      return;
    }

    this.isTracking = true;
    const store = useStore();
    store.setIsTracking(true);

    // Watch location updates
    this.watchId = Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Update every 5 seconds
        distanceInterval: 10, // Update if moved 10 meters
      },
      (location) => {
        const { latitude, longitude } = location.coords;

        // Update store
        store.updateLocation(latitude, longitude, location.coords.accuracy || 0);

        // Update ambulance status in store
        const ambulance = store.ambulance;
        if (ambulance) {
          store.setAmbulance({
            ...ambulance,
            location: {
              latitude,
              longitude,
              accuracy: location.coords.accuracy || 0,
              timestamp: Date.now(),
            },
          });
        }

        // Send to API or queue offline
        this.syncLocation(ambulanceId, latitude, longitude);

        if (callback) {
          callback(location);
        }
      }
    ).then((subscription) => {
      this.watchId = subscription.remove.toString();
    });
  }

  stopTracking(): void {
    if (!this.isTracking) return;

    const store = useStore();
    store.setIsTracking(false);
    this.isTracking = false;

    if (this.watchId) {
      // In production, properly unsubscribe
      this.watchId = null;
    }
  }

  private async syncLocation(ambulanceId: string, latitude: number, longitude: number): Promise<void> {
    const store = useStore();

    if (store.isOnline) {
      try {
        await apiService.updateAmbulanceLocation(ambulanceId, latitude, longitude);
      } catch (error) {
        // Queue for later sync
        await this.queueLocation(ambulanceId, latitude, longitude);
      }
    } else {
      await this.queueLocation(ambulanceId, latitude, longitude);
    }
  }

  private async queueLocation(ambulanceId: string, latitude: number, longitude: number): Promise<void> {
    await offlineService.addToQueue({
      id: `location_${Date.now()}`,
      type: 'location',
      data: {
        ambulanceId,
        latitude,
        longitude,
        timestamp: Date.now(),
      },
      timestamp: Date.now(),
      retryCount: 0,
      synced: false,
    });
  }

  // Get formatted address from coordinates
  async getAddressFromCoordinates(latitude: number, longitude: number): Promise<string | null> {
    try {
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addresses.length > 0) {
        const address = addresses[0];
        return `${address.street || ''}, ${address.city || ''}, ${address.region || ''}`.trim();
      }

      return null;
    } catch (error) {
      console.error('Failed to get address:', error);
      return null;
    }
  }

  // Get coordinates from address
  async getCoordinatesFromAddress(address: string): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const result = await Location.geocodeAsync(address);

      if (result.length > 0) {
        return {
          latitude: result[0].latitude,
          longitude: result[0].longitude,
        };
      }

      return null;
    } catch (error) {
      console.error('Failed to get coordinates:', error);
      return null;
    }
  }

  // Calculate distance between two points
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  // Estimate ETA
  estimateETA(distance: number, avgSpeed: number = 60): number {
    // distance in km, avgSpeed in km/h
    // Returns ETA in minutes
    return Math.round((distance / avgSpeed) * 60);
  }

  // Start background location tracking
  async startBackgroundTracking(ambulanceId: string): Promise<void> {
    try {
      const hasPermission = await this.requestBackgroundPermission();
      if (!hasPermission) {
        throw new Error('Background location permission denied');
      }

      // Start foreground service for continuous tracking
      await Location.startLocationUpdatesAsync('location-tracking', {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,
        distanceInterval: 50,
        foregroundService: {
          notificationTitle: 'Emergency Dispatch Active',
          notificationBody: 'Location tracking enabled',
          notificationColor: '#FF0000',
        },
      });
    } catch (error) {
      console.error('Failed to start background tracking:', error);
    }
  }

  // Stop background tracking
  async stopBackgroundTracking(): Promise<void> {
    try {
      await Location.stopLocationUpdatesAsync('location-tracking');
    } catch (error) {
      console.error('Failed to stop background tracking:', error);
    }
  }
}

export const locationService = new LocationService();

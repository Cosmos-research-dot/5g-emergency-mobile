import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useStore } from '@context/store';
import { locationService } from '@services/locationService';
import * as Location from 'expo-location';

export const NavigationScreen: React.FC = ({ navigation }: any) => {
  const store = useStore();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);

  const currentCall = store.currentCall;

  useEffect(() => {
    initializeNavigation();
  }, []);

  const initializeNavigation = async () => {
    try {
      setLoading(true);

      // Request permission
      const hasPermission = await locationService.requestPermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Location permission is required for navigation');
        return;
      }

      // Get current location
      const currentLocation = await locationService.getCurrentLocation();
      setLocation(currentLocation);

      // Start tracking
      if (store.ambulance) {
        locationService.startTracking(store.ambulance.id);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to initialize navigation');
      console.error('Navigation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDistance = () => {
    if (!location || !currentCall) return null;

    const distance = locationService.calculateDistance(
      location.coords.latitude,
      location.coords.longitude,
      currentCall.location.latitude,
      currentCall.location.longitude
    );

    return distance.toFixed(2);
  };

  const getETA = () => {
    const distance = parseFloat(getDistance() || '0');
    if (distance === 0) return null;
    return locationService.estimateETA(distance, 80); // 80 km/h average
  };

  if (!currentCall) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>No active call</Text>
      </View>
    );
  }

  const distance = getDistance();
  const eta = getETA();

  return (
    <View style={styles.container}>
      <View style={styles.navigationCard}>
        <Text style={styles.destination}>{currentCall.location.address}</Text>

        {distance && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Distance</Text>
            <Text style={styles.metricValue}>{distance} km</Text>
          </View>
        )}

        {eta && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Estimated Arrival</Text>
            <Text style={styles.metricValue}>{eta} minutes</Text>
          </View>
        )}

        {location && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Current Location</Text>
            <Text style={styles.metricValue}>
              {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Open Maps</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.secondaryButton]}>
          <Text style={styles.buttonText}>Call Dispatch</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  navigationCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  destination: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  metricCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  actionButtons: {
    gap: 12,
  },
  button: {
    backgroundColor: '#e74c3c',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#3498db',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

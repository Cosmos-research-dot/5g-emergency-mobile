import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useStore } from '@context/store';
import { apiService } from '@services/apiService';
import { locationService } from '@services/locationService';
import { notificationService } from '@services/notificationService';
import type { DispatchCall } from '@types/index';

interface ParamedicDashboardProps {
  navigation?: any;
}

export const ParamedicDashboard: React.FC<ParamedicDashboardProps> = ({ navigation }) => {
  const store = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const [dispatchCalls, setDispatchCalls] = useState<DispatchCall[]>([]);
  const [loading, setLoading] = useState(false);

  const user = store.user;
  const ambulance = store.ambulance;
  const currentCall = store.currentCall;

  // Load dispatch calls
  useEffect(() => {
    loadDispatchCalls();
    setupLocationTracking();
  }, []);

  const loadDispatchCalls = async () => {
    try {
      setLoading(true);
      const calls = await apiService.getDispatchCalls();
      setDispatchCalls(calls);
    } catch (error) {
      console.error('Failed to load dispatch calls:', error);
      Alert.alert('Error', 'Failed to load dispatch calls');
    } finally {
      setLoading(false);
    }
  };

  const setupLocationTracking = async () => {
    try {
      const hasPermission = await locationService.requestPermission();
      if (!hasPermission) return;

      if (ambulance) {
        locationService.startTracking(ambulance.id);
        store.setIsTracking(true);
      }
    } catch (error) {
      console.error('Failed to setup location tracking:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDispatchCalls();
    setRefreshing(false);
  };

  const acceptCall = async (callId: string) => {
    try {
      await apiService.acceptDispatch(callId);
      const call = dispatchCalls.find((c) => c.id === callId);
      if (call) {
        store.setCurrentCall(call);
        setDispatchCalls(dispatchCalls.filter((c) => c.id !== callId));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to accept dispatch');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return '#27ae60';
      case 'en-route':
        return '#3498db';
      case 'on-scene':
        return '#e74c3c';
      case 'transporting':
        return '#f39c12';
      default:
        return '#95a5a6';
    }
  };

  const formatETA = (ms: number) => {
    const minutes = Math.floor(ms / 60);
    return `${minutes} min`;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* User Info */}
      {user && (
        <View style={styles.userSection}>
          <Text style={styles.greeting}>Welcome, {user.firstName}</Text>
          <Text style={styles.badge}>Badge: {user.badge}</Text>
        </View>
      )}

      {/* Ambulance Status */}
      {ambulance && (
        <View style={styles.statusCard}>
          <Text style={styles.cardTitle}>Ambulance Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Status:</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(ambulance.status) },
              ]}
            >
              <Text style={styles.statusText}>{ambulance.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.label}>Call Sign:</Text>
            <Text style={styles.value}>{ambulance.callSign}</Text>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>Battery</Text>
              <Text style={styles.largeValue}>{ambulance.batteryLevel}%</Text>
            </View>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>Signal</Text>
              <Text style={styles.largeValue}>{ambulance.signalStrength}/5</Text>
            </View>
          </View>

          {ambulance.destination && (
            <View style={styles.destinationCard}>
              <Text style={styles.destTitle}>{ambulance.destination.name}</Text>
              {ambulance.eta && (
                <Text style={styles.eta}>ETA: {formatETA(ambulance.eta)}</Text>
              )}
            </View>
          )}
        </View>
      )}

      {/* Current Call */}
      {currentCall && (
        <View style={styles.currentCallCard}>
          <Text style={styles.cardTitle}>Current Call</Text>
          <Text style={styles.callLocation}>{currentCall.location.address}</Text>
          <Text style={styles.callType}>{currentCall.type.toUpperCase()}</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation?.navigate('VitalsInput')}
            >
              <Text style={styles.buttonText}>Record Vitals</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation?.navigate('Navigation')}
            >
              <Text style={styles.buttonText}>Navigate</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Pending Dispatch Calls */}
      {dispatchCalls.length > 0 && (
        <View style={styles.dispatchSection}>
          <Text style={styles.cardTitle}>Pending Calls ({dispatchCalls.length})</Text>
          {dispatchCalls.slice(0, 3).map((call) => (
            <View key={call.id} style={styles.callItem}>
              <View style={styles.callHeader}>
                <Text style={styles.callType}>{call.type.toUpperCase()}</Text>
                <Text style={styles.callTime}>
                  {new Date(call.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <Text style={styles.callLocation}>{call.location.address}</Text>
              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => acceptCall(call.id)}
              >
                <Text style={styles.acceptButtonText}>ACCEPT</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonLabel}>Communication</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonLabel}>Patient Info</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonLabel}>Hospitals</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingBottom: 20,
  },
  userSection: {
    backgroundColor: '#2c3e50',
    padding: 20,
    color: '#fff',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  badge: {
    fontSize: 14,
    color: '#bdc3c7',
  },
  statusCard: {
    backgroundColor: '#fff',
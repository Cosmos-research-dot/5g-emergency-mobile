import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import type { DispatchCall } from '@types/index';

interface DispatchCallCardProps {
  call: DispatchCall;
  onAccept: (callId: string) => void;
  onReject: (callId: string) => void;
  onViewDetails: (callId: string) => void;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'critical':
      return '#c0392b';
    case 'high':
      return '#e74c3c';
    case 'medium':
      return '#f39c12';
    default:
      return '#27ae60';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return '#f39c12';
    case 'assigned':
      return '#3498db';
    case 'on-scene':
      return '#e74c3c';
    case 'complete':
      return '#27ae60';
    default:
      return '#95a5a6';
  }
};

export const DispatchCallCard: React.FC<DispatchCallCardProps> = ({
  call,
  onAccept,
  onReject,
  onViewDetails,
}) => {
  const handleAccept = () => {
    Alert.alert(
      'Accept Dispatch',
      'Are you ready to respond to this call?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => onAccept(call.id),
          style: 'default',
        },
      ]
    );
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Dispatch',
      'Reason for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unit Unavailable', onPress: () => onReject(call.id) },
        { text: 'Other', onPress: () => onReject(call.id) },
      ]
    );
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.priorityBadge,
            { backgroundColor: getPriorityColor(call.priority) },
          ]}
        >
          <Text style={styles.priorityText}>
            {call.priority.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.time}>{formatTime(call.timestamp)}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(call.status) },
          ]}
        >
          <Text style={styles.statusText}>{call.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.type}>
          {call.type.replace('-', ' ').toUpperCase()}
        </Text>
        <Text style={styles.location}>{call.location.address}</Text>

        {call.description && (
          <Text style={styles.description} numberOfLines={2}>
            {call.description}
          </Text>
        )}

        {call.patientInfo && (
          <View style={styles.patientInfo}>
            <Text style={styles.infoText}>
              Age: {call.patientInfo.age} | Gender: {call.patientInfo.gender}
            </Text>
          </View>
        )}
      </View>

      {call.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.acceptButton]}
            onPress={handleAccept}
          >
            <Text style={styles.buttonText}>ACCEPT</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.rejectButton]}
            onPress={handleReject}
          >
            <Text style={styles.buttonText}>REJECT</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.detailsButton]}
            onPress={() => onViewDetails(call.id)}
          >
            <Text style={styles.buttonText}>DETAILS</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 12,
    marginHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  time: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    padding: 12,
  },
  type: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  patientInfo: {
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#27ae60',
  },
  rejectButton: {
    backgroundColor: '#e74c3c',
  },
  detailsButton: {
    backgroundColor: '#3498db',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

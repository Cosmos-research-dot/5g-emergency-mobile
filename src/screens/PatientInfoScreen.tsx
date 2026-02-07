import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useStore } from '@context/store';

export const PatientInfoScreen: React.FC = ({ route }: any) => {
  const store = useStore();
  const [loading, setLoading] = useState(false);

  const patient = store.currentPatient;
  const latestVitals = store.getLatestVitals();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#e74c3c" />
      </View>
    );
  }

  if (!patient) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>No patient information available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Information</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>
              {patient.firstName} {patient.lastName}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Age:</Text>
            <Text style={styles.value}>
              {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Gender:</Text>
            <Text style={styles.value}>{patient.gender}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Phone:</Text>
            <Text style={styles.value}>{patient.phone}</Text>
          </View>
        </View>
      </View>

      {patient.medicalHistory && patient.medicalHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical History</Text>
          {patient.medicalHistory.map((item, idx) => (
            <View key={idx} style={styles.listItem}>
              <Text style={styles.listItemText}>• {item}</Text>
            </View>
          ))}
        </View>
      )}

      {patient.allergies && patient.allergies.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, styles.allergyTitle]}>Allergies</Text>
          {patient.allergies.map((allergy, idx) => (
            <View key={idx} style={[styles.listItem, styles.allergyItem]}>
              <Text style={styles.listItemText}>⚠️ {allergy}</Text>
            </View>
          ))}
        </View>
      )}

      {patient.currentMedications && patient.currentMedications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Medications</Text>
          {patient.currentMedications.map((med, idx) => (
            <View key={idx} style={styles.medicationItem}>
              <Text style={styles.medicationName}>{med.name}</Text>
              <Text style={styles.medicationDetail}>{med.dosage} - {med.frequency}</Text>
              <Text style={styles.medicationDetail}>{med.reason}</Text>
            </View>
          ))}
        </View>
      )}

      {latestVitals && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Latest Vital Signs</Text>
          <View style={styles.vitalsGrid}>
            <View style={styles.vitalCard}>
              <Text style={styles.vitalLabel}>HR</Text>
              <Text style={styles.vitalValue}>{latestVitals.heartRate}</Text>
              <Text style={styles.vitalUnit}>bpm</Text>
            </View>
            <View style={styles.vitalCard}>
              <Text style={styles.vitalLabel}>BP</Text>
              <Text style={styles.vitalValue}>
                {latestVitals.systolic}/{latestVitals.diastolic}
              </Text>
              <Text style={styles.vitalUnit}>mmHg</Text>
            </View>
            <View style={styles.vitalCard}>
              <Text style={styles.vitalLabel}>SpO2</Text>
              <Text style={styles.vitalValue}>{latestVitals.oxygenSaturation}</Text>
              <Text style={styles.vitalUnit}>%</Text>
            </View>
            <View style={styles.vitalCard}>
              <Text style={styles.vitalLabel}>Temp</Text>
              <Text style={styles.vitalValue}>{latestVitals.temperature}</Text>
              <Text style={styles.vitalUnit}>°C</Text>
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.actionButton}>
        <Text style={styles.actionButtonText}>Update Patient Info</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  allergyTitle: {
    color: '#c0392b',
  },
  infoCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  listItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
  },
  allergyItem: {
    backgroundColor: '#fdeef0',
    borderLeftWidth: 3,
    borderLeftColor: '#c0392b',
  },
  listItemText: {
    fontSize: 14,
    color: '#333',
  },
  medicationItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 4,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3498db',
  },
  medicationName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  medicationDetail: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vitalCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: 12,
    color: '#999',
  },
  vitalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 4,
  },
  vitalUnit: {
    fontSize: 10,
    color: '#999',
  },
  actionButton: {
    backgroundColor: '#e74c3c',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  message: {
    textAlign:
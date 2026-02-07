import React, { useState } from 'react';
import { View, Alert, ActivityIndicator } from 'react-native';
import { VitalSignsInput } from '@components/VitalSignsInput';
import { useStore } from '@context/store';
import { apiService } from '@services/apiService';
import { offlineService } from '@services/offlineService';
import type { VitalSigns } from '@types/index';

export const VitalsInputScreen: React.FC = ({ navigation }: any) => {
  const store = useStore();
  const [isLoading, setIsLoading] = useState(false);

  const currentPatient = store.currentPatient;
  const isOnline = store.isOnline;

  const handleVitalSignsSubmit = async (vitals: Partial<VitalSigns>) => {
    if (!currentPatient) {
      Alert.alert('Error', 'No patient selected');
      return;
    }

    try {
      setIsLoading(true);

      const fullVitals: VitalSigns = {
        id: `vitals_${Date.now()}`,
        patientId: currentPatient.id,
        timestamp: Date.now(),
        heartRate: vitals.heartRate || 0,
        systolic: vitals.systolic || 0,
        diastolic: vitals.diastolic || 0,
        respiratoryRate: vitals.respiratoryRate || 0,
        oxygenSaturation: vitals.oxygenSaturation || 0,
        temperature: vitals.temperature || 37,
        consciousness: vitals.consciousness || 'alert',
        skinColor: vitals.skinColor || 'normal',
      };

      if (isOnline) {
        // Submit to API
        await apiService.submitVitalSigns(fullVitals);
        store.addVitalSigns(fullVitals);
        Alert.alert('Success', 'Vital signs submitted successfully');
      } else {
        // Queue for offline sync
        await offlineService.cacheVitalSigns(fullVitals);
        await offlineService.addToQueue({
          id: fullVitals.id,
          type: 'vital-signs',
          data: fullVitals,
          timestamp: Date.now(),
          retryCount: 0,
          synced: false,
        });
        store.addVitalSigns(fullVitals);
        Alert.alert('Offline', 'Vital signs queued. Will sync when online');
      }

      navigation?.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit vital signs');
      console.error('Error submitting vitals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentPatient) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Alert.alert('Error', 'No patient information available');
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#e74c3c" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <VitalSignsInput
        patientId={currentPatient.id}
        onSubmit={handleVitalSignsSubmit}
        isLoading={isLoading}
      />
    </View>
  );
};

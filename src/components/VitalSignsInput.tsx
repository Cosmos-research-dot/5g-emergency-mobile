import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import type { VitalSigns } from '@types/index';

interface VitalSignsInputProps {
  patientId: string;
  onSubmit: (vitals: Partial<VitalSigns>) => void;
  isLoading?: boolean;
}

export const VitalSignsInput: React.FC<VitalSignsInputProps> = ({
  patientId,
  onSubmit,
  isLoading = false,
}) => {
  const [heartRate, setHeartRate] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [respiratoryRate, setRespiratoryRate] = useState('');
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  const [temperature, setTemperature] = useState('');

  const handleSubmit = () => {
    if (!heartRate || !systolic || !diastolic || !respiratoryRate || !oxygenSaturation) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const vitals: Partial<VitalSigns> = {
      patientId,
      timestamp: Date.now(),
      heartRate: parseInt(heartRate, 10),
      systolic: parseInt(systolic, 10),
      diastolic: parseInt(diastolic, 10),
      respiratoryRate: parseInt(respiratoryRate, 10),
      oxygenSaturation: parseInt(oxygenSaturation, 10),
      temperature: parseFloat(temperature || '37'),
    };

    onSubmit(vitals);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>Vital Signs Entry</Text>

        <TextInput
          style={styles.input}
          placeholder="Heart Rate (bpm)"
          keyboardType="numeric"
          value={heartRate}
          onChangeText={setHeartRate}
        />

        <TextInput
          style={styles.input}
          placeholder="Systolic (mmHg)"
          keyboardType="numeric"
          value={systolic}
          onChangeText={setSystolic}
        />

        <TextInput
          style={styles.input}
          placeholder="Diastolic (mmHg)"
          keyboardType="numeric"
          value={diastolic}
          onChangeText={setDiastolic}
        />

        <TextInput
          style={styles.input}
          placeholder="Respiratory Rate"
          keyboardType="numeric"
          value={respiratoryRate}
          onChangeText={setRespiratoryRate}
        />

        <TextInput
          style={styles.input}
          placeholder="Oxygen Saturation %"
          keyboardType="numeric"
          value={oxygenSaturation}
          onChangeText={setOxygenSaturation}
        />

        <TextInput
          style={styles.input}
          placeholder="Temperature (°C)"
          keyboardType="decimal-pad"
          value={temperature}
          onChangeText={setTemperature}
        />

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Submitting...' : 'Submit'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#e74c3c',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OfflineQueue, Patient, VitalSigns } from '@types/index';
import { apiService } from './apiService';

const STORAGE_KEYS = {
  QUEUE: 'offline_queue',
  PATIENTS: 'cached_patients',
  VITAL_SIGNS: 'cached_vitals',
  LAST_SYNC: 'last_sync_time',
};

class OfflineService {
  // Queue management
  async addToQueue(item: OfflineQueue): Promise<void> {
    try {
      const queue = await this.getQueue();
      queue.push(item);
      await AsyncStorage.setItem(STORAGE_KEYS.QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Failed to add to offline queue:', error);
    }
  }

  async getQueue(): Promise<OfflineQueue[]> {
    try {
      const queue = await AsyncStorage.getItem(STORAGE_KEYS.QUEUE);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Failed to get offline queue:', error);
      return [];
    }
  }

  async removeFromQueue(id: string): Promise<void> {
    try {
      const queue = await this.getQueue();
      const filtered = queue.filter((item) => item.id !== id);
      await AsyncStorage.setItem(STORAGE_KEYS.QUEUE, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to remove from queue:', error);
    }
  }

  async clearQueue(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.QUEUE);
    } catch (error) {
      console.error('Failed to clear offline queue:', error);
    }
  }

  // Patient caching
  async cachePatient(patient: Patient): Promise<void> {
    try {
      const patients = await this.getCachedPatients();
      const index = patients.findIndex((p) => p.id === patient.id);

      if (index >= 0) {
        patients[index] = patient;
      } else {
        patients.push(patient);
      }

      await AsyncStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
    } catch (error) {
      console.error('Failed to cache patient:', error);
    }
  }

  async getCachedPatients(): Promise<Patient[]> {
    try {
      const patients = await AsyncStorage.getItem(STORAGE_KEYS.PATIENTS);
      return patients ? JSON.parse(patients) : [];
    } catch (error) {
      console.error('Failed to get cached patients:', error);
      return [];
    }
  }

  async getCachedPatient(id: string): Promise<Patient | null> {
    try {
      const patients = await this.getCachedPatients();
      return patients.find((p) => p.id === id) || null;
    } catch (error) {
      console.error('Failed to get cached patient:', error);
      return null;
    }
  }

  async searchCachedPatients(query: string): Promise<Patient[]> {
    try {
      const patients = await this.getCachedPatients();
      const lowerQuery = query.toLowerCase();

      return patients.filter(
        (p) =>
          p.firstName.toLowerCase().includes(lowerQuery) ||
          p.lastName.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Failed to search cached patients:', error);
      return [];
    }
  }

  // Vital signs caching
  async cacheVitalSigns(vitals: VitalSigns): Promise<void> {
    try {
      const allVitals = await this.getCachedVitalSigns();
      allVitals.push(vitals);
      await AsyncStorage.setItem(STORAGE_KEYS.VITAL_SIGNS, JSON.stringify(allVitals));
    } catch (error) {
      console.error('Failed to cache vital signs:', error);
    }
  }

  async getCachedVitalSigns(): Promise<VitalSigns[]> {
    try {
      const vitals = await AsyncStorage.getItem(STORAGE_KEYS.VITAL_SIGNS);
      return vitals ? JSON.parse(vitals) : [];
    } catch (error) {
      console.error('Failed to get cached vital signs:', error);
      return [];
    }
  }

  async clearVitalSignsCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.VITAL_SIGNS);
    } catch (error) {
      console.error('Failed to clear vital signs cache:', error);
    }
  }

  // Sync management
  async getLastSyncTime(): Promise<number> {
    try {
      const time = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return time ? parseInt(time, 10) : 0;
    } catch (error) {
      console.error('Failed to get last sync time:', error);
      return 0;
    }
  }

  async updateLastSyncTime(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
    } catch (error) {
      console.error('Failed to update sync time:', error);
    }
  }

  // Sync offline queue
  async syncQueue(): Promise<void> {
    try {
      const queue = await this.getQueue();
      const synced: string[] = [];

      for (const item of queue) {
        try {
          await this.syncItem(item);
          synced.push(item.id);
        } catch (error) {
          console.error(`Failed to sync item ${item.id}:`, error);
          // Increment retry count
          item.retryCount++;
          // Remove if too many retries
          if (item.retryCount > 5) {
            synced.push(item.id);
          }
        }
      }

      // Remove synced items
      for (const id of synced) {
        await this.removeFromQueue(id);
      }

      await this.updateLastSyncTime();
    } catch (error) {
      console.error('Failed to sync queue:', error);
    }
  }

  private async syncItem(item: OfflineQueue): Promise<void> {
    switch (item.type) {
      case 'vital-signs':
        await apiService.submitVitalSigns(item.data);
        break;
      case 'patient-update':
        await apiService.updatePatient(item.data.id, item.data);
        break;
      case 'location':
        await apiService.updateAmbulanceLocation(
          item.data.ambulanceId,
          item.data.latitude,
          item.data.longitude
        );
        break;
      case 'message':
        await apiService.sendMessage(
          item.data.recipientId,
          item.data.message,
          item.data.priority
        );
        break;
      case 'status-change':
        await apiService.updateAmbulanceStatus(item.data.ambulanceId, item.data.status);
        break;
      default:
        throw new Error(`Unknown queue item type: ${item.type}`);
    }
  }

  // Storage cleanup
  async cleanup(): Promise<void> {
    try {
      const sixHoursAgo = Date.now() - 6 * 60 * 60 * 1000;
      const vitals = await this.getCachedVitalSigns();

      // Remove old vital signs (older than 6 hours)
      const filtered = vitals.filter((v) => v.timestamp > sixHoursAgo);
      await AsyncStorage.setItem(STORAGE_KEYS.VITAL_SIGNS, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to cleanup storage:', error);
    }
  }

  // Clear all offline data
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.QUEUE,
        STORAGE_KEYS.PATIENTS,
        STORAGE_KEYS.VITAL_SIGNS,
        STORAGE_KEYS.LAST_SYNC,
      ]);
    } catch (error) {
      console.error('Failed to clear all offline data:', error);
    }
  }
}

export const offlineService = new OfflineService();

# Offline Sync Architecture

Complete documentation for offline functionality and data synchronization.

## Overview

The app uses a queue-based system for offline mode that ensures no critical data is lost, even if the paramedic loses connectivity.

## Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    User Action                          │
│         (Submit Vitals, Accept Call, etc.)              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
              ┌──────────────┐
              │   Online?    │
              └──┬───────┬───┘
                 │       │
           YES  │       │  NO
                 ▼       ▼
            ┌────────┐ ┌──────────────┐
            │  API   │ │ Queue + Cache│
            └────┬───┘ └──┬───────────┘
                 │        │
                 │    ┌───┴──┐
            ┌────┴───┐│      │
            ▼        ▼▼      ▼
         ┌──────────────────────┐
         │  Local State Store   │
         │  (Zustand)           │
         └──────────────────────┘
                     │
                     ▼
         ┌──────────────────────┐
         │ Update UI            │
         │ Show Success/Cached   │
         └──────────────────────┘
```

## Offline Queue Structure

```typescript
interface OfflineQueue {
  id: string;
  type: 'vital-signs' | 'patient-update' | 'location' | 'message' | 'status-change';
  data: any;
  timestamp: number;
  retryCount: number;
  synced: boolean;
}
```

## Queue Types

### 1. Vital Signs Queue

```typescript
{
  id: 'vitals_1707254400000',
  type: 'vital-signs',
  data: {
    patientId: 'P123',
    heartRate: 80,
    systolic: 120,
    diastolic: 80,
    respiratoryRate: 16,
    oxygenSaturation: 98,
    temperature: 37.0,
    timestamp: 1707254400000,
  },
  timestamp: 1707254400000,
  retryCount: 0,
  synced: false,
}
```

### 2. Location Queue

```typescript
{
  id: 'location_1707254400000',
  type: 'location',
  data: {
    ambulanceId: 'AMB001',
    latitude: 40.7128,
    longitude: -74.0060,
    accuracy: 10,
    timestamp: 1707254400000,
  },
  timestamp: 1707254400000,
  retryCount: 0,
  synced: false,
}
```

### 3. Message Queue

```typescript
{
  id: 'message_1707254400000',
  type: 'message',
  data: {
    recipientId: 'DISP001',
    message: 'En-route to location',
    priority: 'normal',
    timestamp: 1707254400000,
  },
  timestamp: 1707254400000,
  retryCount: 0,
  synced: false,
}
```

## Caching Strategy

### Local Storage Breakdown

```
AsyncStorage (in MB):
├── User Data (0.5)
│   ├── Profile info
│   └── Tokens
├── Dispatch Calls (1.0)
│   ├── Current calls
│   └── Call history
├── Patients (2.0)
│   ├── Patient info
│   └── Medical history
├── Vital Signs (1.5)
│   ├── Recent vitals
│   └── Historical data
├── Offline Queue (0.5)
│   └── Queued transactions
└── App Config (0.5)
    ├── Settings
    └── Preferences
────────────────────
TOTAL: ~6.0 MB
```

### Cache Invalidation

```typescript
// TTL (Time To Live) for cached data

const CACHE_TTL = {
  PATIENTS: 24 * 60 * 60 * 1000,      // 24 hours
  VITAL_SIGNS: 7 * 24 * 60 * 60 * 1000, // 7 days
  CALLS: 30 * 24 * 60 * 60 * 1000,    // 30 days
  USER_DATA: 30 * 24 * 60 * 60 * 1000, // 30 days
};

// Cleanup old entries on app startup
async function cleanupCache() {
  const now = Date.now();
  const vitals = await offlineService.getCachedVitalSigns();
  
  const filtered = vitals.filter(
    (v) => now - v.timestamp < CACHE_TTL.VITAL_SIGNS
  );
  
  await AsyncStorage.setItem(
    STORAGE_KEYS.VITAL_SIGNS,
    JSON.stringify(filtered)
  );
}
```

## Sync Algorithm

### Online Detection

```typescript
import { useNetInfo } from '@react-native-community/netinfo';

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener((state) => {
    store.setIsOnline(state.isConnected ?? false);
    
    if (state.isConnected) {
      offlineService.syncQueue(); // Trigger sync
    }
  });

  return () => unsubscribe();
}, []);
```

### Sync Queue Process

```typescript
async function syncQueue() {
  const queue = await offlineService.getQueue();
  
  for (const item of queue) {
    try {
      // Attempt to sync item
      await syncItem(item);
      
      // Mark as synced
      await offlineService.removeFromQueue(item.id);
      
      // Update UI
      store.addVitalSigns(item.data); // Or update appropriately
      
    } catch (error) {
      // Increment retry count
      item.retryCount++;
      
      // Remove if exceeded max retries
      if (item.retryCount > MAX_RETRIES) {
        await offlineService.removeFromQueue(item.id);
        await logError(item); // Log for review
      }
    }
  }
  
  await offlineService.updateLastSyncTime();
}
```

### Retry Strategy

```typescript
const MAX_RETRIES = 5;
const RETRY_DELAYS = [
  1000,      // 1 second
  5000,      // 5 seconds
  30000,     // 30 seconds
  2 * 60000, // 2 minutes
  5 * 60000, // 5 minutes
];

async function syncWithRetry(item: OfflineQueue, attempt = 0) {
  try {
    await syncItem(item);
  } catch (error) {
    if (attempt < MAX_RETRIES) {
      const delay = RETRY_DELAYS[attempt];
      
      setTimeout(() => {
        syncWithRetry(item, attempt + 1);
      }, delay);
    } else {
      // Exceeded retries - notify user
      notificationService.sendAlertNotification(
        'Sync Failed',
        'Some data could not be synced. Please try again later.'
      );
    }
  }
}
```

## Conflict Resolution

When syncing offline changes with server updates:

```typescript
async function resolveConflict(
  localData: VitalSigns,
  serverData: VitalSigns
) {
  // Strategy: Server wins (most recent timestamp)
  if (serverData.timestamp > localData.timestamp) {
    return serverData;
  }
  
  // For vital signs: merge if from same patient
  if (localData.patientId === serverData.patientId) {
    return {
      ...serverData,
      patientId: localData.patientId,
      timestamp: Math.max(localData.timestamp, serverData.timestamp),
    };
  }
  
  // Default: keep local version
  return localData;
}
```

## Real-Time Updates

### WebSocket Connection for Sync

```typescript
class RealtimeService {
  private ws: WebSocket | null = null;

  connect() {
    this.ws = new WebSocket('wss://api.emergency5g.local/sync');

    this.ws.onopen = () => {
      console.log('Sync connection opened');
    };

    this.ws
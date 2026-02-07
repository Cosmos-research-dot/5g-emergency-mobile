import { create } from 'zustand';
import type {
  AmbulanceStatus,
  DispatchCall,
  Patient,
  VitalSigns,
  ParamedicUser,
  OfflineQueue,
  AppState,
} from '@types/index';

interface StoreState {
  // Auth
  user: ParamedicUser | null;
  isAuthenticated: boolean;
  setUser: (user: ParamedicUser | null) => void;
  setAuthenticated: (value: boolean) => void;

  // Ambulance & Location
  ambulance: AmbulanceStatus | null;
  setAmbulance: (ambulance: AmbulanceStatus) => void;
  updateLocation: (latitude: number, longitude: number, accuracy: number) => void;

  // Dispatch & Calls
  currentCall: DispatchCall | null;
  dispatchHistory: DispatchCall[];
  setCurrentCall: (call: DispatchCall | null) => void;
  addDispatchCall: (call: DispatchCall) => void;
  updateCallStatus: (callId: string, status: DispatchCall['status']) => void;

  // Patient
  currentPatient: Patient | null;
  setCurrentPatient: (patient: Patient | null) => void;

  // Vital Signs
  vitalSigns: VitalSigns[];
  addVitalSigns: (vitals: VitalSigns) => void;
  getLatestVitals: () => VitalSigns | undefined;

  // Network Status
  isOnline: boolean;
  setIsOnline: (value: boolean) => void;

  // Offline Queue
  offlineQueue: OfflineQueue[];
  addToQueue: (item: OfflineQueue) => void;
  removeFromQueue: (id: string) => void;
  clearQueue: () => void;

  // Tracking
  isTracking: boolean;
  setIsTracking: (value: boolean) => void;

  // Battery
  batteryLevel: number;
  setBatteryLevel: (level: number) => void;

  // Signal Strength
  signalStrength: number;
  setSignalStrength: (strength: number) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  // Auth
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user }),
  setAuthenticated: (value) => set({ isAuthenticated: value }),

  // Ambulance & Location
  ambulance: null,
  setAmbulance: (ambulance) => set({ ambulance }),
  updateLocation: (latitude, longitude, accuracy) =>
    set((state) => {
      if (!state.ambulance) return state;
      return {
        ambulance: {
          ...state.ambulance,
          location: {
            latitude,
            longitude,
            accuracy,
            timestamp: Date.now(),
          },
        },
      };
    }),

  // Dispatch & Calls
  currentCall: null,
  dispatchHistory: [],
  setCurrentCall: (call) => set({ currentCall: call }),
  addDispatchCall: (call) =>
    set((state) => ({
      dispatchHistory: [call, ...state.dispatchHistory],
    })),
  updateCallStatus: (callId, status) =>
    set((state) => {
      const updated = state.dispatchHistory.map((call) =>
        call.id === callId ? { ...call, status } : call
      );
      const currentUpdated =
        state.currentCall?.id === callId
          ? { ...state.currentCall, status }
          : state.currentCall;
      return {
        dispatchHistory: updated,
        currentCall: currentUpdated,
      };
    }),

  // Patient
  currentPatient: null,
  setCurrentPatient: (patient) => set({ currentPatient: patient }),

  // Vital Signs
  vitalSigns: [],
  addVitalSigns: (vitals) =>
    set((state) => ({
      vitalSigns: [vitals, ...state.vitalSigns],
    })),
  getLatestVitals: () => {
    const state = get();
    return state.vitalSigns[0];
  },

  // Network Status
  isOnline: true,
  setIsOnline: (value) => set({ isOnline: value }),

  // Offline Queue
  offlineQueue: [],
  addToQueue: (item) =>
    set((state) => ({
      offlineQueue: [item, ...state.offlineQueue],
    })),
  removeFromQueue: (id) =>
    set((state) => ({
      offlineQueue: state.offlineQueue.filter((item) => item.id !== id),
    })),
  clearQueue: () => set({ offlineQueue: [] }),

  // Tracking
  isTracking: false,
  setIsTracking: (value) => set({ isTracking: value }),

  // Battery
  batteryLevel: 100,
  setBatteryLevel: (level) => set({ batteryLevel: level }),

  // Signal Strength
  signalStrength: 4,
  setSignalStrength: (strength) => set({ signalStrength: strength }),
}));

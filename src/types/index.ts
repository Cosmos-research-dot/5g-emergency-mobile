// Ambulance and Paramedic Types
export interface ParamedicUser {
  id: string;
  firstName: string;
  lastName: string;
  badge: string;
  license: string;
  credentials: string[];
  phone: string;
  email: string;
  stationId: string;
}

export interface AmbulanceStatus {
  id: string;
  callSign: string;
  status: 'available' | 'en-route' | 'on-scene' | 'transporting' | 'at-hospital' | 'returning' | 'maintenance';
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
  };
  crew: ParamedicUser[];
  currentPatientId?: string;
  destination?: {
    name: string;
    latitude: number;
    longitude: number;
    type: 'incident' | 'hospital';
  };
  eta?: number;
  batteryLevel: number;
  signalStrength: number;
}

// Dispatch Types
export interface DispatchCall {
  id: string;
  timestamp: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  type: 'medical' | 'trauma' | 'cardiac' | 'respiratory' | 'mental-health' | 'other';
  location: {
    address: string;
    latitude: number;
    longitude: number;
    details?: string;
  };
  description: string;
  patientInfo?: {
    age: string;
    gender: string;
    preExistingConditions?: string[];
  };
  assignedAmbulance?: string;
  status: 'pending' | 'assigned' | 'en-route' | 'on-scene' | 'in-transit' | 'complete' | 'cancelled';
  notes?: string;
  hazards?: string[];
}

// Patient Types
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F' | 'Other';
  phone: string;
  medicalHistory: string[];
  allergies: string[];
  currentMedications: Medication[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  insuranceInfo?: {
    provider: string;
    memberId: string;
  };
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  reason: string;
}

// Vital Signs Types
export interface VitalSigns {
  id: string;
  patientId: string;
  timestamp: number;
  heartRate: number;
  systolic: number;
  diastolic: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  temperature: number;
  bloodGlucose?: number;
  painLevel?: number;
  consciousness: 'alert' | 'verbal' | 'pain' | 'unresponsive';
  capillaryRefill?: number;
  skinColor: 'normal' | 'pale' | 'flushed' | 'cyanotic' | 'mottled';
  notes?: string;
  ecgReadings?: number[];
}

// Patient Care Record Types
export interface PatientCareRecord {
  id: string;
  callId: string;
  patientId: string;
  ambulanceId: string;
  paramedics: ParamedicUser[];
  startTime: number;
  endTime?: number;
  initialAssessment: string;
  interventions: Intervention[];
  vitalSigns: VitalSigns[];
  medications: AdministeredMedication[];
  notes: string;
  destination: {
    hospitalId: string;
    hospitalName: string;
    reason: string;
  };
  handoffSignature?: string;
  receivingNurse?: string;
}

export interface Intervention {
  type: string;
  timestamp: number;
  description: string;
  result: 'success' | 'partial' | 'failed';
  notes?: string;
}

export interface AdministeredMedication {
  medication: string;
  dosage: string;
  route: 'IV' | 'IM' | 'PO' | 'IN' | 'IO' | 'other';
  timestamp: number;
  administeredBy: string;
  indication: string;
  response?: string;
}

// Navigation Types
export interface Route {
  id: string;
  startLocation: Location;
  endLocation: Location;
  distance: number;
  duration: number;
  steps: RouteStep[];
  polyline: string;
  hazards?: string[];
  trafficCondition: 'clear' | 'moderate' | 'heavy' | 'severe';
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  name?: string;
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  location: Location;
}

// Hospital Types
export interface Hospital {
  id: string;
  name: string;
  location: Location;
  phone: string;
  type: 'trauma-center' | 'general' | 'specialty' | 'urgent-care';
  bedAvailability: {
    trauma: number;
    cardiac: number;
    pediatric: number;
    general: number;
  };
  specialties: string[];
  distance?: number;
  eta?: number;
}

// Communication Types
export interface RadioMessage {
  id: string;
  from: string;
  to: string;
  timestamp: number;
  message: string;
  type: 'dispatch' | 'unit' | 'hospital' | 'ack';
  priority: 'normal' | 'urgent' | 'emergency';
}

// Authentication Types
export interface AuthContext {
  user: ParamedicUser | null;
  isLoading: boolean;
  isSignout: boolean;
  signIn: (badge: string, password: string, biometric?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  register: (userData: Partial<ParamedicUser>, password: string) => Promise<void>;
  signUp?: (userData: Partial<ParamedicUser>, password: string) => Promise<void>;
}

// Offline Sync Types
export interface OfflineQueue {
  id: string;
  type: 'vital-signs' | 'patient-update' | 'location' | 'message' | 'status-change';
  data: any;
  timestamp: number;
  retryCount: number;
  synced: boolean;
}

// App State Types
export interface AppState {
  ambulance: AmbulanceStatus | null;
  currentCall: DispatchCall | null;
  currentPatient: Patient | null;
  isOnline: boolean;
  isTracking: boolean;
  offlineQueue: OfflineQueue[];
}

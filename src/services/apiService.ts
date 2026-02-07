import { authService } from './authService';
import type {
  DispatchCall,
  Patient,
  VitalSigns,
  Hospital,
  AmbulanceStatus,
  PatientCareRecord,
} from '@types/index';

const API_BASE_URL = 'https://api.emergency5g.local';
const TIMEOUT = 10000;

class APIService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await authService.getAuthToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, sign out
          await authService.signOut();
          throw new Error('Unauthorized');
        }
        throw new Error(`API Error: ${response.status}`);
      }

      return response.json() as Promise<T>;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // Dispatch API
  async getDispatchCalls(): Promise<DispatchCall[]> {
    return this.request('/dispatch/calls');
  }

  async acceptDispatch(callId: string): Promise<void> {
    await this.request(`/dispatch/${callId}/accept`, {
      method: 'POST',
    });
  }

  async rejectDispatch(callId: string, reason: string): Promise<void> {
    await this.request(`/dispatch/${callId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async updateDispatchStatus(
    callId: string,
    status: DispatchCall['status']
  ): Promise<void> {
    await this.request(`/dispatch/${callId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async getCallDetails(callId: string): Promise<DispatchCall> {
    return this.request(`/dispatch/${callId}`);
  }

  // Patient API
  async getPatient(patientId: string): Promise<Patient> {
    return this.request(`/patients/${patientId}`);
  }

  async searchPatients(query: string): Promise<Patient[]> {
    return this.request(`/patients/search?q=${encodeURIComponent(query)}`);
  }

  async createPatient(patientData: Partial<Patient>): Promise<Patient> {
    return this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  }

  async updatePatient(patientId: string, patientData: Partial<Patient>): Promise<Patient> {
    return this.request(`/patients/${patientId}`, {
      method: 'PUT',
      body: JSON.stringify(patientData),
    });
  }

  // Vital Signs API
  async submitVitalSigns(vitals: VitalSigns): Promise<VitalSigns> {
    return this.request('/vitals', {
      method: 'POST',
      body: JSON.stringify(vitals),
    });
  }

  async getPatientVitals(patientId: string): Promise<VitalSigns[]> {
    return this.request(`/patients/${patientId}/vitals`);
  }

  // Ambulance API
  async updateAmbulanceStatus(ambulanceId: string, status: AmbulanceStatus): Promise<void> {
    await this.request(`/ambulances/${ambulanceId}`, {
      method: 'PUT',
      body: JSON.stringify(status),
    });
  }

  async updateAmbulanceLocation(
    ambulanceId: string,
    latitude: number,
    longitude: number
  ): Promise<void> {
    await this.request(`/ambulances/${ambulanceId}/location`, {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, timestamp: Date.now() }),
    });
  }

  async getAmbulanceInfo(ambulanceId: string): Promise<AmbulanceStatus> {
    return this.request(`/ambulances/${ambulanceId}`);
  }

  // Hospital API
  async getNearbyHospitals(latitude: number, longitude: number, radius: number = 50): Promise<Hospital[]> {
    return this.request(
      `/hospitals/nearby?lat=${latitude}&lon=${longitude}&radius=${radius}`
    );
  }

  async getHospitalDetails(hospitalId: string): Promise<Hospital> {
    return this.request(`/hospitals/${hospitalId}`);
  }

  async updateHospitalBedAvailability(hospitalId: string, beds: any): Promise<void> {
    await this.request(`/hospitals/${hospitalId}/beds`, {
      method: 'PUT',
      body: JSON.stringify(beds),
    });
  }

  // Patient Care Record API
  async createPatientCareRecord(record: Partial<PatientCareRecord>): Promise<PatientCareRecord> {
    return this.request('/care-records', {
      method: 'POST',
      body: JSON.stringify(record),
    });
  }

  async updatePatientCareRecord(
    recordId: string,
    record: Partial<PatientCareRecord>
  ): Promise<PatientCareRecord> {
    return this.request(`/care-records/${recordId}`, {
      method: 'PUT',
      body: JSON.stringify(record),
    });
  }

  async submitPatientCareRecord(recordId: string): Promise<void> {
    await this.request(`/care-records/${recordId}/submit`, {
      method: 'POST',
    });
  }

  // Communication API
  async sendMessage(recipientId: string, message: string, priority: string = 'normal'): Promise<void> {
    await this.request('/messages', {
      method: 'POST',
      body: JSON.stringify({
        recipientId,
        message,
        priority,
        timestamp: Date.now(),
      }),
    });
  }

  async requestHospitalConsultation(hospitalId: string, callDetails: any): Promise<void> {
    await this.request(`/hospitals/${hospitalId}/consultation`, {
      method: 'POST',
      body: JSON.stringify(callDetails),
    });
  }

  // Navigation API
  async getRoute(startLat: number, startLon: number, endLat: number, endLon: number): Promise<any> {
    return this.request(
      `/routing?start=${startLat},${startLon}&end=${endLat},${endLon}`
    );
  }

  async updateRoute(callId: string, hospitalId: string): Promise<any> {
    return this.request(`/dispatch/${callId}/reroute`, {
      method: 'POST',
      body: JSON.stringify({ hospitalId }),
    });
  }

  // Analytics API
  async submitAnalytics(data: any): Promise<void> {
    await this.request('/analytics', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      await this.request('/health');
      return true;
    } catch {
      return false;
    }
  }
}

export const apiService = new APIService();

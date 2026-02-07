# API Integration Guide

Complete reference for integrating the app with the backend API.

## Backend Requirements

### API Server Setup

- **Framework**: Node.js (Express), Python (FastAPI), or Go (Gin)
- **Database**: PostgreSQL (recommended) or MongoDB
- **Auth**: JWT with refresh tokens
- **Real-time**: WebSocket or Server-Sent Events (SSE)
- **Message Queue**: Redis or RabbitMQ for async operations

## Authentication Flow

```
┌─────────┐                              ┌────────┐
│  Client │                              │ Server │
└────┬────┘                              └───┬────┘
     │                                       │
     │ POST /auth/signin                     │
     │ { badge, password }                   │
     ├──────────────────────────────────────►│
     │                                       │
     │                          Validate     │
     │                          Generate JWT │
     │                                       │
     │ { user, token, refreshToken }         │
     │◄──────────────────────────────────────┤
     │                                       │
     │ Store tokens securely                 │
     │ (SecureStore, SessionStorage)         │
     │                                       │
     │ Attach token to requests              │
     │ Authorization: Bearer <token>         │
     │                                       │
```

### Implementation

```typescript
// src/services/authService.ts

async signIn(badge: string, password: string): Promise<ParamedicUser> {
  const response = await fetch('https://api.emergency5g.local/auth/signin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ badge, password }),
  });

  if (!response.ok) throw new Error('Auth failed');

  const { user, token, refreshToken } = await response.json();

  // Store securely
  await SecureStore.setItemAsync('token', token);
  await SecureStore.setItemAsync('refreshToken', refreshToken);
  await AsyncStorage.setItem('user', JSON.stringify(user));

  return user;
}

// Token refresh
async refreshAccessToken(): Promise<string> {
  const refreshToken = await SecureStore.getItemAsync('refreshToken');
  
  const response = await fetch('https://api.emergency5g.local/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    // Token expired - require re-login
    await signOut();
    throw new Error('Session expired');
  }

  const { token } = await response.json();
  await SecureStore.setItemAsync('token', token);
  return token;
}
```

## Dispatch API

### Get Pending Calls

```
GET /dispatch/calls
Authorization: Bearer <token>
?limit=10&offset=0&priority=critical,high

Response:
{
  "calls": [
    {
      "id": "CALL001",
      "timestamp": 1707254400000,
      "priority": "critical",
      "type": "cardiac",
      "location": {
        "address": "123 Main St, City, State 12345",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "details": "Apartment 3B, blue door"
      },
      "description": "Chest pain, difficulty breathing",
      "patientInfo": {
        "age": "65",
        "gender": "M",
        "preExistingConditions": ["hypertension", "diabetes"]
      },
      "status": "pending",
      "hazards": ["dog on premises"]
    }
  ],
  "total": 5,
  "limit": 10,
  "offset": 0
}
```

### Accept Dispatch

```
POST /dispatch/{callId}/accept
Authorization: Bearer <token>
Content-Type: application/json

{
  "ambulanceId": "AMB001",
  "paramedicIds": ["P001", "P002"],
  "estimatedArrival": 8
}

Response:
{
  "callId": "CALL001",
  "status": "assigned",
  "ambulanceAssigned": "AMB001",
  "patientDetails": {
    "id": "PAT001",
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1961-03-15",
    "allergies": ["Penicillin"],
    "medicalHistory": ["MI 2020", "Hypertension"]
  }
}
```

### Update Call Status

```
PUT /dispatch/{callId}/status
Authorization: Bearer <token>

{
  "status": "on-scene",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "timestamp": 1707254420000
}

Response: { success: true }
```

## Patient API

### Get Patient Details

```
GET /patients/{patientId}
Authorization: Bearer <token>

Response:
{
  "id": "PAT001",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1961-03-15",
  "gender": "M",
  "phone": "555-0123",
  "medicalHistory": [
    "Myocardial infarction (2020)",
    "Hypertension",
    "Type 2 diabetes"
  ],
  "allergies": [
    { "allergen": "Penicillin", "reaction": "Anaphylaxis" },
    { "allergen": "NSAIDs", "reaction": "GI bleeding" }
  ],
  "currentMedications": [
    {
      "name": "Lisinopril",
      "dosage": "10mg",
      "frequency": "Daily",
      "reason": "Hypertension"
    },
    {
      "name": "Metformin",
      "dosage": "500mg",
      "frequency": "Twice daily",
      "reason": "Diabetes"
    }
  ],
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "555-0124",
    "relationship": "Spouse"
  }
}
```

### Submit Vital Signs

```
POST /vitals
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "PAT001",
  "timestamp": 1707254420000,
  "heartRate": 88,
  "systolic": 135,
  "diastolic": 85,
  "respiratoryRate": 18,
  "oxygenSaturation": 96,
  "temperature": 37.2,
  "consciousness": "alert",
  "painLevel": 7,
  "skinColor": "pale",
  "notes": "Patient reports chest pain radiating to left arm"
}

Response:
{
  "id": "VIT001",
  "patientId": "PAT001",
  "timestamp": 1707254420000,
  "status": "recorded"
}
```

### Get Vital Signs History

```
GET /patients/{patientId}/vitals
Authorization: Bearer <token>
?limit=50&offset=0&from=1707168000000&to=1707254400000

Response:
{
  "vitals": [
    {
      "id": "VIT001",
      "timestamp": 1707254420000,
      "heartRate": 88,
      "systolic": 135,
      "diastolic": 85,
      "respiratoryRate": 18,
      "oxygenSaturation": 96,
      "temperature": 37.2
    }
  ],
  "total": 1,
  "limit": 50,
  "offset": 0
}
```

## Hospital API

### Get Nearby Hospitals

```
GET /hospitals/nearby
Authorization: Bearer <token>
?lat=40.7128&lon=-74.0060&radius=50&bedType=trauma

Response:
{
  "hospitals": [
    {
      "id": "HOSP001",
      "name": "Emergency Medical Center",
      "location": {
        "address": "456 Medical Dr, City, State 12345",
        "latitude": 40.7150,
        "longitude": -74.0080,
        "distance": 2.5
      },
      "phone": "555-0100",
      "type": "trauma-center",
      "bedAvailability": {
        "trauma": 3,
        "cardiac": 2,
        "pediatric": 5,
        "general": 8
      },
      "specialties":
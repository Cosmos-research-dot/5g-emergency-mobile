# 5G Emergency Response Network - Paramedic Mobile App

A comprehensive React Native mobile application for paramedics with real-time dispatch, offline mode, vital signs tracking, and GPS navigation for the 5G emergency response network.

## Features

### Core Paramedic Features
- **Ambulance Status Dashboard** - Real-time location, current patient, and ETA
- **Dispatch Notifications** - Accept/reject calls with one tap
- **Patient Vital Signs** - Input and track vital signs (HR, BP, O2, temp, RR)
- **Real-time GPS Tracking** - Location updates every 5 seconds
- **Turn-by-turn Navigation** - Integrated with maps for navigation to scenes
- **Communication** - Radio/text with dispatch center and hospitals
- **Voice Alerts** - Audio notifications for critical events

### Real-Time Dispatch System
- Push notifications for new dispatch calls
- Accept/reject dispatch with reason tracking
- Status updates (en-route, on-scene, transporting, etc.)
- Hospital communication (video consultation mockup)
- ETA calculation and updates
- Hospital change requests

### Patient Management
- Comprehensive patient information display
- Medical history and allergies
- Current medications list
- Vital signs history with timestamps
- Notes and observations
- Photo/document attachment capability
- Patient consent signature capture

### Offline Mode
- Queue dispatch messages while offline
- Sync vital signs when reconnected
- Cached patient data search
- Automatic sync on reconnection
- Offline patient database

### Security & Privacy
- Biometric login (fingerprint/face)
- Session management with auto-logout
- Encrypted data storage (patient info)
- HIPAA-compliant logging
- Screenshot blocking
- Automatic data deletion on logout

### Performance & Battery
- Battery-efficient GPS tracking
- Low data usage with compression
- Adaptive quality (video on 4G)
- Smart caching strategy
- Lazy loading of screens
- Lightweight bundle size

## Project Structure

```
5g-emergency-mobile/
├── App.tsx                   # Main app entry point
├── app.json                  # Expo configuration
├── tsconfig.json            # TypeScript config
├── package.json             # Dependencies
├── src/
│   ├── screens/             # App screens
│   │   ├── ParamedicDashboard.tsx
│   │   ├── VitalsInputScreen.tsx
│   │   ├── NavigationScreen.tsx
│   │   ├── PatientInfoScreen.tsx
│   │   ├── DispatchHistoryScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── LoginScreen.tsx
│   ├── components/          # Reusable components
│   │   ├── VitalSignsInput.tsx
│   │   ├── DispatchCallCard.tsx
│   │   └── ...
│   ├── services/            # Business logic
│   │   ├── authService.ts
│   │   ├── apiService.ts
│   │   ├── locationService.ts
│   │   ├── notificationService.ts
│   │   └── offlineService.ts
│   ├── context/             # State management
│   │   └── store.ts         # Zustand store
│   ├── hooks/               # Custom React hooks
│   │   └── useLocation.ts
│   ├── types/               # TypeScript definitions
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   └── helpers.ts
│   └── navigation/          # Navigation setup
│       └── MainNavigator.tsx
├── assets/                  # Images and icons
├── __tests__/              # Test files
└── docs/                   # Documentation
```

## Tech Stack

- **React Native** + **Expo** - Cross-platform development
- **TypeScript** - Type safety
- **Zustand** - State management
- **Axios** - HTTP client
- **expo-location** - GPS tracking
- **expo-notifications** - Push notifications
- **@react-native-async-storage/async-storage** - Local storage
- **react-native-maps** - Navigation maps
- **expo-secure-store** - Encrypted storage
- **Jest + Detox** - Testing

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS: Xcode and simulator or physical device
- Android: Android Studio and emulator or physical device

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/5g-emergency-mobile.git
cd 5g-emergency-mobile

# Install dependencies
npm install

# Configure Expo
expo login
```

### Configuration

1. **Firebase Setup** (for push notifications):
   ```bash
   # Update app.json with your Firebase config
   # Or use environment variables
   export FIREBASE_API_KEY=your_key
   export FIREBASE_PROJECT_ID=your_project
   ```

2. **API Configuration**:
   - Update `API_BASE_URL` in `src/services/apiService.ts`
   - Configure auth endpoints
   - Set up WebSocket for real-time updates

### Running the App

```bash
# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on physical device
expo start --tunnel  # Use tunnel for physical devices

# Run on web (limited features)
npm run web
```

## API Integration

### Expected Backend Endpoints

```
Authentication:
POST   /auth/signin              - User login
POST   /auth/logout             - User logout
POST   /auth/verify             - Verify token
GET    /auth/user               - Get current user

Dispatch:
GET    /dispatch/calls          - Get pending calls
POST   /dispatch/{id}/accept    - Accept call
POST   /dispatch/{id}/reject    - Reject call
PUT    /dispatch/{id}/status    - Update call status
GET    /dispatch/{id}           - Get call details

Patients:
GET    /patients/{id}           - Get patient info
GET    /patients/search         - Search patients
POST   /patients                - Create patient
PUT    /patients/{id}           - Update patient
GET    /patients/{id}/vitals    - Get patient vitals

Vital Signs:
POST   /vitals                  - Submit vital signs
GET    /patients/{id}/vitals    - Get vital signs history

Ambulances:
GET    /ambulances/{id}         - Get ambulance status
PUT    /ambulances/{id}         - Update status
POST   /ambulances/{id}/location - Update location

Hospitals:
GET    /hospitals/nearby        - Get nearby hospitals
GET    /hospitals/{id}          - Get hospital details
PUT    /hospitals/{id}/beds     - Update bed availability
```

## Testing

### Unit Tests
```bash
npm test
```

### E2E Tests (Detox)
```bash
# Build for testing
detox build-framework-cache
detox build-app --configuration ios.sim.debug

# Run tests
detox test --configuration ios.sim.debug
```

### Test Coverage
```bash
npm test -- --coverage
```

## Deployment

### iOS App Store

```bash
# Build production app
eas build --platform ios --auto-submit

# Or manual build
expo build:ios
```

### Android Play Store

```bash
# Build production APK/AAB
eas build --platform android --auto-submit

# Or manual build
expo build:android
```

## Security Best Practices

1. **Data Encryption**
   - All patient data encrypted in transit (HTTPS)
   - Sensitive data encrypted at rest (SecureStore)
   - Screen content protection enabled

2. **Authentication**
   - Biometric auth with fallback
   - Token refresh mechanism
   - Auto-logout after 15 minutes

3. **Network Security**
   - Certificate pinning (in production)
   - Request signing
   - Data compression

4. **Logging & Monitoring**
   - HIPAA-compliant audit logs
   - Error tracking (Sentry)
   - Performance monitoring

## Offline Sync Architecture

```
Local Queue (AsyncStorage)
    ↓
    ├─→ If Online: Send to API immediately
    │
    └─→ If Offline: Queue for sync
            ↓
        Cache in Local Storage
        (VitalSigns, Patients, Messages)
            ↓
        On Network Reconnect:
        Sync queue → API → Update local data
```

## Performance Optimization

- **Code Splitting**: Lazy load screens
- **Bundle Size**: ~25 MB for iOS, ~30 MB for Android
- **Battery**: GPS update every 5-10 seconds while active
- **Data**: Compress API responses, cache aggressively
- **Memory**: Pagination for large lists

## Troubleshooting

### Common Issues

1. **Location permission denied**
   - Grant location permission in phone settings
   - Ensure foreground and background permissions are set

2. **Push notifications not working**
   - Check Firebase credentials in app.json
   - Enable notifications in phone settings
   -
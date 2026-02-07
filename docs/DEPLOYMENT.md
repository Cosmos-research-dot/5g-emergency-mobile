# Deployment Guide - 5G Emergency Paramedic App

Complete guide for deploying the app to iOS App Store and Android Play Store.

## Pre-Deployment Checklist

- [ ] Version number updated in `app.json` and `package.json`
- [ ] All tests passing locally
- [ ] Code reviewed and merged to main branch
- [ ] API endpoints configured for production
- [ ] Firebase credentials updated
- [ ] Privacy policy and terms of service prepared
- [ ] App screenshots prepared (5 per platform)
- [ ] App icon and splash screen finalized

## iOS App Store Deployment

### 1. Setup Apple Developer Account

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Apple/Expo
eas login
```

### 2. Create App on App Store Connect

- Go to [App Store Connect](https://appstoreconnect.apple.com)
- Click "My Apps"
- Create new app
- Bundle ID: `com.emergency5g.paramedic`
- Name: "5G Emergency Paramedic"
- Primary language: English
- Category: Medical

### 3. Configure EAS Build

```bash
eas build:configure

# Select iOS
# Answer prompts for build configuration
```

### 4. Build for App Store

```bash
# Build and auto-submit
eas build --platform ios --auto-submit

# Or build only
eas build --platform ios
```

### 5. Submit to App Store

```bash
# After build completes
eas submit --platform ios

# Or use App Store Connect manually to submit the build
```

### 6. App Store Review

Expected timeline: 1-3 days
Focus areas:
- Privacy policy must cover patient data handling
- Location tracking disclosure
- HIPAA compliance statement
- Emergency-only functionality description

### 7. Release

Once approved, submit for release in App Store Connect.

## Android Play Store Deployment

### 1. Setup Google Play Account

```bash
# Create service account for Play Store

# Go to Google Play Console
# Create app with package ID: com.emergency5g.paramedic
```

### 2. Generate Signing Key

```bash
# EAS will handle this automatically
# Or manually:
keytool -genkey -v -keystore ~/5g-emergency.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias 5g-paramedic
```

### 3. Configure EAS Build

```bash
eas build:configure

# Select Android
# Choose managed keystore or use your own
```

### 4. Build for Play Store

```bash
# Build AAB (recommended) for Play Store
eas build --platform android --auto-submit

# Or build APK
eas build --platform android --make-app-bundle false
```

### 5. Submit to Play Store

```bash
eas submit --platform android
```

Or manually:
- Go to [Google Play Console](https://play.google.com/console)
- Select app
- Create release
- Upload AAB
- Add store listing details
- Complete content rating questionnaire
- Review privacy policy

### 6. Play Store Review

Expected timeline: 1-2 hours (usually faster than iOS)

### 7. Release

Set availability to "Rollout to production"

## Internal Testing Before Submission

### 1. iOS TestFlight

```bash
# Build and submit to TestFlight
eas build --platform ios --auto-submit

# Invite testers in App Store Connect
```

### 2. Android Internal Testing

```bash
# Build and upload to internal testing track
eas build --platform android

# Upload to Play Console internal testing
```

### 3. Test on Real Devices

Minimum testing devices:
- iOS: iPhone 12 (A14) and iPhone 14 Pro
- Android: Pixel 4 (Android 12) and Pixel 6 (Android 13)

Test scenarios:
```
1. Installation and first launch
2. User login with badge/password
3. Receive dispatch notification
4. Accept/reject dispatch
5. Record vital signs
6. Navigate to incident location
7. Toggle offline mode
8. Verify data caching and sync
9. Biometric login
10. Complete flow: Dispatch → Navigation → Vitals → History
```

## Post-Deployment Monitoring

### Analytics Setup

```typescript
// Track events
analytics.track('dispatch_accepted', {
  callId: id,
  priority: call.priority,
  timestamp: Date.now(),
});
```

### Crash Reporting

```bash
# Integrate Sentry for error tracking
npm install @sentry/react-native

# Configure in App.tsx
Sentry.init({
  dsn: 'YOUR_SENTRY_DSN',
  environment: 'production',
});
```

### Performance Monitoring

- Monitor app startup time (target: < 3s)
- GPS battery drain (target: < 5% per hour)
- Network usage (target: < 10 MB per hour)
- Memory usage (target: < 150 MB)

## Version Management

### Semantic Versioning

```json
{
  "version": "MAJOR.MINOR.PATCH"
}
```

- MAJOR: Breaking changes (e.g., API restructure)
- MINOR: New features (e.g., new screens)
- PATCH: Bug fixes (e.g., crash fixes)

### Release Notes Template

```
## Version 1.0.1 - 2026-02-07

### New Features
- Added patient photo capture
- Improved offline sync reliability

### Bug Fixes
- Fixed location permissions on iOS 17
- Fixed vital signs validation

### Performance
- Reduced app startup time by 20%
- Optimized battery usage for GPS tracking

### Security
- Updated biometric authentication
- Enhanced data encryption
```

## Configuration Management

### Environment Variables

```bash
# .env.production
API_BASE_URL=https://api.emergency5g.com
FIREBASE_PROJECT_ID=5g-emergency-prod
LOG_LEVEL=error
```

### Feature Flags

```typescript
const FEATURES = {
  ENABLE_VIDEO_CONSULTATION: true,
  ENABLE_PHOTO_UPLOAD: false,
  ENABLE_VOICE_NOTES: true,
  API_TIMEOUT_MS: 10000,
};
```

## Rollback Procedure

If critical issue found post-release:

```bash
# 1. Revert to previous version
git revert <commit-hash>

# 2. Build and test
npm run test:e2e

# 3. Build and submit
eas build --platform ios --auto-submit
eas build --platform android --auto-submit

# 4. Notify users via in-app messaging
```

## Continuous Deployment Setup

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build iOS
        run: eas build --platform ios --auto-submit
      - name: Build Android
        run: eas build --platform android --auto-submit
```

## Support and Maintenance

### Minimum Requirements

After deployment, maintain:
- Monthly security updates
- Quarterly feature updates
- 24/7 crash monitoring
- Daily health checks
- Weekly performance reviews

### User Support

- In-app help system
- Support email: support@emergency5g.com
- Hotline: 1-800-EMERGENCY
- Status page: status.emergency5g.com

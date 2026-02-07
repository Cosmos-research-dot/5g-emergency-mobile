# Quick Start Guide - 5G Emergency Paramedic App

Get the app running in 5 minutes!

## 1️⃣ Install Dependencies

```bash
npm install
```

## 2️⃣ Start Development Server

```bash
# Terminal 1: Start Expo server
npm start

# Then in the terminal output:
# Press 'a' for Android
# Press 'i' for iOS
# Press 'w' for Web
```

## 3️⃣ Run on Device/Emulator

### iOS Simulator
```bash
npm run ios
```

### Android Emulator
```bash
# First, start Android emulator from Android Studio

npm run android
```

### Physical Device
```bash
# Show QR code in terminal
npm start

# Scan with:
# - iOS: Camera app or Expo Go app
# - Android: Expo Go app
```

## 4️⃣ Login

Use any badge and password (backend will validate):

```
Badge: DEMO001
Password: demo123
```

## 5️⃣ Explore Features

### Dashboard
- View pending dispatch calls
- See ambulance status
- Monitor battery & signal

### Vital Signs
- Tap "Record Vitals"
- Enter patient measurements
- Submit (offline or online)

### Navigation
- Tap "Navigate"
- See distance to incident
- View ETA

### Offline Mode
- Turn off network in phone settings
- Actions queue automatically
- Syncs when online again

## 📝 Configuration

### Environment Variables

Create `.env.local`:

```env
API_BASE_URL=http://localhost:3000
FIREBASE_PROJECT_ID=your_project
```

### Mock Backend (Optional)

```bash
# Terminal 2: Start mock API
npm install -g json-server
json-server --watch docs/mock-db.json --port 3000
```

## 🧪 Run Tests

```bash
# Unit tests
npm test

# With coverage
npm test:coverage

# Watch mode
npm test:watch

# E2E tests (requires build)
npm run test:e2e:build
npm run test:e2e
```

## 📱 Build for Production

```bash
# iOS for App Store
npm run build:ios

# Android for Play Store
npm run build:android
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 8081
lsof -i :8081
kill -9 <PID>

# Or change port
expo start --port 3000
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### iOS Simulator Issues
```bash
# Reset simulator
xcrun simctl erase all
open -a Simulator
```

### Android Emulator Won't Start
```bash
# Wipe data
emulator -avd Pixel_4_API_31 -wipe-data

# Check ANDROID_HOME
echo $ANDROID_HOME
```

## 📚 Documentation

- **Full Setup**: Read [SETUP.md](docs/SETUP.md)
- **Deployment**: Read [DEPLOYMENT.md](docs/DEPLOYMENT.md)  
- **API Reference**: Read [API_INTEGRATION.md](docs/API_INTEGRATION.md)
- **Testing Guide**: Read [TESTING.md](docs/TESTING.md)
- **Offline Architecture**: Read [OFFLINE_SYNC.md](docs/OFFLINE_SYNC.md)

## 🎯 Next Steps

1. ✅ Run the app locally
2. ✅ Login and explore features
3. ✅ Review code structure
4. ✅ Integrate with your backend API
5. ✅ Run tests
6. ✅ Deploy to App Store/Play Store

## 💡 Pro Tips

### Enable Logging
```typescript
// In App.tsx
import { enableDebugLogging } from './src/utils/debug';
enableDebugLogging(true);
```

### Use Mock Notifications
```bash
# Send test notification to device
expo send:notifications --to <expo_device_id>
```

### Performance Profiling
```typescript
// Monitor performance
console.time('operation');
// ... code ...
console.timeEnd('operation');
```

### Debug Redux State
```typescript
// View Zustand state in real-time
import { useStore } from '@context/store';

// In any component:
const state = useStore();
console.log(state);
```

## 📞 Support

- **Issues**: Check [GitHub Issues](https://github.com/yourusername/5g-emergency-mobile/issues)
- **Discussions**: Visit [GitHub Discussions](https://github.com/yourusername/5g-emergency-mobile/discussions)
- **Docs**: Read [README.md](README.md)

---

**Ready to save lives?** 🚑 Build and deploy! 🚀

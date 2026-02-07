# Setup Guide - 5G Emergency Paramedic App

Complete setup instructions for developers and deployers.

## Prerequisites

### System Requirements

- **Node.js**: 16.x or higher
- **npm**: 8.x or higher (or yarn 1.22+)
- **RAM**: 8 GB minimum (16 GB recommended)
- **Disk Space**: 30 GB free (for Android SDK + iOS tools)

### Platform-Specific Requirements

#### macOS (for iOS development)

- **Xcode**: 14.0 or higher
- **macOS**: 12.0 or higher
- **CocoaPods**: For iOS dependencies

```bash
# Install Xcode Command Line Tools
xcode-select --install

# Install CocoaPods
sudo gem install cocoapods

# Install HomeBrew (if not already)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Install Expo CLI globally
npm install -g expo-cli eas-cli
```

#### Windows (for Android development)

- **JDK**: OpenJDK 11 or higher
- **Android Studio**: Latest version
- **Android SDK**: API 31+ (minimum)

```bash
# Install Node.js from https://nodejs.org

# Install Expo CLI globally
npm install -g expo-cli eas-cli

# Setup Android SDK
# Use Android Studio SDK Manager
```

#### Linux (Ubuntu/Debian)

```bash
# Update system
sudo apt update && sudo apt upgrade

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install build tools
sudo apt install -y build-essential curl git

# Install Android Studio (optional)
# Download from: https://developer.android.com/studio

# Install Expo CLI
npm install -g expo-cli eas-cli
```

## Project Setup

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/5g-emergency-mobile.git
cd 5g-emergency-mobile
```

### 2. Install Dependencies

```bash
# Install npm packages
npm install

# Verify installation
npm list | head -20
```

### 3. Configure Environment

```bash
# Create environment file
cp .env.example .env.local

# Edit with your configuration
nano .env.local
```

Environment variables:

```env
# API Configuration
API_BASE_URL=https://api.emergency5g.local
API_TIMEOUT=10000

# Firebase Configuration
FIREBASE_API_KEY=your_api_key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# App Configuration
APP_ENV=development
LOG_LEVEL=debug
ENABLE_LOGGING=true

# Feature Flags
ENABLE_OFFLINE_MODE=true
ENABLE_BIOMETRIC_LOGIN=true
ENABLE_VOICE_ALERTS=true
```

### 4. Setup Expo

```bash
# Login to Expo
expo login

# Or create account
expo register

# Create Expo project (if starting fresh)
# It's already configured in app.json
```

### 5. Configure for iOS

```bash
# Install iOS dependencies
cd ios
pod install
cd ..

# Install Xcode simulator (if needed)
# Run via Xcode or:
open -a Simulator
```

### 6. Configure for Android

```bash
# Set ANDROID_HOME environment variable
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS
export ANDROID_HOME=$HOME/Android/Sdk          # Linux
export ANDROID_HOME=%USERPROFILE%\AppData\Local\Android\sdk  # Windows

# Add to PATH
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Start emulator
emulator -avd Pixel_4_API_31 &
```

## Development Setup

### IDE Configuration

#### Visual Studio Code

```bash
# Install extensions
code --install-extension ESLint.vscode-eslint
code --install-extension Prettier.prettier-vscode
code --install-extension React-Native.react-native-tools
code --install-extension dsznajder.es7-react-js-snippets
code --install-extension EQuimper.react-native-react-redux

# Create workspace settings
cat > .vscode/settings.json <<EOF
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "eslint.validate": ["javascript", "typescript"],
  "search.exclude": {
    "node_modules": true,
    ".git": true
  }
}
EOF
```

#### Android Studio

- Open project
- Enable Gradle sync
- Install SDK components

## Running the App

### Development Server

```bash
# Start Expo development server
npm start

# Or with tunnel (for physical devices)
npm run dev

# Options:
# - Press 'a' for Android
# - Press 'i' for iOS
# - Press 'w' for web
# - Press 'r' to reload
# - Press 'q' to quit
```

### iOS Simulator

```bash
# Run on iOS simulator
npm run ios

# Or:
expo start --ios

# Build without Expo
cd ios
xcodebuild -workspace 5g-emergency.xcworkspace -scheme 5g-emergency -configuration Debug -derivedDataPath build
```

### Android Emulator

```bash
# Run on Android emulator
npm run android

# Or:
expo start --android

# List available emulators
emulator -list-avds

# Start specific emulator
emulator -avd Pixel_4_API_31
```

### Physical Device

```bash
# Use Tunnel for both iOS and Android
npm run dev

# Scan QR code with:
# - iOS: Camera app or built-in in Expo Go
# - Android: Expo Go app

# Or via LAN (same network)
expo start --lan
```

## Testing Setup

### Unit Tests

```bash
# Run all tests
npm test

# Watch mode
npm test:watch

# Generate coverage report
npm test:coverage
```

### E2E Tests

```bash
# Build test app
npm run test:e2e:build

# Run tests
npm run test:e2e

# Run specific test file
npm run test:e2e -- e2e/dispatch.e2e.js
```

## Building for Production

### iOS Production Build

```bash
# Build for App Store
npm run build:ios

# Check build status
eas build:list

# Submit to App Store
npm run submit:ios
```

### Android Production Build

```bash
# Build for Play Store
npm run build:android

# Submit to Play Store
npm run submit:android
```

## API Mock Server (for development)

If backend isn't ready, run mock server:

```bash
# Install json-server
npm install -g json-server

# Create mock database
cat > db.json <<EOF
{
  "calls": [],
  "patients": [],
  "vitals": []
}
EOF

# Run mock server
json-server --watch db.json --port 3001
```

Update `API_BASE_URL` to `http://localhost:3001`

## Troubleshooting

### Installation Issues

```bash
# Clear cache
npm cache clean --force

# Reinstall
rm -rf node_modules package-lock.json
npm install

# For iOS
cd ios && rm -rf Pods Podfile.lock
pod install
```

### Emulator Issues

```bash
# Android emulator won't start
emulator -avd Pixel_4_API_31 -wipe-data

# iOS simulator issues
xcrun simctl erase all
open -a Simulator
```

### Network Issues

```bash
# Check if port is in use (dev server)
lsof -i :8081

# Kill process
kill -9 <PID>

# Reset Metro bundler
expo start --clear
```

## Next Steps

1. Read [README.md](../README.md) for project overview
2. Check [API_INTEGRATION.md](./API_INTEGRATION.md) for backend setup
3. Review [DEPLOYMENT.md](./DEPLOYMENT.md) for publishing
4. See [TESTING.md](./TESTING.md) for test setup

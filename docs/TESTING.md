# Testing Guide - 5G Emergency Paramedic App

Comprehensive testing strategy for mobile app development and deployment.

## Testing Strategy

### Test Pyramid

```
        ╱╲           E2E Tests (1%)
       ╱  ╲          Detox, real devices
      ╱────╲
     ╱      ╲        Integration Tests (14%)
    ╱        ╲       API mocking, features
   ╱──────────╲
  ╱            ╲     Unit Tests (85%)
 ╱──────────────╲    Services, utilities
```

## Unit Testing

### Setup

```bash
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native babel-jest
```

### Example Unit Tests

```typescript
// src/services/__tests__/locationService.test.ts

import { locationService } from '../locationService';

describe('LocationService', () => {
  describe('calculateDistance', () => {
    it('should calculate distance between two coordinates', () => {
      const distance = locationService.calculateDistance(
        40.7128, -74.0060, // New York
        51.5074, -0.1278   // London
      );
      
      expect(distance).toBeCloseTo(5570, 0);
    });

    it('should return 0 for same coordinates', () => {
      const distance = locationService.calculateDistance(
        40.7128, -74.0060,
        40.7128, -74.0060
      );
      
      expect(distance).toBe(0);
    });
  });

  describe('estimateETA', () => {
    it('should estimate ETA in minutes', () => {
      const eta = locationService.estimateETA(5, 60); // 5 km at 60 km/h
      expect(eta).toBe(5);
    });
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- services/authService

# Watch mode
npm test -- --watch
```

## Integration Testing

### API Mocking with MSW

```typescript
// src/services/__tests__/apiService.test.ts

import { apiService } from '../apiService';
import { setupServer } from 'msw/node';
import { rest } from 'msw';

const server = setupServer(
  rest.get('https://api.emergency5g.local/dispatch/calls', (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: '1',
          type: 'cardiac',
          priority: 'critical',
          location: { address: '123 Main St' },
          status: 'pending',
        },
      ])
    );
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('APIService', () => {
  it('should fetch dispatch calls', async () => {
    const calls = await apiService.getDispatchCalls();
    expect(calls).toHaveLength(1);
    expect(calls[0].type).toBe('cardiac');
  });

  it('should handle API errors', async () => {
    server.use(
      rest.get('https://api.emergency5g.local/dispatch/calls', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Internal Server Error' }));
      })
    );

    await expect(apiService.getDispatchCalls()).rejects.toThrow();
  });
});
```

## E2E Testing with Detox

### Setup

```bash
npm install --save-dev detox detox-cli detox-test-utils

# Configure Detox
detox init -r ios

# Build test app
detox build-app --configuration ios.sim.debug
```

### Example E2E Test

```typescript
// e2e/firstTest.e2e.js

describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should login with valid credentials', async () => {
    // Enter badge
    await element(by.id('badgeInput')).typeText('ABC123');
    await element(by.id('badgeInput')).tapReturnKey();

    // Enter password
    await element(by.id('passwordInput')).typeText('password123');
    await element(by.id('passwordInput')).tapReturnKey();

    // Tap login button
    await element(by.id('loginButton')).tap();

    // Verify navigation to dashboard
    await expect(element(by.text('Welcome'))).toBeVisible();
  });

  it('should show error with invalid credentials', async () => {
    await element(by.id('badgeInput')).typeText('INVALID');
    await element(by.id('passwordInput')).typeText('wrong');
    await element(by.id('loginButton')).tap();

    await expect(element(by.text('Login Failed'))).toBeVisible();
  });
});

describe('Dispatch Workflow', () => {
  beforeAll(async () => {
    // Login first
    await element(by.id('badgeInput')).typeText('ABC123');
    await element(by.id('passwordInput')).typeText('password123');
    await element(by.id('loginButton')).tap();
    await waitFor(element(by.text('Welcome'))).toBeVisible().withTimeout(5000);
  });

  it('should accept dispatch call', async () => {
    // Tap accept button
    await element(by.id('acceptDispatchButton')).tap();

    // Verify call is now active
    await expect(element(by.text('Current Call'))).toBeVisible();
  });

  it('should record vital signs', async () => {
    await element(by.id('recordVitalsButton')).tap();

    // Enter vital signs
    await element(by.id('heartRateInput')).typeText('80');
    await element(by.id('systolicInput')).typeText('120');
    await element(by.id('diastolicInput')).typeText('80');
    await element(by.id('respiratoryRateInput')).typeText('16');
    await element(by.id('oxygenInput')).typeText('98');
    await element(by.id('temperatureInput')).typeText('37');

    // Submit
    await element(by.id('submitVitalsButton')).tap();

    // Verify submission
    await expect(element(by.text('Success'))).toBeVisible();
  });

  it('should navigate to incident', async () => {
    await element(by.id('navigateButton')).tap();

    // Verify navigation screen shows distance
    await expect(element(by.text('Distance'))).toBeVisible();
  });
});
```

### Run E2E Tests

```bash
# Build app for testing
detox build-app --configuration ios.sim.debug

# Run tests
detox test --configuration ios.sim.debug

# Run specific test
detox test e2e/dispatch.e2e.js --configuration ios.sim.debug
```

## Performance Testing

### Memory Leaks

```typescript
// Monitor for memory leaks
describe('Memory Leaks', () => {
  it('should not leak memory on repeated component mount/unmount', async () => {
    const { rerender } = render(<VitalSignsInput />);
    
    for (let i = 0; i < 100; i++) {
      rerender(<VitalSignsInput />);
    }

    // Check memory usage didn't significantly increase
    const memUsage = (performance as any).memory?.usedJSHeapSize;
    expect(memUsage).toBeLessThan(50 * 1024 * 1024); // 50 MB
  });
});
```

### Battery Drain Testing

```bash
# Simulate GPS tracking for 1 hour
# Monitor battery drain

# Target: < 5% per hour under active dispatch

instruments -t "Energy Impact" your-app.ipa
```

### Network Performance

```typescript
describe('Network Performance', () => {
  it('should submit vital signs within 2 seconds', async () => {
    const start = Date.now();
    
    await apiService.submitVitalSigns({
      patientId: '123',
      heartRate: 80,
      systolic: 120,
      diastolic: 80,
    });
    
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(2000);
  });

  it('should handle slow network gracefully', async () => {
    // Simulate slow 3G network
    throttleNetwork({ speed: 400 }); // 400 kb
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { locationService } from '@services/locationService';

interface UseLocationOptions {
  enabled?: boolean;
  onLocationChange?: (location: Location.LocationObject) => void;
}

export const useLocation = (options: UseLocationOptions = {}) => {
  const { enabled = true, onLocationChange } = options;
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initializeLocation = async () => {
      try {
        setLoading(true);

        // Request permission
        const hasPermission = await locationService.requestPermission();
        if (!hasPermission) {
          setError('Location permission denied');
          return;
        }

        // Get current location
        const currentLocation = await locationService.getCurrentLocation();
        if (isMounted) {
          setLocation(currentLocation);
          setError(null);

          if (onLocationChange) {
            onLocationChange(currentLocation!);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to get location');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (enabled) {
      initializeLocation();
    }

    return () => {
      isMounted = false;
    };
  }, [enabled, onLocationChange]);

  const refetch = async () => {
    try {
      setLoading(true);
      const currentLocation = await locationService.getCurrentLocation();
      setLocation(currentLocation);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get location');
    } finally {
      setLoading(false);
    }
  };

  return { location, error, loading, refetch };
};

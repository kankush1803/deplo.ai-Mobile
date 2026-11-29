import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

function computeOnline(state) {
  if (!state) return true;
  if (state.isConnected === false) return false;
  if (state.isInternetReachable === false) return false;
  return true;
}

export function useNetwork() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(computeOnline(state));
    });
    NetInfo.fetch().then((state) => setIsOnline(computeOnline(state)));
    return unsubscribe;
  }, []);

  return isOnline;
}

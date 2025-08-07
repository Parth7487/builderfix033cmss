import { useEffect, useState } from 'react';
import { portfolioService } from '../lib/supabase';
import { Wifi, WifiOff } from 'lucide-react';

export const RealtimeIndicator = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  useEffect(() => {
    // Check if Supabase is available
    setIsConnected(portfolioService.isAvailable());

    if (!portfolioService.isAvailable()) return;

    // Set up real-time listener
    const unsubscribe = portfolioService.subscribeToChanges((payload) => {
      setLastUpdate(new Date().toLocaleTimeString());
      console.log('🔄 Real-time update detected:', payload);
    });

    return unsubscribe;
  }, []);

  if (!isConnected) {
    return (
      <div className="fixed bottom-4 right-4 bg-red-500 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
        <WifiOff className="w-4 h-4" />
        Offline
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
      <Wifi className="w-4 h-4" />
      <div>
        Real-time Sync
        {lastUpdate && (
          <div className="text-xs opacity-80">
            Last: {lastUpdate}
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeIndicator;

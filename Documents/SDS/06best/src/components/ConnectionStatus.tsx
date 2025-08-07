import { useEffect, useState } from 'react';
import { portfolioService } from '../lib/supabase';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';

interface ConnectionStatusProps {
  onStatusChange?: (connected: boolean) => void;
  showDetails?: boolean;
}

export const ConnectionStatus = ({ onStatusChange, showDetails = false }: ConnectionStatusProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkConnection = async () => {
    setIsChecking(true);
    setError(null);
    
    try {
      const available = portfolioService.isAvailable();
      
      if (!available) {
        throw new Error('Supabase client not configured');
      }
      
      // Test actual connection
      await portfolioService.getPublished();
      
      setIsConnected(true);
      onStatusChange?.(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Connection failed';
      setError(errorMessage);
      setIsConnected(false);
      onStatusChange?.(false);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkConnection();
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (isChecking) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <div className="w-4 h-4 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
        Checking connection...
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 text-sm text-red-400">
          <WifiOff className="w-4 h-4" />
          Offline
        </div>
        {showDetails && error && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <AlertCircle className="w-3 h-3" />
            {error.includes('client not configured') ? 'Missing env vars' : 'Connection error'}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-green-400">
      <Wifi className="w-4 h-4" />
      Connected
    </div>
  );
};

export default ConnectionStatus;

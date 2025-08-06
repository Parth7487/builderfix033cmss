import { useEffect, useState } from 'react';
import { portfolioService } from '../lib/supabase';

export const SupabaseTest = () => {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'error'>('testing');
  const [projectCount, setProjectCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log('🧪 Testing Supabase connection...');
        const projects = await portfolioService.getPublished();
        setProjectCount(projects.length);
        setConnectionStatus('connected');
        console.log('✅ Supabase connection successful!', { projects: projects.length });
      } catch (err) {
        console.error('❌ Supabase connection failed:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setConnectionStatus('error');
      }
    };

    testConnection();
  }, []);

  if (connectionStatus === 'testing') {
    return (
      <div className="fixed top-4 left-4 bg-yellow-500 text-black px-3 py-2 rounded-lg text-sm font-medium">
        🧪 Testing Supabase connection...
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div className="fixed top-4 left-4 bg-red-500 text-white px-3 py-2 rounded-lg text-sm font-medium max-w-md">
        ❌ Connection Error: {error}
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-4 bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-medium">
      ✅ Supabase Connected ({projectCount} projects)
    </div>
  );
};

export default SupabaseTest;

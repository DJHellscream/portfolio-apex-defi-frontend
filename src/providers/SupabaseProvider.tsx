import React, { createContext, useContext, useEffect, useState } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/supaClient';

interface SupabaseContextType {
  supabase: SupabaseClient;
  isReady: boolean;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const SupabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // ✅ Simple warmup: just ping the database once
    const warmupConnection = async () => {
      try {
        console.log('🔥 Warming up Supabase connection...');

        // Simple ping query
        const { error } = await supabase.from('candles').select('id').limit(1);

        if (error) {
          console.warn('⚠️ Warmup failed:', error.message);
        } else {
          console.log('✅ Supabase connection ready');
        }
      } catch (error) {
        console.warn('⚠️ Warmup error:', error);
      } finally {
        setIsReady(true); // Always set ready, even if warmup fails
      }
    };

    warmupConnection();
  }, []);

  return <SupabaseContext.Provider value={{ supabase, isReady }}>{children}</SupabaseContext.Provider>;
};

export const useSupabase = (): SupabaseClient => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context.supabase;
};

export const useSupabaseReady = (): boolean => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabaseReady must be used within a SupabaseProvider');
  }
  return context.isReady;
};

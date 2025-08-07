import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create a fallback client or null if credentials are missing
let supabase: SupabaseClient | null = null

try {
  if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
    console.log('✅ Supabase client initialized successfully')
  } else {
    console.warn('⚠️ Supabase environment variables not found. Running in offline mode.')
    console.warn('Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local for database features.')
  }
} catch (error) {
  console.error('❌ Failed to initialize Supabase client:', error)
  supabase = null
}

export { supabase }

// Safe error extraction to avoid response stream issues
const safeExtractError = (error: any): { message: string; code: string } => {
  try {
    return {
      message: String(error?.message || 'Unknown database error'),
      code: String(error?.code || 'UNKNOWN')
    };
  } catch (e) {
    return {
      message: 'Error extracting error details',
      code: 'EXTRACTION_ERROR'
    };
  }
};

// Portfolio project type for database
export interface PortfolioProject {
  id: string;
  title: string;
  brand: string;
  description: string;
  category: string;
  tags: string[];
  tech: string[];
  image: string;
  video_url?: string;
  live_url: string;
  featured: boolean;
  has_video: boolean;
  metrics: {
    conversion: string;
    load_time: string;
  };
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
}

// Database service functions with offline fallback
export const portfolioService = {
  // Check if Supabase is available
  isAvailable(): boolean {
    return supabase !== null;
  },

  // Get all projects
  async getAll(): Promise<PortfolioProject[]> {
    if (!supabase) {
      console.warn('Supabase not available, returning empty array');
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Supabase connection error:', error);
      return [];
    }
  },

  // Get published projects only
  async getPublished(): Promise<PortfolioProject[]> {
    if (!supabase) {
      console.warn('Supabase not available, returning empty array');
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching published projects:', error);
        // Avoid reading response body multiple times by using a simple message
        const errorMessage = error?.message || error?.details || 'Fetch failed';
        throw new Error(`Database error: ${errorMessage}`);
      }

      console.log(`✅ Successfully fetched ${data?.length || 0} published projects from Supabase`);
      return data || [];
    } catch (error) {
      if (error instanceof Error && error.message.includes('Database error:')) {
        throw error;
      }
      console.error('Supabase connection error:', error);
      throw new Error(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  // Create a new project
  async create(project: Omit<PortfolioProject, 'id' | 'created_at' | 'updated_at'>): Promise<PortfolioProject | null> {
    if (!supabase) {
      throw new Error('Supabase not configured. Please set up environment variables.');
    }

    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert([project])
        .select()
        .single();

      if (error) {
        console.error('Error creating project:', error);
        // Avoid reading response body multiple times by using a simple message
        const errorMessage = error?.message || error?.details || 'Create failed';
        throw new Error(`Database error: ${errorMessage}`);
      }

      console.log(`✅ Successfully created project: ${data?.title}`);
      return data;
    } catch (error) {
      if (error instanceof Error && error.message.includes('Database error:')) {
        throw error;
      }
      console.error('Supabase connection error:', error);
      throw new Error(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  // Update a project
  async update(id: string, updates: Partial<PortfolioProject>): Promise<PortfolioProject | null> {
    if (!supabase) {
      throw new Error('Supabase not configured. Please set up environment variables.');
    }

    if (!id) {
      throw new Error('Project ID is required for update');
    }

    // Clean updates object to avoid potential serialization issues
    const cleanUpdates = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    // Retry mechanism for network issues
    const maxRetries = 2;
    let lastError: any;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const { data, error } = await supabase
          .from('portfolio_projects')
          .update(cleanUpdates)
          .eq('id', id)
          .select()
          .single();

        if (error) {
          console.error('Error updating project:', error);
          const errorMessage = error?.message || error?.details || 'Update failed';

          // If project doesn't exist (0 rows), suggest using create instead
          if (errorMessage.includes('0 rows') || errorMessage.includes('single JSON object')) {
            throw new Error(`Project with ID ${id} not found in database. Use create instead of update.`);
          }

          throw new Error(`Database error: ${errorMessage}`);
        }

        console.log(`✅ Successfully updated project: ${data?.title || id}`);
        return data;
      } catch (error) {
        lastError = error;

        // Don't retry database errors, only retry connection issues
        if (error instanceof Error && error.message.includes('Database error:')) {
          throw error;
        }

        // Retry for connection issues
        if (attempt < maxRetries - 1) {
          console.warn(`Update attempt ${attempt + 1} failed, retrying in 1 second...`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }

        // Store error for final throw
        lastError = error;
      }
    }

    console.error('Supabase connection error after retries:', lastError);
    throw new Error(`Connection failed: ${lastError instanceof Error ? lastError.message : 'Unknown error'}`);
  },

  // Delete a project
  async delete(id: string): Promise<boolean> {
    if (!supabase) {
      throw new Error('Supabase not configured. Please set up environment variables.');
    }

    try {
      const { error } = await supabase
        .from('portfolio_projects')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting project:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Supabase connection error:', error);
      return false;
    }
  },

  // Subscribe to real-time changes
  subscribeToChanges(callback: (payload: any) => void) {
    if (!supabase) {
      console.warn('Supabase not available, real-time updates disabled');
      // Return a no-op unsubscribe function
      return () => {};
    }

    try {
      const subscription = supabase
        .channel('portfolio_projects_changes')
        .on('postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'portfolio_projects'
          },
          callback
        )
        .subscribe();

      return () => {
        if (supabase) {
          supabase.removeChannel(subscription);
        }
      };
    } catch (error) {
      console.error('Error setting up real-time subscription:', error);
      return () => {};
    }
  }
};

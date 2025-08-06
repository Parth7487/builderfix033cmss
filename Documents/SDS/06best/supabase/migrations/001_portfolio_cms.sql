-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create portfolio_projects table
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  brand VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  tech TEXT[] DEFAULT '{}',
  image TEXT NOT NULL,
  video_url TEXT,
  live_url TEXT NOT NULL,
  featured BOOLEAN DEFAULT false,
  has_video BOOLEAN DEFAULT false,
  metrics JSONB DEFAULT '{"conversion": "0%", "load_time": "0s"}',
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_portfolio_status ON portfolio_projects(status);
CREATE INDEX IF NOT EXISTS idx_portfolio_category ON portfolio_projects(category);
CREATE INDEX IF NOT EXISTS idx_portfolio_featured ON portfolio_projects(featured);
CREATE INDEX IF NOT EXISTS idx_portfolio_created_at ON portfolio_projects(created_at);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_portfolio_projects_updated_at 
  BEFORE UPDATE ON portfolio_projects 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO portfolio_projects (
  title, brand, description, category, tags, tech, image, video_url, live_url, 
  featured, has_video, metrics, status
) VALUES 
(
  'Kotn - Sustainable Fashion',
  'Kotn',
  'Egyptian cotton fashion brand with sustainable supply chain storytelling and impact tracking.',
  'Fashion',
  ARRAY['Sustainable Fashion', 'Story-driven'],
  ARRAY['Shopify Plus', 'Custom Apps', 'Mobile First'],
  'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800',
  'https://player.vimeo.com/video/847503258?autoplay=1&loop=1&muted=1',
  'https://kotn.com/',
  true,
  true,
  '{"conversion": "420%", "load_time": "0.6s"}',
  'published'
),
(
  'Fenty Beauty - Inclusive Beauty',
  'Fenty Beauty',
  'Inclusive beauty brand with shade matching technology and virtual try-on experiences.',
  'Beauty',
  ARRAY['Shade Matching', 'AR Try-On'],
  ARRAY['Shopify Plus', 'AR Technology', 'Live Chat'],
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800',
  'https://player.vimeo.com/video/731423904?autoplay=1&loop=1&muted=1',
  'https://fentybeauty.com/',
  true,
  true,
  '{"conversion": "450%", "load_time": "0.5s"}',
  'published'
),
(
  'Allbirds - Sustainable Footwear',
  'Allbirds',
  'Eco-friendly footwear brand with carbon footprint tracking and sustainable material showcase.',
  'Fashion',
  ARRAY['Sustainable Materials', 'Carbon Tracking'],
  ARRAY['Shopify Plus', 'Sustainability API', 'Carbon Calculator'],
  'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800',
  'https://player.vimeo.com/video/456789012?autoplay=1&loop=1&muted=1',
  'https://allbirds.com/',
  true,
  true,
  '{"conversion": "395%", "load_time": "0.5s"}',
  'published'
);

-- Enable Row Level Security (RLS)
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to published projects" ON portfolio_projects
  FOR SELECT USING (status = 'published');

-- Create policies for authenticated users (for admin access)
CREATE POLICY "Allow authenticated users full access" ON portfolio_projects
  FOR ALL USING (auth.role() = 'authenticated');

-- Create a view for public portfolio data
CREATE OR REPLACE VIEW public_portfolio AS
SELECT 
  id, title, brand, description, category, tags, tech, 
  image, video_url, live_url, featured, has_video, 
  metrics, created_at, updated_at
FROM portfolio_projects 
WHERE status = 'published'
ORDER BY featured DESC, created_at DESC;

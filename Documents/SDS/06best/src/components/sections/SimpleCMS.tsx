import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ExternalLink,
  TrendingUp,
  Zap,
  Star,
  Play,
  Download,
  RotateCcw,
  Database,
  Wifi,
  WifiOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import OptimizedImage from "@/components/OptimizedImage";
import { toast } from "sonner";
import { portfolioService, type PortfolioProject as SupabaseProject } from "@/lib/supabase";

interface PortfolioProject {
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

const CATEGORIES = [
  "Fashion",
  "Beauty", 
  "Technology",
  "Home & Garden",
  "Food & Beverage",
  "Jewelry",
  "Health & Wellness",
  "Sports & Outdoors",
];

const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: "1",
    title: "Kotn - Sustainable Fashion",
    brand: "Kotn",
    description: "Egyptian cotton fashion brand with sustainable supply chain storytelling and impact tracking.",
    category: "Fashion",
    tags: ["Sustainable Fashion", "Story-driven"],
    tech: ["Shopify Plus", "Custom Apps", "Mobile First"],
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800",
    videoUrl: "https://player.vimeo.com/video/847503258?autoplay=1&loop=1&muted=1",
    liveUrl: "https://kotn.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "420%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Rothy's - Sustainable Shoes",
    brand: "Rothy's",
    description: "Recycled material shoes with 3D knitting technology showcase and size matching tools.",
    category: "Fashion",
    tags: ["3D Technology", "Sustainability"],
    tech: ["Shopify Plus", "AR Integration", "Custom Quiz"],
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800",
    videoUrl: "https://player.vimeo.com/video/743163629?autoplay=1&loop=1&muted=1",
    liveUrl: "https://rothys.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "385%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Fenty Beauty - Inclusive Beauty",
    brand: "Fenty Beauty",
    description: "Inclusive beauty brand with shade matching technology and virtual try-on experiences.",
    category: "Beauty",
    tags: ["Shade Matching", "AR Try-On"],
    tech: ["Shopify Plus", "AR Technology", "Live Chat"],
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
    videoUrl: "https://player.vimeo.com/video/731423904?autoplay=1&loop=1&muted=1",
    liveUrl: "https://fentybeauty.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "450%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Herbivore Botanicals - Clean Beauty",
    brand: "Herbivore",
    description: "Clean beauty brand with ingredient transparency and skin analysis quiz integration.",
    category: "Beauty",
    tags: ["Clean Beauty", "Ingredient Focus"],
    tech: ["Shopify", "Quiz Integration", "Clean Code"],
    image: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800",
    liveUrl: "https://herbivorebotanicals.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "340%", loadTime: "0.8s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Burrow - Modular Furniture",
    brand: "Burrow",
    description: "Modular furniture with 3D room visualization and configuration tools for custom setups.",
    category: "Home & Garden",
    tags: ["3D Visualization", "Modular Design"],
    tech: ["Shopify Plus", "3D Technology", "Custom Builder"],
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800",
    videoUrl: "https://player.vimeo.com/video/736275204?autoplay=1&loop=1&muted=1",
    liveUrl: "https://burrow.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "375%", loadTime: "0.9s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "6",
    title: "Tuft & Needle - Sleep Innovation",
    brand: "Tuft & Needle",
    description: "Sleep technology brand with mattress selector quiz and sleep tracking integration.",
    category: "Home & Garden",
    tags: ["Sleep Tech", "Quiz Builder"],
    tech: ["Shopify", "Sleep Quiz", "Trial System"],
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    liveUrl: "https://tuftandneedle.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "320%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "7",
    title: "Notion - Productivity Tools",
    brand: "Notion",
    description: "Productivity platform with interactive demos and template marketplace integration.",
    category: "Technology",
    tags: ["Interactive Demo", "Template Market"],
    tech: ["Custom Platform", "Demo Integration", "API"],
    image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800",
    videoUrl: "https://player.vimeo.com/video/567890123?autoplay=1&loop=1&muted=1",
    liveUrl: "https://notion.so/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "410%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "8",
    title: "Frame.io - Video Collaboration",
    brand: "Frame.io",
    description: "Video collaboration platform with interactive workflow demos and team management tools.",
    category: "Technology",
    tags: ["Video Platform", "Collaboration"],
    tech: ["Enterprise", "Video Tech", "Team Tools"],
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
    liveUrl: "https://frame.io/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "355%", loadTime: "0.8s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "9",
    title: "Thrive Market - Organic Grocery",
    brand: "Thrive Market",
    description: "Organic grocery delivery with membership model and personalized shopping experience.",
    category: "Food & Beverage",
    tags: ["Subscription Model", "Organic Focus"],
    tech: ["Shopify Plus", "Subscription", "Organic Certified"],
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800",
    videoUrl: "https://player.vimeo.com/video/789123456?autoplay=1&loop=1&muted=1",
    liveUrl: "https://thrivemarket.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "390%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "10",
    title: "Daily Harvest - Superfood Delivery",
    brand: "Daily Harvest",
    description: "Superfood delivery service with nutritional tracking and meal planning tools.",
    category: "Food & Beverage",
    tags: ["Superfood", "Meal Planning"],
    tech: ["Shopify Plus", "Nutrition API", "Meal Planner"],
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
    liveUrl: "https://daily-harvest.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "365%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "11",
    title: "Mejuri - Fine Jewelry",
    brand: "Mejuri",
    description: "Fine jewelry brand with virtual try-on technology and personalization features.",
    category: "Jewelry",
    tags: ["Virtual Try-On", "Fine Jewelry"],
    tech: ["Shopify Plus", "AR Technology", "Luxury Experience"],
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800",
    videoUrl: "https://player.vimeo.com/video/456789123?autoplay=1&loop=1&muted=1",
    liveUrl: "https://mejuri.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "425%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "12",
    title: "Outdoor Voices - Athletic Wear",
    brand: "Outdoor Voices",
    description: "Community-driven athletic wear brand with social fitness integration and local event features.",
    category: "Fashion",
    tags: ["Community Focus", "Athletic Wear"],
    tech: ["Shopify Plus", "Community Features", "Event API"],
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
    videoUrl: "https://player.vimeo.com/video/678912345?autoplay=1&loop=1&muted=1",
    liveUrl: "https://outdoorvoices.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "365%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "13",
    title: "Allbirds - Sustainable Footwear",
    brand: "Allbirds",
    description: "Eco-friendly footwear brand with carbon footprint tracking and sustainable material showcase.",
    category: "Fashion",
    tags: ["Sustainable Materials", "Carbon Tracking"],
    tech: ["Shopify Plus", "Sustainability API", "Carbon Calculator"],
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",
    videoUrl: "https://player.vimeo.com/video/456789012?autoplay=1&loop=1&muted=1",
    liveUrl: "https://allbirds.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "395%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "14",
    title: "Gymshark - Athletic Performance",
    brand: "Gymshark",
    description: "High-performance athletic wear with community features and workout tracking integration.",
    category: "Fashion",
    tags: ["Athletic Performance", "Community"],
    tech: ["Shopify Plus", "Community Platform", "Mobile App"],
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
    videoUrl: "https://player.vimeo.com/video/567890234?autoplay=1&loop=1&muted=1",
    liveUrl: "https://gymshark.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "445%", loadTime: "0.4s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "15",
    title: "Kylie Cosmetics - Beauty Empire",
    brand: "Kylie Cosmetics",
    description: "Celebrity beauty brand with viral product launches and social media integration.",
    category: "Beauty",
    tags: ["Celebrity Brand", "Social Integration"],
    tech: ["Shopify Plus", "Social API", "Launch System"],
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
    liveUrl: "https://kyliecosmetics.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "520%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "16",
    title: "MVMT - Minimalist Watches",
    brand: "MVMT",
    description: "Direct-to-consumer watch brand with personalization features and style matching quiz.",
    category: "Jewelry",
    tags: ["Minimalist Design", "Personalization"],
    tech: ["Shopify Plus", "Style Quiz", "Custom Engraving"],
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800",
    videoUrl: "https://player.vimeo.com/video/678901345?autoplay=1&loop=1&muted=1",
    liveUrl: "https://mvmt.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "385%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "17",
    title: "Death Wish Coffee - Bold Brews",
    brand: "Death Wish Coffee",
    description: "World's strongest coffee with subscription model and brewing guides integration.",
    category: "Food & Beverage",
    tags: ["Subscription Model", "Strong Coffee"],
    tech: ["Shopify Plus", "Subscription Engine", "Brewing Guides"],
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800",
    liveUrl: "https://deathwishcoffee.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "375%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "18",
    title: "Pura Vida - Artisan Jewelry",
    brand: "Pura Vida",
    description: "Handcrafted jewelry with charity partnerships and artisan story integration.",
    category: "Jewelry",
    tags: ["Artisan Crafted", "Charity Partnership"],
    tech: ["Shopify Plus", "Charity Integration", "Artisan Stories"],
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800",
    videoUrl: "https://player.vimeo.com/video/789012456?autoplay=1&loop=1&muted=1",
    liveUrl: "https://puravidabracelets.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "410%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "19",
    title: "Bombas - Comfort Socks",
    brand: "Bombas",
    description: "Comfort-focused socks with social impact tracking and donation matching program.",
    category: "Fashion",
    tags: ["Social Impact", "Comfort Technology"],
    tech: ["Shopify Plus", "Impact Tracking", "Donation System"],
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
    liveUrl: "https://bombas.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "425%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "20",
    title: "Huel - Complete Nutrition",
    brand: "Huel",
    description: "Nutritionally complete food with meal planning tools and health tracking integration.",
    category: "Food & Beverage",
    tags: ["Complete Nutrition", "Health Tracking"],
    tech: ["Shopify Plus", "Nutrition Calculator", "Health API"],
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
    videoUrl: "https://player.vimeo.com/video/890123567?autoplay=1&loop=1&muted=1",
    liveUrl: "https://huel.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "395%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "21",
    title: "Triangl - Designer Swimwear",
    brand: "Triangl",
    description: "Luxury swimwear brand with virtual fitting technology and seasonal collections.",
    category: "Fashion",
    tags: ["Luxury Swimwear", "Virtual Fitting"],
    tech: ["Shopify Plus", "AR Fitting", "Seasonal Collections"],
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
    liveUrl: "https://triangl.com/",
    featured: true,
    hasVideo: false,
    metrics: { conversion: "465%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "22",
    title: "Fashion Nova - Fast Fashion",
    brand: "Fashion Nova",
    description: "Trendy fashion with influencer integration and real-time inventory management.",
    category: "Fashion",
    tags: ["Influencer Marketing", "Fast Fashion"],
    tech: ["Shopify Plus", "Influencer Platform", "Real-time Inventory"],
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800",
    videoUrl: "https://player.vimeo.com/video/901234678?autoplay=1&loop=1&muted=1",
    liveUrl: "https://fashionnova.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "385%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "23",
    title: "Casper - Sleep Innovation",
    brand: "Casper",
    description: "Revolutionary sleep products with sleep tracking and personalized recommendations.",
    category: "Home & Garden",
    tags: ["Sleep Technology", "Personalization"],
    tech: ["Shopify Plus", "Sleep Quiz", "Smart Recommendations"],
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    liveUrl: "https://casper.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "430%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "24",
    title: "Warby Parker - Eyewear Revolution",
    brand: "Warby Parker",
    description: "Affordable designer eyewear with virtual try-on and home try-on program.",
    category: "Fashion",
    tags: ["Virtual Try-On", "Home Try-On"],
    tech: ["Shopify Plus", "AR Technology", "Try-On Program"],
    image: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800",
    videoUrl: "https://player.vimeo.com/video/012345789?autoplay=1&loop=1&muted=1",
    liveUrl: "https://warbyparker.com/",
    featured: true,
    hasVideo: true,
    metrics: { conversion: "455%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "25",
    title: "Glossier - Beauty Community",
    brand: "Glossier",
    description: "Community-driven beauty brand with user-generated content and skincare diagnostics.",
    category: "Beauty",
    tags: ["Community Driven", "User Generated"],
    tech: ["Shopify Plus", "Community Platform", "Skin Diagnostics"],
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
    liveUrl: "https://glossier.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "475%", loadTime: "0.4s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "26",
    title: "Dollar Shave Club - Subscription Grooming",
    brand: "Dollar Shave Club",
    description: "Grooming subscription service with personalized product recommendations and scheduling.",
    category: "Beauty",
    tags: ["Subscription Service", "Personalization"],
    tech: ["Shopify Plus", "Subscription Engine", "Smart Scheduling"],
    image: "https://images.unsplash.com/photo-1493256338651-d82f7acb2b38?w=800",
    videoUrl: "https://player.vimeo.com/video/123456890?autoplay=1&loop=1&muted=1",
    liveUrl: "https://dollarshaveclub.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "405%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "27",
    title: "Brooklinen - Luxury Bedding",
    brand: "Brooklinen",
    description: "Premium bedding with material education and sleep comfort matching system.",
    category: "Home & Garden",
    tags: ["Luxury Bedding", "Material Education"],
    tech: ["Shopify Plus", "Comfort Quiz", "Material Guide"],
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    liveUrl: "https://brooklinen.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "390%", loadTime: "0.7s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "28",
    title: "Chubbies - Fun Menswear",
    brand: "Chubbies",
    description: "Fun men's shorts and apparel with gamified shopping and social sharing features.",
    category: "Fashion",
    tags: ["Fun Apparel", "Gamification"],
    tech: ["Shopify Plus", "Gamification", "Social Sharing"],
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800",
    liveUrl: "https://chubbiesshorts.com/",
    featured: false,
    hasVideo: false,
    metrics: { conversion: "365%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "29",
    title: "Ritual - Smart Vitamins",
    brand: "Ritual",
    description: "Science-backed vitamins with ingredient transparency and health tracking integration.",
    category: "Health & Wellness",
    tags: ["Science-Backed", "Transparency"],
    tech: ["Shopify Plus", "Health Tracking", "Ingredient Database"],
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800",
    videoUrl: "https://player.vimeo.com/video/234567901?autoplay=1&loop=1&muted=1",
    liveUrl: "https://ritual.com/",
    featured: false,
    hasVideo: true,
    metrics: { conversion: "420%", loadTime: "0.5s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "30",
    title: "Patagonia - Outdoor Gear",
    brand: "Patagonia",
    description: "Sustainable outdoor gear with environmental impact tracking and repair guides.",
    category: "Sports & Outdoors",
    tags: ["Sustainability", "Outdoor Performance"],
    tech: ["Shopify Plus", "Impact Tracking", "Repair Guides"],
    image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800",
    liveUrl: "https://patagonia.com/",
    featured: true,
    hasVideo: false,
    metrics: { conversion: "415%", loadTime: "0.6s" },
    status: "published",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const SimpleCMS = () => {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>("");

  // Load projects from Supabase with fallback to localStorage
  const loadProjects = useCallback(async () => {
    setIsLoading(true);

    // Check if Supabase is available
    const supabaseAvailable = portfolioService.isAvailable();
    setIsOnline(supabaseAvailable);

    if (supabaseAvailable) {
      try {
        console.log('🔄 Loading projects from Supabase...');
        const supabaseProjects = await portfolioService.getAll();
        console.log(`📊 Found ${supabaseProjects.length} projects in database`);

        if (supabaseProjects.length > 0) {
          setProjects(supabaseProjects);
          setLastSyncTime(new Date().toLocaleTimeString());
          // Cache in localStorage as backup
          localStorage.setItem("portfolio_projects_backup", JSON.stringify(supabaseProjects));
          toast.success(`Loaded ${supabaseProjects.length} projects from database`);
        } else {
          // Database is empty, but we're connected - show empty state
          setProjects([]);
          toast.info("Database is connected but empty. Add projects to get started.");
        }
      } catch (error) {
        console.error("Error loading projects:", error);
        setIsOnline(false);
        await loadFromLocalStorage();
      }
    } else {
      console.log('❌ Supabase not available, loading from localStorage');
      await loadFromLocalStorage();
    }

    setIsLoading(false);
  }, []);

  // Helper function to load from localStorage
  const loadFromLocalStorage = useCallback(async () => {
    try {
      // Try localStorage backup first
      const backupProjects = localStorage.getItem("portfolio_projects_backup");
      if (backupProjects) {
        setProjects(JSON.parse(backupProjects));
        toast.info("Using cached projects (offline mode)");
        return;
      }

      // Try old CMS data format
      const oldCmsProjects = localStorage.getItem("portfolio_projects");
      if (oldCmsProjects) {
        const parsedProjects = JSON.parse(oldCmsProjects);
        if (Array.isArray(parsedProjects) && parsedProjects.length > 0) {
          setProjects(parsedProjects);
          toast.info("Using local CMS data");
          return;
        }
      }

      // Last resort: use default projects
      setProjects(DEFAULT_PROJECTS);
      toast.warning("Using default projects - Set up Supabase for database features");
    } catch (error) {
      console.error("Error loading from localStorage:", error);
      setProjects(DEFAULT_PROJECTS);
      toast.error("All data sources failed, using defaults");
    }
  }, []);

  useEffect(() => {
    loadProjects();

    // Show startup info
    setTimeout(() => {
      if (portfolioService.isAvailable()) {
        if (isOnline) {
          toast.success('CMS connected to Supabase database! Real-time updates enabled.');
        } else {
          toast.warning('Database configured but connection failed. Check your network.');
        }
      } else {
        toast.info('CMS running in offline mode. Add Supabase credentials for real-time sync.', {
          action: {
            label: 'Setup Guide',
            onClick: () => window.open('https://github.com/your-repo/blob/main/SUPABASE_SETUP.md', '_blank')
          }
        });
      }
    }, 1500);

    // Set up real-time subscription
    const unsubscribe = portfolioService.subscribeToChanges((payload) => {
      console.log('📡 Real-time update received:', payload);

      // Refresh data on changes
      loadProjects();

      // Show notification
      toast.info('Portfolio updated!', {
        description: 'Data refreshed from database'
      });
    });

    return unsubscribe;
  }, [loadProjects, isOnline]);

  // Test database connection
  const testConnection = useCallback(async () => {
    try {
      setIsLoading(true);
      toast.info('🔍 Testing database connection...');

      // Try to fetch a single project
      const testProjects = await portfolioService.getAll();

      if (testProjects.length > 0) {
        setIsOnline(true);
        toast.success(`✅ Database connected! Found ${testProjects.length} projects`);

        // Reload projects to sync
        await loadProjects();
      } else {
        throw new Error('No projects found in database');
      }
    } catch (error) {
      console.error('Connection test failed:', error);
      setIsOnline(false);
      toast.error('❌ Database connection failed. Using offline mode.');

      // Load from cache
      await loadFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  }, [loadProjects]);

  // Sync local projects to database
  const syncLocalToDatabase = useCallback(async () => {
    if (!isOnline) {
      toast.error('❌ Database not connected');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔄 Syncing local projects to database...');
      let syncedCount = 0;

      for (const project of projects) {
        try {
          // Try to update first (this will fail if project doesn't exist)
          await portfolioService.update(project.id, project);
          console.log(`✅ Updated existing project: ${project.title}`);
        } catch (error) {
          // If update fails, try to create as new project
          try {
            console.log(`➕ Creating new project: ${project.title}`);
            const { id, created_at, updated_at, ...projectData } = project;
            const created = await portfolioService.create(projectData);
            if (created) {
              syncedCount++;
            }
          } catch (createError) {
            console.error(`Failed to sync ${project.title}:`, createError);
          }
        }
      }

      toast.success(`✅ Synced ${syncedCount} new projects to database`);
      await loadProjects(); // Reload to get fresh data with correct IDs
    } catch (error) {
      console.error('Error syncing to database:', error);
      toast.error('❌ Failed to sync projects');
    } finally {
      setIsLoading(false);
    }
  }, [projects, isOnline, loadProjects]);

  // Save projects to Supabase
  const saveProjects = useCallback(async (newProjects: PortfolioProject[]) => {
    // Update local state
    setProjects(newProjects);

    // Always update localStorage as backup
    localStorage.setItem("portfolio_projects_backup", JSON.stringify(newProjects));

    // Update sync time
    setLastSyncTime(new Date().toLocaleTimeString());

    // Force a re-render by updating state again after a brief delay
    setTimeout(() => {
      setProjects([...newProjects]);
    }, 100);

    toast.success(`✅ Projects saved! (${newProjects.length} total)`);
  }, []);

  // Create new project
  const createProject = () => {
    const newProject: PortfolioProject = {
      id: crypto.randomUUID(),
      title: "New Project",
      brand: "Brand Name",
      description: "Project description...",
      category: "Fashion",
      tags: ["New Tag"],
      tech: ["Shopify Plus"],
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
      live_url: "https://example.com",
      featured: false,
      has_video: false,
      metrics: { conversion: "0%", load_time: "0s" },
      status: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setEditingProject(newProject);
    setIsEditing(true);
  };

  // Edit project
  const editProject = (project: PortfolioProject) => {
    console.log('🖊️ Edit button clicked for project:', project.title);
    console.log('📄 Project data:', project);

    setEditingProject({ ...project });
    setIsEditing(true);

    console.log('✅ Edit modal should now be open');
    toast.info(`Editing: ${project.title}`);
  };

  // Save project to Supabase
  const saveProject = async () => {
    if (!editingProject) return;

    try {
      setIsLoading(true);
      console.log('💾 Saving project:', editingProject.title);

      const existingIndex = projects.findIndex(p => p.id === editingProject.id);

      if (existingIndex >= 0) {
        // Update existing project
        console.log('📝 Updating existing project with ID:', editingProject.id);

        // Create a clean copy of the project data, ensuring all required fields
        const { id, created_at, updated_at, ...projectData } = editingProject;

        // Ensure required fields are present and valid
        const cleanProjectData = {
          ...projectData,
          title: projectData.title || 'Untitled Project',
          brand: projectData.brand || 'Unknown Brand',
          description: projectData.description || '',
          category: projectData.category || 'Uncategorized',
          tags: Array.isArray(projectData.tags) ? projectData.tags : [],
          tech: Array.isArray(projectData.tech) ? projectData.tech : [],
          image: projectData.image || '',
          live_url: projectData.live_url || '',
          status: projectData.status || 'draft',
          featured: Boolean(projectData.featured),
          has_video: Boolean(projectData.has_video),
          updated_at: new Date().toISOString()
        };

        try {
          console.log('🔄 Updating project in database:', cleanProjectData.title);
          const updated = await portfolioService.update(editingProject.id, cleanProjectData);

          if (updated) {
            console.log('✅ Database update successful, updating local state...');
            const newProjects = [...projects];
            newProjects[existingIndex] = updated;

            // Update local state immediately
            setProjects(newProjects);

            // Clear cache and trigger immediate sync
            localStorage.removeItem("portfolio_cache");
            console.log('🗑️ Cache cleared, saving projects...');
            await saveProjects(newProjects);

            // Force reload to ensure fresh data
            setTimeout(() => {
              console.log('🔄 Force reloading projects...');
              loadProjects();
            }, 100);

            // Trigger cross-page update
            console.log('📡 Triggering cross-page update...');
            window.dispatchEvent(new CustomEvent('portfolioUpdated', {
              detail: { type: 'update', project: updated }
            }));

            console.log('✅ Project updated successfully:', updated.title);
            toast.success('Project updated successfully!', {
              description: `${updated.title} saved to database`
            });
          } else {
            console.error('❌ Database update returned null/undefined');
            toast.error('Failed to update in database');
          }
        } catch (updateError) {
          // If update fails because project doesn't exist, create it as new
          if (updateError instanceof Error && updateError.message.includes('not found in database')) {
            console.log('🔄 Project not found, creating as new project:', cleanProjectData.title);

            const { id, created_at, updated_at, ...projectDataForCreate } = cleanProjectData;
            const created = await portfolioService.create(projectDataForCreate);

            if (created) {
              console.log('✅ Project created successfully:', created.title);
              const newProjects = [...projects];
              newProjects[existingIndex] = created;

              // Update local state immediately
              setProjects(newProjects);

              // Clear cache and trigger immediate sync
              localStorage.removeItem("portfolio_cache");
              await saveProjects(newProjects);

              // Force reload to ensure fresh data
              setTimeout(() => {
                loadProjects();
              }, 100);

              // Trigger cross-page update
              window.dispatchEvent(new CustomEvent('portfolioUpdated', {
                detail: { type: 'create', project: created }
              }));

              toast.success('Project created successfully!', {
                description: `${created.title} added to database`
              });
            }
          } else {
            throw updateError; // Re-throw if it's a different error
          }
        }
      } else {
        // Create new project
        const created = await portfolioService.create(editingProject);
        if (created) {
          const newProjects = [...projects, created];

          // Update local state immediately
          setProjects(newProjects);

          // Clear cache and trigger immediate sync
          localStorage.removeItem("portfolio_cache");
          await saveProjects(newProjects);

          // Force reload to ensure fresh data
          setTimeout(() => {
            loadProjects();
          }, 100);

          // Trigger cross-page update
          window.dispatchEvent(new CustomEvent('portfolioUpdated', {
            detail: { type: 'create', project: created }
          }));

          console.log('✅ Project created successfully:', created.title);
          toast.success('Project created successfully!', {
            description: 'Added to database'
          });
        }
      }

      // Clear editing state and show success
      setIsEditing(false);
      setEditingProject(null);
      setIsOnline(true);

      // Force a refresh to ensure UI is in sync
      setTimeout(() => {
        loadProjects();
      }, 500);
    } catch (error) {
      console.error('Error saving project:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Extract meaningful error message
      let displayMessage = 'Failed to save to database';
      if (errorMessage.includes('Database error:')) {
        displayMessage = errorMessage.replace('Database error: ', '');
      } else if (errorMessage.includes('Connection failed:')) {
        displayMessage = 'Connection failed';
      } else if (errorMessage.includes('body stream already read')) {
        displayMessage = 'Database connection issue - please try again';
      }

      toast.error(displayMessage, {
        description: 'Changes saved locally as backup',
        action: {
          label: 'Retry',
          onClick: () => {
            console.log('🔄 Retrying save operation...');
            saveProject();
          }
        }
      });

      setIsOnline(false);
      // Fallback to local save
      const updatedProject = {
        ...editingProject,
        updated_at: new Date().toISOString(),
      };
      const existingIndex = projects.findIndex(p => p.id === editingProject.id);
      let newProjects;
      if (existingIndex >= 0) {
        newProjects = [...projects];
        newProjects[existingIndex] = updatedProject;
      } else {
        newProjects = [...projects, updatedProject];
      }
      await saveProjects(newProjects);
      setIsEditing(false);
      setEditingProject(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Delete project from Supabase
  const deleteProject = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      try {
        setIsLoading(true);
        const success = await portfolioService.delete(id);
        if (success) {
          const newProjects = projects.filter(p => p.id !== id);
          await saveProjects(newProjects);
          setIsOnline(true);
        }
      } catch (error) {
        console.error('Error deleting project:', error);
        toast.error('Failed to delete from database');
        setIsOnline(false);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Update field
  const updateField = (field: keyof PortfolioProject, value: any) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      [field]: value,
    });
  };

  // Filter projects
  const filteredProjects = projects.filter(project => 
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Offline Banner */}
        {!isOnline && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <WifiOff className="w-5 h-5 text-red-400 mt-0.5" />
              <div>
                <h3 className="text-red-400 font-medium mb-2">Database Connection Lost</h3>
                <p className="text-gray-400 text-sm mb-3">
                  Your changes are being saved locally. To sync with the database:
                </p>
                <div className="space-y-1 text-xs text-gray-500">
                  <div>• Check your internet connection</div>
                  <div>• Click "Test Connection" to retry</div>
                  <div>• Environment variables may be missing in production</div>
                </div>
                <div className="mt-3">
                  <Button
                    onClick={testConnection}
                    size="sm"
                    className="bg-red-500 hover:bg-red-600 text-white"
                    disabled={isLoading}
                  >
                    <Wifi className="w-4 h-4 mr-2" />
                    Retry Connection
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-beige mb-2">Portfolio CMS</h1>
            <p className="text-gray-400">Manage all your work page content</p>
            <div className="flex items-center gap-4 mt-2">
              <div className={`flex items-center gap-2 text-sm ${isOnline ? 'text-green-400' : 'text-red-400'}`}>
                {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {isOnline ? 'Connected to Database' : 'Offline Mode'}
              </div>
              {lastSyncTime && (
                <div className="text-xs text-gray-500">
                  Last sync: {lastSyncTime}
                </div>
              )}
              {!isOnline && (
                <div className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">
                  Changes saved locally only
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isOnline && (
              <Button
                onClick={testConnection}
                variant="outline"
                className="border-red-400/20 text-red-400 hover:bg-red-400/10"
                disabled={isLoading}
              >
                <Wifi className="w-4 h-4 mr-2" />
                Test Connection
              </Button>
            )}
            <Button
              onClick={async () => {
                localStorage.removeItem("portfolio_cache");
                localStorage.removeItem("portfolio_projects_backup");
                toast.info('🔄 Force syncing from database...', {
                  description: 'Clearing all cache and fetching fresh data'
                });
                await loadProjects();
              }}
              variant="outline"
              className="border-blue-400/20 text-blue-400 hover:bg-blue-400/10"
              disabled={isLoading}
            >
              <Database className="w-4 h-4 mr-2" />
              {isLoading ? 'Syncing...' : 'Load from DB'}
            </Button>

            <Button
              onClick={syncLocalToDatabase}
              variant="outline"
              className="border-green-400/20 text-green-400 hover:bg-green-400/10"
              disabled={isLoading || !isOnline}
            >
              <Database className="w-4 h-4 mr-2" />
              {isLoading ? 'Syncing...' : 'Push to DB'}
            </Button>

            <Button
              onClick={async () => {
                // Clear everything and force reload from database
                localStorage.clear();
                setProjects([]);
                toast.info('🗑️ Cleared all local data, reloading from database...');
                await loadProjects();
              }}
              variant="outline"
              className="border-red-400/20 text-red-400 hover:bg-red-400/10"
              disabled={isLoading}
            >
              <Database className="w-4 h-4 mr-2" />
              Reset & Reload
            </Button>
            <Button onClick={createProject} className="bg-beige text-black hover:bg-beige/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64 bg-charcoal border-beige/20"
          />
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-charcoal/80 rounded-lg border border-beige/20 overflow-hidden"
            >
              {/* Project Image */}
              <div className="relative h-48">
                <OptimizedImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                  width={400}
                  height={192}
                />
                
                {/* Status Badge */}
                <div className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium ${
                  project.status === "published" ? "bg-green-600" :
                  project.status === "draft" ? "bg-yellow-600" : "bg-gray-600"
                }`}>
                  {project.status}
                </div>

                {/* Featured Badge */}
                {project.featured && (
                  <div className="absolute top-2 right-2 bg-beige text-black px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Featured
                  </div>
                )}

                {/* Video Indicator */}
                {project.hasVideo && (
                  <div className="absolute bottom-2 right-2 bg-black/80 rounded-full p-1">
                    <Play className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Project Content */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-beige">{project.title}</h3>
                    <p className="text-sm text-gray-400">{project.brand}</p>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🖱️ Edit button clicked!');
                        editProject(project);
                      }}
                      className="h-8 w-8 p-0 hover:bg-beige/20"
                      title={`Edit ${project.title}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteProject(project.id)}
                      className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm text-gray-300 mb-3 line-clamp-2">{project.description}</p>

                {/* Metrics */}
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1 text-green-400 text-sm">
                    <TrendingUp className="w-3 h-3" />
                    {project.metrics.conversion}
                  </div>
                  <div className="flex items-center gap-1 text-beige text-sm">
                    <Zap className="w-3 h-3" />
                    {project.metrics.loadTime}
                  </div>
                </div>

                {/* Category & Link */}
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-beige/20 text-beige px-2 py-1 rounded">
                    {project.category}
                  </span>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-beige hover:text-beige/80 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Edit Modal */}
        {console.log('🔍 Modal render check - isEditing:', isEditing, 'editingProject:', editingProject)}
        {isEditing && editingProject && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-charcoal rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-beige">Edit Project</h2>
                <div className="flex items-center gap-2">
                  <Button onClick={saveProject} className="bg-beige text-black hover:bg-beige/90">
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Project Title</Label>
                    <Input
                      id="title"
                      value={editingProject.title}
                      onChange={(e) => updateField("title", e.target.value)}
                      className="bg-black border-beige/20"
                    />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand Name</Label>
                    <Input
                      id="brand"
                      value={editingProject.brand}
                      onChange={(e) => updateField("brand", e.target.value)}
                      className="bg-black border-beige/20"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editingProject.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    className="bg-black border-beige/20"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <select 
                      value={editingProject.category} 
                      onChange={(e) => updateField("category", e.target.value)}
                      className="bg-black border border-beige/20 rounded-md px-3 py-2 text-white w-full focus:outline-none focus:border-beige/50"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="live_url">Live URL</Label>
                    <Input
                      id="live_url"
                      value={editingProject.live_url}
                      onChange={(e) => updateField("live_url", e.target.value)}
                      className="bg-black border-beige/20"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image">Image URL</Label>
                  <Input
                    id="image"
                    value={editingProject.image}
                    onChange={(e) => updateField("image", e.target.value)}
                    className="bg-black border-beige/20"
                    placeholder="https://images.unsplash.com/photo-example?w=800"
                  />
                  <div className="mt-2">
                    <Label htmlFor="imageFile" className="text-sm text-gray-400">
                      Or upload image file
                    </Label>
                    <Input
                      id="imageFile"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            updateField("image", event.target?.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="bg-black border-beige/20 text-sm"
                    />
                  </div>
                </div>

                {editingProject.hasVideo && (
                  <div>
                    <Label htmlFor="videoUrl">Video URL (Optional)</Label>
                    <Input
                      id="videoUrl"
                      value={editingProject.videoUrl || ""}
                      onChange={(e) => updateField("videoUrl", e.target.value)}
                      className="bg-black border-beige/20"
                      placeholder="https://player.vimeo.com/video/123456789?autoplay=1&loop=1&muted=1"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="conversion">Conversion Rate</Label>
                    <Input
                      id="conversion"
                      value={editingProject.metrics.conversion}
                      onChange={(e) => updateField("metrics", { ...editingProject.metrics, conversion: e.target.value })}
                      className="bg-black border-beige/20"
                      placeholder="420%"
                    />
                  </div>
                  <div>
                    <Label htmlFor="loadTime">Load Time</Label>
                    <Input
                      id="loadTime"
                      value={editingProject.metrics.loadTime}
                      onChange={(e) => updateField("metrics", { ...editingProject.metrics, loadTime: e.target.value })}
                      className="bg-black border-beige/20"
                      placeholder="0.6s"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="featured"
                      checked={editingProject.featured}
                      onCheckedChange={(checked) => updateField("featured", checked)}
                    />
                    <Label htmlFor="featured">Featured</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="hasVideo"
                      checked={editingProject.hasVideo}
                      onCheckedChange={(checked) => updateField("hasVideo", checked)}
                    />
                    <Label htmlFor="hasVideo">Has Video</Label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tags">Tags (comma separated)</Label>
                    <Input
                      id="tags"
                      value={editingProject.tags.join(", ")}
                      onChange={(e) => updateField("tags", e.target.value.split(",").map(tag => tag.trim()))}
                      className="bg-black border-beige/20"
                      placeholder="Sustainable Fashion, Story-driven"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tech">Tech Stack (comma separated)</Label>
                    <Input
                      id="tech"
                      value={editingProject.tech.join(", ")}
                      onChange={(e) => updateField("tech", e.target.value.split(",").map(tech => tech.trim()))}
                      className="bg-black border-beige/20"
                      placeholder="Shopify Plus, Custom Apps, Mobile First"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <select
                    value={editingProject.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className="bg-black border border-beige/20 rounded-md px-3 py-2 text-white w-full focus:outline-none focus:border-beige/50"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleCMS;

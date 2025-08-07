import { motion } from "framer-motion";
import { useState, useMemo, memo, useEffect, useCallback } from "react";
import {
  ExternalLink,
  Play,
  Search,
  Filter,
  Star,
  TrendingUp,
  Zap,
  ShoppingCart,
  Settings,
  RefreshCw,
} from "lucide-react";
import {
  loadPortfolioProjects,
  getPublishedProjects,
  onPortfolioUpdate,
} from "../lib/portfolio-sync";
import { portfolioService } from "../lib/supabase";
import ElegantNavigation from "../components/sections/ElegantNavigation";
import Footer from "../components/sections/Footer";
import OptimizedImage from "../components/OptimizedImage";
import ImageComparisonSection from "../components/sections/ImageComparisonSection";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const Work = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Projects");
  const [portfolioProjects, setPortfolioProjects] = useState<any[]>([]);
  const [isUsingCMS, setIsUsingCMS] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());

  // Default portfolio projects (fallback when no CMS data)
  const defaultPortfolioProjects = [
    {
      id: 1,
      title: "Kotn - Sustainable Fashion",
      brand: "Kotn",
      description:
        "Egyptian cotton fashion brand with sustainable supply chain storytelling and impact tracking.",
      image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800",
      videoUrl:
        "https://player.vimeo.com/video/847503258?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Sustainable Fashion", "Story-driven"],
      tech: ["Shopify Plus", "Custom Apps", "Mobile First"],
      metrics: {
        conversion: "420%",
        loadTime: "0.6s",
      },
      liveUrl: "https://kotn.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 2,
      title: "Rothy's - Sustainable Shoes",
      brand: "Rothy's",
      description:
        "Recycled material shoes with 3D knitting technology showcase and size matching tools.",
      image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800",
      videoUrl:
        "https://player.vimeo.com/video/743163629?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["3D Technology", "Sustainability"],
      tech: ["Shopify Plus", "AR Integration", "Custom Quiz"],
      metrics: {
        conversion: "385%",
        loadTime: "0.7s",
      },
      liveUrl: "https://rothys.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 3,
      title: "Fenty Beauty - Inclusive Beauty",
      brand: "Fenty Beauty",
      description:
        "Inclusive beauty brand with shade matching technology and virtual try-on experiences.",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
      videoUrl:
        "https://player.vimeo.com/video/731423904?autoplay=1&loop=1&muted=1",
      category: "Beauty",
      tags: ["Shade Matching", "AR Try-On"],
      tech: ["Shopify Plus", "AR Technology", "Live Chat"],
      metrics: {
        conversion: "450%",
        loadTime: "0.5s",
      },
      liveUrl: "https://fentybeauty.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 4,
      title: "Herbivore Botanicals - Clean Beauty",
      brand: "Herbivore",
      description:
        "Clean beauty brand with ingredient transparency and skin analysis quiz integration.",
      image:
        "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=800",
      category: "Beauty",
      tags: ["Clean Beauty", "Ingredient Focus"],
      tech: ["Shopify", "Quiz Integration", "Clean Code"],
      metrics: {
        conversion: "340%",
        loadTime: "0.8s",
      },
      liveUrl: "https://herbivorebotanicals.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 5,
      title: "Burrow - Modular Furniture",
      brand: "Burrow",
      description:
        "Modular furniture with 3D room visualization and configuration tools for custom setups.",
      image:
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800",
      videoUrl:
        "https://player.vimeo.com/video/736275204?autoplay=1&loop=1&muted=1",
      category: "Home & Garden",
      tags: ["3D Visualization", "Modular Design"],
      tech: ["Shopify Plus", "3D Technology", "Custom Builder"],
      metrics: {
        conversion: "375%",
        loadTime: "0.9s",
      },
      liveUrl: "https://burrow.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 6,
      title: "Tuft & Needle - Sleep Innovation",
      brand: "Tuft & Needle",
      description:
        "Sleep technology brand with mattress selector quiz and sleep tracking integration.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
      category: "Home & Garden",
      tags: ["Sleep Tech", "Quiz Builder"],
      tech: ["Shopify", "Sleep Quiz", "Trial System"],
      metrics: {
        conversion: "320%",
        loadTime: "0.7s",
      },
      liveUrl: "https://tuftandneedle.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 7,
      title: "Notion - Productivity Tools",
      brand: "Notion",
      description:
        "Productivity platform with interactive demos and template marketplace integration.",
      image:
        "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800",
      videoUrl:
        "https://player.vimeo.com/video/567890123?autoplay=1&loop=1&muted=1",
      category: "Technology",
      tags: ["Interactive Demo", "Template Market"],
      tech: ["Custom Platform", "Demo Integration", "API"],
      metrics: {
        conversion: "410%",
        loadTime: "0.6s",
      },
      liveUrl: "https://notion.so/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 8,
      title: "Frame.io - Video Collaboration",
      brand: "Frame.io",
      description:
        "Video collaboration platform with interactive workflow demos and team management tools.",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
      category: "Technology",
      tags: ["Video Platform", "Collaboration"],
      tech: ["Enterprise", "Video Tech", "Team Tools"],
      metrics: {
        conversion: "355%",
        loadTime: "0.8s",
      },
      liveUrl: "https://frame.io/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 9,
      title: "Thrive Market - Organic Grocery",
      brand: "Thrive Market",
      description:
        "Organic grocery delivery with membership model and personalized shopping experience.",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800",
      videoUrl:
        "https://player.vimeo.com/video/789123456?autoplay=1&loop=1&muted=1",
      category: "Food & Beverage",
      tags: ["Subscription Model", "Organic Focus"],
      tech: ["Shopify Plus", "Subscription", "Organic Certified"],
      metrics: {
        conversion: "390%",
        loadTime: "0.7s",
      },
      liveUrl: "https://thrivemarket.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 10,
      title: "Daily Harvest - Superfood Delivery",
      brand: "Daily Harvest",
      description:
        "Superfood delivery service with nutritional tracking and meal planning tools.",
      image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
      category: "Food & Beverage",
      tags: ["Superfood", "Meal Planning"],
      tech: ["Shopify Plus", "Nutrition API", "Meal Planner"],
      metrics: {
        conversion: "365%",
        loadTime: "0.6s",
      },
      liveUrl: "https://daily-harvest.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 11,
      title: "Mejuri - Fine Jewelry",
      brand: "Mejuri",
      description:
        "Fine jewelry brand with virtual try-on technology and personalization features.",
      image:
        "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800",
      videoUrl:
        "https://player.vimeo.com/video/456789123?autoplay=1&loop=1&muted=1",
      category: "Jewelry",
      tags: ["Virtual Try-On", "Fine Jewelry"],
      tech: ["Shopify Plus", "AR Technology", "Luxury Experience"],
      metrics: {
        conversion: "425%",
        loadTime: "0.5s",
      },
      liveUrl: "https://mejuri.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 12,
      title: "Outdoor Voices - Athletic Wear",
      brand: "Outdoor Voices",
      description:
        "Community-driven athletic wear brand with social fitness integration and local event features.",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
      videoUrl:
        "https://player.vimeo.com/video/678912345?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Community Focus", "Athletic Wear"],
      tech: ["Shopify Plus", "Community Features", "Event API"],
      metrics: {
        conversion: "365%",
        loadTime: "0.6s",
      },
      liveUrl: "https://outdoorvoices.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 13,
      title: "Allbirds - Sustainable Footwear",
      brand: "Allbirds",
      description:
        "Eco-friendly footwear brand with carbon footprint tracking and sustainable material showcase.",
      image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",
      videoUrl:
        "https://player.vimeo.com/video/456789012?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Sustainable Materials", "Carbon Tracking"],
      tech: ["Shopify Plus", "Sustainability API", "Carbon Calculator"],
      metrics: {
        conversion: "395%",
        loadTime: "0.5s",
      },
      liveUrl: "https://allbirds.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 14,
      title: "Gymshark - Athletic Performance",
      brand: "Gymshark",
      description:
        "High-performance athletic wear with community features and workout tracking integration.",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800",
      videoUrl:
        "https://player.vimeo.com/video/567890234?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Athletic Performance", "Community"],
      tech: ["Shopify Plus", "Community Platform", "Mobile App"],
      metrics: {
        conversion: "445%",
        loadTime: "0.4s",
      },
      liveUrl: "https://gymshark.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 15,
      title: "Kylie Cosmetics - Beauty Empire",
      brand: "Kylie Cosmetics",
      description:
        "Celebrity beauty brand with viral product launches and social media integration.",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
      category: "Beauty",
      tags: ["Celebrity Brand", "Social Integration"],
      tech: ["Shopify Plus", "Social API", "Launch System"],
      metrics: {
        conversion: "520%",
        loadTime: "0.6s",
      },
      liveUrl: "https://kyliecosmetics.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 16,
      title: "MVMT - Minimalist Watches",
      brand: "MVMT",
      description:
        "Direct-to-consumer watch brand with personalization features and style matching quiz.",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800",
      videoUrl:
        "https://player.vimeo.com/video/678901345?autoplay=1&loop=1&muted=1",
      category: "Jewelry",
      tags: ["Minimalist Design", "Personalization"],
      tech: ["Shopify Plus", "Style Quiz", "Custom Engraving"],
      metrics: {
        conversion: "385%",
        loadTime: "0.5s",
      },
      liveUrl: "https://mvmt.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 17,
      title: "Death Wish Coffee - Bold Brews",
      brand: "Death Wish Coffee",
      description:
        "World's strongest coffee with subscription model and brewing guides integration.",
      image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800",
      category: "Food & Beverage",
      tags: ["Subscription Model", "Strong Coffee"],
      tech: ["Shopify Plus", "Subscription Engine", "Brewing Guides"],
      metrics: {
        conversion: "375%",
        loadTime: "0.7s",
      },
      liveUrl: "https://deathwishcoffee.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 18,
      title: "Pura Vida - Artisan Jewelry",
      brand: "Pura Vida",
      description:
        "Handcrafted jewelry with charity partnerships and artisan story integration.",
      image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800",
      videoUrl:
        "https://player.vimeo.com/video/789012456?autoplay=1&loop=1&muted=1",
      category: "Jewelry",
      tags: ["Artisan Crafted", "Charity Partnership"],
      tech: ["Shopify Plus", "Charity Integration", "Artisan Stories"],
      metrics: {
        conversion: "410%",
        loadTime: "0.6s",
      },
      liveUrl: "https://puravidabracelets.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 19,
      title: "Bombas - Comfort Socks",
      brand: "Bombas",
      description:
        "Comfort-focused socks with social impact tracking and donation matching program.",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
      category: "Fashion",
      tags: ["Social Impact", "Comfort Technology"],
      tech: ["Shopify Plus", "Impact Tracking", "Donation System"],
      metrics: {
        conversion: "425%",
        loadTime: "0.5s",
      },
      liveUrl: "https://bombas.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 20,
      title: "Huel - Complete Nutrition",
      brand: "Huel",
      description:
        "Nutritionally complete food with meal planning tools and health tracking integration.",
      image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
      videoUrl:
        "https://player.vimeo.com/video/890123567?autoplay=1&loop=1&muted=1",
      category: "Food & Beverage",
      tags: ["Complete Nutrition", "Health Tracking"],
      tech: ["Shopify Plus", "Nutrition Calculator", "Health API"],
      metrics: {
        conversion: "395%",
        loadTime: "0.6s",
      },
      liveUrl: "https://huel.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 21,
      title: "Triangl - Designer Swimwear",
      brand: "Triangl",
      description:
        "Luxury swimwear brand with virtual fitting technology and seasonal collections.",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800",
      category: "Fashion",
      tags: ["Luxury Swimwear", "Virtual Fitting"],
      tech: ["Shopify Plus", "AR Fitting", "Seasonal Collections"],
      metrics: {
        conversion: "465%",
        loadTime: "0.5s",
      },
      liveUrl: "https://triangl.com/",
      featured: true,
      hasVideo: false,
    },
    {
      id: 22,
      title: "Fashion Nova - Fast Fashion",
      brand: "Fashion Nova",
      description:
        "Trendy fashion with influencer integration and real-time inventory management.",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800",
      videoUrl:
        "https://player.vimeo.com/video/901234678?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Influencer Marketing", "Fast Fashion"],
      tech: ["Shopify Plus", "Influencer Platform", "Real-time Inventory"],
      metrics: {
        conversion: "385%",
        loadTime: "0.7s",
      },
      liveUrl: "https://fashionnova.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 23,
      title: "Casper - Sleep Innovation",
      brand: "Casper",
      description:
        "Revolutionary sleep products with sleep tracking and personalized recommendations.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
      category: "Home & Garden",
      tags: ["Sleep Technology", "Personalization"],
      tech: ["Shopify Plus", "Sleep Quiz", "Smart Recommendations"],
      metrics: {
        conversion: "430%",
        loadTime: "0.6s",
      },
      liveUrl: "https://casper.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 24,
      title: "Warby Parker - Eyewear Revolution",
      brand: "Warby Parker",
      description:
        "Affordable designer eyewear with virtual try-on and home try-on program.",
      image: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800",
      videoUrl:
        "https://player.vimeo.com/video/012345789?autoplay=1&loop=1&muted=1",
      category: "Fashion",
      tags: ["Virtual Try-On", "Home Try-On"],
      tech: ["Shopify Plus", "AR Technology", "Try-On Program"],
      metrics: {
        conversion: "455%",
        loadTime: "0.5s",
      },
      liveUrl: "https://warbyparker.com/",
      featured: true,
      hasVideo: true,
    },
    {
      id: 25,
      title: "Glossier - Beauty Community",
      brand: "Glossier",
      description:
        "Community-driven beauty brand with user-generated content and skincare diagnostics.",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
      category: "Beauty",
      tags: ["Community Driven", "User Generated"],
      tech: ["Shopify Plus", "Community Platform", "Skin Diagnostics"],
      metrics: {
        conversion: "475%",
        loadTime: "0.4s",
      },
      liveUrl: "https://glossier.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 26,
      title: "Dollar Shave Club - Subscription Grooming",
      brand: "Dollar Shave Club",
      description:
        "Grooming subscription service with personalized product recommendations and scheduling.",
      image: "https://images.unsplash.com/photo-1493256338651-d82f7acb2b38?w=800",
      videoUrl:
        "https://player.vimeo.com/video/123456890?autoplay=1&loop=1&muted=1",
      category: "Beauty",
      tags: ["Subscription Service", "Personalization"],
      tech: ["Shopify Plus", "Subscription Engine", "Smart Scheduling"],
      metrics: {
        conversion: "405%",
        loadTime: "0.6s",
      },
      liveUrl: "https://dollarshaveclub.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 27,
      title: "Brooklinen - Luxury Bedding",
      brand: "Brooklinen",
      description:
        "Premium bedding with material education and sleep comfort matching system.",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
      category: "Home & Garden",
      tags: ["Luxury Bedding", "Material Education"],
      tech: ["Shopify Plus", "Comfort Quiz", "Material Guide"],
      metrics: {
        conversion: "390%",
        loadTime: "0.7s",
      },
      liveUrl: "https://brooklinen.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 28,
      title: "Chubbies - Fun Menswear",
      brand: "Chubbies",
      description:
        "Fun men's shorts and apparel with gamified shopping and social sharing features.",
      image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800",
      category: "Fashion",
      tags: ["Fun Apparel", "Gamification"],
      tech: ["Shopify Plus", "Gamification", "Social Sharing"],
      metrics: {
        conversion: "365%",
        loadTime: "0.6s",
      },
      liveUrl: "https://chubbiesshorts.com/",
      featured: false,
      hasVideo: false,
    },
    {
      id: 29,
      title: "Ritual - Smart Vitamins",
      brand: "Ritual",
      description:
        "Science-backed vitamins with ingredient transparency and health tracking integration.",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800",
      videoUrl:
        "https://player.vimeo.com/video/234567901?autoplay=1&loop=1&muted=1",
      category: "Health & Wellness",
      tags: ["Science-Backed", "Transparency"],
      tech: ["Shopify Plus", "Health Tracking", "Ingredient Database"],
      metrics: {
        conversion: "420%",
        loadTime: "0.5s",
      },
      liveUrl: "https://ritual.com/",
      featured: false,
      hasVideo: true,
    },
    {
      id: 30,
      title: "Patagonia - Outdoor Gear",
      brand: "Patagonia",
      description:
        "Sustainable outdoor gear with environmental impact tracking and repair guides.",
      image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800",
      category: "Sports & Outdoors",
      tags: ["Sustainability", "Outdoor Performance"],
      tech: ["Shopify Plus", "Impact Tracking", "Repair Guides"],
      metrics: {
        conversion: "415%",
        loadTime: "0.6s",
      },
      liveUrl: "https://patagonia.com/",
      featured: true,
      hasVideo: false,
    },
  ];

  // Load projects from Supabase with localStorage fallback
  const loadProjects = useCallback(async (showNotification = false) => {
    try {
      // First try Supabase
      const supabaseProjects = await portfolioService.getPublished();
      if (supabaseProjects.length > 0) {
        const convertedProjects = supabaseProjects.map((project) => ({
          id: parseInt(project.id.replace(/-/g, '').substring(0, 8), 16), // Convert UUID to number for compatibility
          title: project.title,
          brand: project.brand,
          description: project.description,
          image: project.image,
          videoUrl: project.video_url,
          category: project.category,
          tags: project.tags,
          tech: project.tech,
          metrics: {
            conversion: project.metrics.conversion,
            loadTime: project.metrics.load_time,
          },
          liveUrl: project.live_url,
          featured: project.featured,
          hasVideo: project.has_video,
        }));
        setPortfolioProjects(convertedProjects);
        setIsUsingCMS(true);
        setLastUpdated(new Date().toISOString());
        // Cache for offline use
        localStorage.setItem("portfolio_cache", JSON.stringify(convertedProjects));
        if (showNotification) {
          toast.success(`Portfolio updated! Loaded ${convertedProjects.length} projects from database`);
        }
        console.log(`✅ Successfully loaded ${convertedProjects.length} projects from Supabase`);
        return;
      }
    } catch (error) {
      console.error('Error loading from Supabase:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown database error';
      if (showNotification) {
        toast.error(`Database error: ${errorMessage}. Using cached data.`);
      }
    }

    // Fallback to localStorage
    try {
      const cachedProjects = localStorage.getItem("portfolio_cache");
      if (cachedProjects) {
        const parsedProjects = JSON.parse(cachedProjects);
        setPortfolioProjects(parsedProjects);
        setIsUsingCMS(true);
        if (showNotification) {
          toast.info("Using cached portfolio data");
        }
        return;
      }
    } catch (error) {
      console.error('Error loading cached data:', error);
    }

    // Final fallback to localStorage CMS or default data
    const localCmsProjects = getPublishedProjects();
    if (localCmsProjects.length > 0) {
      const convertedProjects = localCmsProjects.map((project, index) => ({
        id: parseInt(project.id),
        title: project.title,
        brand: project.brand,
        description: project.description,
        image: project.image,
        videoUrl: project.video_url || project.videoUrl, // Handle both field names
        category: project.category,
        tags: project.tags,
        tech: project.tech,
        metrics: {
          conversion: project.metrics.conversion,
          loadTime: project.metrics.load_time || project.metrics.loadTime, // Handle both field names
        },
        liveUrl: project.live_url || project.liveUrl, // Handle both field names
        featured: project.featured,
        hasVideo: project.has_video !== undefined ? project.has_video : project.hasVideo, // Handle both field names
      }));
      setPortfolioProjects(convertedProjects);
      setIsUsingCMS(true);
      if (showNotification) {
        toast.info("Using local CMS data");
      }
    } else {
      setPortfolioProjects(defaultPortfolioProjects);
      setIsUsingCMS(false);
      if (showNotification) {
        toast.warning("Using default portfolio data");
      }
    }
  }, []);

  // Manual refresh function with enhanced Supabase pull
  const refreshData = useCallback(async () => {
    setIsUsingCMS(false); // Reset to show loading state
    toast.info("🔄 Pulling fresh data from Supabase...");

    try {
      // Clear cache first to force fresh fetch
      localStorage.removeItem("portfolio_cache");

      // Force reload from Supabase
      await loadProjects(true);

      // Update timestamp
      setLastUpdated(new Date().toISOString());

      toast.success("✅ Portfolio refreshed with latest data!");
    } catch (error) {
      console.error('Refresh error:', error);
      toast.error("❌ Failed to refresh data from Supabase");
    }
  }, [loadProjects]);

  // Load projects from Supabase/CMS data with real-time updates
  useEffect(() => {
    // Set default projects immediately for instant render
    setPortfolioProjects(defaultPortfolioProjects);

    // Then try to load from Supabase/CMS
    loadProjects(false);

    // Set up Supabase real-time subscription
    const supabaseUnsubscribe = portfolioService.subscribeToChanges((payload) => {
      console.log('📡 Supabase change detected, reloading projects...', payload);

      // Clear cache first for fresh data
      localStorage.removeItem("portfolio_cache");

      // Reload with notification
      loadProjects(true);

      toast.info('Portfolio updated from CMS!', {
        description: 'Your changes are now live'
      });
    });

    // Listen for localStorage updates from CMS (fallback)
    const localStorageUnsubscribe = onPortfolioUpdate(() => {
      console.log('Local storage change detected');
      loadProjects(true);
    });

    // Add keyboard shortcut for refresh (Ctrl/Cmd + R)
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'r' && e.shiftKey) {
        e.preventDefault();
        refreshData();
      }
    };

    // Listen for manual updates from CMS
    const handlePortfolioUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      console.log('🎯 Cross-page update received:', customEvent.detail);
      localStorage.removeItem("portfolio_cache");
      loadProjects(true);
      toast.success('Portfolio updated!', {
        description: `${customEvent.detail.type === 'create' ? 'Project added' : 'Project updated'} from CMS`
      });
    };

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('portfolioUpdated', handlePortfolioUpdate);

    return () => {
      supabaseUnsubscribe();
      localStorageUnsubscribe();
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('portfolioUpdated', handlePortfolioUpdate);
    };
  }, [loadProjects, refreshData]);

  // Dynamic categories based on actual projects
  const categories = useMemo(() => {
    const categoryCount: { [key: string]: number } = {};

    portfolioProjects.forEach((project) => {
      categoryCount[project.category] =
        (categoryCount[project.category] || 0) + 1;
    });

    const dynamicCategories = [
      { name: "All Projects", count: portfolioProjects.length },
      ...Object.entries(categoryCount).map(([name, count]) => ({
        name,
        count,
      })),
    ];

    return dynamicCategories;
  }, [portfolioProjects]);

  // Optimized filter projects with useMemo for better performance
  const filteredProjects = useMemo(() => {
    return portfolioProjects.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.tags.some((tag) =>
          tag.toLowerCase().includes(searchTerm.toLowerCase()),
        );
      const matchesCategory =
        selectedCategory === "All Projects" ||
        project.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, portfolioProjects]);

  return (
    <div className="min-h-screen bg-black text-white relative">
      {/* Glossy overlay effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.01] to-transparent pointer-events-none"></div>
      
      <ElegantNavigation />

      {/* Hero Section */}
      <section className="relative py-20 px-8 bg-black backdrop-blur-sm overflow-hidden border-b border-white/5">
        {/* Glossy reflections */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/[0.02] rounded-full filter blur-[64px]"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-white/[0.015] rounded-full filter blur-[64px]"></div>
        </div>

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="text-5xl md:text-7xl font-bold mb-6"
          >
            Our <span className="text-beige">Portfolio</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-xl text-gray-400 mb-12 max-w-3xl mx-auto"
          >
            Discover our collection of high-converting Shopify stores that
            combine stunning design with powerful performance optimization.
          </motion.p>

          {/* Admin Access Button and CMS Status */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {/* CMS Status Indicator */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md rounded-lg px-3 py-2 text-xs border border-white/10">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isUsingCMS
                      ? "bg-green-400 animate-pulse"
                      : "bg-yellow-400"
                  }`}
                ></div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                    <span className="text-gray-300 font-medium">
                      {isUsingCMS ? "Supabase Live" : "Default Mode"}
                    </span>
                    <span className="text-green-400 text-xs">v7.0.6</span>
                  </div>
                  <span className="text-gray-500 text-xs">
                    {portfolioProjects.length} projects • {new Date(lastUpdated).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              <button
                onClick={refreshData}
                className="p-2 text-gray-500 hover:text-beige bg-black/60 backdrop-blur-md rounded-lg border border-white/10 hover:border-beige/30 transition-all duration-300 group"
                title="Refresh Portfolio Data (Ctrl+Shift+R)"
              >
                <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" />
              </button>
            </div>

            <button
              onClick={() => (window.location.href = "/admin/portfolio")}
              className="group flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-beige text-xs bg-black/60 backdrop-blur-md rounded-lg border border-white/10 hover:border-beige/30 transition-all duration-300"
              title="Edit Portfolio Content"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden group-hover:block">Edit Content</span>
            </button>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="bg-black/95 backdrop-blur-md py-6 sm:py-8 border-y border-white/10 shadow-2xl relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent"></div>
        <div className="max-w-[1152px] mx-auto px-4 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="flex-1 relative max-w-full sm:max-w-[448px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/80 backdrop-blur-md border border-white/20 rounded-lg py-3 pl-9 sm:pl-10 pr-4 text-sm sm:text-base text-white placeholder-gray-400 focus:outline-none focus:border-beige/50 transition-all duration-300"
              />
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-beige" />
              <span className="text-gray-400 text-xs sm:text-sm">
                Filter by category:
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-4 justify-center">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => setSelectedCategory(category.name)}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 ${
                  selectedCategory === category.name
                    ? "bg-beige text-charcoal shadow-lg"
                    : "bg-black/60 backdrop-blur-md text-gray-400 hover:bg-black/80 border border-white/10 hover:border-white/20"
                }`}
              >
                <span>{category.name}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    selectedCategory === category.name
                      ? "bg-charcoal/20 text-charcoal"
                      : "bg-beige/20 text-beige"
                  }`}
                >
                  {category.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-8 sm:py-12 lg:py-16 bg-black relative">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] via-transparent to-white/[0.01]"></div>
        <div className="max-w-[1280px] mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.3) }}
                whileHover={{ scale: 1.01 }}
                className={`relative rounded-xl sm:rounded-2xl border overflow-hidden transition-all duration-300 ${
                  project.featured
                    ? "bg-black/95 backdrop-blur-md border-beige/30 shadow-2xl shadow-beige/10"
                    : "bg-black/85 backdrop-blur-sm border-white/10 shadow-xl hover:shadow-2xl hover:border-white/20"
                }`}
              >
                {/* Featured Badge */}
                {project.featured && (
                  <div className="absolute top-4 left-4 z-10 bg-beige text-charcoal text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
                    <Star className="w-3 h-3" />
                    <span>Featured</span>
                  </div>
                )}

                {/* Media Container */}
                <div className="relative overflow-hidden">
                  {project.hasVideo ? (
                    <div className="aspect-video relative">
                      <iframe
                        src={project.videoUrl}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                      <div className="absolute top-4 right-4 bg-beige text-charcoal text-sm font-medium px-3 py-1 rounded-full flex items-center gap-2">
                        <Play className="w-3 h-3" />
                        <span>Video</span>
                      </div>
                    </div>
                  ) : (
                    <OptimizedImage
                      src={project.image}
                      alt={project.title}
                      className="w-full h-48 object-cover transition-transform duration-200 hover:scale-102"
                      width={400}
                      height={192}
                      loading={index < 6 ? "eager" : "lazy"}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-1 sm:gap-0">
                    <h3 className="text-base font-bold transition-colors duration-300 hover:text-beige">
                      {project.title}
                    </h3>
                    <span className="text-beige text-xs sm:text-sm font-medium">
                      {project.brand}
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm leading-relaxed mb-4">
                    {project.description}
                  </p>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
                    {project.tech.map((tech, techIndex) => (
                      <span
                        key={techIndex}
                        className="bg-black/80 backdrop-blur-sm border border-beige/20 text-beige text-xs px-2 py-1 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4">
                    {project.tags.map((tag, tagIndex) => (
                      <span
                        key={tagIndex}
                        className="bg-beige/20 text-beige text-xs px-2 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 text-center">
                    <div className="bg-black/90 backdrop-blur-sm rounded-lg p-2 sm:p-3 border border-white/10">
                      <div className="flex items-center justify-center gap-1 text-green-400 text-sm sm:text-lg font-bold">
                        <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span>{project.metrics.conversion}</span>
                      </div>
                      <div className="text-gray-400 text-xs">Conversion</div>
                    </div>
                    <div className="bg-black/90 backdrop-blur-sm rounded-lg p-2 sm:p-3 border border-white/10">
                      <div className="flex items-center justify-center gap-1 text-beige text-sm sm:text-lg font-bold">
                        <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span>{project.metrics.loadTime}</span>
                      </div>
                      <div className="text-gray-400 text-xs">Load Time</div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-beige text-sm font-medium hover:text-beige/80 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Visit Live Site</span>
                    </a>
                    <button className="flex items-center gap-1 text-gray-400 text-sm font-medium hover:text-gray-300 transition-colors">
                      <ShoppingCart className="w-4 h-4" />
                      <span>Before/After</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Image Comparison Section */}
      <ImageComparisonSection />


      {/* Results & Stats Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-black relative border-y border-white/5">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-1/4 w-64 h-64 bg-white/[0.015] rounded-full filter blur-[120px]"></div>
          <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-white/[0.01] rounded-full filter blur-[140px]"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl font-bold mb-4 sm:mb-6">
              Proven <span className="text-beige">Results</span>
            </h2>
            <p className="text-base text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Our data-driven approach consistently delivers measurable
              improvements
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 mb-12 sm:mb-16">
            {[
              {
                number: "380%",
                label: "Average Conversion Increase",
                icon: TrendingUp,
              },
              { number: "0.6s", label: "Average Load Time", icon: Zap },
              { number: "150+", label: "Stores Launched", icon: ShoppingCart },
              { number: "98%", label: "Client Satisfaction", icon: Star },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                className="text-center p-4 sm:p-6 bg-black/90 backdrop-blur-md border border-white/15 rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl hover:border-beige/30 transition-all duration-300"
              >
                <stat.icon className="w-6 h-6 sm:w-8 sm:h-8 text-beige mx-auto mb-3 sm:mb-4" />
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-beige mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-400 text-xs sm:text-sm">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Technologies We Use */}
          <div className="text-center">
            <h3 className="text-lg font-bold mb-6 sm:mb-8">
              Technologies We Master
            </h3>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              {[
                "Shopify Plus",
                "React",
                "TypeScript",
                "Liquid",
                "JavaScript",
                "CSS3",
                "HTML5",
                "Node.js",
                "GraphQL",
                "REST APIs",
                "Figma",
                "Adobe Creative Suite",
                "Git",
                "Vercel",
              ].map((tech, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.15, delay: index * 0.02 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05 }}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 bg-black/80 backdrop-blur-sm border border-beige/20 text-beige text-xs sm:text-sm rounded-full hover:border-beige/40 transition-all duration-300 cursor-pointer"
                >
                  {tech}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-8 text-center bg-black relative overflow-hidden border-t border-white/10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-white/[0.02] rounded-full filter blur-[200px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/[0.01] to-transparent"></div>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.01 }}
            className="bg-black/90 backdrop-blur-md border border-white/20 rounded-2xl p-12 shadow-2xl hover:shadow-3xl hover:border-beige/30 transition-all duration-300"
          >
            <h2 className="text-4xl font-bold mb-6">
              Ready to Create Your{" "}
              <span className="text-beige">Success Story?</span>
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
              Let's build a store that not only looks amazing but also converts
              visitors into loyal customers. Your competitors won't know what
              hit them.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-beige text-black font-semibold rounded-lg hover:bg-beige/90 transition-all duration-300 shadow-lg"
              >
                Start Your Project
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 border border-beige text-beige font-semibold rounded-lg hover:border-beige/80 transition-all duration-300"
              >
                Free Store Analysis
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />

      {/* Toast Notifications */}
      <Toaster
        position="bottom-right"
        theme="dark"
        richColors
        closeButton
      />
    </div>
  );
};

Work.displayName = "Work";

export default memo(Work);

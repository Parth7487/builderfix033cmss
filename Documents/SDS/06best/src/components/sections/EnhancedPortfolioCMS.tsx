import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Upload,
  Save,
  X,
  Image as ImageIcon,
  Eye,
  ExternalLink,
  TrendingUp,
  Zap,
  Settings,
  Grid,
  List,
  Star,
  Play,
  Copy,
  Download,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
// Removed Select imports to fix hook errors
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OptimizedImage from "@/components/OptimizedImage";
import { toast } from "sonner";

interface PortfolioProject {
  id: string;
  title: string;
  brand: string;
  description: string;
  category: string;
  tags: string[];
  tech: string[];
  image: string;
  videoUrl?: string;
  liveUrl: string;
  featured: boolean;
  hasVideo: boolean;
  metrics: {
    conversion: string;
    loadTime: string;
  };
  status: "draft" | "published" | "archived";
  createdAt: string;
  updatedAt: string;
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
];

export const EnhancedPortfolioCMS = () => {
  const [projects, setProjects] = useState<PortfolioProject[]>(DEFAULT_PROJECTS);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Load projects from localStorage
  useEffect(() => {
    try {
      const savedProjects = localStorage.getItem("portfolio_projects");
      if (savedProjects) {
        const parsedProjects = JSON.parse(savedProjects);
        if (Array.isArray(parsedProjects) && parsedProjects.length > 0) {
          setProjects(parsedProjects);
        }
      }
    } catch (error) {
      console.error("Error loading projects:", error);
      // Keep DEFAULT_PROJECTS from initial state
    }
  }, []);

  // Save projects to localStorage
  const saveProjects = useCallback((newProjects: PortfolioProject[]) => {
    setProjects(newProjects);
    localStorage.setItem("portfolio_projects", JSON.stringify(newProjects));
    // Trigger storage event for Work page to update
    window.dispatchEvent(new StorageEvent("storage", {
      key: "portfolio_projects",
      newValue: JSON.stringify(newProjects),
    }));
    toast.success("Projects saved successfully!");
  }, []);

  // Create new project
  const createProject = () => {
    const newProject: PortfolioProject = {
      id: Date.now().toString(),
      title: "New Project",
      brand: "Brand Name",
      description: "Project description...",
      category: "Fashion",
      tags: ["New Tag"],
      tech: ["Shopify Plus"],
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
      liveUrl: "https://example.com",
      featured: false,
      hasVideo: false,
      metrics: { conversion: "0%", loadTime: "0s" },
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingProject(newProject);
    setIsEditing(true);
  };

  // Edit project
  const editProject = (project: PortfolioProject) => {
    setEditingProject({ ...project });
    setIsEditing(true);
  };

  // Save edited project
  const saveProject = () => {
    if (!editingProject) return;

    const updatedProject = {
      ...editingProject,
      updatedAt: new Date().toISOString(),
    };

    const existingIndex = projects.findIndex(p => p.id === editingProject.id);
    let newProjects;

    if (existingIndex >= 0) {
      newProjects = [...projects];
      newProjects[existingIndex] = updatedProject;
    } else {
      newProjects = [...projects, updatedProject];
    }

    saveProjects(newProjects);
    setIsEditing(false);
    setEditingProject(null);
  };

  // Delete project
  const deleteProject = (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      const newProjects = projects.filter(p => p.id !== id);
      saveProjects(newProjects);
    }
  };

  // Duplicate project
  const duplicateProject = (project: PortfolioProject) => {
    const duplicated = {
      ...project,
      id: Date.now().toString(),
      title: `${project.title} (Copy)`,
      status: "draft" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveProjects([...projects, duplicated]);
  };

  // Export projects
  const exportProjects = () => {
    const dataStr = JSON.stringify(projects, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "portfolio-projects.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Reset to defaults
  const resetToDefaults = () => {
    if (confirm("Reset to default projects? This will overwrite all current data.")) {
      saveProjects(DEFAULT_PROJECTS);
    }
  };

  // Update editing project field
  const updateField = (field: keyof PortfolioProject, value: any) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      [field]: value,
    });
  };

  // Update tags
  const updateTags = (tagString: string) => {
    const tags = tagString.split(",").map(tag => tag.trim()).filter(Boolean);
    updateField("tags", tags);
  };

  // Update tech
  const updateTech = (techString: string) => {
    const tech = techString.split(",").map(t => t.trim()).filter(Boolean);
    updateField("tech", tech);
  };

  // Filter projects
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === "all" || project.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  // Safety check
  if (!projects || projects.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-beige mb-4">Loading Portfolio CMS...</h2>
          <Button onClick={() => setProjects(DEFAULT_PROJECTS)} className="bg-beige text-black">
            Initialize CMS
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-beige mb-2">Portfolio CMS</h1>
            <p className="text-gray-400">Manage all your work page content</p>
          </div>
          
          <div className="flex items-center gap-4">
            <Button onClick={exportProjects} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={resetToDefaults} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button onClick={createProject} className="bg-beige text-black hover:bg-beige/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 bg-charcoal border-beige/20"
            />
            
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-40 bg-charcoal border border-beige/20 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-beige/50"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Projects Grid/List */}
        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              layout
              className={`bg-charcoal/80 rounded-lg border border-beige/20 overflow-hidden ${
                viewMode === "list" ? "flex" : ""
              }`}
            >
              {/* Project Image */}
              <div className={`relative ${viewMode === "list" ? "w-48 h-32" : "h-48"}`}>
                <OptimizedImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover"
                  width={400}
                  height={192}
                />
                
                {/* Status Badge */}
                <Badge
                  className={`absolute top-2 left-2 ${
                    project.status === "published" ? "bg-green-600" :
                    project.status === "draft" ? "bg-yellow-600" : "bg-gray-600"
                  }`}
                >
                  {project.status}
                </Badge>

                {/* Featured Badge */}
                {project.featured && (
                  <Badge className="absolute top-2 right-2 bg-beige text-black">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
                )}

                {/* Video Indicator */}
                {project.hasVideo && (
                  <div className="absolute bottom-2 right-2 bg-black/80 rounded-full p-1">
                    <Play className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Project Content */}
              <div className="p-4 flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-beige">{project.title}</h3>
                    <p className="text-sm text-gray-400">{project.brand}</p>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => editProject(project)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => duplicateProject(project)}
                      className="h-8 w-8 p-0"
                    >
                      <Copy className="w-4 h-4" />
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

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {project.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {project.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{project.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Category */}
                <div className="flex items-center justify-between">
                  <Badge className="bg-beige/20 text-beige">
                    {project.category}
                  </Badge>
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
            </motion.div>
          ))}
        </div>

        {/* Edit Modal */}
        <AnimatePresence>
          {isEditing && editingProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
              onClick={() => setIsEditing(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-charcoal rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-beige">
                    {projects.find(p => p.id === editingProject.id) ? "Edit" : "Create"} Project
                  </h2>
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

                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="content">Content</TabsTrigger>
                    <TabsTrigger value="media">Media</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-4">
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
                        <Label htmlFor="liveUrl">Live URL</Label>
                        <Input
                          id="liveUrl"
                          value={editingProject.liveUrl}
                          onChange={(e) => updateField("liveUrl", e.target.value)}
                          className="bg-black border-beige/20"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="content" className="space-y-4">
                    <div>
                      <Label htmlFor="tags">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        value={editingProject.tags.join(", ")}
                        onChange={(e) => updateTags(e.target.value)}
                        className="bg-black border-beige/20"
                        placeholder="Tag 1, Tag 2, Tag 3"
                      />
                    </div>

                    <div>
                      <Label htmlFor="tech">Tech Stack (comma-separated)</Label>
                      <Input
                        id="tech"
                        value={editingProject.tech.join(", ")}
                        onChange={(e) => updateTech(e.target.value)}
                        className="bg-black border-beige/20"
                        placeholder="Shopify Plus, React, Node.js"
                      />
                    </div>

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
                  </TabsContent>

                  <TabsContent value="media" className="space-y-4">
                    <div>
                      <Label htmlFor="image">Image URL</Label>
                      <Input
                        id="image"
                        value={editingProject.image}
                        onChange={(e) => updateField("image", e.target.value)}
                        className="bg-black border-beige/20"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="hasVideo"
                        checked={editingProject.hasVideo}
                        onCheckedChange={(checked) => updateField("hasVideo", checked)}
                      />
                      <Label htmlFor="hasVideo">Has Video</Label>
                    </div>

                    {editingProject.hasVideo && (
                      <div>
                        <Label htmlFor="videoUrl">Video URL</Label>
                        <Input
                          id="videoUrl"
                          value={editingProject.videoUrl || ""}
                          onChange={(e) => updateField("videoUrl", e.target.value)}
                          className="bg-black border-beige/20"
                        />
                      </div>
                    )}

                    {/* Image Preview */}
                    <div className="mt-4">
                      <Label>Preview</Label>
                      <div className="w-full h-48 bg-charcoal rounded-lg overflow-hidden mt-2">
                        <OptimizedImage
                          src={editingProject.image}
                          alt={editingProject.title}
                          className="w-full h-full object-cover"
                          width={400}
                          height={192}
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="featured"
                        checked={editingProject.featured}
                        onCheckedChange={(checked) => updateField("featured", checked)}
                      />
                      <Label htmlFor="featured">Featured Project</Label>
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

                    <div className="text-sm text-gray-400">
                      <p>Created: {new Date(editingProject.createdAt).toLocaleDateString()}</p>
                      <p>Updated: {new Date(editingProject.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </TabsContent>
                </Tabs>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EnhancedPortfolioCMS;

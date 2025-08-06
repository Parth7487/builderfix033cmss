import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-beige/5 rounded-full filter blur-[64px] animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-beige/5 rounded-full filter blur-[64px] animate-pulse"></div>
      </div>

      <div className="text-center relative z-10 max-w-2xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* 404 Number */}
          <motion.h1 
            className="text-8xl md:text-9xl font-bold text-beige mb-4"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          >
            404
          </motion.h1>

          {/* Error Message */}
          <motion.h2 
            className="text-2xl md:text-3xl font-bold mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Page Not Found
          </motion.h2>

          <motion.p 
            className="text-gray-400 text-lg mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            The page you're looking for doesn't exist.
          </motion.p>

          {/* Show the attempted route */}
          <motion.p 
            className="text-gray-500 text-sm mb-8 font-mono bg-charcoal/50 px-4 py-2 rounded-lg border border-beige/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            Requested: <span className="text-beige">{location.pathname}</span>
          </motion.p>

          {/* Navigation Options */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <Button
              asChild
              className="bg-beige text-black hover:bg-beige/90 transition-all duration-300"
            >
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                Go Home
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="border-beige/20 text-beige hover:bg-beige/10 transition-all duration-300"
            >
              <Link to="/work">
                <Search className="w-4 h-4 mr-2" />
                View Portfolio
              </Link>
            </Button>

            <Button
              variant="ghost"
              onClick={() => window.history.back()}
              className="text-gray-400 hover:text-beige transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </motion.div>

          {/* Helpful Links */}
          <motion.div 
            className="mt-12 pt-8 border-t border-beige/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <p className="text-gray-500 text-sm mb-4">You might be looking for:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                { name: "Portfolio", path: "/work" },
                { name: "About", path: "/about" },
                { name: "Services", path: "/services" },
                { name: "Blog", path: "/blog" },
                { name: "Contact", path: "/support" },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-beige/70 hover:text-beige text-sm px-3 py-1 rounded-full border border-beige/20 hover:border-beige/40 transition-all duration-300"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotFound;

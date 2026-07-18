import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Eye, BookOpen, User } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="relative min-h-[calc(screen-80px)] flex flex-col items-center justify-center px-6 overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-cosmic-purple/25 rounded-full filter blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cosmic-violet/20 rounded-full filter blur-[100px] pointer-events-none animate-pulse"></div>

      {/* Main Title Banner */}
      <div className="z-10 text-center max-w-4xl pt-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center justify-center gap-2 mb-4"
        >
          <Sparkles className="w-5 h-5 text-cosmic-gold animate-bounce" />
          <span className="text-cosmic-dust font-bold tracking-widest text-sm uppercase">
            AI Spiritual Intelligence Interface
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="text-4xl md:text-6xl font-black font-serif leading-tight text-white mb-6"
        >
          Discover Your Destiny <br/>
          Through <span className="text-cosmic-gold">Palmistry & Tarot</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-lg md:text-xl text-cosmic-dust max-w-2xl mx-auto mb-10 font-light"
        >
          Merge structural hand geometry computer vision with esoteric tarot selections to synthesize unified, context-aware self-reflection insights.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-wrap justify-center gap-6"
        >
          <Link to="/auth/login" className="btn-secondary px-8 py-4 text-lg">
            User Login
          </Link>
          <Link to="/auth/register" className="btn-gold px-8 py-4 text-lg">
            Register
          </Link>
          <Link to="/auth/admin-login" className="btn-secondary px-8 py-4 text-lg border-red-500 hover:bg-red-500/20">
            Admin Login
          </Link>
        </motion.div>
      </div>

      {/* Feature showcase tiles */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full mt-24 mb-16 z-10"
      >
        <div className="glass-card p-8 text-center flex flex-col items-center">
          <Eye className="w-12 h-12 text-cosmic-gold mb-4" />
          <h3 className="text-xl font-bold mb-3">Palm CV Analysis</h3>
          <p className="text-cosmic-dust text-sm">
            Leverage MediaPipe and OpenCV filters to isolate hand elements, trace principal life lines, and classify shapes.
          </p>
        </div>

        <div className="glass-card p-8 text-center flex flex-col items-center">
          <BookOpen className="w-12 h-12 text-cosmic-gold mb-4" />
          <h3 className="text-xl font-bold mb-3">Virtual Tarot</h3>
          <p className="text-cosmic-dust text-sm">
            Select interactive card spreads powered by secure random shuffling and orientation maps.
          </p>
        </div>

        <div className="glass-card p-8 text-center flex flex-col items-center">
          <Sparkles className="w-12 h-12 text-cosmic-gold mb-4" />
          <h3 className="text-xl font-bold mb-3">Synthesized LLM Insights</h3>
          <p className="text-cosmic-dust text-sm">
            Blend hand lines and card spreads to synthesize dynamic personality reports, relationship parameters, and opportunities.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldAlert } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('expired')) {
      setError("Your session has expired. Please sign in again.");
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError("All fields are required.");
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-[calc(screen-80px)] flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-cosmic-purple/10 rounded-full filter blur-[80px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-card p-8 w-full max-w-md z-10"
      >
        <h2 className="text-3xl font-black text-center mb-2">Welcome Back</h2>
        <p className="text-cosmic-dust text-sm text-center mb-8">Access your spiritual cockpit and past readings.</p>

        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 p-4 rounded-xl flex items-start gap-2.5 mb-6 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-cosmic-gold tracking-wide uppercase">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cosmic-dust" />
              <input 
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full pl-12"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-cosmic-gold tracking-wide uppercase">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cosmic-dust" />
              <input 
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input w-full pl-12"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-gold w-full mt-4 flex items-center justify-center font-bold text-lg"
          >
            {loading ? (
              <span className="w-6 h-6 border-2 border-cosmic-dark border-t-transparent rounded-full animate-spin"></span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-sm text-cosmic-dust text-center mt-8">
          Don't have an account?{' '}
          <Link to="/auth/register" className="text-cosmic-gold hover:underline">
            Register here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldAlert } from 'lucide-react';

export const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const { adminLogin, loading } = useContext(AuthContext);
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

    const res = await adminLogin(email, password);
    if (res.success) {
      if (res.role === 'SUPER_ADMIN') {
        navigate('/superadmin/dashboard');
      } else if (res.role === 'ADMIN') {
        navigate('/admin/dashboard');
      }
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-[calc(screen-80px)] flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-red-900/10 rounded-full filter blur-[80px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-card p-8 w-full max-w-md z-10 border-red-500/30"
      >
        <h2 className="text-3xl font-black text-center mb-2">Admin Portal</h2>
        <p className="text-cosmic-dust text-sm text-center mb-8">Authorized personnel only.</p>

        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 p-4 rounded-xl flex items-start gap-2.5 mb-6 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-cosmic-gold tracking-wide uppercase">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cosmic-dust" />
              <input 
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full pl-12 focus:border-red-500"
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
                className="glass-input w-full pl-12 focus:border-red-500"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-gold w-full mt-4 flex items-center justify-center font-bold text-lg bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700"
          >
            {loading ? (
              <span className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
            ) : (
              "Admin Sign In"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

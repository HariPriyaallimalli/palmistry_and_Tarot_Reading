import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, ShieldAlert, Sparkles } from 'lucide-react';

export const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { register, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const res = await register(email, password);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/auth/login');
      }, 2000);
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
        <h2 className="text-3xl font-black text-center mb-2">Create Account</h2>
        <p className="text-cosmic-dust text-sm text-center mb-8">Embark on your spiritual intelligence journey.</p>

        {success ? (
          <div className="bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 p-4 rounded-xl flex items-center gap-2.5 mb-6 text-sm">
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 p-4 rounded-xl flex items-start gap-2.5 mb-6 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {!success && (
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
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full pl-12"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-cosmic-gold tracking-wide uppercase">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cosmic-dust" />
                <input 
                  type="password"
                  placeholder="Retype password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                "Register"
              )}
            </button>
          </form>
        )}

        <p className="text-sm text-cosmic-dust text-center mt-8">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-cosmic-gold hover:underline">
            Sign In here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

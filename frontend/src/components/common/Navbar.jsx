import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { Sparkles, LayoutDashboard, UserCheck, LogOut } from 'lucide-react';

export const Navbar = () => {
  const { user, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="sticky top-0 z-50 bg-cosmic-dark/80 backdrop-blur-md border-b border-cosmic-purple/30 px-6 py-4 flex items-center justify-between">
      {/* Branding */}
      <Link to="/" className="flex items-center gap-2 group">
        <Sparkles className="w-6 h-6 text-cosmic-gold group-hover:rotate-12 transition-transform duration-300" />
        <span className="font-extrabold text-xl tracking-wider text-cosmic-gold font-serif">
          AURA INTELLIGENCE
        </span>
      </Link>

      {/* Navigation Options */}
      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link 
              to={role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} 
              className="flex items-center gap-1.5 text-cosmic-dust hover:text-white hover:underline decoration-cosmic-gold decoration-2 underline-offset-8 transition-colors duration-200"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-red-950/40 text-red-400 hover:bg-red-900/40 border border-red-900/30 px-4 py-2 rounded-xl transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/auth/login" className="text-cosmic-dust hover:text-white transition-colors duration-200">
              Sign In
            </Link>
            <Link to="/auth/register" className="btn-primary py-2 px-4 text-sm rounded-xl">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

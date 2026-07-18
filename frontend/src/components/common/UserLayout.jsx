import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { LayoutDashboard, Hand, Layers, Clock, FileText, Bell, Settings, User } from 'lucide-react';

const USER_NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: 'Palm Reading', path: '/palm/upload', icon: Hand },
  { label: 'Tarot Reading', path: '/tarot/draw', icon: Layers },
  { label: 'Reading History', path: '/history', icon: Clock },
  { label: 'Reports', path: '/history', icon: FileText },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const UserLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#0B0A10]">
      <Sidebar title="Mystic AI" navItems={USER_NAV_ITEMS} />
      <div className="flex-1 ml-64 p-8 relative overflow-y-auto h-screen">
        {/* Background ambient light */}
        <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

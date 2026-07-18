import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { LayoutDashboard, Users, BarChart3, FileText, Settings, TerminalSquare, Bell } from 'lucide-react';

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, exact: true },
  { label: 'User Management', path: '/admin/users', icon: Users },
  { label: 'Reading Management', path: '/admin/readings', icon: FileText },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
  { label: 'Activity Logs', path: '/admin/logs', icon: TerminalSquare },
  { label: 'System Settings', path: '/admin/settings', icon: Settings },
];

export const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#0B0A10]">
      <Sidebar title="Admin Portal" navItems={ADMIN_NAV_ITEMS} />
      <div className="flex-1 ml-64 p-8 relative overflow-y-auto h-screen">
        {/* Background ambient light */}
        <div className="fixed top-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="fixed bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

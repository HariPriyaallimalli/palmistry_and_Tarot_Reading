import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { RouteGuard } from './components/common/RouteGuard';
import { Navbar } from './components/common/Navbar';

// Layouts
import { UserLayout } from './components/common/UserLayout';
import { AdminLayout } from './components/common/AdminLayout';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { ForgotPassword } from './pages/auth/ForgotPassword';

// User Pages
import { UserDashboard } from './pages/dashboard/UserDashboard';
import { PalmUpload } from './pages/palm/PalmUpload';
import { TarotDraw } from './pages/tarot/TarotDraw';
import { ReadingDetails } from './pages/readings/ReadingDetails';
import { UserProfile } from './pages/profile/UserProfile';
import { ReadingHistory } from './pages/history/ReadingHistory';
import { UserReports } from './pages/reports/UserReports';
import { UserNotifications } from './pages/notifications/UserNotifications';
import { UserSettings } from './pages/settings/UserSettings';

// Admin Pages
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { UserManagement } from './pages/admin/UserManagement';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminReports } from './pages/admin/AdminReports';
import { SystemSettings } from './pages/admin/SystemSettings';
import { PlatformLogs } from './pages/admin/PlatformLogs';
import { AdminReadings } from './pages/admin/AdminReadings';
import { AdminNotifications } from './pages/admin/AdminNotifications';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Routes>
            {/* Public Routes - with Navbar */}
            <Route path="/" element={<><Navbar /><main className="flex-grow"><LandingPage /></main></>} />
            <Route path="/auth/login" element={<><Navbar /><main className="flex-grow"><LoginPage /></main></>} />
            <Route path="/auth/admin-login" element={<><Navbar /><main className="flex-grow"><AdminLoginPage /></main></>} />
            <Route path="/auth/register" element={<><Navbar /><main className="flex-grow"><RegisterPage /></main></>} />
            <Route path="/auth/forgot-password" element={<><Navbar /><main className="flex-grow"><ForgotPassword /></main></>} />

            {/* Protected User Routes - with UserLayout */}
            <Route element={<RouteGuard allowedRoles={["USER"]}><UserLayout /></RouteGuard>}>
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/palm/upload" element={<PalmUpload />} />
              <Route path="/tarot/draw" element={<TarotDraw />} />
              <Route path="/readings/:id" element={<ReadingDetails />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/history" element={<ReadingHistory />} />
              <Route path="/reports" element={<UserReports />} />
              <Route path="/notifications" element={<UserNotifications />} />
              <Route path="/settings" element={<UserSettings />} />
            </Route>

            {/* Protected Admin Routes - with AdminLayout */}
            <Route element={<RouteGuard allowedRoles={["ADMIN"]}><AdminLayout /></RouteGuard>}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/settings" element={<SystemSettings />} />
              <Route path="/admin/logs" element={<PlatformLogs />} />
              <Route path="/admin/readings" element={<AdminReadings />} />
              <Route path="/admin/notifications" element={<AdminNotifications />} />
            </Route>


          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

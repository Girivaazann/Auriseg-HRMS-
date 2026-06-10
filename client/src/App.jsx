import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import LeadDashboard from './pages/LeadDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ems_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [token, setToken] = useState(() => localStorage.getItem('ems_token') || '');
  const [currentTab, setCurrentTab] = useState('dashboard');

  const handleLoginSuccess = (userData, sessionToken) => {
    setUser(userData);
    setToken(sessionToken);
    localStorage.setItem('ems_user', JSON.stringify(userData));
    localStorage.setItem('ems_token', sessionToken);
    setCurrentTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('ems_user');
    localStorage.removeItem('ems_token');
    setCurrentTab('dashboard');
  };

  const handleUpdateUserInfo = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('ems_user', JSON.stringify(updatedUser));
  };

  // If no user is logged in, show authentication screen
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800 font-sans p-4 antialiased">
      {/* Background Radial Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-orange-500/5 blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-amber-600/5 blur-[120px] animate-pulse-slow"></div>
      </div>

      <div className="relative z-10 flex w-full">
        {/* Sidebar Nav */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          role={user.role}
          user={user}
          onLogout={handleLogout}
        />

        {/* Dashboard Panels */}
        {user.role === 'admin' ? (
          <AdminDashboard 
            user={user} 
            currentTab={currentTab} 
            setCurrentTab={setCurrentTab} 
          />
        ) : user.role === 'lead' ? (
          <LeadDashboard 
            user={user} 
            onUpdateUserInfo={handleUpdateUserInfo} 
            currentTab={currentTab} 
            setCurrentTab={setCurrentTab} 
          />
        ) : (
          <EmployeeDashboard 
            user={user} 
            onUpdateUserInfo={handleUpdateUserInfo} 
            currentTab={currentTab} 
            setCurrentTab={setCurrentTab} 
          />
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Lock, Mail, User, KeyRound, ShieldAlert } from 'lucide-react';
import companyLogo from '../assets/image.png';

export default function Login({ onLoginSuccess }) {
  const [role, setRole] = useState('employee'); // 'employee' or 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFastSelect = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'admin') {
      setEmail('sarah.hr@company.com');
      setPassword('password123');
    } else if (selectedRole === 'lead') {
      setEmail('marcus.lead@company.com');
      setPassword('password123');
    } else {
      setEmail('john.doe@company.com');
      setPassword('password123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Invalid credentials');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#F8FAFC]">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl animate-pulse-slow"></div>

      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-xl relative border border-slate-200/80 bg-white">
        
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8">
          <img 
            src={companyLogo} 
            alt="Auriseg" 
            className="h-14 w-auto object-contain mb-4"
          />
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Welcome to Auriseg</h2>
          <p className="text-sm text-slate-500 mt-1">HR operations & employee dashboard</p>
        </div>

        {/* Quick Role Selection Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => handleFastSelect('employee')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
              role === 'employee'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <User size={14} />
            Employee
          </button>
          <button
            type="button"
            onClick={() => handleFastSelect('lead')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
              role === 'lead'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Lock size={14} />
            Team Lead
          </button>
          <button
            type="button"
            onClick={() => handleFastSelect('admin')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
              role === 'admin'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldAlert size={14} />
            Admin HR
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 rounded-xl p-3 text-xs mb-5 flex items-center gap-2.5">
            <Lock size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4.5 top-3.5 text-slate-400" size={16} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-orange-500 placeholder-slate-400 transition"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-slate-600">Password</label>
              <button 
                type="button" 
                onClick={() => alert("Please contact your IT administrator to reset your corporate password.")}
                className="text-[11px] text-orange-500 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-4.5 top-3.5 text-slate-400" size={16} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-orange-500 placeholder-slate-400 transition"
              />
            </div>
          </div>

          {/* Remember me & details */}
          <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 bg-white text-orange-500 focus:ring-orange-400"
              />
              Remember Me
            </label>
            <span className="text-slate-400">Fast login loaded</span>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer shadow-lg shadow-orange-500/10 flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Demo Fast Login Helper Info */}
        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400">
            💡 Select tabs to pre-populate mock credentials.
          </p>
        </div>
      </div>
    </div>
  );
}

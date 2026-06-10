import React, { useState, useEffect } from 'react';
import { Play, Square, Timer, LogIn, LogOut } from 'lucide-react';

export default function AttendanceWidget({ todayRecord, onClockIn, onClockOut }) {
  const [timerText, setTimerText] = useState('00:00:00');

  useEffect(() => {
    let intervalId;

    if (todayRecord?.clockIn && !todayRecord?.clockOut) {
      const startParts = todayRecord.clockIn.split(':').map(Number);
      const startTime = new Date();
      startTime.setHours(startParts[0], startParts[1], startParts[2] || 0);

      const updateTimer = () => {
        const now = new Date();
        let diffMs = now - startTime;

        if (diffMs < 0) diffMs = 0;

        const hours = Math.floor(diffMs / 3600000);
        const minutes = Math.floor((diffMs % 3600000) / 60000);
        const seconds = Math.floor((diffMs % 60000) / 1000);

        setTimerText(
          `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        );
      };

      updateTimer();
      intervalId = setInterval(updateTimer, 1000);
    } else if (todayRecord?.clockIn && todayRecord?.clockOut) {
      const startParts = todayRecord.clockIn.split(':').map(Number);
      const endParts = todayRecord.clockOut.split(':').map(Number);
      
      const startMin = startParts[0] * 60 + startParts[1];
      const endMin = endParts[0] * 60 + endParts[1];
      const diffMin = Math.max(0, endMin - startMin);
      
      const hours = Math.floor(diffMin / 60);
      const mins = diffMin % 60;
      setTimerText(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`);
    } else {
      setTimerText('00:00:00');
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [todayRecord]);

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 bg-white border border-slate-200">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-400/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center gap-4">
        <div className="bg-orange-50 p-4 rounded-2xl text-orange-500">
          <Timer size={28} />
        </div>
        <div>
          <h3 className="font-bold text-lg text-slate-800">Smart Attendance Tracker</h3>
          <p className="text-sm text-slate-500">Record your working hours for today.</p>
        </div>
      </div>

      {/* Timer Display */}
      <div className="flex flex-col items-center">
        <span className="text-3xl font-bold font-mono tracking-wider text-slate-800 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
          {timerText}
        </span>
        <span className="text-xs text-slate-500 mt-1">Today's Active Work Time</span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        {!todayRecord?.clockIn ? (
          <button
            onClick={onClockIn}
            className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all-300 shadow-md shadow-emerald-500/10 cursor-pointer"
          >
            <LogIn size={18} />
            Clock In
          </button>
        ) : !todayRecord?.clockOut ? (
          <button
            onClick={onClockOut}
            className="flex items-center gap-2 px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl transition-all-300 shadow-md shadow-rose-500/10 cursor-pointer"
          >
            <LogOut size={18} />
            Clock Out
          </button>
        ) : (
          <div className="flex items-center gap-2 px-5 py-3 bg-slate-100 text-slate-400 font-semibold rounded-xl border border-slate-200">
            Clocked Out
          </div>
        )}

        {todayRecord?.status && (
          <div className={`flex items-center justify-center px-4 py-3 rounded-xl text-xs font-bold uppercase border ${
            todayRecord.status === 'Present' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
              : 'bg-amber-50 border-amber-200 text-amber-600'
          }`}>
            {todayRecord.status}
          </div>
        )}
      </div>
    </div>
  );
}

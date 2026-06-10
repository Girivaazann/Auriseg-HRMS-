import React, { useState, useEffect } from 'react';
import { Coffee, Utensils, AlertCircle } from 'lucide-react';

export default function BreakTracker({ todayRecord, onStartBreak, onEndBreak }) {
  const [activeLunchTimer, setActiveLunchTimer] = useState('00:00');
  const [activeShortTimer, setActiveShortTimer] = useState('00:00');

  // Short break allowance details
  const totalShortAllowance = 30; // mins
  const totalLunchAllowance = 60; // mins

  // Calculate used short breaks
  const usedShortMins = todayRecord?.breaks
    ? todayRecord.breaks.reduce((acc, b) => acc + (b.duration || 0), 0)
    : 0;

  // Calculate used lunch break
  const usedLunchMins = todayRecord?.lunch?.duration || 0;

  const remainingShort = Math.max(0, totalShortAllowance - usedShortMins);
  const remainingLunch = Math.max(0, totalLunchAllowance - usedLunchMins);

  const activeLunch = todayRecord?.lunch && !todayRecord.lunch.end;
  const activeShort = todayRecord?.breaks && todayRecord.breaks.some(b => !b.end);

  // Timers for active breaks
  useEffect(() => {
    let lunchInterval;
    if (activeLunch && todayRecord?.lunch?.start) {
      const startParts = todayRecord.lunch.start.split(':').map(Number);
      const startTime = new Date();
      startTime.setHours(startParts[0], startParts[1], startParts[2] || 0);

      lunchInterval = setInterval(() => {
        const diffMs = new Date() - startTime;
        const mins = Math.floor(diffMs / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);
        setActiveLunchTimer(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
      }, 1000);
    } else {
      setActiveLunchTimer('00:00');
    }

    return () => clearInterval(lunchInterval);
  }, [activeLunch, todayRecord]);

  useEffect(() => {
    let shortInterval;
    const currentActiveShort = todayRecord?.breaks?.find(b => !b.end);
    if (activeShort && currentActiveShort?.start) {
      const startParts = currentActiveShort.start.split(':').map(Number);
      const startTime = new Date();
      startTime.setHours(startParts[0], startParts[1], startParts[2] || 0);

      shortInterval = setInterval(() => {
        const diffMs = new Date() - startTime;
        const mins = Math.floor(diffMs / 60000);
        const secs = Math.floor((diffMs % 60000) / 1000);
        setActiveShortTimer(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
      }, 1000);
    } else {
      setActiveShortTimer('00:00');
    }

    return () => clearInterval(shortInterval);
  }, [activeShort, todayRecord]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Lunch break widget */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden shadow-sm flex flex-col justify-between bg-white border border-slate-200">
        {activeLunch && (
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 animate-pulse"></div>
        )}
        
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${activeLunch ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'}`}>
              <Utensils size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 font-sans">Lunch Break</h4>
              <p className="text-xs text-slate-500">Daily allowance: {totalLunchAllowance} mins</p>
            </div>
          </div>
          
          <div className="text-right">
            <span className="text-sm font-bold text-slate-800">{remainingLunch}m</span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase">remaining</p>
          </div>
        </div>

        {/* Circular indicator style using Tailwind progress bar */}
        <div className="my-4">
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-amber-500 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (remainingLunch / totalLunchAllowance) * 100)}%` }}
            ></div>
          </div>
          {activeLunch && (
            <div className="flex justify-center mt-3">
              <span className="text-lg font-bold font-mono text-amber-600 animate-pulse">
                On Lunch: {activeLunchTimer}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          {!todayRecord?.clockIn ? (
            <button disabled className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm font-semibold cursor-not-allowed">
              Clock In First
            </button>
          ) : activeShort ? (
            <button disabled className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm font-semibold cursor-not-allowed flex items-center justify-center gap-2">
              <AlertCircle size={14} /> End Short Break First
            </button>
          ) : !todayRecord?.lunch ? (
            <button
              onClick={() => onStartBreak('lunch')}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-all-300 shadow-md shadow-amber-500/10 cursor-pointer"
            >
              Start Lunch Break
            </button>
          ) : !todayRecord.lunch.end ? (
            <button
              onClick={() => onEndBreak('lunch')}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-all-300 shadow-md shadow-rose-500/10 cursor-pointer"
            >
              End Lunch Break
            </button>
          ) : (
            <button disabled className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm font-semibold cursor-not-allowed">
              Lunch Finished ({usedLunchMins} mins)
            </button>
          )}
        </div>
      </div>

      {/* Short break widget */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden shadow-sm flex flex-col justify-between bg-white border border-slate-200">
        {activeShort && (
          <div className="absolute top-0 left-0 w-full h-1 bg-purple-500 animate-pulse"></div>
        )}

        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${activeShort ? 'bg-purple-50 text-purple-600' : 'bg-slate-50 text-slate-400'}`}>
              <Coffee size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 font-sans">Short Break</h4>
              <p className="text-xs text-slate-500">Total allowance: {totalShortAllowance} mins</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-sm font-bold text-slate-800">{remainingShort}m</span>
            <p className="text-[10px] text-slate-400 font-semibold uppercase">remaining</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="my-4">
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-purple-500 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (remainingShort / totalShortAllowance) * 100)}%` }}
            ></div>
          </div>
          {activeShort && (
            <div className="flex justify-center mt-3">
              <span className="text-lg font-bold font-mono text-purple-600 animate-pulse">
                On Break: {activeShortTimer}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          {!todayRecord?.clockIn ? (
            <button disabled className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm font-semibold cursor-not-allowed">
              Clock In First
            </button>
          ) : activeLunch ? (
            <button disabled className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm font-semibold cursor-not-allowed flex items-center justify-center gap-2">
              <AlertCircle size={14} /> End Lunch First
            </button>
          ) : !activeShort ? (
            <button
              onClick={() => onStartBreak('short')}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-all-300 shadow-md shadow-purple-500/10 cursor-pointer"
            >
              Start Short Break
            </button>
          ) : (
            <button
              onClick={() => onEndBreak('short')}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-all-300 shadow-md shadow-rose-500/10 cursor-pointer"
            >
              End Short Break
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

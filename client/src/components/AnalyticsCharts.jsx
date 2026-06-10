import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';

export default function AnalyticsCharts({ attendanceLogs = [], employees = [] }) {
  // 1. Department Breakdown data
  const deptMap = {};
  employees.forEach((emp) => {
    deptMap[emp.department] = (deptMap[emp.department] || 0) + 1;
  });
  const deptData = Object.keys(deptMap).map((name) => ({
    name,
    value: deptMap[name],
  }));

  // 2. Attendance rates over the last few days (mocked trend based on logs)
  const attendanceTrendData = [
    { name: 'Mon', Present: 4, Late: 1 },
    { name: 'Tue', Present: 5, Late: 0 },
    { name: 'Wed', Present: 3, Late: 2 },
    { name: 'Thu', Present: 4, Late: 1 },
    { name: 'Fri', Present: 5, Late: 0 },
    { name: 'Today', Present: 4, Late: 1 },
  ];

  // 3. Productivity/Working Hours per employee
  const productivityData = employees.map(emp => {
    // If they have attendance today
    const log = attendanceLogs.find(l => l.employeeId === emp.id);
    let hours = 8; // Default mock hours
    if (log && log.clockIn && log.clockOut) {
      const startParts = log.clockIn.split(':').map(Number);
      const endParts = log.clockOut.split(':').map(Number);
      const diffMin = (endParts[0] * 60 + endParts[1]) - (startParts[0] * 60 + startParts[1]);
      hours = parseFloat((diffMin / 60).toFixed(1));
    } else if (log && log.clockIn) {
      hours = 5.2; // Ticking session mock
    }
    return {
      name: emp.name.split(' ')[0],
      Hours: hours,
    };
  });

  const COLORS = ['#EA580C', '#F97316', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Attendance Area Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h4 className="font-bold text-slate-800">Attendance Weekly Trends</h4>
          <p className="text-xs text-slate-500">Presents vs Late Arrivals over current week.</p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={attendanceTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorLate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
                labelStyle={{ color: '#1E293B', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="Present" stroke="#10B981" fillOpacity={1} fill="url(#colorPresent)" strokeWidth={2} />
              <Area type="monotone" dataKey="Late" stroke="#F59E0B" fillOpacity={1} fill="url(#colorLate)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Productivity Hours worked by employee */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h4 className="font-bold text-slate-800">Productivity Hours</h4>
          <p className="text-xs text-slate-500">Total duration clocked in hours by active workforce today.</p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip 
                contentStyle={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
                labelStyle={{ color: '#1E293B', fontWeight: 'bold' }}
              />
              <Bar dataKey="Hours" fill="#EA580C" radius={[6, 6, 0, 0]}>
                {productivityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Distribution (Pie chart) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 lg:col-span-2">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="font-bold text-slate-800">Department Headcounts</h4>
            <p className="text-xs text-slate-500">Breakdown of organizational workforce by department.</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-around gap-6">
          <div className="h-48 w-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deptData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {deptData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {deptData.map((d, index) => (
              <div key={d.name} className="flex items-center gap-2">
                <div 
                  className="w-3.5 h-3.5 rounded-full" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <div>
                  <span className="text-xs font-semibold text-slate-700">{d.name}</span>
                  <p className="text-[10px] text-slate-400 font-medium">{d.value} {d.value === 1 ? 'Employee' : 'Employees'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

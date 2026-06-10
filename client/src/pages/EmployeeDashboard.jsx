import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  CheckSquare, 
  Briefcase, 
  Coffee, 
  ShieldAlert, 
  User, 
  Video, 
  Activity, 
  Mail, 
  Phone,
  CheckCircle,
  FileSpreadsheet,
  Paperclip,
  Send,
  CheckCircle2,
  XCircle,
  Inbox,
  AlertTriangle
} from 'lucide-react';
import AttendanceWidget from '../components/AttendanceWidget';
import BreakTracker from '../components/BreakTracker';

export default function EmployeeDashboard({ user, onUpdateUserInfo, currentTab, setCurrentTab }) {
  const [timeOfDay, setTimeOfDay] = useState('Morning');
  const [liveTime, setLiveTime] = useState('');
  const [liveDate, setLiveDate] = useState('');
  
  // Data state
  const [employees, setEmployees] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);

  // Detail Drawer and Forms State
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [drawerStatus, setDrawerStatus] = useState('pending');
  const [commentText, setCommentText] = useState('');
  const [subNotes, setSubNotes] = useState('');
  const [subLink, setSubLink] = useState('');

  // Profile forms
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: user?.password || '',
    phone: user?.phone || ''
  });
  const [profileMsg, setProfileMsg] = useState('');

  // Fetch local data
  const fetchData = async () => {
    try {
      const [empRes, attRes, taskRes, mtgRes] = await Promise.all([
        fetch('http://localhost:5000/api/employees'),
        fetch('http://localhost:5000/api/attendance'),
        fetch('http://localhost:5000/api/tasks'),
        fetch('http://localhost:5000/api/meetings')
      ]);

      const [empData, attData, taskData, mtgData] = await Promise.all([
        empRes.json(), attRes.json(), taskRes.json(), mtgRes.json()
      ]);

      setEmployees(empData);
      setAttendanceLogs(attData);
      setTasks(taskData);
      setMeetings(mtgData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  // Update clock & dynamic greetings
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      
      // Live clock
      setLiveTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      
      // Live date
      setLiveDate(now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }));
      
      // Greetings
      const hr = now.getHours();
      if (hr < 12) setTimeOfDay('Morning');
      else if (hr < 18) setTimeOfDay('Afternoon');
      else setTimeOfDay('Evening');
    };

    updateTime();
    const clockTimer = setInterval(updateTime, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Find today's attendance record
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendanceLogs.find(a => a.employeeId === user.id && a.date === todayStr);

  // Stats - update to filter correctly by array
  const personalTasks = tasks.filter(t => 
    Array.isArray(t.assignedTo) ? t.assignedTo.includes(user.id) : t.assignedTo === user.id
  );
  const doneTasks = personalTasks.filter(t => t.status === 'completed').length;
  const pendingTasksCount = personalTasks.length - doneTasks;
  const taskCompletionRate = personalTasks.length > 0 ? Math.round((doneTasks / personalTasks.length) * 100) : 100;
  
  const myMeetings = meetings.filter(m => m.attendees.includes(user.id));

  // Clock In handler
  const handleClockIn = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/clock-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id })
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Clock Out handler
  const handleClockOut = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/clock-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id })
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Start Break handler
  const handleStartBreak = async (type) => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/break/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id, type })
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // End Break handler
  const handleEndBreak = async (type) => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/break/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id, type })
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment/Instruction
  const handleAddComment = async (taskId) => {
    if (!commentText.trim()) return;

    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          senderName: user.name,
          text: commentText
        })
      });

      if (response.ok) {
        setCommentText('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Work for review
  const handleSubmitWork = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: user.id,
          employeeName: user.name,
          notes: subNotes,
          link: subLink
        })
      });

      if (response.ok) {
        setSubNotes('');
        setSubLink('');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Start progress on pending task
  const handleStartTask = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'in_progress' })
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Profile save
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/employees/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm)
      });
      if (response.ok) {
        setProfileMsg('Profile updated successfully!');
        onUpdateUserInfo({ ...user, ...profileForm });
        setTimeout(() => setProfileMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 py-6 pr-6">
      
      {/* Greetings Block */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-400/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-wide">
            Good {timeOfDay}, {user.name.split(' ')[0]} 👋
          </h2>
          <p className="text-xs text-slate-500 mt-1">Ready to have an amazing, productive day?</p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2 text-orange-500 bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-200 shadow-sm">
            <Calendar size={14} />
            <span>{liveDate}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm font-mono">
            <Clock size={14} className="text-slate-400" />
            <span>{liveTime}</span>
          </div>
        </div>

        {/* mobile tabs switches */}
        <div className="flex flex-wrap gap-2 lg:hidden w-full pt-4 border-t border-slate-100">
          {['dashboard', 'attendance', 'tasks', 'meetings', 'profile'].map(tab => (
            <button
              key={tab}
              onClick={() => setCurrentTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase ${
                currentTab === tab ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="flex-1">
        
        {/* DASHBOARD TAB */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* 1. Smart Attendance widget */}
            <AttendanceWidget 
              todayRecord={todayRecord}
              onClockIn={handleClockIn}
              onClockOut={handleClockOut}
            />

            {/* 2. Lunches & Break Trackers */}
            <BreakTracker
              todayRecord={todayRecord}
              onStartBreak={handleStartBreak}
              onEndBreak={handleEndBreak}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* AI productivity insights card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 lg:col-span-2">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Activity size={18} className="text-orange-500" />
                  <h3 className="font-bold text-slate-800">AI Productivity Insights</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-orange-50 border border-orange-200 p-4 rounded-xl">
                    <div>
                      <span className="text-sm font-bold text-slate-800 block">Consistency Score</span>
                      <p className="text-[11px] text-slate-500">Based on regular check-ins and break adherence metrics.</p>
                    </div>
                    <span className="text-2xl font-extrabold text-orange-500 font-mono text-glow-blue">94%</span>
                  </div>

                  <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
                    <div>
                      <span className="text-sm font-bold text-slate-800 block">Task Completion Rate</span>
                      <p className="text-[11px] text-slate-500">Completion logs from assignments vs deadlines schedule.</p>
                    </div>
                    <span className="text-2xl font-extrabold text-emerald-600 font-mono text-glow-green">{taskCompletionRate}%</span>
                  </div>

                  <p className="text-xs text-orange-600 leading-relaxed italic bg-orange-50/60 p-3.5 rounded-xl border border-orange-100">
                    💡 AI tip: Your attendance logs show a 100% timeliness score this week. Keep up the early-morning momentum!
                  </p>
                </div>
              </div>

              {/* Leave Allowance widgets */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 pb-2 border-b border-slate-100">Leave Balance</h3>
                  <p className="text-xs text-slate-500 mt-1">Available leave allocations for {new Date().getFullYear()}.</p>
                </div>
                
                <div className="space-y-3.5 my-3">
                  {[
                    { label: 'Annual Leaves', val: user.leaveBalance?.annual || 15, max: 20, color: 'bg-orange-500' },
                    { label: 'Sick Leaves', val: user.leaveBalance?.sick || 7, max: 10, color: 'bg-emerald-600' },
                    { label: 'Casual Leaves', val: user.leaveBalance?.casual || 5, max: 8, color: 'bg-amber-500' }
                  ].map((l, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-600">{l.label}</span>
                        <span className="text-slate-800">{l.val} Days Left</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${l.color}`} style={{ width: `${(l.val / l.max) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => alert("Leave requests feature is pending approval from Sarah Connor (HR).")}
                  className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer border border-slate-200"
                >
                  Request Time Off
                </button>
              </div>
            </div>

          </div>
        )}

        {/* MY ATTENDANCE TAB */}
        {currentTab === 'attendance' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">My Historical Log Sheets</h3>
              <p className="text-xs text-slate-500">Personal clocks registry.</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="p-4">Date</th>
                    <th className="p-4">Clock In</th>
                    <th className="p-4">Clock Out</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {attendanceLogs.filter(l => l.employeeId === user.id).map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-4 text-slate-800 font-medium">{log.date}</td>
                      <td className="p-4 text-emerald-600 font-mono font-semibold">{log.clockIn || 'N/A'}</td>
                      <td className="p-4 text-rose-600 font-mono font-semibold">{log.clockOut || 'N/A'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          log.status === 'Present' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MY TASKS TAB (List + Detail Drawer Interaction) */}
        {currentTab === 'tasks' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-slate-800">My Assigned Tasks</h3>
              <p className="text-sm text-slate-500">View tasks, start progress, submit results, and discuss feedback with your Team Lead.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500">
                      <th className="p-4">ID</th>
                      <th className="p-4">Task Name</th>
                      <th className="p-4">Project/Category</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">Deadline</th>
                      <th className="p-4">Task Status</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {personalTasks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400">
                          No tasks assigned to you currently.
                        </td>
                      </tr>
                    ) : (
                      personalTasks.map(task => {
                        const isOverdue = task.status !== 'completed' && task.deadline < todayStr;
                        return (
                          <tr key={task.id} className="hover:bg-slate-50">
                            <td className="p-4 font-mono font-bold text-slate-500">{task.id}</td>
                             <td 
                              className="p-4 font-semibold text-slate-800 hover:text-orange-500 cursor-pointer"
                              onClick={() => {
                                setSelectedTaskId(task.id);
                                setDrawerStatus(task.status || 'pending');
                              }}
                            >
                              {task.title}
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-slate-650 font-semibold uppercase">
                                {task.category || 'General'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                                task.priority === 'Critical'
                                  ? 'bg-rose-100 text-rose-700 border-rose-300'
                                  : task.priority === 'High'
                                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                                  : task.priority === 'Medium'
                                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}>
                                {task.priority}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-slate-650">
                              <span className={isOverdue ? 'text-rose-650 font-bold' : ''}>
                                {task.deadline} {isOverdue && '⚠️'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border uppercase ${
                                (task.status || 'pending') === 'completed'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                  : (task.status || 'pending') === 'under_review'
                                  ? 'bg-purple-50 border-purple-200 text-purple-600'
                                  : (task.status || 'pending') === 'in_progress'
                                  ? 'bg-orange-50 border-orange-200 text-orange-500'
                                  : (task.status || 'pending') === 'rejected'
                                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                              }`}>
                                {(task.status || 'pending').replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <select
                                value={task.status || 'pending'}
                                onChange={(e) => handleUpdateTask(task.id, { status: e.target.value })}
                                className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-orange-500 cursor-pointer"
                              >
                                <option value="pending">Pending</option>
                                <option value="in_progress">Ongoing</option>
                                <option value="under_review">Under Review</option>
                                <option value="completed">Completed</option>
                                <option value="rejected">Rework Required</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MEETINGS TAB */}
        {currentTab === 'meetings' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-slate-800">Invitations Calendar</h3>
              <p className="text-sm text-slate-500">Upcoming conference rooms and alignment meetings.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myMeetings.length === 0 ? (
                <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center text-slate-400 text-xs h-40">
                  No upcoming sync scheduled for you today.
                </div>
              ) : (
                myMeetings.map((m) => (
                  <div key={m.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between h-44 hover:shadow-md transition-all duration-300">
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-800">{m.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2">{m.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-orange-500 block font-semibold">{m.date}</span>
                        <span className="text-xs text-slate-800 block font-medium font-mono">{m.time} ({m.duration} mins)</span>
                      </div>
                      
                      <a 
                        href={m.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition shadow-md shadow-orange-400/10"
                      >
                        <Video size={12} />
                        Join Room
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* PROFILE SETTINGS TAB */}
        {currentTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Card info */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-28 h-28 rounded-full object-cover ring-4 ring-orange-100"
              />
              <div>
                <h3 className="font-bold text-lg text-slate-800">{user.name}</h3>
                <span className="text-xs text-orange-500 font-semibold">{user.designation}</span>
              </div>

              <div className="w-full space-y-2.5 text-xs text-left text-slate-600 pt-4 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-semibold text-slate-800">{user.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Employee ID:</span>
                  <span className="font-semibold text-slate-800 font-mono">{user.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Account status:</span>
                  <span className="font-semibold text-emerald-600">Active</span>
                </div>
              </div>
            </div>

            {/* Editable Profile settings */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
              <h3 className="font-bold text-slate-800 pb-2 border-b border-slate-100">Account Settings</h3>
              
              {profileMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3 text-xs flex items-center gap-2">
                  <CheckCircle size={14} />
                  <span>{profileMsg}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Work Email</label>
                    <input
                      type="email" required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Contact Phone</label>
                    <input
                      type="text" required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate-600 mb-1 font-semibold">Access Password</label>
                    <input
                      type="password" required
                      value={profileForm.password}
                      onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition cursor-pointer shadow-md shadow-orange-400/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

      </main>

      {/* --- TASK DETAILS & INTERACTIVE DRAWER FOR EMPLOYEES --- */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/25 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-white border-l border-slate-200 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-slide-in">
            <div className="space-y-5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono font-bold text-xs text-slate-400 block">{selectedTask.id}</span>
                  <h3 className="font-extrabold text-lg text-slate-800 leading-snug">{selectedTask.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedTaskId(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                >
                  ✕
                </button>
              </div>

              <div className="flex gap-2">
                <span className="text-[10px] bg-slate-100 border border-slate-200 font-bold px-2 py-0.5 rounded text-slate-600 uppercase">
                  {selectedTask.category}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                  selectedTask.priority === 'Critical'
                    ? 'bg-rose-100 border-rose-200 text-rose-700'
                    : selectedTask.priority === 'High'
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}>
                  {selectedTask.priority} Priority
                </span>
              </div>

              <div className="space-y-3.5 pt-2 border-t border-slate-100">
                <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">Scope Details</span>
                  {selectedTask.description}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold">Start Date</span>
                    <span className="text-slate-800 font-mono font-semibold">{selectedTask.startDate || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Due Date (Deadline)</span>
                    <span className="text-slate-800 font-mono font-semibold text-rose-600">{selectedTask.deadline}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Est. Hours Required</span>
                    <span className="text-slate-800 font-semibold">{selectedTask.estimatedHours || 0} Hours</span>
                  </div>
                   <div>
                    <span className="text-slate-400 block font-semibold text-xs mb-1">Task State</span>
                    <div className="flex gap-2">
                      <select
                        value={drawerStatus}
                        onChange={(e) => setDrawerStatus(e.target.value)}
                        className="bg-white border border-slate-250 text-slate-700 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:border-orange-500 flex-1 cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">Ongoing</option>
                        <option value="under_review">Under Review</option>
                        <option value="completed">Completed</option>
                        <option value="rejected">Rework Required</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await handleUpdateTask(selectedTask.id, { status: drawerStatus });
                          alert("Task status updated successfully!");
                        }}
                        className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition shadow-sm"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                </div>

                {/* Attachments */}
                {selectedTask.attachments && selectedTask.attachments.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-xs text-slate-400 font-semibold block">Attached Briefings</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTask.attachments.map((url, index) => (
                        <a 
                          key={index} 
                          href={url} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1 text-[11px] text-orange-500 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg hover:bg-orange-100 transition"
                        >
                          <Paperclip size={10} />
                          Resource {index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submissions Section */}
                {(selectedTask.status || 'pending') !== 'completed' && (selectedTask.status || 'pending') !== 'under_review' && (
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3 pt-3">
                    <span className="text-xs font-bold text-orange-700 flex items-center gap-1.5">
                      <Inbox size={14} />
                      Submit Deliverables for Review
                    </span>
                    
                    <div className="space-y-2 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Submission Link/URL</label>
                        <input
                          type="text"
                          placeholder="http://github.com/my-pr-link, ..."
                          value={subLink}
                          onChange={(e) => setSubLink(e.target.value)}
                          className="w-full bg-white border border-slate-205 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Completion Notes</label>
                        <textarea
                          placeholder="Detail scope achievements and deliverables..."
                          value={subNotes}
                          onChange={(e) => setSubNotes(e.target.value)}
                          className="w-full bg-white border border-slate-205 rounded-lg p-2 text-xs text-slate-800 h-16 focus:outline-none focus:border-orange-500"
                        />
                      </div>

                      <button
                        onClick={() => handleSubmitWork(selectedTask.id)}
                        className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition shadow-sm"
                      >
                        Submit Deliverables
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* COMMENTS HUB */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-bold block">Operational Comments & Logs</span>
                
                <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                  {!selectedTask.comments || selectedTask.comments.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic">No notes logged yet.</p>
                  ) : (
                    selectedTask.comments.map(c => {
                      const isMe = c.senderId === user.id;
                      const isSys = c.senderId === 'SYSTEM';

                      return (
                        <div 
                          key={c.id} 
                          className={`p-2.5 rounded-xl text-xs leading-relaxed ${
                            isSys 
                              ? 'bg-slate-100 border border-slate-250 text-slate-500 font-mono text-[10px]' 
                              : isMe 
                              ? 'bg-orange-50 border border-orange-100 text-slate-800 ml-4' 
                              : 'bg-slate-50 border border-slate-200 text-slate-850 mr-4'
                          }`}
                        >
                          <div className="flex justify-between font-bold text-[10px] text-slate-400 mb-0.5">
                            <span>{c.senderName}</span>
                            <span>{c.timestamp}</span>
                          </div>
                          {c.text}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask a question or request clarification..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment(selectedTask.id)}
                    className="flex-1 bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                  <button
                    onClick={() => handleAddComment(selectedTask.id)}
                    className="p-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition cursor-pointer"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button 
                onClick={() => setSelectedTaskId(null)}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl text-xs font-semibold border border-slate-200 transition"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

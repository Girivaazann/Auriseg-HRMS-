import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Clock, 
  Coffee, 
  Calendar, 
  CheckSquare, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Download, 
  Briefcase, 
  Phone, 
  Mail, 
  Sliders, 
  AlertCircle,
  Video
} from 'lucide-react';
import KanbanBoard from '../components/KanbanBoard';
import AnalyticsCharts from '../components/AnalyticsCharts';

export default function AdminDashboard({ user, currentTab, setCurrentTab }) {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [settings, setSettings] = useState({});
  
  // Search / Filters
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals / Forms
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [empForm, setEmpForm] = useState({
    name: '', email: '', password: 'password123', designation: '', department: 'Engineering', phone: '', role: 'employee'
  });

  const [showMtgModal, setShowMtgModal] = useState(false);
  const [mtgForm, setMtgForm] = useState({
    title: '', description: '', date: '', time: '', duration: 30, attendees: []
  });

  const [showSettingsMsg, setShowSettingsMsg] = useState(false);

  // Fetch all DB details
  const fetchData = async () => {
    try {
      const [empRes, attRes, taskRes, mtgRes, setRes] = await Promise.all([
        fetch('http://localhost:5000/api/employees'),
        fetch('http://localhost:5000/api/attendance'),
        fetch('http://localhost:5000/api/tasks'),
        fetch('http://localhost:5000/api/meetings'),
        fetch('http://localhost:5000/api/settings')
      ]);

      const [empData, attData, taskData, mtgData, setData] = await Promise.all([
        empRes.json(), attRes.json(), taskRes.json(), mtgRes.json(), setRes.json()
      ]);

      setEmployees(empData);
      setAttendance(attData);
      setTasks(taskData);
      setMeetings(mtgData);
      setSettings(setData);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5s for real-time break feeds
    return () => clearInterval(interval);
  }, []);

  // Stats calculation
  const totalEmployees = employees.length;
  const presentToday = attendance.filter(a => a.date === new Date().toISOString().split('T')[0] && a.clockIn).length;
  const onBreakToday = employees.filter(e => e.status === 'On Break').length;
  const activeTasks = tasks.filter(t => t.status !== 'completed').length;
  const upcomingMeetings = meetings.filter(m => new Date(m.date + 'T' + m.time) >= new Date()).length;

  // CSV Report Exporter
  const exportToCSV = (dataType) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (dataType === 'employees') {
      csvContent += "Employee ID,Name,Email,Department,Designation,Status\n";
      employees.forEach(e => {
        csvContent += `${e.id},"${e.name}",${e.email},"${e.department}","${e.designation}",${e.status}\n`;
      });
    } else if (dataType === 'attendance') {
      csvContent += "Date,Employee ID,Clock In,Clock Out,Status\n";
      attendance.forEach(a => {
        csvContent += `${a.date},${a.employeeId},${a.clockIn || 'N/A'},${a.clockOut || 'N/A'},${a.status}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${dataType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Employee CRUD handlers
  const handleEmpSubmit = async (e) => {
    e.preventDefault();
    const method = editingEmp ? 'PUT' : 'POST';
    const url = editingEmp 
      ? `http://localhost:5000/api/employees/${editingEmp.id}` 
      : 'http://localhost:5000/api/employees';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empForm)
      });
      if (response.ok) {
        fetchData();
        setShowEmpModal(false);
        setEditingEmp(null);
        setEmpForm({ name: '', email: '', password: 'password123', designation: '', department: 'Engineering', phone: '', role: 'employee' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditEmp = (emp) => {
    setEditingEmp(emp);
    setEmpForm({
      name: emp.name,
      email: emp.email,
      password: emp.password,
      designation: emp.designation,
      department: emp.department,
      phone: emp.phone,
      role: emp.role
    });
    setShowEmpModal(true);
  };

  const handleDeleteEmp = async (id) => {
    if (!confirm('Are you sure you want to remove this employee?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/employees/${id}`, { method: 'DELETE' });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Task Handlers
  const handleCreateTask = async (taskPayload) => {
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskPayload)
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTask = async (id, updatePayload) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload)
      });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Meeting Handlers
  const handleMtgSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mtgForm)
      });
      if (response.ok) {
        fetchData();
        setShowMtgModal(false);
        setMtgForm({ title: '', description: '', date: '', time: '', duration: 30, attendees: [] });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelMeeting = async (id) => {
    if (!confirm('Cancel this scheduled meeting?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/meetings/${id}`, { method: 'DELETE' });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Save Config settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (response.ok) {
        setShowSettingsMsg(true);
        setTimeout(() => setShowSettingsMsg(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.designation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col gap-6 py-6 pr-6">
      
      {/* Top Banner Greetings & Stats */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Executive Control Hub</h2>
          <p className="text-sm text-slate-500">Manage Auriseg workforce logistics, tasks, and scheduling.</p>
        </div>

        {/* Global tab switches for mobile screens */}
        <div className="flex flex-wrap gap-2 lg:hidden">
          {['dashboard', 'employees', 'attendance', 'breaks', 'meetings', 'tasks', 'analytics', 'settings'].map(tab => (
            <button
              key={tab}
              onClick={() => setCurrentTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                currentTab === tab ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {/* STATS KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Headcount', val: totalEmployees, icon: Users, color: 'text-orange-500 bg-orange-50' },
          { label: 'Present Today', val: presentToday, icon: Clock, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'On Break Now', val: onBreakToday, icon: Coffee, color: 'text-purple-600 bg-purple-50' },
          { label: 'Active Tasks', val: activeTasks, icon: CheckSquare, color: 'text-rose-600 bg-rose-50' },
          { label: 'Upcoming Syncs', val: upcomingMeetings, icon: Calendar, color: 'text-amber-600 bg-amber-50' }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wide">{kpi.label}</span>
              <span className="text-2xl font-extrabold text-slate-800 mt-1 block">{kpi.val}</span>
            </div>
            <div className={`p-3 rounded-xl ${kpi.color}`}>
              <kpi.icon size={20} />
            </div>
          </div>
        ))}
      </section>

      {/* TAB SUB-PAGES */}
      <main className="flex-1">
        
        {/* TAB 1: EXECUTIVE DASHBOARD */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Active Break Feeds */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm col-span-2 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-800">Live Break & Lunch Monitoring</h3>
                    <p className="text-xs text-slate-500">Track current break status and compliance indicators.</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-600 border border-purple-200">
                    Live Updates
                  </span>
                </div>
                
                <div className="space-y-3">
                  {employees.filter(e => e.status === 'On Break').length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-xs">
                      No employees are currently on a break.
                    </div>
                  ) : (
                    employees.filter(e => e.status === 'On Break').map(emp => {
                      // Retrieve today's log to see active break type
                      const log = attendance.find(a => a.employeeId === emp.id && a.date === new Date().toISOString().split('T')[0]);
                      const isLunch = log?.lunch && !log.lunch.end;
                      return (
                        <div key={emp.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                          <div className="flex items-center gap-3">
                            <img src={emp.avatar} alt={emp.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-200" />
                            <div>
                              <span className="font-semibold text-sm text-slate-800">{emp.name}</span>
                              <p className="text-[10px] text-slate-500">{emp.designation} • {emp.department}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] px-2.5 py-1 rounded-md font-bold ${
                              isLunch ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-purple-50 text-purple-600 border border-purple-200'
                            }`}>
                              {isLunch ? '🍱 Lunch Break' : '☕ Short Break'}
                            </span>
                            <span className="text-xs font-mono font-medium text-slate-500">
                              Started: {isLunch ? log?.lunch?.start : log?.breaks?.find(b => !b.end)?.start}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 pb-2 border-b border-slate-100">Quick Action Center</h3>
                <div className="grid grid-cols-1 gap-2.5">
                  <button 
                    onClick={() => { setEditingEmp(null); setShowEmpModal(true); }}
                    className="w-full flex items-center justify-between p-3.5 bg-orange-50 border border-orange-200 hover:bg-orange-100 rounded-xl text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <UserPlus size={18} className="text-orange-500" />
                      <div>
                        <span className="font-semibold text-sm text-slate-800 block">Add Employee</span>
                        <p className="text-[10px] text-slate-500">Onboard a new hire immediately</p>
                      </div>
                    </div>
                  </button>

                  <button 
                    onClick={() => setShowMtgModal(true)}
                    className="w-full flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Video size={18} className="text-emerald-600" />
                      <div>
                        <span className="font-semibold text-sm text-slate-800 block">Schedule Meeting</span>
                        <p className="text-[10px] text-slate-500">Book Google Meet conferences</p>
                      </div>
                    </div>
                  </button>

                  <button 
                    onClick={() => exportToCSV('employees')}
                    className="w-full flex items-center justify-between p-3.5 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-xl text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Download size={18} className="text-amber-600" />
                      <div>
                        <span className="font-semibold text-sm text-slate-800 block">Export Employees</span>
                        <p className="text-[10px] text-slate-500">Download active roster sheet</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Embed Charts on main admin dash */}
            <AnalyticsCharts attendanceLogs={attendance} employees={employees} />
          </div>
        )}

        {/* TAB 2: EMPLOYEE MANAGEMENT CRUD */}
        {currentTab === 'employees' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Search name, role, dept..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 placeholder-slate-400"
                />
              </div>

              <button
                onClick={() => {
                  setEditingEmp(null);
                  setEmpForm({ name: '', email: '', password: 'password123', designation: '', department: 'Engineering', phone: '', role: 'employee' });
                  setShowEmpModal(true);
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                <UserPlus size={16} />
                Onboard Employee
              </button>
            </div>

            {/* Employee Card/Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEmployees.map(emp => (
                <div key={emp.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:border-orange-300 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={emp.avatar} alt={emp.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-orange-100" />
                      <div>
                        <h4 className="font-bold text-slate-800 leading-tight">{emp.name}</h4>
                        <span className="text-[10px] text-orange-500 font-semibold">{emp.id} • {emp.role.toUpperCase()}</span>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      emp.status === 'Active' 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                        : emp.status === 'On Break'
                        ? 'bg-purple-50 text-purple-600 border border-purple-200'
                        : 'bg-slate-50 text-slate-500 border border-slate-200'
                    }`}>
                      {emp.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Briefcase size={14} className="text-slate-400" />
                      <span>{emp.designation} • {emp.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-slate-400" />
                      <span className="truncate">{emp.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-slate-400" />
                      <span>{emp.phone || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <div className="text-[10px] text-slate-500">
                      Leaves: <span className="font-bold text-slate-800">{emp.leaveBalance?.annual} Annual</span> | <span className="font-bold text-slate-800">{emp.leaveBalance?.sick} Sick</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditEmp(emp)}
                        className="p-2 bg-slate-50 hover:bg-orange-50 text-slate-500 hover:text-orange-500 rounded-lg transition cursor-pointer border border-slate-200"
                        title="Edit Info"
                      >
                        <Edit3 size={12} />
                      </button>
                      <button 
                        onClick={() => handleDeleteEmp(emp.id)}
                        className="p-2 bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition cursor-pointer border border-slate-200"
                        title="Remove Employee"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ATTENDANCE TRACKING */}
        {currentTab === 'attendance' && (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800">Attendance Sheets</h3>
                <p className="text-xs text-slate-500">Real-time daily record registry. Late status threshold limit is 09:15 AM.</p>
              </div>
              <button 
                onClick={() => exportToCSV('attendance')}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer border border-slate-200"
              >
                <Download size={14} />
                Export CSV
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="p-4">Date</th>
                    <th className="p-4">Employee ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Clock In</th>
                    <th className="p-4">Clock Out</th>
                    <th className="p-4">Lunches / Breaks</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {attendance.map((log, idx) => {
                    const emp = employees.find(e => e.id === log.employeeId);
                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-4 text-slate-800 font-medium">{log.date}</td>
                        <td className="p-4 text-slate-500 font-mono">{log.employeeId}</td>
                        <td className="p-4 text-slate-800 font-semibold">{emp ? emp.name : 'Unknown'}</td>
                        <td className="p-4 text-emerald-600 font-mono font-semibold">{log.clockIn || 'N/A'}</td>
                        <td className="p-4 text-rose-600 font-mono font-semibold">{log.clockOut || 'N/A'}</td>
                        <td className="p-4 text-slate-600">
                          {log.lunch?.duration ? `Lunch: ${log.lunch.duration}m` : 'No Lunch Logged'}
                          {log.breaks?.length > 0 && ` | ${log.breaks.length} Short Breaks`}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                            log.status === 'Present' 
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                              : 'bg-amber-50 text-amber-600 border border-amber-200'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BREAK FEEDS */}
        {currentTab === 'breaks' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-slate-800">Full Break Feeds</h3>
              <p className="text-xs text-slate-500">Comprehensive feed monitoring employee lunchtime durations and break sessions.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attendance.map((log, idx) => {
                const emp = employees.find(e => e.id === log.employeeId);
                const hasLunch = !!log.lunch;
                const hasBreaks = log.breaks?.length > 0;
                
                if (!hasLunch && !hasBreaks) return null;
                return (
                  <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                    <div className="flex items-center gap-3">
                      <img src={emp?.avatar} alt={emp?.name} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <span className="font-semibold text-sm text-slate-800">{emp?.name}</span>
                        <p className="text-[10px] text-slate-500">{log.date}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1 text-xs">
                      {log.lunch && (
                        <div className="flex justify-between py-1 border-b border-slate-200">
                          <span className="text-slate-500">🍱 Lunch Duration:</span>
                          <span className="font-semibold text-slate-800">
                            {log.lunch.start} - {log.lunch.end || 'Active'} 
                            {log.lunch.duration && ` (${log.lunch.duration}m)`}
                          </span>
                        </div>
                      )}
                      {log.breaks?.map((b, bIdx) => (
                        <div key={bIdx} className="flex justify-between py-1 border-b border-slate-200">
                          <span className="text-slate-500">☕ Short Break {bIdx + 1}:</span>
                          <span className="font-semibold text-slate-800">
                            {b.start} - {b.end || 'Active'}
                            {b.duration && ` (${b.duration}m)`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: MEETINGS */}
        {currentTab === 'meetings' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800">Meetings & Calendars</h3>
                <p className="text-sm text-slate-500">Schedule team conferences and inspect upcoming sessions.</p>
              </div>
              <button 
                onClick={() => setShowMtgModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
              >
                <Plus size={16} />
                Schedule Sync
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.map((m) => (
                <div key={m.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between h-48 hover:shadow-md transition-all duration-300">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{m.title}</h4>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-500 font-mono">{m.id}</span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{m.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-orange-500 block font-semibold">{m.date}</span>
                      <span className="text-xs text-slate-800 block font-medium font-mono">{m.time} ({m.duration} mins)</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <a 
                        href={m.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <Video size={12} />
                        Join
                      </a>
                      <button 
                        onClick={() => handleCancelMeeting(m.id)}
                        className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer border border-slate-200"
                        title="Cancel Meeting"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: TASK MANAGEMENT */}
        {currentTab === 'tasks' && (
          <KanbanBoard 
            tasks={tasks} 
            employees={employees} 
            role="admin" 
            onCreateTask={handleCreateTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {/* TAB 7: ANALYTICS & CHARTS */}
        {currentTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-slate-800">Full Analytics Logs</h3>
              <p className="text-sm text-slate-500">Inspect productivity averages and metrics trends.</p>
            </div>
            <AnalyticsCharts attendanceLogs={attendance} employees={employees} />
          </div>
        )}

        {/* TAB 8: SYSTEM SETTINGS */}
        {currentTab === 'settings' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-xl">
            <h3 className="font-bold text-slate-800 pb-3 border-b border-slate-100 mb-5">Working Policy Settings</h3>
            
            {showSettingsMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3 text-xs mb-5 flex items-center gap-2">
                <AlertCircle size={14} />
                <span>Working Hour policies successfully updated.</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Standard Check In Time</label>
                  <input
                    type="time"
                    value={settings.workingHours?.start || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, start: e.target.value }
                    })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Standard Check Out Time</label>
                  <input
                    type="time"
                    value={settings.workingHours?.end || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, end: e.target.value }
                    })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Lunch Allowance (minutes)</label>
                  <input
                    type="number"
                    value={settings.workingHours?.lunchAllowance || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, lunchAllowance: parseInt(e.target.value) }
                    })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Break Allowance (minutes)</label>
                  <input
                    type="number"
                    value={settings.workingHours?.breakAllowance || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      workingHours: { ...settings.workingHours, breakAllowance: parseInt(e.target.value) }
                    })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition cursor-pointer shadow-md shadow-orange-400/10"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* --- ADD / EDIT EMPLOYEE MODAL --- */}
      {showEmpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-800">{editingEmp ? 'Modify Employee Profile' : 'Onboard New Employee'}</h3>
            
            <form onSubmit={handleEmpSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Full Name</label>
                <input
                  type="text" required
                  value={empForm.name}
                  onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Work Email</label>
                <input
                  type="email" required
                  value={empForm.email}
                  disabled={!!editingEmp}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                  placeholder="john@company.com"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 disabled:opacity-50 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Designation</label>
                <input
                  type="text" required
                  value={empForm.designation}
                  onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                  placeholder="Frontend Engineer"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Department</label>
                <select
                  value={empForm.department}
                  onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Design">Design</option>
                  <option value="Human Resources">Human Resources</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Phone Number</label>
                <input
                  type="text"
                  value={empForm.phone}
                  onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                  placeholder="+1 (555) 012-3456"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Account Role</label>
                <select
                  value={empForm.role}
                  onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin HR</option>
                </select>
              </div>

              <div className="md:col-span-2 pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEmpModal(false)}
                  className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SCHEDULE MEETING MODAL --- */}
      {showMtgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-800">Schedule Sync Invitation</h3>
            
            <form onSubmit={handleMtgSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Meeting Title</label>
                <input
                  type="text" required
                  value={mtgForm.title}
                  onChange={(e) => setMtgForm({ ...mtgForm, title: e.target.value })}
                  placeholder="Standup Review"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>
              
              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Description</label>
                <textarea
                  value={mtgForm.description}
                  onChange={(e) => setMtgForm({ ...mtgForm, description: e.target.value })}
                  placeholder="Sync agendas..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 h-16 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">Date</label>
                  <input
                    type="date" required
                    value={mtgForm.date}
                    onChange={(e) => setMtgForm({ ...mtgForm, date: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1 font-semibold">Time</label>
                  <input
                    type="time" required
                    value={mtgForm.time}
                    onChange={(e) => setMtgForm({ ...mtgForm, time: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Duration (minutes)</label>
                <input
                  type="number" required
                  value={mtgForm.duration}
                  onChange={(e) => setMtgForm({ ...mtgForm, duration: parseInt(e.target.value) })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMtgModal(false)}
                  className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition"
                >
                  Confirm Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

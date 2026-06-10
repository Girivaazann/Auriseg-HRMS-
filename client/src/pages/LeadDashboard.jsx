import React, { useState, useEffect } from 'react';
import { 
  Users, 
  CheckSquare, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Download, 
  Video, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  FileText, 
  Paperclip,
  Eye,
  AlertOctagon,
  User,
  ArrowRight,
  Sparkles,
  Inbox
} from 'lucide-react';

export default function LeadDashboard({ user, currentTab, setCurrentTab }) {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals & Details Drawers
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  // New task form state
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Engineering',
    assignedTo: [],
    startDate: new Date().toISOString().split('T')[0],
    deadline: new Date().toISOString().split('T')[0],
    estimatedHours: 0,
    dependencies: [],
    attachmentsString: ''
  });

  // Comments state
  const [commentText, setCommentText] = useState('');
  
  // Review feedback state
  const [reviewFeedback, setReviewFeedback] = useState('');

  // Notifications
  const [notifications, setNotifications] = useState([]);

  const fetchData = async () => {
    try {
      const [empRes, taskRes] = await Promise.all([
        fetch('http://localhost:5000/api/employees'),
        fetch('http://localhost:5000/api/tasks')
      ]);
      const empData = await empRes.json();
      const taskData = await taskRes.json();

      setEmployees(empData);
      setTasks(taskData);
      generateNotifications(taskData, empData);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const generateNotifications = (taskList, empList) => {
    const alerts = [];
    const todayStr = new Date().toISOString().split('T')[0];

    taskList.forEach(task => {
      // Overdue alert
      if (task.status !== 'completed' && task.deadline < todayStr) {
        alerts.push({
          id: `ovd-${task.id}`,
          type: 'overdue',
          message: `Task "${task.title}" is OVERDUE (Deadline: ${task.deadline})`,
          task
        });
      }

      // Submission alert
      if (task.status === 'under_review' && task.submissions && task.submissions.length > 0) {
        const lastSub = task.submissions[task.submissions.length - 1];
        if (lastSub.status === 'Under Review') {
          alerts.push({
            id: `sub-${task.id}-${lastSub.id}`,
            type: 'submission',
            message: `${lastSub.employeeName} submitted work for "${task.title}"`,
            task
          });
        }
      }

      // Comments alerts
      if (task.comments && task.comments.length > 0) {
        const lastComment = task.comments[task.comments.length - 1];
        if (lastComment.senderId !== user.id && lastComment.senderId !== 'SYSTEM') {
          alerts.push({
            id: `cmt-${task.id}-${lastComment.id}`,
            type: 'comment',
            message: `${lastComment.senderName} commented on "${task.title}": "${lastComment.text.slice(0, 30)}..."`,
            task
          });
        }
      }
    });

    setNotifications(alerts.slice(0, 5));
  };

  // Filter employees supervised by this Team Lead (same department)
  const myEmployees = employees.filter(e => e.department === user.department && e.role !== 'admin');
  const myEmployeeIds = myEmployees.map(e => e.id);

  // Filter tasks assigned to team members
  const teamTasks = tasks.filter(t => 
    Array.isArray(t.assignedTo) 
      ? t.assignedTo.some(id => myEmployeeIds.includes(id)) 
      : myEmployeeIds.includes(t.assignedTo)
  );

  // Calculate task counts
  const pendingCount = teamTasks.filter(t => t.status === 'pending').length;
  const inProgressCount = teamTasks.filter(t => t.status === 'in_progress').length;
  const reviewCount = teamTasks.filter(t => t.status === 'under_review').length;
  const completedCount = teamTasks.filter(t => t.status === 'completed').length;
  const rejectedCount = teamTasks.filter(t => t.status === 'rejected').length;

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueCount = teamTasks.filter(t => t.status !== 'completed' && t.deadline < todayStr).length;

  // Add or Edit Task submission
  const handleTaskSubmit = async (e) => {
    e.preventDefault();

    const attachmentsList = taskForm.attachmentsString
      ? taskForm.attachmentsString.split(',').map(s => s.trim())
      : [];

    const taskPayload = {
      title: taskForm.title,
      description: taskForm.description,
      priority: taskForm.priority,
      category: taskForm.category,
      assignedTo: taskForm.assignedTo,
      startDate: taskForm.startDate,
      deadline: taskForm.deadline,
      estimatedHours: Number(taskForm.estimatedHours),
      dependencies: taskForm.dependencies,
      attachments: attachmentsList,
      createdBy: user.id,
      status: editingTask ? editingTask.status : 'pending'
    };

    const method = editingTask ? 'PUT' : 'POST';
    const url = editingTask 
      ? `http://localhost:5000/api/tasks/${editingTask.id}`
      : 'http://localhost:5000/api/tasks';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskPayload)
      });
      if (response.ok) {
        fetchData();
        setShowTaskModal(false);
        setEditingTask(null);
        resetTaskForm();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetTaskForm = () => {
    setTaskForm({
      title: '',
      description: '',
      priority: 'Medium',
      category: 'Engineering',
      assignedTo: [],
      startDate: new Date().toISOString().split('T')[0],
      deadline: new Date().toISOString().split('T')[0],
      estimatedHours: 0,
      dependencies: [],
      attachmentsString: ''
    });
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category || 'Engineering',
      assignedTo: Array.isArray(task.assignedTo) ? task.assignedTo : [task.assignedTo],
      startDate: task.startDate || new Date().toISOString().split('T')[0],
      deadline: task.deadline,
      estimatedHours: task.estimatedHours || 0,
      dependencies: task.dependencies || [],
      attachmentsString: task.attachments ? task.attachments.join(', ') : ''
    });
    setShowTaskModal(true);
  };

  const handleDeleteTask = async (id) => {
    if (!confirm('Are you sure you want to cancel and delete this task?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' });
      if (response.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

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
        // Refresh details
        const updatedTasksRes = await fetch('http://localhost:5000/api/tasks');
        const updatedTasks = await updatedTasksRes.json();
        setTasks(updatedTasks);
        const refreshedTask = updatedTasks.find(t => t.id === taskId);
        if (refreshedTask) setSelectedTask(refreshedTask);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewSubmission = async (taskId, action) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: user.id,
          leadName: user.name,
          action, // 'approve' or 'reject'
          feedback: reviewFeedback
        })
      });

      if (response.ok) {
        setReviewFeedback('');
        // Refresh
        const updatedTasksRes = await fetch('http://localhost:5000/api/tasks');
        const updatedTasks = await updatedTasksRes.json();
        setTasks(updatedTasks);
        setSelectedTask(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAssignee = (empId) => {
    const currentList = [...taskForm.assignedTo];
    const index = currentList.indexOf(empId);
    if (index > -1) {
      currentList.splice(index, 1);
    } else {
      currentList.push(empId);
    }
    setTaskForm({ ...taskForm, assignedTo: currentList });
  };

  // CSV Report Exporter
  const exportTaskReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Task ID,Title,Category,Priority,Status,Assignees,Start Date,Due Date,Est Hours\n";

    teamTasks.forEach(t => {
      const assigneesStr = (Array.isArray(t.assignedTo) ? t.assignedTo : [t.assignedTo])
        .map(id => {
          const emp = employees.find(e => e.id === id);
          return emp ? emp.name : id;
        }).join('; ');

      csvContent += `${t.id},"${t.title.replace(/"/g, '""')}",${t.category},${t.priority},${t.status},"${assigneesStr}",${t.startDate || 'N/A'},${t.deadline},${t.estimatedHours || 0}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `team_tasks_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTasks = teamTasks.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col gap-6 py-6 pr-6">
      
      {/* HEADER & DYNAMIC NOTIFICATIONS */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Team Leadership Command</h2>
          <p className="text-sm text-slate-500">Supervise tasks, review submissions, and track operational velocity.</p>
        </div>

        {/* Global tab switches for mobile screens */}
        <div className="flex flex-wrap gap-2 lg:hidden">
          {['dashboard', 'tasks', 'team', 'profile'].map(tab => (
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

      {/* NOTIFICATIONS BAR */}
      {notifications.length > 0 && (
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <Sparkles size={16} className="text-amber-600" />
            <span>Operational Alerts Center ({notifications.length})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-amber-700 font-medium">
            {notifications.map(n => (
              <div 
                key={n.id} 
                onClick={() => setSelectedTask(n.task)}
                className="flex items-center gap-2 bg-white/70 p-2.5 rounded-xl border border-amber-100 cursor-pointer hover:bg-white hover:shadow-sm transition"
              >
                {n.type === 'overdue' && <AlertOctagon size={14} className="text-rose-600 shrink-0" />}
                {n.type === 'submission' && <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />}
                {n.type === 'comment' && <MessageSquare size={14} className="text-orange-500 shrink-0" />}
                <span className="truncate">{n.message}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* DASHBOARD SUMMARY KPI STATS */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: 'Supervised Staff', val: myEmployees.length, icon: Users, color: 'text-orange-500 bg-orange-50 border-orange-100' },
          { label: 'Total Assigned', val: teamTasks.length, icon: CheckSquare, color: 'text-orange-500 bg-orange-50 border-orange-100' },
          { label: 'In Progress', val: inProgressCount, icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-100' },
          { label: 'Under Review', val: reviewCount, icon: Inbox, color: 'text-purple-600 bg-purple-50 border-purple-100' },
          { label: 'Completed Tasks', val: completedCount, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
          { label: 'Overdue Warnings', val: overdueCount, icon: AlertTriangle, color: 'text-rose-600 bg-rose-50 border-rose-100' }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition">
            <div>
              <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">{kpi.label}</span>
              <span className="text-2xl font-extrabold text-slate-800 mt-1 block">{kpi.val}</span>
            </div>
            <div className={`p-2.5 rounded-xl border ${kpi.color}`}>
              <kpi.icon size={18} />
            </div>
          </div>
        ))}
      </section>

      {/* DASHBOARD TAB VIEW */}
      <main className="flex-1">
        
        {/* SUB-TAB 1: LEADER HOME DASHBOARD */}
        {currentTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Work Submissions Review Queue */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-800">Pending Review Queue</h3>
                  <p className="text-xs text-slate-500">Verify and feedback on task completions submitted by team members.</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 border border-purple-200 text-purple-600">
                  {reviewCount} Waiting
                </span>
              </div>

              <div className="space-y-3">
                {teamTasks.filter(t => t.status === 'under_review').length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                    <CheckCircle2 size={32} className="text-emerald-400 mb-2" />
                    All submissions reviewed. Your queue is empty!
                  </div>
                ) : (
                  teamTasks.filter(t => t.status === 'under_review').map(task => {
                    const lastSub = task.submissions[task.submissions.length - 1];
                    return (
                      <div key={task.id} className="border border-slate-200 rounded-xl p-4 hover:border-orange-300 hover:shadow-sm transition bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-800">{task.title}</span>
                            <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold uppercase">{task.category}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
                          <div className="text-[11px] text-slate-400">
                            Submitted by <span className="font-bold text-slate-600">{lastSub?.employeeName || 'Staff'}</span> on {lastSub?.submittedAt}
                          </div>
                        </div>

                        <button 
                          onClick={() => setSelectedTask(task)}
                          className="px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                        >
                          <Eye size={12} />
                          Evaluate Work
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Actions & Policy Banners */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 pb-2 border-b border-slate-100">Operational Actions</h3>
              <div className="space-y-2.5">
                <button 
                  onClick={() => { setEditingTask(null); resetTaskForm(); setShowTaskModal(true); }}
                  className="w-full flex items-center gap-3 p-3.5 bg-orange-50 border border-orange-200 hover:bg-orange-100 rounded-xl text-left transition cursor-pointer"
                >
                  <Plus size={18} className="text-orange-500" />
                  <div>
                    <span className="font-bold text-sm text-slate-800 block">Assign New Task</span>
                    <span className="text-[10px] text-slate-500 block">Deploy targets to team members</span>
                  </div>
                </button>

                <button 
                  onClick={exportTaskReport}
                  className="w-full flex items-center gap-3 p-3.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-left transition cursor-pointer"
                >
                  <Download size={18} className="text-emerald-600" />
                  <div>
                    <span className="font-bold text-sm text-slate-800 block">Export Team Tasks</span>
                    <span className="text-[10px] text-slate-500 block">Generate Excel CSV sheet</span>
                  </div>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 text-center">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs text-slate-500 leading-relaxed">
                  💡 <strong>Lead Note:</strong> Ensure critical path dependencies are linked when creating tasks to automatically map delivery milestones.
                </div>
              </div>
            </div>

          </div>
        )}

        {/* SUB-TAB 2: COMPREHENSIVE TASK MANAGEMENT (Kanban & List views) */}
        {currentTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Filter by title, desc, category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 placeholder-slate-400"
                />
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => { setEditingTask(null); resetTaskForm(); setShowTaskModal(true); }}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
                >
                  <Plus size={16} />
                  Assign Task
                </button>
              </div>
            </div>

            {/* Tasks Roster Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500">
                      <th className="p-4">Task ID</th>
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">Assignees</th>
                      <th className="p-4">Deadline</th>
                      <th className="p-4">Progress Status</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          No tasks match current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map(task => {
                        const isOverdue = task.status !== 'completed' && task.deadline < todayStr;
                        const assigneeIds = Array.isArray(task.assignedTo) ? task.assignedTo : [task.assignedTo];

                        return (
                          <tr key={task.id} className="hover:bg-slate-50">
                            <td className="p-4 font-mono font-bold text-slate-500">{task.id}</td>
                            <td 
                              className="p-4 font-semibold text-slate-800 hover:text-orange-500 cursor-pointer"
                              onClick={() => setSelectedTask(task)}
                            >
                              {task.title}
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-medium text-slate-600 uppercase">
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
                            <td className="p-4">
                              <div className="flex -space-x-1.5 overflow-hidden">
                                {assigneeIds.map(id => {
                                  const emp = employees.find(e => e.id === id);
                                  return (
                                    <img 
                                      key={id}
                                      src={emp?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
                                      alt={emp?.name}
                                      title={emp?.name}
                                      className="inline-block h-6.5 w-6.5 rounded-full object-cover ring-2 ring-white"
                                    />
                                  );
                                })}
                              </div>
                            </td>
                            <td className="p-4 font-mono text-slate-600">
                              <span className={isOverdue ? 'text-rose-600 font-bold' : ''}>
                                {task.deadline} {isOverdue && '⚠️'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border uppercase ${
                                task.status === 'completed'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                  : task.status === 'under_review'
                                  ? 'bg-purple-50 border-purple-200 text-purple-600'
                                  : task.status === 'in_progress'
                                  ? 'bg-orange-50 border-orange-200 text-orange-500'
                                  : task.status === 'rejected'
                                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex gap-2 justify-center">
                                <button 
                                  onClick={() => handleEditTask(task)}
                                  className="p-1.5 bg-slate-50 hover:bg-orange-50 text-slate-500 hover:text-orange-500 rounded-lg border border-slate-200 transition"
                                  title="Edit Task"
                                >
                                  <Edit3 size={12} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 transition"
                                  title="Cancel/Delete"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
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

        {/* SUB-TAB 3: TEAM PERFORMANCE METRICS */}
        {currentTab === 'team' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-800">Team Performance & Task Velocity</h3>
                <p className="text-xs text-slate-500">Operational performance indicators for {user.department} department.</p>
              </div>
              <button 
                onClick={exportTaskReport}
                className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition"
              >
                <Download size={14} />
                Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500">
                    <th className="p-4">Employee</th>
                    <th className="p-4 text-center">Assigned Tasks</th>
                    <th className="p-4 text-center">Completed</th>
                    <th className="p-4 text-center">In Progress</th>
                    <th className="p-4 text-center">Overdue</th>
                    <th className="p-4 text-center">Completion Rate</th>
                    <th className="p-4 text-center">Productivity Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {myEmployees.map(emp => {
                    const empTasks = teamTasks.filter(t => 
                      Array.isArray(t.assignedTo) ? t.assignedTo.includes(emp.id) : t.assignedTo === emp.id
                    );
                    const completed = empTasks.filter(t => t.status === 'completed').length;
                    const inProgress = empTasks.filter(t => t.status === 'in_progress').length;
                    const overdue = empTasks.filter(t => t.status !== 'completed' && t.deadline < todayStr).length;
                    
                    const completionRate = empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;
                    
                    let rating = 'Poor';
                    let ratingColor = 'text-rose-600 bg-rose-50 border-rose-200';
                    if (completionRate >= 85) {
                      rating = 'Excellent';
                      ratingColor = 'text-emerald-600 bg-emerald-50 border-emerald-200';
                    } else if (completionRate >= 60) {
                      rating = 'Satisfactory';
                      ratingColor = 'text-amber-600 bg-amber-50 border-amber-200';
                    }

                    return (
                      <tr key={emp.id} className="hover:bg-slate-50">
                        <td className="p-4 flex items-center gap-3">
                          <img src={emp.avatar} alt={emp.name} className="w-8 h-8 rounded-full object-cover" />
                          <div>
                            <span className="font-semibold text-slate-850 block">{emp.name}</span>
                            <span className="text-[10px] text-slate-500 font-medium block">{emp.designation}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center font-bold text-slate-800">{empTasks.length}</td>
                        <td className="p-4 text-center text-emerald-600 font-bold">{completed}</td>
                        <td className="p-4 text-center text-orange-500 font-bold">{inProgress}</td>
                        <td className="p-4 text-center text-rose-600 font-bold">{overdue}</td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="font-mono font-bold text-slate-700">{completionRate}%</span>
                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-orange-500 h-full rounded-full" style={{ width: `${completionRate}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${ratingColor}`}>
                            {rating}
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

        {/* SUB-TAB 4: MY PROFILE (View only) */}
        {currentTab === 'profile' && (
          <div className="max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
            <img 
              src={user.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"} 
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
                <span className="text-slate-500">Staff ID:</span>
                <span className="font-semibold text-slate-800 font-mono">{user.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Role Authority:</span>
                <span className="font-semibold text-orange-500 uppercase">{user.role}</span>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* --- ADD / EDIT TASK CREATOR MODAL --- */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-slate-800">
              {editingTask ? `Edit Task (${editingTask.id})` : 'Assign New Operational Task'}
            </h3>
            
            <form onSubmit={handleTaskSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="md:col-span-2">
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Task Title</label>
                <input
                  type="text" required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="Deploy backend logs controller..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Task Description</label>
                <textarea
                  required
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Provide scope guidelines and specifications..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 h-20 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Category/Project</label>
                <input
                  type="text" required
                  value={taskForm.category}
                  onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                  placeholder="Engineering"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Start Date</label>
                <input
                  type="date" required
                  value={taskForm.startDate}
                  onChange={(e) => setTaskForm({ ...taskForm, startDate: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Due Date (Deadline)</label>
                <input
                  type="date" required
                  value={taskForm.deadline}
                  onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Estimated Hours</label>
                <input
                  type="number" required min={0}
                  value={taskForm.estimatedHours}
                  onChange={(e) => setTaskForm({ ...taskForm, estimatedHours: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1 font-semibold">Attachments (comma-sep URLs)</label>
                <input
                  type="text"
                  value={taskForm.attachmentsString}
                  onChange={(e) => setTaskForm({ ...taskForm, attachmentsString: e.target.value })}
                  placeholder="http://docs.google.com/doc1, ..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-slate-600 mb-1.5 font-semibold">Dependencies (linked Task IDs)</label>
                <select
                  multiple
                  value={taskForm.dependencies}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, option => option.value);
                    setTaskForm({ ...taskForm, dependencies: selected });
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 h-16 focus:outline-none focus:border-orange-500"
                >
                  {teamTasks.filter(t => !editingTask || t.id !== editingTask.id).map(t => (
                    <option key={t.id} value={t.id}>{t.id} - {t.title}</option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">Hold Ctrl (Cmd on Mac) to select multiple dependencies.</span>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs text-slate-600 mb-2 font-semibold">Assign Employee(s) (Multi-Select)</label>
                <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded-xl p-3 bg-slate-50 max-h-32 overflow-y-auto">
                  {myEmployees.map(emp => {
                    const isChecked = taskForm.assignedTo.includes(emp.id);
                    return (
                      <label key={emp.id} className="flex items-center gap-2 text-xs font-medium cursor-pointer text-slate-700">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleAssignee(emp.id)}
                          className="rounded border-slate-300 text-orange-500 focus:ring-orange-400"
                        />
                        {emp.name} ({emp.designation})
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-2 pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition shadow-md shadow-orange-400/10"
                >
                  {editingTask ? 'Apply Changes' : 'Deploy Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- TASK DETAILS & REVIEW DRAWER --- */}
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
                  onClick={() => setSelectedTask(null)}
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
                    <span className="text-slate-400 block font-semibold">Task State</span>
                    <span className="text-slate-800 font-bold uppercase">{selectedTask.status.replace('_', ' ')}</span>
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

                {/* Submissions queue (lead review action block) */}
                {selectedTask.status === 'under_review' && selectedTask.submissions && selectedTask.submissions.length > 0 && (
                  <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 space-y-3 pt-3">
                    <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
                      <Inbox size={14} />
                      Work Submission Under Evaluation
                    </span>
                    
                    {selectedTask.submissions.slice(-1).map(sub => (
                      <div key={sub.id} className="space-y-2 text-xs">
                        <div className="bg-white p-2.5 rounded-lg border border-purple-100">
                          <span className="text-slate-500 font-semibold block">Notes:</span>
                          <p className="text-slate-700 mt-0.5">{sub.notes || 'No comments provided'}</p>
                        </div>

                        {sub.link && (
                          <a 
                            href={sub.link} target="_blank" rel="noreferrer"
                            className="inline-flex items-center gap-1 text-orange-500 hover:underline font-semibold"
                          >
                            <Paperclip size={12} />
                            Open Submitted Resource Link
                          </a>
                        )}

                        <div className="space-y-1.5 pt-2 border-t border-purple-100">
                          <label className="block text-[11px] font-bold text-slate-600">Review Feedback</label>
                          <textarea
                            value={reviewFeedback}
                            onChange={(e) => setReviewFeedback(e.target.value)}
                            placeholder="Input guidelines or revisions required..."
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-orange-500 h-16"
                          />

                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => handleReviewSubmission(selectedTask.id, 'approve')}
                              className="flex-1 flex items-center justify-center gap-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                            >
                              <CheckCircle2 size={12} />
                              Approve
                            </button>
                            <button
                              onClick={() => handleReviewSubmission(selectedTask.id, 'reject')}
                              className="flex-1 flex items-center justify-center gap-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                            >
                              <XCircle size={12} />
                              Request Rework
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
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
                    placeholder="Reply or instruction..."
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
                onClick={() => setSelectedTask(null)}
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

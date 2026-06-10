import React, { useState } from 'react';
import { Plus, Trash2, Calendar, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';

export default function KanbanBoard({ tasks, employees, onUpdateTask, onCreateTask, onDeleteTask, role }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newAssignee, setNewAssignee] = useState('');
  const [newDeadline, setNewDeadline] = useState('');

  // Drag and Drop handlers
  const handleDragStart = (e, id) => {
    e.dataTransfer.setData('taskId', id);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('taskId');
    if (id) {
      onUpdateTask(id, { status });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    onCreateTask({
      title: newTitle,
      description: newDesc,
      priority: newPriority,
      assignedTo: newAssignee || employees[0]?.id || '',
      deadline: newDeadline || new Date().toISOString().split('T')[0],
      status: 'todo'
    });

    setNewTitle('');
    setNewDesc('');
    setNewPriority('Medium');
    setNewAssignee('');
    setNewDeadline('');
    setShowAddForm(false);
  };

  const columns = [
    { id: 'todo', name: 'To Do', color: 'border-orange-200 text-orange-600 bg-orange-50/40' },
    { id: 'in_progress', name: 'In Progress', color: 'border-amber-200 text-amber-700 bg-amber-50/40' },
    { id: 'completed', name: 'Completed', color: 'border-emerald-200 text-emerald-700 bg-emerald-50/40' },
  ];

  return (
    <div className="space-y-6">
      {/* Task board header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg text-slate-800">Project Tasks</h3>
          <p className="text-sm text-slate-500">Drag & drop cards to update progress status in real-time.</p>
        </div>
        {role === 'admin' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition-all-300 cursor-pointer shadow-md shadow-orange-400/10"
          >
            <Plus size={16} />
            Create Task
          </button>
        )}
      </div>

      {/* Add Task Modal / Collapse Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-xl shadow-lg">
          <h4 className="font-bold text-slate-800">New Task Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Task Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter summary..."
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Describe details..."
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 transition h-20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 transition"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Assignee</label>
              <select
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 transition"
              >
                <option value="">Select Assignee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Deadline Date</label>
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
            >
              Add Task
            </button>
          </div>
        </form>
      )}

      {/* Kanban columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`bg-white border border-slate-200 border-t-4 ${col.color.split(' ')[0]} rounded-2xl p-4 flex flex-col min-h-[500px] shadow-sm`}
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <span className={`font-semibold text-xs px-2.5 py-0.5 rounded-full ${col.color}`}>
                  {col.name}
                </span>
                <span className="text-xs text-slate-500 font-mono font-bold bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">
                  {colTasks.length}
                </span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1">
                {colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                    No tasks here
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const assignee = employees.find((emp) => emp.id === task.assignedTo);
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 cursor-grab active:cursor-grabbing hover:border-orange-300 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex justify-between items-start">
                          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
                            task.priority === 'High' 
                              ? 'bg-rose-50 text-rose-600 border border-rose-200' 
                              : task.priority === 'Medium'
                              ? 'bg-amber-50 text-amber-600 border border-amber-200'
                              : 'bg-slate-50 text-slate-600 border border-slate-200'
                          }`}>
                            {task.priority}
                          </span>
                          
                          {role === 'admin' && (
                            <button
                              onClick={() => onDeleteTask(task.id)}
                              className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>

                        <div>
                          <h5 className="font-bold text-sm text-slate-800 leading-snug">{task.title}</h5>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">{task.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          {/* Deadline */}
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                            <Calendar size={12} className="text-slate-400" />
                            {task.deadline}
                          </div>

                          {/* Assignee details */}
                          {assignee ? (
                            <div className="flex items-center gap-1.5" title={assignee.name}>
                              <img 
                                src={assignee.avatar} 
                                alt={assignee.name} 
                                className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-100"
                              />
                              <span className="text-[10px] text-slate-500 font-semibold max-w-[60px] truncate">
                                {assignee.name.split(' ')[0]}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">Unassigned</span>
                          )}
                        </div>

                        {/* Inline move buttons for mobile / backup */}
                        <div className="flex justify-end gap-1.5 pt-1 lg:hidden">
                          {col.id !== 'todo' && (
                            <button 
                              onClick={() => onUpdateTask(task.id, { status: col.id === 'completed' ? 'in_progress' : 'todo' })}
                              className="p-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200"
                            >
                              <ArrowLeft size={10} />
                            </button>
                          )}
                          {col.id !== 'completed' && (
                            <button 
                              onClick={() => onUpdateTask(task.id, { status: col.id === 'todo' ? 'in_progress' : 'completed' })}
                              className="p-1 rounded bg-slate-100 text-orange-500 hover:bg-slate-200"
                            >
                              <ArrowRight size={10} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

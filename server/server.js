import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

const app = express();
app.use(cors());
app.use(express.json());

// Helper to read DB
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file:', error);
    return { employees: [], attendance: [], tasks: [], meetings: [], settings: {} };
  }
};

// Helper to write DB
const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to database file:', error);
  }
};

// --- AUTHENTICATION API ---
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  const db = readDB();
  const user = db.employees.find(
    (e) => e.email.toLowerCase() === email.toLowerCase() && e.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (role && user.role !== role) {
    return res.status(403).json({ message: 'Unauthorized role assignment' });
  }

  // Generate a mock session token
  const token = `mock-jwt-token-for-${user.id}-${Date.now()}`;
  res.json({ token, user });
});

// --- EMPLOYEES API ---
app.get('/api/employees', (req, res) => {
  const db = readDB();
  res.json(db.employees);
});

app.post('/api/employees', (req, res) => {
  const db = readDB();
  const newEmployee = {
    id: `EMP${String(db.employees.length + 1).padStart(3, '0')}`,
    leaveBalance: { annual: 15, sick: 7, casual: 5 },
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    status: 'Active',
    ...req.body,
  };
  db.employees.push(newEmployee);
  writeDB(db);
  res.status(201).json(newEmployee);
});

app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.employees.findIndex((e) => e.id === id);
  if (index === -1) return res.status(404).json({ message: 'Employee not found' });

  db.employees[index] = { ...db.employees[index], ...req.body };
  writeDB(db);
  res.json(db.employees[index]);
});

app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.employees = db.employees.filter((e) => e.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'Employee deleted' });
});

// --- ATTENDANCE API ---
app.get('/api/attendance', (req, res) => {
  const db = readDB();
  res.json(db.attendance);
});

app.get('/api/attendance/:employeeId', (req, res) => {
  const { employeeId } = req.params;
  const db = readDB();
  const logs = db.attendance.filter((log) => log.employeeId === employeeId);
  res.json(logs);
});

// Clock In
app.post('/api/attendance/clock-in', (req, res) => {
  const { employeeId } = req.body;
  const db = readDB();
  const today = new Date().toISOString().split('T')[0];

  let record = db.attendance.find((a) => a.employeeId === employeeId && a.date === today);

  if (record) {
    return res.status(400).json({ message: 'Already clocked in today' });
  }

  // Determine status (Late if clocking in after 09:15 AM)
  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];
  const hour = now.getHours();
  const minute = now.getMinutes();
  const status = (hour > 9 || (hour === 9 && minute > 15)) ? 'Late' : 'Present';

  record = {
    date: today,
    employeeId,
    clockIn: timeStr,
    clockOut: null,
    status,
    breaks: [],
    lunch: null
  };

  db.attendance.push(record);
  
  // Set employee status
  const emp = db.employees.find(e => e.id === employeeId);
  if (emp) emp.status = 'Active';

  writeDB(db);
  res.status(201).json(record);
});

// Clock Out
app.post('/api/attendance/clock-out', (req, res) => {
  const { employeeId } = req.body;
  const db = readDB();
  const today = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0];

  const record = db.attendance.find((a) => a.employeeId === employeeId && a.date === today);

  if (!record) {
    return res.status(400).json({ message: 'Not clocked in today' });
  }

  record.clockOut = timeStr;

  // Set employee status
  const emp = db.employees.find(e => e.id === employeeId);
  if (emp) emp.status = 'Inactive';

  writeDB(db);
  res.json(record);
});

// Break Start
app.post('/api/attendance/break/start', (req, res) => {
  const { employeeId, type } = req.body; // type = 'lunch' or 'short'
  const db = readDB();
  const today = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0];

  const record = db.attendance.find((a) => a.employeeId === employeeId && a.date === today);
  if (!record) return res.status(400).json({ message: 'Must clock in first' });

  if (type === 'lunch') {
    record.lunch = { start: timeStr, end: null, duration: null };
  } else {
    record.breaks.push({ type: 'short', start: timeStr, end: null, duration: null });
  }

  // Update employee status
  const emp = db.employees.find(e => e.id === employeeId);
  if (emp) emp.status = 'On Break';

  writeDB(db);
  res.json(record);
});

// Break End
app.post('/api/attendance/break/end', (req, res) => {
  const { employeeId, type } = req.body;
  const db = readDB();
  const today = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0];

  const record = db.attendance.find((a) => a.employeeId === employeeId && a.date === today);
  if (!record) return res.status(400).json({ message: 'Attendance record not found' });

  if (type === 'lunch') {
    if (record.lunch && record.lunch.start) {
      record.lunch.end = timeStr;
      
      const startParts = record.lunch.start.split(':').map(Number);
      const endParts = timeStr.split(':').map(Number);
      const startMin = startParts[0] * 60 + startParts[1];
      const endMin = endParts[0] * 60 + endParts[1];
      record.lunch.duration = endMin - startMin;
    }
  } else {
    const activeBreak = record.breaks.find(b => b.type === 'short' && !b.end);
    if (activeBreak) {
      activeBreak.end = timeStr;
      
      const startParts = activeBreak.start.split(':').map(Number);
      const endParts = timeStr.split(':').map(Number);
      const startMin = startParts[0] * 60 + startParts[1];
      const endMin = endParts[0] * 60 + endParts[1];
      activeBreak.duration = endMin - startMin;
    }
  }

  // Update employee status
  const emp = db.employees.find(e => e.id === employeeId);
  if (emp) emp.status = 'Active';

  writeDB(db);
  res.json(record);
});


// --- TASKS API ---
app.get('/api/tasks', (req, res) => {
  const db = readDB();
  res.json(db.tasks);
});

app.post('/api/tasks', (req, res) => {
  const db = readDB();
  const newTask = {
    id: `TSK${String(db.tasks.length + 1).padStart(3, '0')}`,
    title: '',
    description: '',
    priority: 'Medium',
    status: 'pending',
    assignedTo: [],
    startDate: new Date().toISOString().split('T')[0],
    deadline: new Date().toISOString().split('T')[0],
    estimatedHours: 0,
    category: 'General',
    dependencies: [],
    attachments: [],
    comments: [],
    submissions: [],
    ...req.body,
  };
  db.tasks.push(newTask);
  writeDB(db);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) return res.status(404).json({ message: 'Task not found' });

  db.tasks[index] = { ...db.tasks[index], ...req.body };
  writeDB(db);
  res.json(db.tasks[index]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.tasks = db.tasks.filter((t) => t.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'Task deleted' });
});

// Add feedback or comment
app.post('/api/tasks/:id/comments', (req, res) => {
  const { id } = req.params;
  const { senderId, senderName, text } = req.body;
  const db = readDB();
  const task = db.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (!task.comments) task.comments = [];
  const comment = {
    id: `CMT${Date.now()}`,
    senderId,
    senderName,
    text,
    timestamp: new Date().toLocaleString()
  };
  task.comments.push(comment);
  writeDB(db);
  res.status(201).json(comment);
});

// Submit task work
app.post('/api/tasks/:id/submit', (req, res) => {
  const { id } = req.params;
  const { employeeId, employeeName, notes, link } = req.body;
  const db = readDB();
  const task = db.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (!task.submissions) task.submissions = [];
  const submission = {
    id: `SUB${Date.now()}`,
    employeeId,
    employeeName,
    notes,
    link,
    submittedAt: new Date().toLocaleString(),
    status: 'Under Review'
  };
  task.submissions.push(submission);
  task.status = 'under_review'; // Update task overall status

  // Also add a system comment
  if (!task.comments) task.comments = [];
  task.comments.push({
    id: `CMT-SYS-${Date.now()}`,
    senderId: 'SYSTEM',
    senderName: 'System',
    text: `${employeeName} submitted work for review.`,
    timestamp: new Date().toLocaleString()
  });

  writeDB(db);
  res.status(201).json(submission);
});

// Team lead review submission
app.post('/api/tasks/:id/review', (req, res) => {
  const { id } = req.params;
  const { leadId, leadName, action, feedback } = req.body; // action = 'approve' or 'reject'
  const db = readDB();
  const task = db.tasks.find((t) => t.id === id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (action === 'approve') {
    task.status = 'completed';
  } else {
    task.status = 'rejected';
  }

  // Update status in submissions list
  if (task.submissions && task.submissions.length > 0) {
    const lastSub = task.submissions[task.submissions.length - 1];
    lastSub.status = action === 'approve' ? 'Completed' : 'Rejected';
    lastSub.feedback = feedback;
  }

  // Add feedback comment
  if (!task.comments) task.comments = [];
  task.comments.push({
    id: `CMT-FB-${Date.now()}`,
    senderId: leadId,
    senderName: leadName,
    text: `Review: ${action.toUpperCase()}. Feedback: ${feedback}`,
    timestamp: new Date().toLocaleString()
  });

  writeDB(db);
  res.json({ success: true, status: task.status });
});


// --- MEETINGS API ---
app.get('/api/meetings', (req, res) => {
  const db = readDB();
  res.json(db.meetings);
});

app.post('/api/meetings', (req, res) => {
  const db = readDB();
  const newMeeting = {
    id: `MTG${String(db.meetings.length + 1).padStart(3, '0')}`,
    link: 'https://meet.google.com/' + Math.random().toString(36).substring(2, 5) + '-' + Math.random().toString(36).substring(2, 6) + '-' + Math.random().toString(36).substring(2, 5),
    ...req.body,
  };
  db.meetings.push(newMeeting);
  writeDB(db);
  res.status(201).json(newMeeting);
});

app.delete('/api/meetings/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.meetings = db.meetings.filter((m) => m.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'Meeting deleted' });
});


// --- SETTINGS API ---
app.get('/api/settings', (req, res) => {
  const db = readDB();
  res.json(db.settings);
});

app.put('/api/settings', (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);
  res.json(db.settings);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

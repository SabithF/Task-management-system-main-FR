const express = require('express');
const cors = require('cors');

// Import routing modules
const authRoutes = require('./routes/authRoutes');
const createCrudRouter = require('./routes/crudRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const pettyCashRoutes = require('./routes/pettyCashRoutes');

// Import Controllers
const companyController = require('./controllers/companyController');
const departmentController = require('./controllers/departmentController');
const employeeController = require('./controllers/employeeController');
const serviceController = require('./controllers/serviceController');
const loeController = require('./controllers/loeController');
const jobController = require('./controllers/jobController');
const taskController = require('./controllers/taskController');
const invoiceController = require('./controllers/invoiceController');
const errorHandler = require('./middlewares/errorHandler');
const { enforceProtectedApiSession } = require('./middlewares/authMiddleware');

// Initialize Cron Background Service
require('./services/cronService');

const app = express();

const DEFAULT_FRONTEND_URL = 'https://task-management-system-main-fr.vercel.app';
const configuredFrontendUrl = ((process.env.FRONTEND_URL || '').trim() || DEFAULT_FRONTEND_URL).replace(/\/+$/, '');
const allowedOrigins = new Set([
  configuredFrontendUrl,
  DEFAULT_FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
]);
const isLocalDevOrigin = (origin) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalizedOrigin) || isLocalDevOrigin(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);
app.use(express.json({ limit: '10mb' }));

// Lightweight Health and Keep-Alive Probe (Instant 200 OK)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: Date.now() });
});

// Strict 30-Minute Server-Side Idle Session Timeout Enforcement on all protected API routes
app.use(enforceProtectedApiSession);

// Authentication and Public Routes
app.use('/api/auth', authRoutes);

// Core Entity Routes
app.use('/api/companies', createCrudRouter(companyController));
app.use('/api/departments', createCrudRouter(departmentController));
app.use('/api/employees', createCrudRouter(employeeController));
app.use('/api/services', createCrudRouter(serviceController));
app.use('/api/loes', createCrudRouter(loeController));
app.use('/api/jobs', createCrudRouter(jobController));
app.use('/api/tasks', createCrudRouter(taskController));
app.use('/api/invoices', createCrudRouter(invoiceController));
app.use('/api/notifications', notificationRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/petty-cash', pettyCashRoutes);

// Global Error Handler
app.use(errorHandler);

module.exports = app;

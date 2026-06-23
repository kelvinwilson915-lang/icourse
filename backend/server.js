const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const { apiLimiter } = require('./middleware/rateLimiter');
const { sanitizeInputs } = require('./middleware/validateInput');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Route imports
const coursesRoutes = require('./routes/courses')
const webhooksRoutes = require('./routes/webhooks')
const checkoutRoutes = require('./routes/checkout')
const modulesRoutes = require('./routes/modules')
const lessonsRoutes = require('./routes/lessons')
const progressRoutes = require('./routes/progress')
const instructorsRoutes = require('./routes/instructors')
const uploadRoutes = require('./routes/upload')
const adminRoutes = require('./routes/admin')
const certificatesRoutes = require('./routes/certificates')
const userRoutes = require('./routes/user')

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS Configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'https://icourse.vercel.app', // Add your production URL
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Input sanitization (XSS prevention)
app.use(sanitizeInputs)

// Apply general rate limiting to all routes
app.use(apiLimiter)

// Routes
app.use('/api/courses', coursesRoutes)
app.use('/api/webhooks', webhooksRoutes)
app.use('/api/checkout', checkoutRoutes)
app.use('/api/modules', modulesRoutes)
app.use('/api/lessons', lessonsRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/instructors', instructorsRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/certificates', certificatesRoutes)
app.use('/api/user', userRoutes);

// Health check endpoint (no rate limit)
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'iCourse Backend API is running...',
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);

  // CORS errors
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'CORS Error',
      message: 'Origin not allowed'
    });
  }

  // Default error response
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Security middleware enabled`);
});

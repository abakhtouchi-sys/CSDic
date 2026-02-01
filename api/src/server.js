import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import termsRouter from './routes/terms.js';
import appendixesRouter from './routes/appendixes.js';
import attachmentsRouter from './routes/attachments.js';
import relationshipsRouter from './routes/relationships.js';
import importRouter from './routes/import.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/terms', termsRouter);
app.use('/api/appendixes', appendixesRouter);
app.use('/api/attachments', attachmentsRouter);
app.use('/api/relationships', relationshipsRouter);
app.use('/api/import', importRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500,
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: { message: 'Not Found', status: 404 } });
});

app.listen(PORT, () => {
  console.log('🚀 Server running on http://localhost:' + PORT);
  console.log('📚 API endpoints available at http://localhost:' + PORT + '/api');
});

export default app;

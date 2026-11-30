import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';

import authRoutes from './routes/auth.routes';
import projectRoutes from './routes/project.routes';
import deploymentRoutes from './routes/deployment.routes';
import monitoringRoutes from './routes/monitoring.routes';
import alertRoutes from './routes/alert.routes';
import providerRoutes from './routes/provider.routes';
import incidentRoutes from './routes/incident.routes';
import errorMiddleware from './middleware/error.middleware';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors());
app.use(morgan('dev'));
app.use('/api/provider/webhook/vercel', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'deplo.ai backend is running',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/incidents', incidentRoutes);

app.use(errorMiddleware);

export default app;

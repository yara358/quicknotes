import 'reflect-metadata';
import express from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { router as authRouter, authMiddleware } from './modules/auth';
import { router as notesRouter } from './modules/notes';
import { router as healthRouter } from './modules/health';
import { router as metricsRouter, register } from './modules/metrics';

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(cookieParser());

// Health & metrics
app.use('/health', healthRouter);
app.use('/metrics', metricsRouter);

// Auth
app.use('/auth', authRouter);

// Protected routes
app.use('/notes', authMiddleware, notesRouter);

// Root
app.get('/', (_req, res) => res.json({ ok: true, service: 'quicknotes-api' }));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`API listening on :${port}`);
});

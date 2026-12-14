import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { validateEnv } from './utils/env.js';

dotenv.config();

const envCheck = validateEnv();
envCheck.warnings.forEach((w) => console.warn(`⚠️ ${w}`));
if (!envCheck.valid) {
  console.error('❌ Environment configuration errors:', envCheck.errors.join('; '));
  process.exit(1);
}

const app = createApp();
const PORT = process.env.PORT || 5000;
let MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventra';
if (MONGO_URI.includes('mongodb+srv://') && !MONGO_URI.split('?')[0].includes('.net/')) {
  MONGO_URI = MONGO_URI.replace('.net', '.net/eventra');
}

let server;

// Connect Database & Start Server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(' Connected to MongoDB at', MONGO_URI);
    server = app.listen(PORT, () => {
      console.log(`🚀 EVENTRA Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    server = app.listen(PORT, () => {
      console.log(`⚠️ EVENTRA Backend running in degraded mode on http://localhost:${PORT}`);
    });
  });

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  } else {
    await mongoose.connection.close();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

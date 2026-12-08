import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
let MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventra';
if (MONGO_URI.includes('mongodb+srv://') && !MONGO_URI.split('?')[0].includes('.net/')) {
  MONGO_URI = MONGO_URI.replace('.net', '.net/eventra');
}

// Connect Database & Start Server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log(' Connected to MongoDB at', MONGO_URI);
    app.listen(PORT, () => {
      console.log(`🚀 EVENTRA Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    // Still run server to report DB status if needed
    app.listen(PORT, () => {
      console.log(`⚠️ EVENTRA Backend running in degraded mode on http://localhost:${PORT}`);
    });
  });

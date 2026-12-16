import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

// Load environment variables from .env file into process.env
dotenv.config();

// Create the Express application
const app = express();

// Middleware: allow cross-origin requests from our React frontend
app.use(cors());

// Middleware: parse incoming JSON request bodies (available in req.body)
app.use(express.json());

// Simple health-check route to confirm the server is running
app.get('/api/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Library & Book Rental API is running!'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Book catalog & GridFS cover image routes
app.use('/api/books', bookRoutes);

// Rental cart routes
app.use('/api/cart', cartRoutes);

// Checkout & rental order routes
app.use('/api/orders', orderRoutes);

// Simple error handler (catches Multer upload errors cleanly as JSON)
app.use((err, req, res, next) => {
  return res.status(400).json({ message: err.message || 'Something went wrong' });
});

// Start the server only after connecting to MongoDB
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();

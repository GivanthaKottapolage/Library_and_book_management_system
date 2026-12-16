import express from 'express';
import {
  getBooks,
  getBookById,
  createBook,
  getBookCover
} from '../controllers/bookController.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getBooks);
router.get('/cover/:fileId', getBookCover);
router.get('/:id', getBookById);

// Protected route: verify JWT -> parse single "coverImage" upload into memory -> createBook
router.post('/', protect, upload.single('coverImage'), createBook);

export default router;

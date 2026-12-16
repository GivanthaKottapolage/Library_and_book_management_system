import mongoose from 'mongoose';
import Book from '../models/Book.js';
import { getGridFSBucket, uploadBufferToGridFS } from '../config/db.js';

// Helper to parse formats from multipart/form-data (e.g., "Hardcover,Paperback" or array)
const parseFormats = (rawFormats) => {
  if (!rawFormats) return [];
  if (Array.isArray(rawFormats)) {
    return rawFormats.map((item) => item.trim()).filter(Boolean);
  }
  if (typeof rawFormats === 'string') {
    return rawFormats
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

// @desc    Get books with search, combined filters, and pagination
// @route   GET /api/books?search=&category=&format=&availability=&page=1&limit=10
// @access  Public
export const getBooks = async (req, res) => {
  try {
    const {
      search = '',
      category = '',
      format = '',
      availability = 'all',
      page = 1,
      limit = 10
    } = req.query;

    // Build MongoDB filter object dynamically so multiple filters work together
    const query = {};

    // Search across title, author, or description (case-insensitive)
    if (search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { description: searchRegex }
      ];
    }

    // Filter by category (ignore empty or "all")
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by format (matches if formats array contains the requested format)
    if (format && format !== 'all') {
      query.formats = format;
    }

    // Filter by availability ("available" means availableCopies > 0)
    if (availability === 'available') {
      query.availableCopies = { $gt: 0 };
    }

    // Parse pagination numbers safely
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch matching page of books and total count in parallel
    const [books, totalBooks] = await Promise.all([
      Book.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),
      Book.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalBooks / limitNumber) || 1;

    return res.status(200).json({
      books,
      currentPage: pageNumber,
      totalPages,
      totalBooks,
      limit: limitNumber
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching books', error: error.message });
  }
};

// @desc    Get single book details by ID
// @route   GET /api/books/:id
// @access  Public
export const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid book ID format' });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({ book });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching book details', error: error.message });
  }
};

// @desc    Create a new book and upload cover image to MongoDB GridFS
// @route   POST /api/books
// @access  Protected (requires JWT)
export const createBook = async (req, res) => {
  let uploadedFileId = null;

  try {
    const { title, author, description, category, formats, format, availableCopies } = req.body;

    // Accept either "formats" or "format" from form-data
    const parsedFormats = parseFormats(formats || format);

    if (!title || !author || !description || !category || parsedFormats.length === 0) {
      return res.status(400).json({
        message: 'Please provide title, author, description, category, and at least one format'
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a cover image file (field name: coverImage)' });
    }

    // Upload the in-memory image buffer from Multer into GridFS
    uploadedFileId = await uploadBufferToGridFS(
      req.file.buffer,
      `${Date.now()}-${req.file.originalname}`,
      req.file.mimetype
    );

    const copies = availableCopies !== undefined ? Number(availableCopies) : 1;

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      description: description.trim(),
      category,
      formats: parsedFormats,
      availableCopies: Number.isNaN(copies) ? 1 : copies,
      coverImageId: uploadedFileId
    });

    return res.status(201).json({
      message: 'Book created successfully',
      book
    });
  } catch (error) {
    // Delete the uploaded GridFS file if Book.create() failed so no orphan file stays in MongoDB
    if (uploadedFileId) {
      try {
        await getGridFSBucket().delete(uploadedFileId);
      } catch (cleanupError) {
        console.error('Failed to clean up GridFS file:', cleanupError.message);
      }
    }

    return res.status(400).json({ message: 'Error creating book', error: error.message });
  }
};

// @desc    Stream a book cover image from MongoDB GridFS
// @route   GET /api/books/cover/:fileId
// @access  Public
export const getBookCover = async (req, res) => {
  try {
    const { fileId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      return res.status(400).json({ message: 'Invalid image ID format' });
    }

    const objectId = new mongoose.Types.ObjectId(fileId);
    const bucket = getGridFSBucket();

    // Look up file metadata in covers.files first to get its contentType
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ message: 'Cover image not found' });
    }

    const file = files[0];
    res.set('Content-Type', file.contentType || 'image/png');

    // Stream file chunks directly from GridFS to the HTTP response
    const downloadStream = bucket.openDownloadStream(objectId);

    downloadStream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ message: 'Error streaming cover image' });
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving cover image', error: error.message });
  }
};

import mongoose from 'mongoose';

const ALLOWED_CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const ALLOWED_FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

// Define the structure of a Book document in MongoDB
const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ALLOWED_CATEGORIES
    },
    formats: {
      type: [String],
      required: true,
      enum: ALLOWED_FORMATS,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Book must have at least one format (Hardcover, Paperback, or E-Book)'
      }
    },
    availableCopies: {
      type: Number,
      required: true,
      min: 0,
      default: 1
    },
    coverImageId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Book = mongoose.model('Book', bookSchema);

export default Book;

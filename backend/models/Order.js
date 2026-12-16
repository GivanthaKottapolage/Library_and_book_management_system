import mongoose from 'mongoose';

const ALLOWED_FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

// Subdocument schema for each rented book snapshot in an order
const orderBookSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  selectedFormat: {
    type: String,
    required: true,
    enum: ALLOWED_FORMATS
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  rentalFee: {
    type: Number,
    required: true,
    min: 0
  }
});

// Rental order schema saved in MongoDB after checkout
const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    books: {
      type: [orderBookSchema],
      required: true
    },
    orderDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    dueDate: {
      type: Date,
      required: true
    },
    totalRentalFee: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['Active', 'Returned'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

const Order = mongoose.model('Order', orderSchema);

export default Order;

import mongoose from 'mongoose';

const ALLOWED_FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

// Subdocument schema for each item inside a user's rental cart
const cartItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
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
    min: 1,
    default: 1
  }
});

// Each logged-in user has exactly one Cart document in MongoDB
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    items: [cartItemSchema]
  },
  {
    timestamps: true
  }
);

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;

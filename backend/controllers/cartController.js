import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Book from '../models/Book.js';

// Helper: validate that quantity is a positive whole number (1, 2, 3, ...)
const parsePositiveInt = (value) => {
  if (typeof value === 'boolean' || value === '' || value === null || value === undefined) {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    return null;
  }
  return num;
};

// Helper: find an existing cart for the user, or create a new empty one
const findOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// Helper: populate book details on all cart items
const populateCart = async (cart) => {
  return cart.populate('items.book', 'title author category formats availableCopies coverImageId');
};

// Helper: validate one item and add/increment it inside the cart (does not save yet)
const addValidatedItemToCart = async (cart, bookId, selectedFormat, quantity) => {
  if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
    return { ok: false, status: 400, message: 'Invalid book ID' };
  }

  if (!selectedFormat || typeof selectedFormat !== 'string') {
    return { ok: false, status: 400, message: 'Please provide selectedFormat (Hardcover, Paperback, or E-Book)' };
  }

  const parsedQty = parsePositiveInt(quantity === undefined ? 1 : quantity);
  if (!parsedQty) {
    return { ok: false, status: 400, message: 'Quantity must be a positive integer' };
  }

  const book = await Book.findById(bookId);
  if (!book) {
    return { ok: false, status: 404, message: 'Book not found' };
  }

  if (!book.formats.includes(selectedFormat)) {
    return {
      ok: false,
      status: 400,
      message: `Format "${selectedFormat}" is not available for "${book.title}". Supported formats: ${book.formats.join(', ')}`
    };
  }

  // Prevent duplicate entries for the same book + selectedFormat; increase quantity instead
  const existingItem = cart.items.find(
    (item) => item.book.toString() === bookId.toString() && item.selectedFormat === selectedFormat
  );

  if (existingItem) {
    existingItem.quantity += parsedQty;
  } else {
    cart.items.push({
      book: book._id,
      selectedFormat,
      quantity: parsedQty
    });
  }

  return { ok: true };
};

// @desc    Get current user's rental cart
// @route   GET /api/cart
// @access  Protected
export const getCart = async (req, res) => {
  try {
    const cart = await findOrCreateCart(req.user._id);
    await populateCart(cart);

    return res.status(200).json({ cart });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching cart', error: error.message });
  }
};

// @desc    Add a book (with selectedFormat) to the user's cart
// @route   POST /api/cart
// @access  Protected
export const addToCart = async (req, res) => {
  try {
    const { bookId, selectedFormat, quantity } = req.body;

    const cart = await findOrCreateCart(req.user._id);
    const result = await addValidatedItemToCart(cart, bookId, selectedFormat, quantity);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      message: 'Book added to cart',
      cart
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error adding to cart', error: error.message });
  }
};

// @desc    Update quantity of an existing cart item
// @route   PUT /api/cart/:itemId
// @access  Protected
export const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    const parsedQty = parsePositiveInt(quantity);
    if (!parsedQty) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    item.quantity = parsedQty;
    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      message: 'Cart item updated',
      cart
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating cart item', error: error.message });
  }
};

// @desc    Remove a single item from the cart
// @route   DELETE /api/cart/:itemId
// @access  Protected
export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    item.deleteOne();
    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      message: 'Item removed from cart',
      cart
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error removing cart item', error: error.message });
  }
};

// @desc    Clear all items from the user's cart
// @route   DELETE /api/cart
// @access  Protected
export const clearCart = async (req, res) => {
  try {
    const cart = await findOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    return res.status(200).json({
      message: 'Cart cleared',
      cart
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error clearing cart', error: error.message });
  }
};

// @desc    Merge guest localStorage cart items into the logged-in user's MongoDB cart
// @route   POST /api/cart/merge
// @access  Protected
export const mergeGuestCart = async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Please provide an items array to merge' });
    }

    const cart = await findOrCreateCart(req.user._id);
    const skippedItems = [];

    for (const guestItem of items) {
      const bookId = guestItem.bookId || guestItem.book;
      const result = await addValidatedItemToCart(
        cart,
        bookId,
        guestItem.selectedFormat,
        guestItem.quantity
      );

      if (!result.ok) {
        skippedItems.push({
          item: guestItem,
          reason: result.message
        });
      }
    }

    await cart.save();
    await populateCart(cart);

    return res.status(200).json({
      message: 'Guest cart merged successfully',
      cart,
      skippedItems
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error merging guest cart', error: error.message });
  }
};

import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import { sendRentalConfirmationEmail } from '../config/email.js';

const DEFAULT_RENTAL_FEE_PER_BOOK = 5; // $5 flat rental fee per book copy
const RENTAL_DURATION_DAYS = 14; // 14-day rental period

// Custom error class so validation issues inside a transaction return exact HTTP status codes
class CheckoutError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// @desc    Checkout user's cart, create rental order, reduce stock (atomic transaction), and send email
// @route   POST /api/orders/checkout
// @access  Protected
export const checkout = async (req, res) => {
  const feePerCopy = Number(process.env.RENTAL_FEE_PER_BOOK) || DEFAULT_RENTAL_FEE_PER_BOOK;

  const session = await mongoose.startSession();
  session.startTransaction();

  let createdOrder = null;

  try {
    // 1. Load the logged-in user's cart inside the transaction
    const cart = await Cart.findOne({ user: req.user._id }).session(session);

    if (!cart || cart.items.length === 0) {
      throw new CheckoutError('Your rental cart is empty', 400);
    }

    const orderBooks = [];
    let totalRentalFee = 0;

    // 2. Validate every cart item and reduce stock inside the transaction
    for (const cartItem of cart.items) {
      const book = await Book.findById(cartItem.book).session(session);

      if (!book) {
        throw new CheckoutError('One or more books in your cart are no longer available', 404);
      }

      if (!book.formats.includes(cartItem.selectedFormat)) {
        throw new CheckoutError(
          `Format "${cartItem.selectedFormat}" is no longer supported for "${book.title}"`,
          400
        );
      }

      if (book.availableCopies < cartItem.quantity) {
        throw new CheckoutError(
          `Insufficient copies for "${book.title}". Requested: ${cartItem.quantity}, Available: ${book.availableCopies}`,
          400
        );
      }

      // Reduce available copies for this book
      book.availableCopies -= cartItem.quantity;
      await book.save({ session });

      const itemRentalFee = cartItem.quantity * feePerCopy;
      totalRentalFee += itemRentalFee;

      orderBooks.push({
        book: book._id,
        title: book.title,
        selectedFormat: cartItem.selectedFormat,
        quantity: cartItem.quantity,
        rentalFee: itemRentalFee
      });
    }

    // 3. Calculate orderDate and dueDate (14 days later)
    const orderDate = new Date();
    const dueDate = new Date(orderDate.getTime() + RENTAL_DURATION_DAYS * 24 * 60 * 60 * 1000);

    // 4. Create the Order document inside the transaction
    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          books: orderBooks,
          orderDate,
          dueDate,
          totalRentalFee,
          status: 'Active'
        }
      ],
      { session }
    );

    // 5. Clear the user's cart inside the same transaction
    cart.items = [];
    await cart.save({ session });

    // 6. Commit all database changes together
    await session.commitTransaction();
    createdOrder = order;
  } catch (error) {
    // If anything failed, roll back stock changes, order creation, and cart clearing
    await session.abortTransaction();

    const statusCode = error instanceof CheckoutError ? error.statusCode : 500;
    return res.status(statusCode).json({
      message: error.message || 'Checkout failed'
    });
  } finally {
    session.endSession();
  }

  // 7. Send confirmation email AFTER commit so email failures never undo a completed order
  let emailStatus = { sent: false, previewUrl: null };

  try {
    const emailResult = await sendRentalConfirmationEmail({
      toEmail: req.user.email,
      userName: req.user.name,
      order: createdOrder
    });

    emailStatus = {
      sent: true,
      previewUrl: emailResult.previewUrl
    };
  } catch (emailError) {
    console.error('Rental confirmation email failed:', emailError.message);
    emailStatus = {
      sent: false,
      error: emailError.message
    };
  }

  return res.status(201).json({
    message: emailStatus.sent
      ? 'Checkout successful and confirmation email sent'
      : 'Checkout successful, but confirmation email could not be sent',
    order: createdOrder,
    emailStatus
  });
};

// @desc    Get all rental orders for the logged-in user
// @route   GET /api/orders/my-orders
// @access  Protected
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ orderDate: -1 });
    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching rental orders', error: error.message });
  }
};

// @desc    Get a single rental order by ID (only if owned by logged-in user)
// @route   GET /api/orders/:id
// @access  Protected
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid order ID format' });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Ensure users can only view their own orders
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    return res.status(200).json({ order });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching order details', error: error.message });
  }
};

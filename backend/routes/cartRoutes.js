import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart
} from '../controllers/cartController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all cart routes using existing JWT middleware
router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.post('/merge', mergeGuestCart);
router.put('/:itemId', updateCartItem);
router.delete('/:itemId', removeCartItem);
router.delete('/', clearCart);

export default router;

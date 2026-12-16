import express from 'express';
import { checkout, getMyOrders, getOrderById } from '../controllers/orderController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all order routes using existing JWT middleware
router.use(protect);

router.post('/checkout', checkout);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

export default router;

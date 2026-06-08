import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  applyCouponCode,
  getAddresses,
  saveAddress,
} from '../controllers/order.controller';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.post('/', createOrder);
router.get('/', getMyOrders);
router.get('/addresses', getAddresses);
router.post('/address', saveAddress);
router.post('/coupon/apply', applyCouponCode);
router.get('/:id', getOrderById);

export default router;

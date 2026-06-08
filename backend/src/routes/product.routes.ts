import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  submitReview,
} from '../controllers/product.controller';
import { authenticateJWT, requireStaff, requireAdmin } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

// Protected user review route
router.post('/review', authenticateJWT, submitReview);

// Administrative routes
router.post('/', authenticateJWT, requireStaff, createProduct);
router.put('/:id', authenticateJWT, requireStaff, updateProduct);
router.delete('/:id', authenticateJWT, requireAdmin, deleteProduct);
router.post('/category', authenticateJWT, requireStaff, createCategory);

export default router;

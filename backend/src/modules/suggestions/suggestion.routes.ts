import { Router } from 'express';
import { SuggestionController } from './suggestion.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { isAdmin } from '../../middlewares/isAdmin.middleware';

const router = Router();
const suggestionController = new SuggestionController();

// Contributor — precisa estar logado
router.post('/', authMiddleware, (req, res) => suggestionController.create(req, res));
router.get('/my', authMiddleware, (req, res) => suggestionController.findMySuggestions(req, res));

// Admin — precisa estar logado E ser admin
router.get('/', authMiddleware, isAdmin, (req, res) => suggestionController.findAll(req, res));
router.get('/pending', authMiddleware, isAdmin, (req, res) => suggestionController.findPending(req, res));
router.put('/:id', authMiddleware, isAdmin, (req, res) => suggestionController.update(req, res));
router.patch('/:id/approve', authMiddleware, isAdmin, (req, res) => suggestionController.approve(req, res));
router.patch('/:id/reject', authMiddleware, isAdmin, (req, res) => suggestionController.reject(req, res));

export default router;
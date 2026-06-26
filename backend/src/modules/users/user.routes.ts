import { Router } from 'express';
import { UserController } from './user.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { isAdmin } from '../../middlewares/isAdmin.middleware';

const router = Router();
const userController = new UserController();

router.post('/register', (req, res) => userController.register(req, res));
router.post('/login', (req, res) => userController.login(req, res));
router.get('/me', authMiddleware, (req, res) => userController.me(req, res));

// Usuário logado apaga a própria conta
router.delete('/me', authMiddleware, (req, res) => userController.deleteMe(req, res));

router.get('/', authMiddleware, isAdmin, (req, res) => userController.findAll(req, res));
router.patch('/:id/block', authMiddleware, isAdmin, (req, res) => userController.blockUser(req, res));

export default router;
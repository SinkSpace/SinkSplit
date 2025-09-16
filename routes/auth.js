import express from 'express';
import { getLogin, login, getRegister, register, logout } from '../controllers/authController.js';
import isAuthenticated from '../middleware/auth.js'; // Импорт, но не применяется к этим маршрутам

const router = express.Router();

router.get('/login', getLogin);

router.post('/login', login);

router.get('/register', getRegister);

router.post('/register', register);

router.post('/logout', logout);

export default router;
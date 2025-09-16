import express from 'express';
import session from 'express-session';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase, User, Role } from './models/index.js';
import authRoutes from './routes/auth.js';
import isAuthenticated from './middleware/auth.js';
import hasRole from './middleware/roles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(express.static(path.join(__dirname, 'public')));
app.use(authRoutes);

app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/profile');
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>Главная</title></head>
            <body>
                <h1>Добро пожаловать!</h1>
                <p><a href="/login">Войти</a> или <a href="/register">Зарегистрироваться</a></p>
            </body>
            </html>
        `);
    }
});

app.get('/profile', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findByPk(req.session.user.id, { include: [Role] });
        
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>Профиль</title></head>
            <body>
                <h1>Добро пожаловать, ${user.login}!</h1>
                <p>Ваша роль: ${user.Role.name}</p>
                <p>ID пользователя: ${user.id}</p>
                <h2>Доступные действия:</h2>
                <ul>
                    <li><a href="/admin">Админ панель</a> (только для администраторов)</li>
                    <li><a href="/moderator">Панель модератора</a> (только для модераторов)</li>
                    <li><a href="/user">Пользовательская зона</a> (для всех авторизованных)</li>
                </ul>
                <form method="POST" action="/logout"><button type="submit">Выйти</button></form>
            </body>
            </html>
        `);
    } catch (error) {
        res.status(500).send('Ошибка сервера');
    }
});

app.get('/admin', isAuthenticated, hasRole('Администратор'), (req, res) => {
    res.send(`
        <h1>Админ панель</h1>
        <p>Только для администраторов</p>
        <p>Здесь вы можете управлять пользователями и настройками системы</p>
        <a href="/profile">Назад в профиль</a>
    `);
});

app.get('/moderator', isAuthenticated, hasRole('Модератор'), (req, res) => {
    res.send(`
        <h1>Панель модератора</h1>
        <p>Только для модераторов</p>
        <p>Здесь вы можете модерировать контент</p>
        <a href="/profile">Назад в профиль</a>
    `);
});

app.get('/user', isAuthenticated, (req, res) => {
    res.send(`
        <h1>Пользовательская зона</h1>
        <p>Доступно всем авторизованным пользователям</p>
        <p>Добро пожаловать в систему!</p>
        <a href="/profile">Назад в профиль</a>
    `);
});

const PORT = process.env.PORT || 3000;

initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Сервер запущен на порту ${PORT}`);
    });
}).catch(error => {
    console.error('Ошибка запуска сервера:', error);
});
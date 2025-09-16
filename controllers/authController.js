import { User, Role } from '../models/index.js';

export const getLogin = (req, res) => {
    console.log('GET /login: Session exists?', !!req.session.user); // Лог
    if (req.session.user) {
        // Если уже авторизован, редиректим на профиль (избегаем показа формы)
        return res.redirect('/profile');
    }
    // Показываем форму входа (простая HTML-страница)
    res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Вход</title></head>
        <body>
            <h1>Вход</h1>
            <form method="POST" action="/login">
                <input type="text" name="login" placeholder="Логин" required />
                <input type="password" name="password" placeholder="Пароль" required />
                <button type="submit">Войти</button>
            </form>
            <p><a href="/register">Регистрация</a></p>
            <p style="color: red;">${req.query.error || ''}</p> <!-- Для ошибок -->
        </body>
        </html>
    `);
};

export const login = async (req, res) => {
    const { login, password } = req.body;
    console.log('POST /login attempt:', login); // Лог
    
    try {
        const user = await User.findOne({
            where: { login, password },
            include: [Role]
        });

        if (user) {
            req.session.user = {
                id: user.id,
                login: user.login,
                role: user.Role.name
            };
            console.log('Login success, redirect to /profile'); // Лог
            res.redirect('/profile');
        } else {
            console.log('Login failed'); // Лог
            res.redirect('/login?error=Неверный логин или пароль');
        }
    } catch (error) {
        console.error('Login error:', error); // Лог
        res.status(500).send('Ошибка сервера: ' + error.message);
    }
};

export const getRegister = (req, res) => {
    console.log('GET /register: Session exists?', !!req.session.user); // Лог
    if (req.session.user) {
        // Если уже авторизован, редиректим на профиль
        return res.redirect('/profile');
    }
    // Показываем форму регистрации (упрощённо; roleId можно выбрать из списка)
    res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Регистрация</title></head>
        <body>
            <h1>Регистрация</h1>
            <form method="POST" action="/register">
                <input type="text" name="login" placeholder="Логин" required />
                <input type="password" name="password" placeholder="Пароль" required />
                <label>Роль: 
                    <select name="roleId">
                        <option value="1">Администратор</option>
                        <option value="2">Пользователь</option>
                        <option value="3">Модератор</option>
                    </select>
                </label>
                <button type="submit">Зарегистрироваться</button>
            </form>
            <p><a href="/login">Вход</a></p>
            <p style="color: red;">${req.query.error || ''}</p>
        </body>
        </html>
    `);
};

export const register = async (req, res) => {
    const { login, password, roleId } = req.body;
    console.log('POST /register attempt:', login, roleId); // Лог
    
    try {
        const existingUser = await User.findOne({ where: { login } });
        if (existingUser) {
            return res.redirect('/register?error=Пользователь с таким логином уже существует');
        }

        const role = await Role.findByPk(roleId);
        if (!role) {
            return res.redirect('/register?error=Роль не найдена');
        }

        await User.create({ login, password, roleId });
        console.log('Register success, redirect to /login'); // Лог
        res.redirect('/login');
    } catch (error) {
        console.error('Register error:', error); // Лог
        res.status(400).send('Ошибка регистрации: ' + error.message);
    }
};

export const logout = (req, res) => {
    console.log('Logout: Destroying session'); // Лог
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err); // Лог
            return res.status(500).send('Ошибка выхода');
        }
        res.redirect('/login');
    });
};
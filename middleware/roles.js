import { User, Role } from '../models/index.js';

function hasRole(roleName) {
    return async (req, res, next) => {
        if (req.session.user) {
            try {
                console.log('hasRole middleware: Checking role', roleName, 'for user', req.session.user.id); // Лог
                const user = await User.findByPk(req.session.user.id, {
                    include: [Role]
                });
                
                if (user && user.Role.name === roleName) {
                    next();
                } else {
                    console.log('Access denied: Role mismatch'); // Лог
                    res.status(403).send('Доступ запрещён: недостаточно прав');
                }
            } catch (error) {
                console.error('Error in hasRole:', error); // Лог
                res.status(500).send('Ошибка сервера');
            }
        } else {
            console.log('No session in hasRole, redirect to /login'); // Лог
            res.redirect('/login');
        }
    };
}

export default hasRole;
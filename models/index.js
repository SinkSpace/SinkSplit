import sequelize from '../config/database.js';
import User from './User.js';
import Role from './Role.js';

const initializeDatabase = async () => {
    try {
        await sequelize.sync({ force: false });
        
        await Role.findOrCreate({
            where: { name: 'Администратор' },
            defaults: { description: 'Полный доступ ко всем функциям' }
        });
        
        await Role.findOrCreate({
            where: { name: 'Пользователь' },
            defaults: { description: 'Обычный пользователь' }
        });
        
        await Role.findOrCreate({
            where: { name: 'Модератор' },
            defaults: { description: 'Модератор контента' }
        });

        console.log('База данных инициализирована');
    } catch (error) {
        console.error('Ошибка инициализации БД:', error);
    }
};

export { sequelize, User, Role, initializeDatabase };
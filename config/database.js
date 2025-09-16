import { Sequelize } from 'sequelize';

const sequelize = new Sequelize('test1', 'admin', '1', {
    host: 'localhost',
    dialect: 'mssql',
    dialectOptions: {
        options: {
            encrypt: false,
            trustServerCertificate: true
        }
    }
});

export default sequelize;
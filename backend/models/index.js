const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    port: process.env.DB_PORT,
    logging: false,
    dialectOptions: {
      ssl: false // Set to true if remote DB requires SSL
    }
  }
);

const User = require('./User')(sequelize);
const Poster = require('./Poster')(sequelize);
const Package = require('./Package')(sequelize);

// Relations
User.hasMany(Poster, { foreignKey: 'userId' });
Poster.belongsTo(User, { foreignKey: 'userId' });

Poster.hasMany(Package, { foreignKey: 'posterId', as: 'packages' });
Package.belongsTo(Poster, { foreignKey: 'posterId' });

module.exports = {
  sequelize,
  User,
  Poster,
  Package
};

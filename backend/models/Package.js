const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Package', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    posterId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    packageName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    speed: {
      type: DataTypes.STRING,
      allowNull: true
    },
    price: {
      type: DataTypes.STRING,
      allowNull: true
    }
  });
};

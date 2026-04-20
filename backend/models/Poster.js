const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Poster', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: false
    },
    uploadDate: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW
    },
    provider: {
      type: DataTypes.STRING,
      allowNull: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    regional: {
      type: DataTypes.STRING,
      allowNull: true
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true
    },
    longlat: {
      type: DataTypes.STRING,
      allowNull: true
    },
    lon: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    lat: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    ott: {
      type: DataTypes.STRING,
      allowNull: true
    },
    psbFee: {
      type: DataTypes.DECIMAL,
      allowNull: true
    },
    includeTax: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    },
    coverage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    promo: {
      type: DataTypes.STRING,
      allowNull: true
    },
    promoStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    promoEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    remarks: {
      type: DataTypes.STRING,
      allowNull: true
    }
  });
};

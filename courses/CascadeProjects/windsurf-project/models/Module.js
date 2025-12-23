const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Module = sequelize.define('Module', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 200]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    duration: {
      type: DataTypes.INTEGER, // in minutes
      defaultValue: 0
    }
  }, {
    timestamps: true,
    tableName: 'modules'
  });

  // Associations
  Module.associate = (models) => {
    // Module belongs to a course
    Module.belongsTo(models.Course, {
      foreignKey: 'courseId',
      as: 'course',
      onDelete: 'CASCADE'
    });

    // Module has many lessons
    Module.hasMany(models.Lesson, {
      foreignKey: 'moduleId',
      as: 'lessons',
      onDelete: 'CASCADE'
    });
  };

  return Module;
};

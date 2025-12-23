const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    dialect: dbConfig.dialect,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Import models
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Category = require('../models/Category');
const Module = require('../models/Module');
const Lesson = require('../models/Lesson');

// Initialize models
User.init(sequelize);
Course.init(sequelize);
Enrollment.init(sequelize);
Category.init(sequelize);
Module.init(sequelize);
Lesson.init(sequelize);

// Define associations
User.associate(sequelize.models);
Course.associate(sequelize.models);
Enrollment.associate(sequelize.models);
Category.associate(sequelize.models);
Module.associate(sequelize.models);
Lesson.associate(sequelize.models);

module.exports = {
  sequelize,
  Sequelize,
  User,
  Course,
  Enrollment,
  Category,
  Module,
  Lesson
};

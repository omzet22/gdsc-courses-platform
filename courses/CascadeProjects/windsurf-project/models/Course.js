const { DataTypes } = require('sequelize');
const slugify = require('slugify');

module.exports = (sequelize) => {
  const Course = sequelize.define('Course', {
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
        len: [5, 200]
      }
    },
    slug: {
      type: DataTypes.STRING,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    shortDescription: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00
    },
    discountPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.STRING,
      defaultValue: 'default-course.jpg'
    },
    previewVideoUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    duration: {
      type: DataTypes.INTEGER, // in minutes
      defaultValue: 0
    },
    level: {
      type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'all'),
      defaultValue: 'beginner'
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      defaultValue: 'draft'
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0
    },
    totalRatings: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    totalStudents: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    language: {
      type: DataTypes.STRING,
      defaultValue: 'English'
    },
    requirements: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    learningOutcomes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    certificateTemplate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isFree: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    approvedById: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    }
  }, {
    timestamps: true,
    tableName: 'courses',
    hooks: {
      beforeCreate: (course) => {
        course.slug = slugify(course.title, { lower: true, strict: true });
      },
      beforeUpdate: (course) => {
        if (course.changed('title')) {
          course.slug = slugify(course.title, { lower: true, strict: true });
        }
      }
    }
  });

  // Associations
  Course.associate = (models) => {
    // Course belongs to an instructor (User)
    Course.belongsTo(models.User, {
      foreignKey: 'instructorId',
      as: 'instructor'
    });

    // Course has many modules
    Course.hasMany(models.Module, {
      foreignKey: 'courseId',
      as: 'modules',
      onDelete: 'CASCADE'
    });

    // Course belongs to many categories
    Course.belongsToMany(models.Category, {
      through: 'CourseCategories',
      as: 'categories',
      foreignKey: 'courseId'
    });

    // Course has many enrollments
    Course.hasMany(models.Enrollment, {
      foreignKey: 'courseId',
      as: 'enrollments'
    });

    // Course has many reviews
    Course.hasMany(models.Review, {
      foreignKey: 'courseId',
      as: 'reviews'
    });
  };

  return Course;
};

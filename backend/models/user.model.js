const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define("User", {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  dob: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },

  gender: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: { isEmail: true },
  },
  phoneNumber: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  otpHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  otpExpires: {
    type: DataTypes.DATE,
    allowNull: true,
  },

  // FIXED — UUID
  departmentId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: "Departments",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "SET NULL",
  },
  
  // Active role for multi-role users (role switching feature)
  activeRoleId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: "Roles",
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "SET NULL",
    comment: "Currently active role for users with multiple roles",
  },
}, {
  timestamps: true,
});

const SECRET_FIELDS = ['password', 'otpHash', 'otpExpires'];

// Applies to every serialised user, including ones nested through includes.
// The values stay readable on the instance (user.password) for auth checks.
User.prototype.toJSON = function () {
  const values = { ...this.get() };
  SECRET_FIELDS.forEach((field) => delete values[field]);
  return values;
};

module.exports = User;

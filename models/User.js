const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const LinkSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  active: { type: Boolean, default: true },
  clicks: { type: Number, default: 0 },
});

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: function () {
      return !this.googleId;
    }, // Password only required if not Google user
    minlength: 6,
  },
  googleId: { type: String, sparse: true }, // For Google OAuth users
  bio: { type: String, default: "" },
  avatar: { type: String, default: "" },
  theme: { type: String, default: "default" },
  links: [LinkSchema],
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving (only if password exists and is modified)
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);

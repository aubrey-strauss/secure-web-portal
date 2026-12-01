const { Schema, model } = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new Schema({
  username: { type: String, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/.+@.+\..+/, "Must use a valid email address"],
  },
  password: {
    type: String,
    minlength: 8,
    required: function () {
      return !this.githubId;
    },
  },
  githubId: { type: String, unique: true, sparse: true },
});

userSchema.pre("save", async function (next) {
  if (this.password && (this.isNew || this.isModified("password"))) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});
next();

userSchema.methods.isCorrectPassword = async function (password) {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const User = model("User", userSchema);

module.exports = User;

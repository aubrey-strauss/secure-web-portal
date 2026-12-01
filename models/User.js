// user can log in with a password, GitHub, or both; email links the two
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
      return !this.githubId; // only required when there's no GitHub login
    },
  },
  githubId: { type: String, unique: true, sparse: true },
});

// scramble the password before saving (only if there is one and it changed)
userSchema.pre("save", async function () {
  if (this.password && this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

// check a typed password against the scrambled one
userSchema.methods.isCorrectPassword = async function (password) {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

// never send the password hash back in a response
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const User = model("User", userSchema);

module.exports = User;

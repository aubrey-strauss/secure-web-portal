// a saved link that belongs to exactly one user (from secure-notes-api)
const { Schema, model } = require("mongoose");

const bookmarkSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  url: {
    type: String,
    required: true,
    trim: true,
    match: [
      /^https?:\/\/.+\..+/,
      "Must use a valid URLstarting with http:// or https://",
    ],
  },
  notes: {
    // optional notes about bookmark
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // user who owns bookmark; required because bookmarks are private to each user
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const Bookmark = model("Bookmark", bookmarkSchema); // name changed from note

module.exports = Bookmark;

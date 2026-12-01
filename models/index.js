// one place to import every model from
// Reused from secure-notes-api
const User = require("./User");
const Bookmark = require("./Bookmark"); // New: added Bookmark model

module.exports = { User, Bookmark }; // New: export Bookmark model along with User model

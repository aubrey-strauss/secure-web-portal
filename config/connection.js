// connects the app to MongoDB using MONGO_URI from .env
const mongoose = require("mongoose");
mongoose.connect(process.env.MONGO_URI);

module.exports = mongoose.connection;

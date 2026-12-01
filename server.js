// mostly recycled from secure-notes-api/server.js; Passport lines are new
require("dotenv").config();

const express = require("express");
const db = require("./config/connection");
const routes = require("./routes");
const passport = require("./config/passport");

const app = express();

const PORT = process.env.PORT || 3001;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(passport.initialize()); // turn on Passport before the routes need it
app.use(routes);

// start the server once MongoDB is connected
db.once("open", () => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

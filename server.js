// all recycled from secure-notes-api/server.js
require("dotenv").config();

const express = require("express");
const db = require("./config/connection");
const routes = require("./routes");

const app = express();

const PORT = process.env.PORT || 3001;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(routes);
// new, temporary test route to verify that the server is running and can connect to the database
db.once("open", () => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

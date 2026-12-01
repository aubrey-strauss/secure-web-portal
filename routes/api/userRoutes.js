// user routes: register, login, and (later) GitHub login
// Reused from secure-notes-api
const router = require("express").Router();
const { User } = require("../../models");
const { signToken } = require("../../utils/auth");

// POST /api/users/register - create a local account and return a token
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body; //NEW: only accept these 3 fields, so nobody can set their own githubId
    const user = await User.create({ username, email, password });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;

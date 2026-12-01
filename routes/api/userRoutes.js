// user routes: register, login, and (later) GitHub login
const router = require("express").Router();
const { User } = require("../../models");
const { signToken } = require("../../utils/auth");
const passport = require("passport");

// POST /api/users/register - create a local account and return a token
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body; // NEW: only accept these 3 fields, so nobody can set their own githubId
    const user = await User.create({ username, email, password });
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/users/login - check email + password and return a token
router.post("/login", async (req, res) => {
  try {
    // NEW: catch crashes (like a missing email) instead of the server falling over
    const email = (req.body.email || "").toLowerCase(); // NEW: match the lowercase emails we save
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Incorrect email or password" }); // NEW: same message for both, so attackers can't tell which emails exist
    }

    const correctPw = await user.isCorrectPassword(req.body.password);

    if (!correctPw) {
      return res.status(400).json({ message: "Incorrect email or password" }); //NEW
    }

    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/auth/github - send user to GitHub to log in
router.get("/auth/github", passport.authenticate("github", { session: false }));

module.exports = router;

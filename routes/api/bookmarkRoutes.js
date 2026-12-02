// bookmark routes: every route here needs a logged-in user, and users only touch their own bookmarks
const router = require("express").Router();
const { Bookmark } = require("../../models");
const { authMiddleware } = require("../../utils/auth");

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

// POST /api/bookmarks - create a bookmark owned by the logged-in user
router.post("/", async (req, res) => {
  try {
    const bookmark = await Bookmark.create({
      // NEW: Bookmark instead of Note
      ...req.body,
      user: req.user._id, // owner comes from the login token, not the request
    });
    res.status(201).json(bookmark);
  } catch (err) {
    res.status(400).json({ message: err.message }); // NEW: readable error message
  }
});

// GET /api/bookmarks - get only the logged-in user's bookmarks
router.get("/", async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id }); // only bookmarks this user owns
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

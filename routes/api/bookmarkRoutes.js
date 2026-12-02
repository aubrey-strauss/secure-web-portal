const router = require("express").Router();
const { Bookmark } = require("../../models");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

// POST /api/bookmarks
router.post("/", async (req, res) => {
  try {
    const bookmark = await Bookmark.create({ ...req.body, user: req.user._id });
    res.status(201).json(bookmark);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/bookmarks
router.get("/", async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id });
    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookmarks/:id
router.get("/:id", async (req, res) => {
  // NEW: ":id" is a blank the URL fills in
  try {
    const bookmark = await Bookmark.findById(req.params.id); // NEW: look up that one bookmark
    if (!bookmark) {
      return res
        .status(404)
        .json({ message: "No bookmark found with this id!" }); // NEW: it doesn't exist
    }
    if (bookmark.user.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "User is not authorized to view this bookmark." }); // NEW: it's not yours
    }
    res.json(bookmark); // NEW: it's yours, so send it
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookmarks/:id
router.put("/:id", async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);
    if (!bookmark) {
      return res
        .status(404)
        .json({ message: "No bookmark found with this id!" });
    }
    if (bookmark.user.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "User is not authorized to update this bookmark." });
    }
    const updated = await Bookmark.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/bookmarks/:id
router.delete("/:id", async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);
    if (!bookmark) {
      return res
        .status(404)
        .json({ message: "No bookmark found with this id!" });
    }
    if (bookmark.user.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "User is not authorized to delete this bookmark." });
    }
    await Bookmark.findByIdAndDelete(req.params.id);
    res.json({ message: "Bookmark deleted!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

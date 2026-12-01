const router = require("express").Router();
const { Bookmark } = require("../../models");
const { authMiddleware } = require("../../utils/auth");

//Apply authMiddleware to all routes in this file, so only logged-in users can access them
router.use(authMiddleware);

module.exports = router;

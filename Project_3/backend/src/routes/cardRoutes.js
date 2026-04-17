const express = require("express");
const upload = require("../config/multer");
const { getCards, createCard } = require("../controllers/cardController");

const router = express.Router();

router.get("/", getCards);
router.post("/", upload.single("image"), createCard);

module.exports = router;

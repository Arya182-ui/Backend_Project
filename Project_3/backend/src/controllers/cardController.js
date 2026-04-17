const fs = require("fs");
const path = require("path");

const cardsFilePath = path.join(__dirname, "../data/cards.json");

const readCards = () => {
  if (!fs.existsSync(cardsFilePath)) {
    fs.writeFileSync(cardsFilePath, "[]", "utf-8");
  }

  const fileContent = fs.readFileSync(cardsFilePath, "utf-8");
  return JSON.parse(fileContent || "[]");
};

const writeCards = (cards) => {
  fs.writeFileSync(cardsFilePath, JSON.stringify(cards, null, 2), "utf-8");
};

const getCards = (_req, res) => {
  const cards = readCards();
  return res.json({ cards });
};

const createCard = (req, res) => {
  const { name, course } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: "Image is required." });
  }

  if (!name || !course) {
    return res.status(400).json({ message: "Name and course are required." });
  }

  const card = {
    id: Date.now(),
    name,
    course,
    imageUrl: `/uploads/${req.file.filename}`,
    createdAt: new Date().toISOString()
  };

  const cards = readCards();
  cards.unshift(card);
  writeCards(cards);

  return res.status(201).json({
    message: "Card created successfully.",
    card
  });
};

module.exports = {
  getCards,
  createCard
};

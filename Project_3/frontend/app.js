const API_BASE = "http://localhost:5000";

const form = document.getElementById("cardForm");
const statusText = document.getElementById("status");
const imageInput = document.getElementById("image");
const nameInput = document.getElementById("name");
const courseInput = document.getElementById("course");
const createdCards = document.getElementById("createdCards");

const card = document.getElementById("card");
const cardImage = document.getElementById("cardImage");
const cardName = document.getElementById("cardName");
const cardCourse = document.getElementById("cardCourse");

let currentLocalPreviewUrl = "";

const setLivePreview = () => {
  const currentName = nameInput.value.trim();
  const currentCourse = courseInput.value.trim();

  if (currentName || currentCourse || imageInput.files.length > 0) {
    card.classList.remove("hidden");
    cardName.textContent = currentName || "Name preview";
    cardCourse.textContent = currentCourse || "Course preview";
  } else {
    card.classList.add("hidden");
  }
};

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (file) {
    if (currentLocalPreviewUrl) {
      URL.revokeObjectURL(currentLocalPreviewUrl);
    }

    currentLocalPreviewUrl = URL.createObjectURL(file);
    cardImage.src = currentLocalPreviewUrl;
  } else {
    cardImage.removeAttribute("src");
  }

  setLivePreview();
});

nameInput.addEventListener("input", setLivePreview);
courseInput.addEventListener("input", setLivePreview);

const createCardElement = ({ name, course, imageUrl }) => {
  const article = document.createElement("article");
  article.className = "student-card created-card";

  article.innerHTML = `
    <img src="${API_BASE}${imageUrl}" alt="Student" />
    <div class="card-body">
      <h3>${name}</h3>
      <p>${course}</p>
    </div>
  `;

  return article;
};

const loadCreatedCards = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/cards`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to load previous cards.");
    }

    createdCards.innerHTML = "";
    result.cards.forEach((cardData) => {
      createdCards.appendChild(createCardElement(cardData));
    });
  } catch (_error) {
    createdCards.innerHTML = "";
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusText.textContent = "Uploading...";

  const formData = new FormData(form);

  try {
    const response = await fetch(`${API_BASE}/api/cards`, {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Upload failed.");
    }

    const { name, course, imageUrl } = result.card;

    cardImage.src = `${API_BASE}${imageUrl}`;
    cardName.textContent = name;
    cardCourse.textContent = course;
    card.classList.remove("hidden");
    createdCards.prepend(createCardElement({ name, course, imageUrl }));

    statusText.textContent = "Card created successfully.";
    form.reset();
  } catch (error) {
    statusText.textContent = error.message;
  }
});

loadCreatedCards();

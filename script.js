/* =========================================================
   North Star Bakery - Interactive Pre-Order Planner,
   Client-Side Storage (localStorage), and Form Validation
   ========================================================= */

// Array 1: Bakery catalog objects
const bakeryProducts = [
  { id: "sourdough", name: "Signature Country Sourdough", category: "breads", price: 8.50, desc: "24-hour fermented boule with a crisp caramelized crust." },
  { id: "baguette", name: "Classic French Baguette", category: "breads", price: 4.50, desc: "Golden crust with a light, airy interior baked twice daily." },
  { id: "multigrain", name: "Seeded Harvest Multigrain", category: "breads", price: 7.75, desc: "Hearty whole wheat loaf packed with toasted sunflower and flax seeds." },
  { id: "croissant", name: "Classic Butter Croissant", category: "pastries", price: 4.25, desc: "27 delicate, flaky layers made with cultured European butter." },
  { id: "almond-croissant", name: "Almond Frangipane Croissant", category: "pastries", price: 5.50, desc: "Twice-baked croissant filled with almond cream and sliced almonds." },
  { id: "berry-danish", name: "Seasonal Berry Danish", category: "pastries", price: 5.00, desc: "Crisp puff pastry topped with vanilla bean cream and fresh berries." },
  { id: "vanilla-cake", name: "Vanilla Bean & Berry Cake", category: "cakes", price: 45.00, desc: "Three layers of moist vanilla sponge with whipped mascarpone." },
  { id: "chocolate-torte", name: "Dark Chocolate Ganache Torte", category: "cakes", price: 48.00, desc: "Rich bittersweet chocolate cake finished with silky dark glaze." },
  { id: "lemon-loaf", name: "Lemon Elderflower Loaf Cake", category: "cakes", price: 26.00, desc: "Bright citrus pound cake drizzled with floral elderflower icing." }
];

// Array 2: Saved user pre-order items loaded from localStorage
let savedPreOrderBox = [];

const STORAGE_KEYS = {
  BOX_ITEMS: "northStarSavedBox",
  CATEGORY: "northStarSelectedCategory",
  CUSTOMER: "northStarCustomerInfo"
};

// Load saved pre-order items from localStorage
function loadSavedBox() {
  const rawData = localStorage.getItem(STORAGE_KEYS.BOX_ITEMS);
  if (rawData) {
    try {
      savedPreOrderBox = JSON.parse(rawData);
    } catch (e) {
      savedPreOrderBox = [];
    }
  }
}

// Save updated pre-order items to localStorage
function persistSavedBox() {
  localStorage.setItem(STORAGE_KEYS.BOX_ITEMS, JSON.stringify(savedPreOrderBox));
}

// Render interactive menu cards on Products page
function renderMenuCards(selectedCategory) {
  const grid = document.getElementById("interactive-menu-grid");
  if (!grid) return;

  grid.innerHTML = "";
  const filteredItems = selectedCategory === "all"
    ? bakeryProducts
    : bakeryProducts.filter(item => item.category === selectedCategory);

  filteredItems.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-item-card";
    card.innerHTML = `
      <div>
        <span class="product-badge">${product.category.toUpperCase()}</span>
        <h3>${product.name}</h3>
        <p>${product.desc}</p>
      </div>
      <div>
        <p class="product-price">$${product.price.toFixed(2)}</p>
        <button type="button" class="btn-primary add-box-btn" data-id="${product.id}">Add to Pre-Order</button>
      </div>
    `;
    grid.appendChild(card);
  });

  document.querySelectorAll(".add-box-btn").forEach(btn => {
    btn.addEventListener("click", () => addItemToPreOrder(btn.dataset.id));
  });
}

// Add an item to the saved pre-order box and update UI
function addItemToPreOrder(productId) {
  const product = bakeryProducts.find(item => item.id === productId);
  if (!product) return;

  const existing = savedPreOrderBox.find(entry => entry.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    savedPreOrderBox.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  persistSavedBox();
  renderSavedBoxSummary();
}

// Remove an item from the saved pre-order box
function removeItemFromPreOrder(productId) {
  savedPreOrderBox = savedPreOrderBox.filter(entry => entry.id !== productId);
  persistSavedBox();
  renderSavedBoxSummary();
}

// Update the saved box list and estimated total on Products page
function renderSavedBoxSummary() {
  const listEl = document.getElementById("saved-items-list");
  const countEl = document.getElementById("saved-count");
  const totalEl = document.getElementById("estimated-total");
  if (!listEl || !countEl || !totalEl) return;

  listEl.innerHTML = "";
  if (savedPreOrderBox.length === 0) {
    listEl.innerHTML = '<li class="empty-msg">No items saved yet. Click "Add to Pre-Order" on any baked good above.</li>';
    countEl.textContent = "0";
    totalEl.textContent = "0.00";
    return;
  }

  let totalQty = 0;
  let totalPrice = 0;

  savedPreOrderBox.forEach(entry => {
    totalQty += entry.qty;
    totalPrice += entry.price * entry.qty;

    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${entry.name}</strong> &times; ${entry.qty} ($${(entry.price * entry.qty).toFixed(2)})</span>
      <button type="button" class="remove-item-btn" data-remove="${entry.id}" aria-label="Remove ${entry.name}">Remove</button>
    `;
    listEl.appendChild(li);
  });

  countEl.textContent = String(totalQty);
  totalEl.textContent = totalPrice.toFixed(2);

  document.querySelectorAll(".remove-item-btn").forEach(btn => {
    btn.addEventListener("click", () => removeItemFromPreOrder(btn.dataset.remove));
  });
}

// Initialize Products page filters and saved state
function initProductsPage() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  if (filterButtons.length === 0) return;

  const rememberedCategory = localStorage.getItem(STORAGE_KEYS.CATEGORY) || "all";
  filterButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.category === rememberedCategory);
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.category;
      localStorage.setItem(STORAGE_KEYS.CATEGORY, chosen);
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderMenuCards(chosen);
    });
  });

  const clearBtn = document.getElementById("clear-saved-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      savedPreOrderBox = [];
      persistSavedBox();
      renderSavedBoxSummary();
    });
  }

  renderMenuCards(rememberedCategory);
  renderSavedBoxSummary();
}

// Helper to display or clear field-level validation error messages
function setFieldError(inputEl, errorEl, message) {
  if (message) {
    inputEl.classList.add("input-invalid");
    errorEl.textContent = message;
  } else {
    inputEl.classList.remove("input-invalid");
    errorEl.textContent = "";
  }
}

// Validate Contact / Pre-Order form fields
function validatePreOrderForm() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const typeSelect = document.getElementById("request-type");
  const dateInput = document.getElementById("pickup-date");
  const itemsInput = document.getElementById("item-details");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const typeError = document.getElementById("type-error");
  const dateError = document.getElementById("date-error");
  const itemsError = document.getElementById("items-error");

  let isValid = true;

  // Check 1: Name required and minimum 2 characters
  const nameVal = nameInput.value.trim();
  if (nameVal.length < 2) {
    setFieldError(nameInput, nameError, "Please enter your full name (at least 2 characters).");
    isValid = false;
  } else {
    setFieldError(nameInput, nameError, "");
  }

  // Check 2: Valid email format
  const emailVal = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailVal)) {
    setFieldError(emailInput, emailError, "Please enter a valid email address (for example, name@example.com).");
    isValid = false;
  } else {
    setFieldError(emailInput, emailError, "");
  }

  // Check 3: Request type selected
  if (!typeSelect.value) {
    setFieldError(typeSelect, typeError, "Please select a request type from the dropdown menu.");
    isValid = false;
  } else {
    setFieldError(typeSelect, typeError, "");
  }

  // Check 4: Pickup date required and not in the past
  if (!dateInput.value) {
    setFieldError(dateInput, dateError, "Please choose a preferred pickup date.");
    isValid = false;
  } else {
    const todayStr = new Date().toISOString().split("T")[0];
    if (dateInput.value < todayStr) {
      setFieldError(dateInput, dateError, "Pickup date cannot be in the past. Please choose today or a future date.");
      isValid = false;
    } else {
      setFieldError(dateInput, dateError, "");
    }
  }

  // Check 5: Item details minimum length
  if (itemsInput.value.trim().length < 5) {
    setFieldError(itemsInput, itemsError, "Please describe the items and quantities you would like to order.");
    isValid = false;
  } else {
    setFieldError(itemsInput, itemsError, "");
  }

  return isValid;
}

// Initialize Contact page pre-fill from localStorage and form validation
function initContactPage() {
  const form = document.getElementById("preorder-form");
  if (!form) return;

  const banner = document.getElementById("storage-banner");
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const typeSelect = document.getElementById("request-type");
  const itemsInput = document.getElementById("item-details");
  const successMsg = document.getElementById("form-success-msg");

  let restoredMessages = [];

  // Restore saved customer name/email if returning visitor
  const savedCustomerRaw = localStorage.getItem(STORAGE_KEYS.CUSTOMER);
  if (savedCustomerRaw) {
    try {
      const customerData = JSON.parse(savedCustomerRaw);
      if (customerData.name) nameInput.value = customerData.name;
      if (customerData.email) emailInput.value = customerData.email;
      if (customerData.name || customerData.email) {
        restoredMessages.push("your saved contact details");
      }
    } catch (e) {}
  }

  // Pre-fill item details from saved pre-order box on Products page
  if (savedPreOrderBox.length > 0 && !itemsInput.value.trim()) {
    const summaryLines = savedPreOrderBox.map(item => `${item.qty}x ${item.name} ($${(item.price * item.qty).toFixed(2)})`);
    itemsInput.value = summaryLines.join(", ");
    if (!typeSelect.value) {
      typeSelect.value = "pre-order";
    }
    restoredMessages.push(`${savedPreOrderBox.length} saved item(s) from your Pre-Order Box`);
  }

  if (restoredMessages.length > 0 && banner) {
    banner.hidden = false;
    banner.textContent = `Welcome back! We restored ${restoredMessages.join(" and ")} from your browser storage.`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    successMsg.hidden = true;

    if (!validatePreOrderForm()) {
      return;
    }

    // Save customer contact info to localStorage for future visits
    localStorage.setItem(STORAGE_KEYS.CUSTOMER, JSON.stringify({
      name: nameInput.value.trim(),
      email: emailInput.value.trim()
    }));

    successMsg.hidden = false;
    successMsg.textContent = `Thank you, ${nameInput.value.trim()}! Your ${typeSelect.options[typeSelect.selectedIndex].text} request has been validated and saved.`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadSavedBox();
  initProductsPage();
  initContactPage();
});

const cartDrawer = document.querySelector(".cart-drawer");
const cartButton = document.querySelector(".cart-button");
const cartClose = document.querySelector(".cart-close");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const subtotal = document.querySelector(".subtotal");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const cartPanel = document.querySelector(".cart-panel");
const checkoutButton = document.querySelector(".checkout-button");
const checkoutForm = document.querySelector(".checkout-form");
const backToCart = document.querySelector(".back-to-cart");
const checkoutSubtotal = document.querySelector(".checkout-subtotal");
const deliveryFeeLabel = document.querySelector(".delivery-fee");
const deliveryAddress = document.querySelector(".delivery-address");
const upiFields = document.querySelector(".upi-fields");
const upiPayLink = document.querySelector(".upi-pay-link");
const upiTotal = document.querySelector(".upi-total");
const orderMessage = document.querySelector(".order-message");
const placeOrderButton = document.querySelector(".place-order-button");
const items = [];
const upiId = "9929880840-2@ybl";
const whatsappNumber = "919929880840";

const formatRupees = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
}).format(amount);

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function getFulfillment() {
  return checkoutForm.querySelector('input[name="fulfillment"]:checked').value;
}

function getPayment() {
  return checkoutForm.querySelector('input[name="payment"]:checked').value;
}

function getSubtotal() {
  return items.reduce((sum, item) => sum + item.price, 0);
}

function getDeliveryFee(orderSubtotal = getSubtotal()) {
  return getFulfillment() === "Delivery" && orderSubtotal < 200 ? 50 : 0;
}

function updateCheckoutTotals() {
  const orderSubtotal = getSubtotal();
  const fee = getDeliveryFee(orderSubtotal);
  const total = orderSubtotal + fee;
  const formattedTotal = formatRupees(total);
  const fulfillment = getFulfillment();

  deliveryAddress.classList.toggle("hidden", fulfillment !== "Delivery");
  deliveryAddress.querySelector("textarea").required = fulfillment === "Delivery";
  deliveryFeeLabel.textContent = formatRupees(fee);
  checkoutSubtotal.textContent = formattedTotal;
  upiTotal.textContent = formattedTotal;
  upiPayLink.href = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Milkyway Cafe")}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Cafe order")}`;
  upiFields.classList.toggle("hidden", getPayment() !== "UPI");
  placeOrderButton.textContent = getPayment() === "UPI"
    ? "Send UPI order via WhatsApp"
    : "Send COD order via WhatsApp";
}

function openWhatsApp(message) {
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function renderCart() {
  cartCount.textContent = items.length;
  const orderSubtotal = getSubtotal();
  subtotal.textContent = formatRupees(orderSubtotal);
  checkoutButton.disabled = items.length === 0;

  if (!items.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is waiting for something good.</p>';
  } else {
    cartItems.innerHTML = items.map((item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <span>${formatRupees(item.price)}</span>
        </div>
        <button class="remove-item" type="button" data-index="${index}" aria-label="Remove ${item.name}">Remove</button>
      </div>
    `).join("");
  }
  updateCheckoutTotals();
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    items.push({
      name: button.dataset.name,
      price: Number(button.dataset.price)
    });
    renderCart();
    openCart();
  });
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-item");
  if (!removeButton) return;
  items.splice(Number(removeButton.dataset.index), 1);
  renderCart();
});

cartButton.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

checkoutButton.addEventListener("click", () => {
  cartPanel.classList.add("checkout-active");
  cartDrawer.setAttribute("aria-label", "Checkout");
  orderMessage.textContent = "Review your details, then send the prepared order in WhatsApp.";
});

backToCart.addEventListener("click", () => {
  cartPanel.classList.remove("checkout-active");
});

checkoutForm.querySelectorAll('input[name="fulfillment"], input[name="payment"]').forEach((radio) => {
  radio.addEventListener("change", updateCheckoutTotals);
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const orderSubtotal = getSubtotal();
  const fee = getDeliveryFee(orderSubtotal);
  const total = orderSubtotal + fee;
  const payment = getPayment();
  const fulfillment = getFulfillment();
  const formData = new FormData(checkoutForm);
  const orderLines = items.map((item) => `- ${item.name}: ${formatRupees(item.price)}`).join("\n");
  const message = [
    "Hi Milkyway Cafe! I'd like to place an order.",
    `Name: ${formData.get("name")}`,
    `Phone: ${formData.get("phone")}`,
    `Order: ${fulfillment}`,
    ...(fulfillment === "Delivery" ? [`Address: ${formData.get("address")}`] : []),
    "Items:",
    orderLines,
    `Subtotal: ${formatRupees(orderSubtotal)}`,
    `Delivery fee: ${formatRupees(fee)}`,
    `Total: ${formatRupees(total)}`,
    `Payment: ${payment}`,
    ...(payment === "UPI" ? [`UPI ID: ${upiId}`, "I will pay using UPI and share the transaction confirmation."] : [])
  ].join("\n");
  openWhatsApp(message);
  orderMessage.textContent = "WhatsApp opened with your order details. Review the message and tap Send to place the order.";
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active").classList.remove("active");
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

function setMinimumDates() {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach((dateInput) => {
    dateInput.min = localToday;
  });
}

const cakeBookingForm = document.querySelector("#cake-booking-form");
const cakeFulfillment = cakeBookingForm.querySelector('[name="fulfillment"]');
const cakeAddress = cakeBookingForm.querySelector(".cake-address");

cakeFulfillment.addEventListener("change", () => {
  const isDelivery = cakeFulfillment.value === "Delivery";
  cakeAddress.classList.toggle("hidden", !isDelivery);
  cakeAddress.querySelector("textarea").required = isDelivery;
});

document.querySelectorAll(".booking-card").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = form.querySelector(".booking-message");
    const formData = new FormData(form);

    if (form.id === "floor-booking-form") {
      openWhatsApp([
        "Hi Milkyway Cafe! I'd like to request a birthday party floor booking.",
        `Name: ${formData.get("name")}`,
        `Phone: ${formData.get("phone")}`,
        `Date: ${formData.get("date")}`,
        `Time: ${formData.get("time")}`,
        `Guests: ${formData.get("guests")}`,
        `Notes: ${formData.get("notes") || "None"}`
      ].join("\n"));
      message.textContent = "WhatsApp opened with your party request. Review it and tap Send.";
      return;
    }

    const cakeDetails = [
      "Hi Milkyway Cafe! I'd like to request a birthday cake.",
      `Name: ${formData.get("name")}`,
      `Phone: ${formData.get("phone")}`,
      `Needed on: ${formData.get("date")}`,
      `Pickup or delivery: ${formData.get("fulfillment")}`,
      ...(formData.get("fulfillment") === "Delivery" ? [`Address: ${formData.get("address")}`] : []),
      `Cake details: ${formData.get("cakeDetails")}`
    ].join("\n");
    openWhatsApp(cakeDetails);
    message.textContent = "WhatsApp opened with your cake request. Review it and tap Send.";
  });
});

setMinimumDates();
renderCart();

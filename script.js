// ---------- 1. INITIAL DATA (Stored in localStorage) ----------
const defaultVehicles = [
  { id: 1, name: "Maruti Swift", category: "Car", specs: "Hatchback | 5 Seater | Petrol", rate: 1200, deposit: 3000, status: "Available", maintenance: "Serviced Nov 2026" },
  { id: 2, name: "Mahindra Thar", category: "Car", specs: "SUV | 4 Seater | Diesel 4x4", rate: 2500, deposit: 5000, status: "Available", maintenance: "Tire check OK" },
  { id: 3, name: "Honda City", category: "Car", specs: "Sedan | 5 Seater | Petrol", rate: 1800, deposit: 4000, status: "Available", maintenance: "Oil changed Oct 2026" },
  { id: 4, name: "Royal Enfield Classic 350", category: "Bike", specs: "Cruiser Bike | 2 Seater | Petrol", rate: 800, deposit: 1500, status: "Available", maintenance: "Brake pads replaced" },
  { id: 5, name: "Honda Activa 6G", category: "Scooter", specs: "Scooter | 2 Seater | Petrol", rate: 400, deposit: 1000, status: "Available", maintenance: "Serviced Nov 2026" },
  { id: 6, name: "Tata Nexon EV", category: "EV", specs: "Compact SUV | 5 Seater | Electric", rate: 2000, deposit: 4000, status: "Available", maintenance: "Battery health 98%" }
];

const defaultReviews = [
  { name: "Rohan Sharma", rating: 5, text: "Booked the Maruti Swift for a weekend trip. Clean car and smooth pickup!" },
  { name: "Ananya Verma", rating: 4, text: "Activa 6G was in great condition and super affordable for campus commutes." }
];

let vehicles = JSON.parse(localStorage.getItem("de_vehicles")) || defaultVehicles;
let bookings = JSON.parse(localStorage.getItem("de_bookings")) || [];
let reviews = JSON.parse(localStorage.getItem("de_reviews")) || defaultReviews;
let currentUser = JSON.parse(localStorage.getItem("de_user")) || null;
let activeFilter = "All";

function saveData() {
  localStorage.setItem("de_vehicles", JSON.stringify(vehicles));
  localStorage.setItem("de_bookings", JSON.stringify(bookings));
  localStorage.setItem("de_reviews", JSON.stringify(reviews));
}

// ---------- 2. NOTIFICATIONS ----------
function showNotification(message) {
  const bar = document.getElementById("notification-bar");
  bar.textContent = message;
  bar.classList.remove("hidden");
  setTimeout(() => bar.classList.add("hidden"), 3500);
}

// ---------- 3. DARK MODE ----------
const darkBtn = document.getElementById("dark-mode-btn");
if (localStorage.getItem("de_dark") === "true") {
  document.body.classList.add("dark");
}
darkBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("de_dark", document.body.classList.contains("dark"));
});

// ---------- 4. USER LOGIN / REGISTRATION ----------
const authBtn = document.getElementById("auth-btn");
const authModal = document.getElementById("auth-modal");

function updateAuthUI() {
  if (currentUser) {
    authBtn.textContent = `Hi, ${currentUser.name} (Logout)`;
    document.getElementById("full-name").value = currentUser.name;
    document.getElementById("email").value = currentUser.email;
  } else {
    authBtn.textContent = "Login / Register";
  }
}

authBtn.addEventListener("click", () => {
  if (currentUser) {
    currentUser = null;
    localStorage.removeItem("de_user");
    updateAuthUI();
    showNotification("Logged out successfully.");
  } else {
    authModal.classList.remove("hidden");
  }
});

function closeAuthModal() {
  authModal.classList.add("hidden");
}

document.getElementById("auth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  currentUser = {
    name: document.getElementById("auth-name").value.trim(),
    email: document.getElementById("auth-email").value.trim()
  };
  localStorage.setItem("de_user", JSON.stringify(currentUser));
  closeAuthModal();
  updateAuthUI();
  showNotification(`Welcome, ${currentUser.name}!`);
});

// ---------- 5. FLEET, FILTERS & TARIFF TABLE ----------
function filterVehicles(category, btn) {
  activeFilter = category;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderVehicles();
}

function renderVehicles() {
  const grid = document.getElementById("vehicle-grid");
  const tariffBody = document.getElementById("tariff-body");
  const select = document.getElementById("vehicle-select");

  grid.innerHTML = "";
  tariffBody.innerHTML = "";
  select.innerHTML = '<option value="">-- Select a Vehicle --</option>';

  const filtered = activeFilter === "All"
    ? vehicles
    : vehicles.filter(v => v.category === activeFilter);

  filtered.forEach(v => {
    const isAvailable = v.status === "Available";
    grid.innerHTML += `
      <div class="card">
        <div>
          <span class="badge ${v.status}">${v.status}</span>
          <h3>${v.name}</h3>
          <p class="small-info">${v.specs}</p>
          <p class="price">₹${v.rate.toLocaleString()} / day</p>
        </div>
        <button class="btn" ${isAvailable ? "" : "disabled"} onclick="selectVehicle(${v.id})">
          ${isAvailable ? "Select Vehicle" : "Unavailable"}
        </button>
      </div>
    `;
  });

  vehicles.forEach(v => {
    tariffBody.innerHTML += `
      <tr>
        <td>${v.name}</td>
        <td>${v.category}</td>
        <td>₹${v.rate.toLocaleString()}</td>
        <td>₹${v.deposit.toLocaleString()}</td>
        <td><span class="badge ${v.status}">${v.status}</span></td>
      </tr>
    `;

    if (v.status === "Available") {
      select.innerHTML += `<option value="${v.id}">${v.name} (₹${v.rate}/day)</option>`;
    }
  });
}

function selectVehicle(id) {
  document.getElementById("vehicle-select").value = id;
  calculateTotal();
  document.getElementById("book").scrollIntoView({ behavior: "smooth" });
}

// ---------- 6. DATE PICKER & PRICE CALCULATOR ----------
const pickupInput = document.getElementById("pickup-date");
const returnInput = document.getElementById("return-date");

const todayStr = new Date().toISOString().split("T")[0];
pickupInput.min = todayStr;
returnInput.min = todayStr;
pickupInput.value = todayStr;

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
returnInput.value = tomorrow.toISOString().split("T")[0];

function getRentalDays() {
  const start = new Date(pickupInput.value);
  const end = new Date(returnInput.value);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

function calculateTotal() {
  const vehicleId = Number(document.getElementById("vehicle-select").value);
  const days = getRentalDays();
  document.getElementById("days-display").textContent = days;

  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle) {
    document.getElementById("total-price").textContent = "₹0";
    return 0;
  }

  const driverCost = Number(document.querySelector('input[name="driver"]:checked').value) * days;
  const insuranceCost = document.getElementById("insurance").checked ? 300 : 0;
  const total = vehicle.rate * days + driverCost + insuranceCost;

  document.getElementById("total-price").textContent = `₹${total.toLocaleString()}`;
  return total;
}

["vehicle-select", "pickup-date", "return-date", "insurance"].forEach(id => {
  document.getElementById(id).addEventListener("change", calculateTotal);
});
document.querySelectorAll('input[name="driver"]').forEach(r => {
  r.addEventListener("change", calculateTotal);
});

// ---------- 7. BOOKING SUBMISSION ----------
document.getElementById("booking-form").addEventListener("submit", (e) => {
  e.preventDefault();

  if (new Date(returnInput.value) <= new Date(pickupInput.value)) {
    showNotification("Return date must be after pickup date!");
    return;
  }

  const vehicleId = Number(document.getElementById("vehicle-select").value);
  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle) return;

  const total = calculateTotal();
  const bookingId = "DE" + Math.floor(100000 + Math.random() * 900000);

  const newBooking = {
    id: bookingId,
    name: document.getElementById("full-name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    pickup: pickupInput.value,
    returnDate: returnInput.value,
    days: getRentalDays(),
    payment: document.getElementById("payment-method").value,
    total: total,
    status: "Confirmed"
  };

  bookings.unshift(newBooking);
  vehicle.status = "Booked"; // Update fleet availability
  saveData();
  renderAll();

  e.target.reset();
  pickupInput.value = todayStr;
  returnInput.value = tomorrow.toISOString().split("T")[0];
  calculateTotal();
  showNotification(`Booking ${bookingId} confirmed via ${newBooking.payment}!`);
});

// ---------- 8. MY BOOKINGS & TRACKING ----------
function renderBookings() {
  const container = document.getElementById("bookings-list");
  const query = document.getElementById("track-input").value.trim().toLowerCase();

  const list = bookings.filter(b =>
    !query || b.id.toLowerCase().includes(query) || b.phone.includes(query)
  );

  if (list.length === 0) {
    container.innerHTML = '<p class="small-info">No bookings found yet.</p>';
    return;
  }

  container.innerHTML = "";
  list.forEach(b => {
    container.innerHTML += `
      <div class="card">
        <div>
          <span class="badge ${b.status}">${b.status}</span>
          <h3>${b.vehicleName} (${b.id})</h3>
          <p class="small-info">Customer: ${b.name} | ${b.phone}</p>
          <p class="small-info">Dates: ${b.pickup} to ${b.returnDate} (${b.days} day/s)</p>
          <p class="small-info">Payment: ${b.payment} | Total: <strong>₹${b.total.toLocaleString()}</strong></p>
        </div>
        ${b.status === "Confirmed" ? `<button class="btn-small btn-danger" onclick="cancelBooking('${b.id}')">Cancel Booking</button>` : ""}
      </div>
    `;
  });
}

function cancelBooking(bookingId) {
  const b = bookings.find(item => item.id === bookingId);
  if (!b) return;
  b.status = "Cancelled";
  const v = vehicles.find(item => item.id === b.vehicleId);
  if (v) v.status = "Available";
  saveData();
  renderAll();
  showNotification(`Booking ${bookingId} cancelled.`);
}

// ---------- 9. CUSTOMER REVIEWS ----------
function renderReviews() {
  const container = document.getElementById("reviews-list");
  container.innerHTML = "";
  reviews.forEach(r => {
    const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
    container.innerHTML += `
      <div class="card">
        <h3>${r.name}</h3>
        <p style="color:#f59e0b;">${stars}</p>
        <p>${r.text}</p>
      </div>
    `;
  });
}

document.getElementById("review-form").addEventListener("submit", (e) => {
  e.preventDefault();
  reviews.unshift({
    name: document.getElementById("review-name").value.trim(),
    rating: Number(document.getElementById("review-rating").value),
    text: document.getElementById("review-text").value.trim()
  });
  saveData();
  renderReviews();
  e.target.reset();
  showNotification("Thank you for your review!");
});

// ---------- 10. ADMIN / PROVIDER DASHBOARD ----------
document.getElementById("add-vehicle-form").addEventListener("submit", (e) => {
  e.preventDefault();
  vehicles.push({
    id: Date.now(),
    name: document.getElementById("new-name").value.trim(),
    category: document.getElementById("new-category").value,
    specs: document.getElementById("new-specs").value.trim(),
    rate: Number(document.getElementById("new-rate").value),
    deposit: Number(document.getElementById("new-deposit").value),
    status: "Available",
    maintenance: "Newly added"
  });
  saveData();
  renderAll();
  e.target.reset();
  showNotification("New vehicle added to fleet!");
});

function renderAdmin() {
  const fleetBody = document.getElementById("admin-fleet-body");
  const bookingBody = document.getElementById("admin-bookings-body");

  fleetBody.innerHTML = "";
  vehicles.forEach(v => {
    fleetBody.innerHTML += `
      <tr>
        <td><strong>${v.name}</strong><br><span class="small-info">₹${v.rate}/day</span></td>
        <td>
          <select onchange="updateVehicleStatus(${v.id}, this.value)">
            <option value="Available" ${v.status === "Available" ? "selected" : ""}>Available</option>
            <option value="Booked" ${v.status === "Booked" ? "selected" : ""}>Booked</option>
            <option value="Maintenance" ${v.status === "Maintenance" ? "selected" : ""}>Maintenance</option>
          </select>
        </td>
        <td>${v.maintenance}</td>
        <td><button class="btn-small" onclick="logMaintenance(${v.id})">Update Note</button></td>
      </tr>
    `;
  });

  bookingBody.innerHTML = bookings.length ? "" : '<tr><td colspan="5">No bookings yet.</td></tr>';
  bookings.forEach(b => {
    bookingBody.innerHTML += `
      <tr>
        <td>${b.id}</td>
        <td>${b.name}<br><span class="small-info">${b.phone}</span></td>
        <td>${b.vehicleName}<br><span class="small-info">${b.pickup} → ${b.returnDate}</span></td>
        <td>₹${b.total.toLocaleString()}<br><span class="small-info">${b.payment}</span></td>
        <td>
          <select onchange="updateBookingStatus('${b.id}', this.value)">
            <option value="Confirmed" ${b.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
            <option value="Ongoing" ${b.status === "Ongoing" ? "selected" : ""}>Ongoing</option>
            <option value="Completed" ${b.status === "Completed" ? "selected" : ""}>Completed</option>
            <option value="Cancelled" ${b.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
          </select>
        </td>
      </tr>
    `;
  });
}

function updateVehicleStatus(id, status) {
  const v = vehicles.find(item => item.id === id);
  if (v) {
    v.status = status;
    saveData();
    renderAll();
    showNotification(`${v.name} marked as ${status}.`);
  }
}

function logMaintenance(id) {
  const v = vehicles.find(item => item.id === id);
  const note = prompt(`Enter maintenance record for ${v.name}:`, v.maintenance);
  if (note !== null && note.trim() !== "") {
    v.maintenance = note.trim();
    saveData();
    renderAdmin();
    showNotification("Maintenance record updated.");
  }
}

function updateBookingStatus(bookingId, status) {
  const b = bookings.find(item => item.id === bookingId);
  if (!b) return;
  b.status = status;

  const v = vehicles.find(item => item.id === b.vehicleId);
  if (v && (status === "Completed" || status === "Cancelled")) {
    v.status = "Available";
  }
  saveData();
  renderAll();
  showNotification(`Booking ${bookingId} updated to ${status}.`);
}

// ---------- 11. INITIALIZE PAGE ----------
function renderAll() {
  renderVehicles();
  renderBookings();
  renderReviews();
  renderAdmin();
  calculateTotal();
}

updateAuthUI();
renderAll();

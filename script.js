// 1. DOM Manipulation: Toggle Dark Mode / Light Mode (Unit 6)
function toggleTheme() {
    var body = document.body;
    var btn = document.getElementById("themeBtn");

    body.classList.toggle("dark-mode");

    if (body.classList.contains("dark-mode")) {
        btn.innerHTML = "Light Mode";
    } else {
        btn.innerHTML = "Dark Mode";
    }
}

// 2. Helper Function: Returns Daily Rate Using if...else (Unit 5)
function getVehicleRate(vehicleCode) {
    if (vehicleCode == "swift") {
        return 1200;
    } else if (vehicleCode == "thar") {
        return 2500;
    } else if (vehicleCode == "city") {
        return 1800;
    } else if (vehicleCode == "re350") {
        return 800;
    } else if (vehicleCode == "activa") {
        return 400;
    } else if (vehicleCode == "nexon") {
        return 2000;
    } else {
        return 0;
    }
}

// 3. Select Vehicle from Fleet Card & Scroll to Form (Unit 6: DOM)
function selectVehicle(vehicleCode) {
    var dropdown = document.getElementById("vehicleSelect");
    dropdown.value = vehicleCode;

    // Recalculate price immediately
    calculateCost();

    // Jump to the booking section
    window.location.href = "#booking";
}

// 4. Live Rental Cost Calculator (Units 5 & 6)
function calculateCost() {
    var vehicle = document.getElementById("vehicleSelect").value;
    var days = parseInt(document.getElementById("days").value);
    var withDriver = document.getElementById("withDriver").checked;
    var insurance = document.getElementById("insurance").checked;
    var estimateBox = document.getElementById("estimateBox");

    var dailyRate = getVehicleRate(vehicle);

    if (dailyRate == 0 || isNaN(days) || days <= 0) {
        estimateBox.innerHTML = "Estimated Total: <strong>₹0</strong>";
        return 0;
    }

    var total = dailyRate * days;

    if (withDriver) {
        total = total + (500 * days);
    }

    if (insurance) {
        total = total + 300;
    }

    estimateBox.innerHTML = "Estimated Total: <strong>₹" + total + "</strong>";
    return total;
}

// 5. Client-Side Form Validation & Confirmation (Units 5 & 6)
function validateForm() {
    var name = document.getElementById("fullName").value.trim();
    var email = document.getElementById("email").value.trim();
    var phone = document.getElementById("phone").value.trim();
    var vehicleSelect = document.getElementById("vehicleSelect");
    var vehicle = vehicleSelect.value;
    var days = document.getElementById("days").value;
    var errorMsg = document.getElementById("errorMsg");
    var receiptBox = document.getElementById("receiptBox");

    // Clear previous error message
    errorMsg.innerHTML = "";

    // Check Name
    if (name == "") {
        errorMsg.innerHTML = "Error: Please enter your full name.";
        return false;
    }

    // Check Email (Basic check for @ and .)
    if (email == "" || email.indexOf("@") == -1 || email.indexOf(".") == -1) {
        errorMsg.innerHTML = "Error: Please enter a valid email address.";
        return false;
    }

    // Check Phone (Must be 10 digits and numeric)
    if (phone.length != 10 || isNaN(phone)) {
        errorMsg.innerHTML = "Error: Phone number must be exactly 10 digits.";
        return false;
    }

    // Check Vehicle Selection
    if (vehicle == "") {
        errorMsg.innerHTML = "Error: Please select a vehicle from the list.";
        return false;
    }

    // Check Rental Days
    if (days == "" || days <= 0) {
        errorMsg.innerHTML = "Error: Rental days must be at least 1.";
        return false;
    }

    var finalCost = calculateCost();
    var vehicleName = vehicleSelect.options[vehicleSelect.selectedIndex].text;

    // Popup Confirmation Box (Unit 5)
    var userConfirmed = confirm("Confirm booking for " + vehicleName + " for " + days + " day(s)?\nTotal Amount: ₹" + finalCost);

    if (userConfirmed) {
        alert("Booking Successful! Thank you, " + name + ".");

        // Display Receipt using DOM Manipulation (Unit 6)
        receiptBox.style.display = "block";
        receiptBox.innerHTML =
            "<h3>Booking Confirmed!</h3>" +
            "<p><strong>Customer Name:</strong> " + name + "</p>" +
            "<p><strong>Email:</strong> " + email + "</p>" +
            "<p><strong>Phone:</strong> " + phone + "</p>" +
            "<p><strong>Vehicle:</strong> " + vehicleName + "</p>" +
            "<p><strong>Duration:</strong> " + days + " day(s)</p>" +
            "<p><strong>Total Payable:</strong> ₹" + finalCost + "</p>";

        // Reset form fields after successful booking
        document.getElementById("bookingForm").reset();
        calculateCost();
    }

    // Return false so the page does not reload and hide the receipt
    return false;
}
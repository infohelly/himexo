/**
 * Himexo - Site interactions
 * - Mobile navigation
 * - Booking form (trip type, fare estimate, validation)
 * - WhatsApp booking handoff
 * - Quick-route shortcuts
 */
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "919592910864";

  const SPECIAL_FARES = {
    "Pathankot|Dalhousie": { dzire: 2499, ertiga: 3299, innova: 4299 },
    "Pathankot|Dharamshala": { dzire: 2899, ertiga: 3799, innova: 4899 },
    "Pathankot|McLeodganj": { dzire: 3199, ertiga: 4199, innova: 5399 },
    "Pathankot|Palampur": { dzire: 3299, ertiga: 4299, innova: 5499 },
    "Pathankot|Amritsar": { dzire: 2699, ertiga: 3499, innova: 4499 },
    "Pathankot|Chandigarh Airport": { dzire: 4499, ertiga: 5699, innova: 7299 },
    "Chandigarh Airport|Dharamshala": { dzire: 4600, ertiga: 5800, innova: 7400 },
    "Chandigarh Airport|McLeodganj": { dzire: 4900, ertiga: 6100, innova: 7800 },
    "Chandigarh Airport|Palampur": { dzire: 4700, ertiga: 5900, innova: 7500 },
    "Chandigarh Airport|Dalhousie": { dzire: 5699, ertiga: 7199, innova: 9199 },
    "Chandigarh Airport|Amritsar": { dzire: 4299, ertiga: 5499, innova: 6999 },

    "Amritsar|Dalhousie": { dzire: 3999, ertiga: 5199, innova: 6699 },
    "Amritsar|Dharamshala": { dzire: 4199, ertiga: 5399, innova: 6899 },
    "Amritsar|McLeodganj": { dzire: 4499, ertiga: 5699, innova: 7299 },
    "Amritsar|Palampur": { dzire: 4599, ertiga: 5799, innova: 7399 },

    "Dharamshala|McLeodganj": { dzire: 900, ertiga: 1250, innova: 1650 },
    "Dharamshala|Palampur": { dzire: 1499, ertiga: 1999, innova: 2599 },
    "Dharamshala|Dalhousie": { dzire: 3699, ertiga: 4699, innova: 5999 },
    "McLeodganj|Palampur": { dzire: 1799, ertiga: 2299, innova: 2999 },
    "McLeodganj|Dalhousie": { dzire: 3899, ertiga: 4899, innova: 6299 },
    "Palampur|Dalhousie": { dzire: 4199, ertiga: 5299, innova: 6799 }
  };

  const TOUR_BASE_FARES = {
    "Dharamshala & McLeodganj": { dzire: 3200, ertiga: 4200, innova: 5500 },
    "Dalhousie & Khajjiar": { dzire: 3400, ertiga: 4400, innova: 5800 },
    "Dharamshala + Dalhousie Complete": { dzire: 3600, ertiga: 4700, innova: 6200 }
  };

  // Approximate road distance (km) for drop-only destinations.
  const APPROX_ROAD_KM = {
    "Pathankot|Khajjiar": 110, "Pathankot|Chamba": 120, "Pathankot|Kullu": 330, "Pathankot|Shimla": 380, "Pathankot|Delhi Airport": 480,
    "Dalhousie|Khajjiar": 25, "Dalhousie|Chamba": 55, "Dalhousie|Kullu": 300, "Dalhousie|Shimla": 340, "Dalhousie|Delhi Airport": 540,
    "Dharamshala|Khajjiar": 190, "Dharamshala|Chamba": 210, "Dharamshala|Kullu": 250, "Dharamshala|Shimla": 300, "Dharamshala|Delhi Airport": 480,
    "McLeodganj|Khajjiar": 195, "McLeodganj|Chamba": 215, "McLeodganj|Kullu": 255, "McLeodganj|Shimla": 305, "McLeodganj|Delhi Airport": 485,
    "Gaggal Airport|Khajjiar": 180, "Gaggal Airport|Chamba": 200, "Gaggal Airport|Kullu": 235, "Gaggal Airport|Shimla": 285, "Gaggal Airport|Delhi Airport": 470,
    "Palampur|Khajjiar": 160, "Palampur|Chamba": 180, "Palampur|Kullu": 210, "Palampur|Shimla": 260, "Palampur|Delhi Airport": 490,
    "Chandigarh Airport|Khajjiar": 260, "Chandigarh Airport|Chamba": 280, "Chandigarh Airport|Kullu": 280, "Chandigarh Airport|Shimla": 120, "Chandigarh Airport|Delhi Airport": 250,
    "Amritsar|Khajjiar": 210, "Amritsar|Chamba": 230, "Amritsar|Kullu": 340, "Amritsar|Shimla": 270, "Amritsar|Delhi Airport": 460
  };

  const LOCATION_COORDS = {
    Pathankot: [32.279, 75.640],
    Dalhousie: [32.528, 75.971],
    Khajjiar: [32.548, 76.049],
    Chamba: [32.712, 76.122],
    Dharamshala: [32.219, 76.341],
    McLeodganj: [32.223, 76.328],
    "Gaggal Airport": [32.205, 76.260],
    Palampur: [32.109, 76.530],
    "Chandigarh Airport": [30.674, 76.788],
    Amritsar: [31.634, 74.873],
    Kullu: [31.958, 77.109],
    Shimla: [31.104, 77.173],
    "Delhi Airport": [28.556, 77.100]
  };

  // ---------- DOM ----------
  const bookingForm = document.getElementById("bookingForm");
  const tripOptions = Array.from(document.querySelectorAll(".trip-option"));
  const dropGroup = document.getElementById("dropGroup");
  const tourCircuitGroup = document.getElementById("tourCircuitGroup");
  const extraTripRow = document.getElementById("extraTripRow");
  const packageDaysGroup = document.getElementById("packageDaysGroup");
  const pickupSelect = document.getElementById("pickupSelect");
  const dropSelect = document.getElementById("dropSelect");
  const tourCircuitSelect = document.getElementById("tourCircuitSelect");
  const carSelect = document.getElementById("carSelect");
  const customBox = document.getElementById("customBox");
  const customPickupWrap = document.getElementById("customPickupWrap");
  const customDropWrap = document.getElementById("customDropWrap");
  const customPickup = document.getElementById("customPickup");
  const customDrop = document.getElementById("customDrop");
  const packageDays = document.getElementById("packageDays");
  const locationError = document.getElementById("locationError");
  const bookingError = document.getElementById("bookingError");
  const whatsappBookBtn = document.getElementById("whatsappBookBtn");
  const whatsappFallback = document.getElementById("whatsappFallback");
  const dateInput = document.getElementById("date");
  const returnDateInput = document.getElementById("returnDate");
  const timeInput = document.getElementById("time");
  const nameInput = document.getElementById("customerName");
  const phoneInput = document.getElementById("phone");

  const fareRouteLabel = document.getElementById("fareRouteLabel");
  const selectedFareText = document.getElementById("selectedFareText");
  const fareIncludesText = document.getElementById("fareIncludesText");

  let currentTripType = "One-Way";

  // ---------- Helpers ----------
  function getLocalDateStr(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
  }

  function formatDisplayDate(value) {
    if (!value) return "—";
    const parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return value;
    const [year, month, day] = parts;
    const parsed = new Date(year, month - 1, day);
    if (Number.isNaN(parsed.getTime())) return value;
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${weekdays[parsed.getDay()]}, ${String(parsed.getDate()).padStart(2, "0")} ${months[parsed.getMonth()]} ${parsed.getFullYear()}`;
  }

  function formatDisplayTime(value) {
    if (!value) return "—";
    const parts = value.split(":").map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return value;
    const [hours, minutes] = parts;
    const suffix = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;
    return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${suffix}`;
  }

  function normalizeLocation(val) {
    return (val || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function getSelectedPickup() {
    if (!pickupSelect) return "";
    return pickupSelect.value === "CUSTOM" ? customPickup.value.trim() : pickupSelect.value;
  }

  function getSelectedDrop() {
    if (!dropSelect) return "";
    return dropSelect.value === "CUSTOM" ? customDrop.value.trim() : dropSelect.value;
  }

  function haversineKm(a, b) {
    const toRad = (value) => (value * Math.PI) / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const x = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function approxRoadKm(from, to) {
    if (!from || !to) return null;
    const direct = APPROX_ROAD_KM[`${from}|${to}`] || APPROX_ROAD_KM[`${to}|${from}`];
    if (direct) return direct;

    const alias = (value) => (value === "McLeodganj" ? "Dharamshala" : value);
    const aliased = APPROX_ROAD_KM[`${alias(from)}|${alias(to)}`] ||
      APPROX_ROAD_KM[`${alias(to)}|${alias(from)}`];
    if (aliased) return aliased;

    const a = LOCATION_COORDS[from];
    const b = LOCATION_COORDS[to];
    if (!a || !b) return null;
    return Math.max(25, Math.round(haversineKm(a, b) * 1.6));
  }

  function estimateFareObj(from, to) {
    const km = approxRoadKm(from, to);
    if (!km) return null;
    const sedan = Math.round((900 + Math.min(km, 120) * 20 + Math.max(km - 120, 0) * 13) / 50) * 50;
    return {
      dzire: sedan,
      ertiga: Math.round((sedan * 1.3) / 50) * 50,
      innova: Math.round((sedan * 1.7) / 50) * 50
    };
  }

  function getOneWayFareObj(from, to) {
    if (!from || !to || normalizeLocation(from) === normalizeLocation(to)) return null;
    return SPECIAL_FARES[`${from}|${to}`] ||
      SPECIAL_FARES[`${to}|${from}`] ||
      estimateFareObj(from, to);
  }

  function isSamePickupAndDrop() {
    if (currentTripType === "Tour Package") return false;
    const p = getSelectedPickup();
    const d = getSelectedDrop();
    if (!p || !d) return false;
    return normalizeLocation(p) === normalizeLocation(d);
  }

  function validatePickupDrop() {
    if (!dropSelect || !customDrop) return true;
    const same = isSamePickupAndDrop();
    const msg = "Pickup and drop locations cannot be the same.";
    dropSelect.setCustomValidity(same && dropSelect.value !== "CUSTOM" ? msg : "");
    customDrop.setCustomValidity(same && dropSelect.value === "CUSTOM" ? msg : "");
    if (locationError) locationError.classList.toggle("show", same);
    return !same;
  }

  // ---------- Trip type / form state ----------
  function updateCustomFields() {
    const showCustomPickup = pickupSelect && pickupSelect.value === "CUSTOM";
    const showCustomDrop =
      (currentTripType !== "Tour Package" && dropSelect && dropSelect.value === "CUSTOM") ||
      (currentTripType === "Tour Package" && tourCircuitSelect && tourCircuitSelect.value === "CUSTOM_TOUR");

    if (customPickupWrap) customPickupWrap.style.display = showCustomPickup ? "flex" : "none";
    if (customDropWrap) customDropWrap.style.display = showCustomDrop ? "flex" : "none";
    if (customBox) customBox.classList.toggle("show", Boolean(showCustomPickup || showCustomDrop));

    if (customPickup) customPickup.required = Boolean(showCustomPickup);
    if (customDrop) customDrop.required = Boolean(showCustomDrop);
  }

  function updateFarePreview() {
    if (!fareRouteLabel || !selectedFareText || !fareIncludesText) return;
    validatePickupDrop();

    const car = carSelect ? carSelect.value : "dzire";
    const pickupRaw = pickupSelect ? pickupSelect.value : "";
    const pickup = pickupRaw === "CUSTOM" ? (customPickup.value.trim() || "Custom pickup") : pickupRaw;

    if (currentTripType === "Tour Package") {
      const circuitRaw = tourCircuitSelect ? tourCircuitSelect.value : "";
      const isCustomTour = circuitRaw === "CUSTOM_TOUR";
      const circuit = isCustomTour ? (customDrop.value.trim() || "Custom tour") : circuitRaw;
      const days = parseInt(packageDays ? packageDays.value : "3", 10) || 3;

      if (!pickupRaw || !circuitRaw) {
        fareRouteLabel.textContent = "Select pickup and tour circuit";
        selectedFareText.textContent = "—";
        fareIncludesText.textContent = "Choose pickup, circuit, duration and vehicle to see an estimate.";
        return;
      }

      fareRouteLabel.textContent = `${pickup} → ${circuit} (${days} day${days > 1 ? "s" : ""})`;
      const perDay = TOUR_BASE_FARES[circuitRaw];
      if (perDay && perDay[car]) {
        selectedFareText.textContent = formatINR(perDay[car] * days);
        fareIncludesText.textContent = `Estimated ${days}-day cab fare (${formatINR(perDay[car])}/day). Driver allowance included.`;
      } else {
        selectedFareText.textContent = "Custom quote";
        fareIncludesText.textContent = "Share your itinerary on WhatsApp and we’ll confirm the exact fare.";
      }
      return;
    }

    const dropRaw = dropSelect ? dropSelect.value : "";
    const drop = dropRaw === "CUSTOM" ? (customDrop.value.trim() || "Custom drop") : dropRaw;

    if (!pickupRaw || !dropRaw) {
      fareRouteLabel.textContent = "Select pickup and drop to see fare";
      selectedFareText.textContent = "—";
      fareIncludesText.textContent = "Choose route and vehicle above.";
      return;
    }

    if (isSamePickupAndDrop()) {
      fareRouteLabel.textContent = `${pickup || "Pickup"} → ${drop || "Drop"}`;
      selectedFareText.textContent = "—";
      fareIncludesText.textContent = "Pickup and drop locations cannot be the same.";
      return;
    }

    fareRouteLabel.textContent = `${pickup} → ${drop} (${currentTripType})`;
    const isCustom = pickupRaw === "CUSTOM" || dropRaw === "CUSTOM";
    const fareObj = !isCustom ? getOneWayFareObj(pickupRaw, dropRaw) : null;

    if (fareObj && fareObj[car]) {
      if (currentTripType === "Round Trip") {
        const roundFare = Math.round(fareObj[car] * 1.85);
        selectedFareText.textContent = formatINR(roundFare);
        fareIncludesText.textContent = "Estimated round-trip cab fare. Driver allowance included.";
      } else {
        selectedFareText.textContent = formatINR(fareObj[car]);
        fareIncludesText.textContent = "One-way cab fare. Driver allowance included.";
      }
    } else {
      selectedFareText.textContent = "Custom quote";
      fareIncludesText.textContent = "We’ll confirm the exact fare for this route on WhatsApp.";
    }
  }

  function setTripType(type) {
    currentTripType = type;

    tripOptions.forEach((btn) => {
      const isActive = btn.dataset.trip === type;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
      btn.setAttribute("tabindex", isActive ? "0" : "-1");
    });

    const isTour = type === "Tour Package";
    const isRound = type === "Round Trip";

    if (dropGroup) dropGroup.style.display = isTour ? "none" : "flex";
    if (dropSelect) dropSelect.required = !isTour;

    if (tourCircuitGroup) tourCircuitGroup.style.display = isTour ? "flex" : "none";
    if (tourCircuitSelect) tourCircuitSelect.required = isTour;

    if (extraTripRow) extraTripRow.classList.toggle("show", isRound || isTour);
    if (packageDaysGroup) packageDaysGroup.style.display = isTour ? "flex" : "none";

    if (returnDateInput) {
      returnDateInput.required = isRound;
      if (!isRound) returnDateInput.value = returnDateInput.value; // keep value harmlessly
    }

    // Clear irrelevant validation errors when switching modes
    if (isTour) {
      if (dropSelect) dropSelect.setCustomValidity("");
      if (customDrop && tourCircuitSelect && tourCircuitSelect.value !== "CUSTOM_TOUR") {
        customDrop.setCustomValidity("");
      }
    } else {
      if (tourCircuitSelect) tourCircuitSelect.setCustomValidity("");
    }

    updateCustomFields();
    updateFarePreview();
  }

  // ---------- Date constraints ----------
  function initDates() {
    if (!dateInput) return;
    const todayStr = getLocalDateStr();
    dateInput.min = todayStr;
    if (!dateInput.value) dateInput.value = todayStr;
    if (returnDateInput) {
      returnDateInput.min = dateInput.value || todayStr;
    }

    dateInput.addEventListener("change", () => {
      if (!returnDateInput) return;
      returnDateInput.min = dateInput.value || todayStr;
      if (returnDateInput.value && dateInput.value && returnDateInput.value < dateInput.value) {
        returnDateInput.value = dateInput.value;
      }
      updateFarePreview();
    });

    if (returnDateInput) {
      returnDateInput.addEventListener("change", updateFarePreview);
    }
  }

  // ---------- Nav ----------
  function initNav() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove("open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    const openMenu = () => {
      menu.classList.add("open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
    };

    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.contains("open");
      if (isOpen) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("open")) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  // ---------- Quick route buttons ----------
  function initQuickRoutes() {
    document.querySelectorAll("[data-quick-from]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const from = btn.getAttribute("data-quick-from") || "";
        const to = btn.getAttribute("data-quick-to") || "";
        const type = btn.getAttribute("data-quick-type") || "One-Way";

        setTripType(type);

        if (pickupSelect && Array.from(pickupSelect.options).some((o) => o.value === from)) {
          pickupSelect.value = from;
        }

        if (type === "Tour Package") {
          if (tourCircuitSelect && Array.from(tourCircuitSelect.options).some((o) => o.value === to)) {
            tourCircuitSelect.value = to;
          }
        } else {
          if (dropSelect && Array.from(dropSelect.options).some((o) => o.value === to)) {
            dropSelect.value = to;
          }
        }

        updateCustomFields();
        updateFarePreview();

        const target = document.getElementById("book-form");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          // gentle focus after scroll
          window.setTimeout(() => {
            if (nameInput) nameInput.focus({ preventScroll: true });
          }, 350);
        }
      });
    });

    // Generic scroll helpers (e.g. "Request a custom quote")
    document.querySelectorAll("[data-scroll-to]").forEach((el) => {
      el.addEventListener("click", () => {
        const sel = el.getAttribute("data-scroll-to");
        const focusId = el.getAttribute("data-focus");

        // If asking for a custom quote, pre-select custom pickup to reveal the field.
        if (focusId === "customPickup" && pickupSelect) {
          pickupSelect.value = "CUSTOM";
          updateCustomFields();
          updateFarePreview();
        }

        if (sel) {
          const target = document.querySelector(sel);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        if (focusId) {
          window.setTimeout(() => {
            const focusEl = document.getElementById(focusId);
            if (focusEl) focusEl.focus({ preventScroll: true });
          }, 350);
        }
      });
    });
  }

  // ---------- Form wiring ----------
  function initForm() {
    if (!bookingForm) return;

    tripOptions.forEach((btn) => {
      btn.addEventListener("click", () => setTripType(btn.dataset.trip || "One-Way"));
    });

    [pickupSelect, dropSelect, tourCircuitSelect].forEach((sel) => {
      if (!sel) return;
      sel.addEventListener("change", () => {
        if (bookingError) bookingError.classList.remove("show");
        updateCustomFields();
        updateFarePreview();
      });
    });

    [carSelect, packageDays].forEach((el) => {
      if (!el) return;
      el.addEventListener("change", updateFarePreview);
    });

    [customPickup, customDrop, nameInput, phoneInput, timeInput].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        if (bookingError) bookingError.classList.remove("show");
        // clear custom validity as user types
        if (el === customPickup || el === customDrop) validatePickupDrop();
        updateFarePreview();
      });
    });

    // Normalize phone to digits only (light touch)
    if (phoneInput) {
      phoneInput.addEventListener("input", () => {
        const digits = phoneInput.value.replace(/\D/g, "").slice(0, 10);
        if (phoneInput.value !== digits) phoneInput.value = digits;
      });
    }

    const showBookingError = (message) => {
      if (!bookingError) return;
      bookingError.textContent = message;
      bookingError.classList.add("show");
    };

    const handleBooking = (e) => {
      if (e) e.preventDefault();
      if (bookingError) bookingError.classList.remove("show");
      if (whatsappFallback) whatsappFallback.classList.remove("show");

      // Ensure required dynamic fields are set
      updateCustomFields();
      const validLocations = validatePickupDrop();
      if (!validLocations) {
        const target = (dropSelect && dropSelect.value === "CUSTOM") ? customDrop : dropSelect;
        if (target) {
          target.focus();
          target.reportValidity();
        }
        showBookingError("Pickup and drop locations cannot be the same.");
        return;
      }

      // Use native validation UI plus a visible message.
      if (!bookingForm.reportValidity()) {
        showBookingError("Please fill your name, valid 10-digit mobile number, pickup, drop and pickup date.");
        return;
      }

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const pickup = getSelectedPickup();
      const carText = carSelect && carSelect.options[carSelect.selectedIndex]
        ? carSelect.options[carSelect.selectedIndex].text
        : "";
      const date = dateInput ? dateInput.value : "";
      const time = timeInput ? timeInput.value : "";
      const fareText = selectedFareText ? selectedFareText.textContent : "";

      let routeLines = "";
      let extraLines = "";

      if (currentTripType === "Tour Package") {
        const circuit = (tourCircuitSelect && tourCircuitSelect.value === "CUSTOM_TOUR")
          ? customDrop.value.trim()
          : (tourCircuitSelect ? tourCircuitSelect.value : "");
        const daysText = packageDays && packageDays.options[packageDays.selectedIndex]
          ? packageDays.options[packageDays.selectedIndex].text
          : "";
        routeLines = `• Circuit: ${circuit}`;
        extraLines = `• Duration: ${daysText}\n`;
      } else {
        const drop = getSelectedDrop();
        routeLines = `• From: ${pickup}\n• To: ${drop}`;
        const retDate = returnDateInput ? returnDateInput.value : "";
        if (currentTripType === "Round Trip" && retDate) {
          extraLines = `• Return date: ${formatDisplayDate(retDate)}\n`;
        }
      }

      const dateLabel = currentTripType === "Tour Package" ? "Start date" : "Pickup date";

      const message =
        `*Himexo — New Booking Request*\n\n` +
        `*Customer*\n` +
        `• Name: ${name}\n` +
        `• Mobile: ${phone}\n\n` +
        `*Trip details*\n` +
        `• Trip: ${currentTripType}\n` +
        `${routeLines}\n` +
        `• ${dateLabel}: ${formatDisplayDate(date)}\n` +
        `• Pickup time: ${formatDisplayTime(time)}\n` +
        `${extraLines}\n` +
        `*Cab preference*\n` +
        `• ${carText}\n\n` +
        `*Estimated fare:* ${fareText}\n` +
        `_Indicative only. Tolls, parking and state taxes extra if applicable._\n\n` +
        `Please confirm availability and the final fare. Thank you!`;

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      if (whatsappFallback) whatsappFallback.href = url;

      let opened = null;
      try {
        opened = window.open(url, "_blank");
      } catch (err) {
        opened = null;
      }

      if (opened) {
        try { opened.opener = null; } catch (err) { /* ignore */ }
      } else if (whatsappFallback) {
        whatsappFallback.classList.add("show");
      }
    };

    bookingForm.addEventListener("submit", handleBooking);
    if (whatsappBookBtn) whatsappBookBtn.addEventListener("click", handleBooking);
  }

  // ---------- Footer year ----------
  function initYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  // ---------- Init ----------
  function clearLocationSelection() {
    if (pickupSelect) pickupSelect.selectedIndex = 0;
    if (dropSelect) {
      dropSelect.selectedIndex = 0;
      dropSelect.setCustomValidity("");
    }
    if (tourCircuitSelect) tourCircuitSelect.selectedIndex = 0;
    if (customPickup) customPickup.value = "";
    if (customDrop) {
      customDrop.value = "";
      customDrop.setCustomValidity("");
    }
    if (locationError) locationError.classList.remove("show");
    if (bookingError) bookingError.classList.remove("show");
    if (whatsappFallback) whatsappFallback.classList.remove("show");
    updateCustomFields();
    updateFarePreview();
  }

  function init() {
    initYear();
    initNav();
    initDates();
    initForm();
    initQuickRoutes();
    setTripType("One-Way"); // also renders fare preview
    clearLocationSelection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Browsers can restore form values after load; clear location fields again.
  function clearAfterBrowserRestore() {
    window.setTimeout(clearLocationSelection, 150);
  }
  window.addEventListener("load", clearAfterBrowserRestore);
  window.addEventListener("pageshow", clearAfterBrowserRestore);
  window.addEventListener("beforeunload", clearLocationSelection);
  window.addEventListener("pagehide", clearLocationSelection);
})();


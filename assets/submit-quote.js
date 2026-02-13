class SubmitQuoteForm {
  constructor() {
    this.currentStage = 1;
    this.totalStages = 4;
    this.formData = {};
    this.cartItems = [];

    this.init();
  }

  async init() {
    await this.loadCartItems();
    this.renderCartItems();
    this.loadSavedData();
    this.attachEventListeners();
    this.setMinDeliveryDate();
  }

  async loadCartItems() {
    try {
      // Tries to fetch Shopify cart. If running locally without Shopify server,
      // this might fail, so we catch it.
      const response = await fetch("/cart.js");
      if (response.ok) {
        const cart = await response.json();
        this.cartItems = cart.items;
      } else {
        console.warn("Could not load Shopify cart (Are you on localhost?)");
        // Mock data for portfolio testing if cart is empty/unavailable
        if (this.cartItems.length === 0) {
          this.cartItems = [
            {
              product_title: "Demo Motor 5HP",
              sku: "MTR-500",
              quantity: 2,
              image: "",
            },
            {
              product_title: "Hydraulic Valve",
              sku: "HYD-V22",
              quantity: 5,
              image: "",
            },
          ];
        }
      }
    } catch (error) {
      console.log("Dev Mode: Using mock cart data");
      this.cartItems = [
        {
          product_title: "Demo Motor 5HP",
          sku: "MTR-500",
          quantity: 2,
          image: "",
        },
        {
          product_title: "Hydraulic Valve",
          sku: "HYD-V22",
          quantity: 5,
          image: "",
        },
      ];
    }
  }

  renderCartItems() {
    const container = document.getElementById("cartItemsDisplay");

    if (this.cartItems.length === 0) {
      container.innerHTML =
        '<p style="color: var(--color-text-muted); margin: 0;">No items in quote cart</p>';
      return;
    }

    const itemsHTML = this.cartItems
      .map(
        (item) => `
      <div class="cart-item-row">
        <img src="${this.getImageUrl(item.image)}" alt="${item.product_title}" class="item-image">
        <div class="item-details">
          <p class="item-title">${item.product_title}</p>
          <p class="item-meta">SKU: ${item.sku || "N/A"} ${item.variant_title && item.variant_title !== "Default Title" ? "• " + item.variant_title : ""}</p>
        </div>
        <div class="item-qty">Qty: ${item.quantity}</div>
      </div>
    `,
      )
      .join("");

    container.innerHTML = itemsHTML;
  }

  getImageUrl(image) {
    if (!image) return "https://via.placeholder.com/50";
    return image.replace(/\.(jpg|jpeg|png|gif|webp)/, "_50x50.$1");
  }

  setMinDeliveryDate() {
    const dateInput = document.getElementById("deliveryDate");
    if (!dateInput) return;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split("T")[0];
  }

  attachEventListeners() {
    // Continue buttons
    document.querySelectorAll("[data-next]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const nextStage = parseInt(e.target.dataset.next);
        this.goToStage(nextStage);
      });
    });

    // Back buttons
    document.querySelectorAll("[data-prev]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const prevStage = parseInt(e.target.dataset.prev);
        this.goToStage(prevStage);
      });
    });

    // Form submission
    document.getElementById("quoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.submitForm();
    });

    // Auto-save form data
    document.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("change", () => this.saveFormData());
    });
  }

  goToStage(stageNumber) {
    // Validate current stage before proceeding
    if (
      stageNumber > this.currentStage &&
      !this.validateStage(this.currentStage)
    ) {
      return;
    }

    // Update stages
    document.querySelectorAll(".form-stage").forEach((stage) => {
      stage.classList.remove("active");
    });
    document
      .querySelector(`[data-stage="${stageNumber}"]`)
      .classList.add("active");

    // Update progress indicator
    document.querySelectorAll(".vertical-progress .v-step").forEach((step) => {
      step.classList.remove("active");
      if (step.dataset.step == stageNumber) step.classList.add("active");
    });

    // Update review if going to stage 4
    if (stageNumber === 4) {
      this.populateReview();
    }

    this.currentStage = stageNumber;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  validateStage(stageNumber) {
    const stage = document.querySelector(`[data-stage="${stageNumber}"]`);
    const requiredFields = stage.querySelectorAll("[required]");
    let isValid = true;

    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        isValid = false;
        field.style.borderColor = "#dc2626";
        // Remove error style on input
        field.addEventListener(
          "input",
          function () {
            this.style.borderColor = "";
          },
          { once: true },
        );
      }
    });

    if (!isValid) {
      // Optional: Add a toast notification here
      console.log("Validation failed on stage " + stageNumber);
    }

    return isValid;
  }

  populateReview() {
    // Helper safely get value
    const getValue = (id) => document.getElementById(id)?.value || "-";
    const getText = (id) => {
      const el = document.getElementById(id);
      return el && el.options ? el.options[el.selectedIndex].text : "-";
    };

    // Company Info
    document.getElementById("review-companyName").textContent =
      getValue("companyName");
    document.getElementById("review-contactName").textContent =
      getValue("contactName");
    document.getElementById("review-email").textContent = getValue("email");

    // Note: If you have these elements in your HTML, uncomment:
    // document.getElementById("review-phone").textContent = getValue("phone");
    // document.getElementById("review-industry").textContent = getText("industry");
  }

  saveFormData() {
    const formData = new FormData(document.getElementById("quoteForm"));
    const data = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    sessionStorage.setItem("quoteFormData", JSON.stringify(data));
  }

  loadSavedData() {
    const savedData = sessionStorage.getItem("quoteFormData");
    if (!savedData) return;
    try {
      const data = JSON.parse(savedData);
      Object.keys(data).forEach((key) => {
        const field = document.getElementById(key);
        if (field) field.value = data[key];
      });
    } catch (error) {
      console.error("Error loading saved data:", error);
    }
  }

  collectFormData() {
    return {
      // Company Info
      companyName: document.getElementById("companyName").value,
      contactName: document.getElementById("contactName").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      industry: document.getElementById("industry").value,

      // Quote Details
      poNumber: document.getElementById("poNumber").value,
      deliveryDate: document.getElementById("deliveryDate").value,
      shippingAddress: document.getElementById("shippingAddress").value,

      // Additional Requirements
      specialRequirements: document.getElementById("specialRequirements").value,
      orderFrequency: document.getElementById("orderFrequency").value,

      // Items
      items: this.cartItems,
      itemCount: this.cartItems.length,

      // Metadata
      submittedAt: new Date().toISOString(),
      status: "pending_review",
    };
  }

  // ==========================================
  // UPDATED SUBMIT LOGIC FOR PORTFOLIO DEMO
  // ==========================================
  async submitForm() {
    const termsCheckbox = document.getElementById("termsAccept");
    if (!termsCheckbox.checked) {
      alert("Please accept the terms and conditions");
      return;
    }

    const submitBtn = document.getElementById("submitBtn");
    // Assuming you have these inner spans in your button HTML,
    // or you can just change btn.innerText
    const originalBtnText = submitBtn.innerText;

    // 1. UI Loading State
    submitBtn.disabled = true;
    submitBtn.innerText = "Processing Quote...";
    submitBtn.style.opacity = "0.7";
    submitBtn.style.cursor = "wait";

    console.log("🚀 Starting quote submission simulation...");

    try {
      // 2. Collect Data
      const formData = this.collectFormData();

      // Add a fake Quote ID to make it look official in the demo
      formData.quoteId = "Q-" + Math.floor(10000 + Math.random() * 90000);

      // 3. Simulate Network Latency (2 Seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 4. Save to LocalStorage (This acts as your 'Database' for the demo)
      localStorage.setItem("latest_quote_submission", JSON.stringify(formData));
      console.log("✅ Quote saved to LocalStorage:", formData);

      // 5. Attempt to clear Shopify cart (if running on Shopify theme)
      try {
        await fetch("/cart/clear.js", { method: "POST" });
      } catch (e) {
        console.warn("Dev Environment: Cart clear skipped (fetch failed)");
      }

      // 6. Clear Session Data (Form Draft)
      sessionStorage.removeItem("quoteFormData");

      // 7. Redirect to Success Page
      window.location.href = "/pages/quote-success";
    } catch (error) {
      console.error("Error submitting quote:", error);
      alert("Simulation error. Check console.");

      // Reset Button State on Error
      submitBtn.disabled = false;
      submitBtn.innerText = originalBtnText;
      submitBtn.style.opacity = "1";
      submitBtn.style.cursor = "pointer";
    }
  }
}

// Initialize form
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    new SubmitQuoteForm();
  });
} else {
  new SubmitQuoteForm();
}

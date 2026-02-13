class RequestQuoteForm {
    //THIS IS A CONSTRUCTOR 
  constructor() {
    //? Get the form from the DOM
    this.form = document.getElementById("requestQuoteForm");

    //? Get the button from the DOM
    this.submitBtn = document.getElementById("submitBtn");

    //? Call the initializator function
    this.init();
  }

  init() {
    //? Load the saved data from the localstorage
    this.loadSavedData();
    this.attachEventListeners();
  }

  //? This function attaches event listenders , onClick or onSubmit
  attachEventListeners() {
    //? When the format submits 
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.submitForm();
    });


    //?Auto-save on input
    this.form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("input", () => this.saveFormData());
      field.addEventListener("change", () => this.saveFormData());
    });
  }


  saveFormData() {
    //? normal saving , like formdata -> get the keys and value -> save in localstorage
    const formData = new FormData(this.form);
    const data = {};

    formData.forEach((value, key) => {
      data[key] = value;
    });

    localStorage.setItem("requestQuoteFormData", JSON.stringify(data));
  }


  //? Load the saved data from the localstorage
  loadSavedData() {
    const savedData = localStorage.getItem("requestQuoteFormData");
    if (!savedData) return;

    try {
      const data = JSON.parse(savedData);

      Object.keys(data).forEach((key) => {
        const field = this.form.querySelector(`[name="${key}"]`);
        if (field && data[key]) {
          field.value = data[key];
        }
      });
    } catch (error) {
      console.error("Error loading saved data:", error);
    }
  }

  validateForm() {
    const requiredFields = this.form.querySelectorAll("[required]");
    let isValid = true;

    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        isValid = false;
        field.focus();
        this.showError(field, "This field is required");
        return false;
      }
    });

    // Email validation
    const emailField = this.form.querySelector("#email");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailField && !emailPattern.test(emailField.value)) {
      isValid = false;
      this.showError(emailField, "Please enter a valid email address");
    }

    // Phone validation (basic)
    const phoneField = this.form.querySelector("#phone");
    const phonePattern = /^[\d\s\-\+\(\)]+$/;
    if (phoneField && !phonePattern.test(phoneField.value)) {
      isValid = false;
      this.showError(phoneField, "Please enter a valid phone number");
    }

    return isValid;
  }

  showError(field, message) {
    field.style.borderColor = "#dc2626";

    let errorMsg = field.parentElement.querySelector(".error-message");
    if (!errorMsg) {
      errorMsg = document.createElement("span");
      errorMsg.className = "error-message";
      errorMsg.style.cssText =
        "color: #dc2626; font-size: 13px; margin-top: 4px; display: block;";
      field.parentElement.appendChild(errorMsg);
    }
    errorMsg.textContent = message;

    // Remove error on input
    field.addEventListener(
      "input",
      () => {
        field.style.borderColor = "";
        if (errorMsg) errorMsg.remove();
      },
      { once: true },
    );
  }

  async submitForm() {
    if (!this.validateForm()) {
      alert("Please fill in all required fields correctly");
      return;
    }

    // Show loading state
    const submitText = this.submitBtn.querySelector(".submit-text");
    const submitLoader = this.submitBtn.querySelector(".submit-loader");
    this.submitBtn.disabled = true;
    submitText.style.display = "none";
    submitLoader.style.display = "flex";

    // Collect form data
    const formData = new FormData(this.form);
    const quoteData = {
      timestamp: new Date().toISOString(),
      status: "pending",
      reference: this.generateReference(),
      data: {},
    };

    formData.forEach((value, key) => {
      quoteData.data[key] = value;
    });

    try {
      // Simulate API delay
      await this.delay(1500);

      // Save to localStorage
      this.saveQuoteRequest(quoteData);

      // Show success modal
      this.showSuccessModal(quoteData.reference);

      // Clear form and saved data
      this.form.reset();
      localStorage.removeItem("requestQuoteFormData");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("There was an error submitting your request. Please try again.");
    } finally {
      this.submitBtn.disabled = false;
      submitText.style.display = "block";
      submitLoader.style.display = "none";
    }
  }

  //? get quotes (LS) -> parse -> push it to the quotes -> set 
  saveQuoteRequest(quoteData) {
    let quotes = localStorage.getItem("quoteRequests");
    quotes = quotes ? JSON.parse(quotes) : [];

    // Add new quote
    quotes.push(quoteData);

    // Save back to localStorage
    localStorage.setItem("quoteRequests", JSON.stringify(quotes));

    console.log("Quote request saved:", quoteData);
  }

  generateReference() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");

    return `QR-${year}${month}${day}-${random}`;
  }

  showSuccessModal(reference) {
    const modal = document.getElementById("successModal");
    const referenceNumber = document.getElementById("referenceNumber");

    referenceNumber.textContent = reference;
    modal.style.display = "flex";

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Close success modal
function closeSuccessModal() {
  const modal = document.getElementById("successModal");
  modal.style.display = "none";

  // Optionally redirect
  // window.location.href = '/';
}

// Initialize form
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    new RequestQuoteForm();
  });
} else {
  new RequestQuoteForm();
}

// Debug: View all stored quotes (remove in production)
console.log("Stored Quote Requests:", localStorage.getItem("quoteRequests"));

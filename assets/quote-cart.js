class QuoteCart {
  constructor() {
    this.initEventListeners();
    this.debounceTimer = null;
  }

  initEventListeners() {
    // Quantity buttons
    document.querySelectorAll(".qty-minus").forEach((btn) => {
      btn.addEventListener("click", (e) => this.updateQuantity(e, -1));
    });

    document.querySelectorAll(".qty-plus").forEach((btn) => {
      btn.addEventListener("click", (e) => this.updateQuantity(e, 1));
    });

    // Quantity input direct change
    document.querySelectorAll(".qty-input").forEach((input) => {
      input.addEventListener("change", (e) => this.setQuantity(e));
    });

    // Remove item
    document.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => this.removeItem(e));
    });

    // Notes textarea
    document.querySelectorAll(".item-notes-input").forEach((textarea) => {
      textarea.addEventListener("input", (e) => this.updateNotes(e));
    });
  }

  async updateQuantity(e, change) {
    const button = e.currentTarget;
    const line = button.dataset.line;
    const card = button.closest(".cart-item-card");
    const input = card.querySelector(".qty-input");
    const currentQty = parseInt(input.value);
    const newQty = currentQty + change;

    if (newQty < 1) return;

    await this.changeCartQuantity(line, newQty, card);
  }

  async setQuantity(e) {
    const input = e.currentTarget;
    const line = input.dataset.line;
    const card = input.closest(".cart-item-card");
    const newQty = parseInt(input.value);

    if (newQty < 1) {
      input.value = 1;
      return;
    }

    await this.changeCartQuantity(line, newQty, card);
  }

  async changeCartQuantity(line, quantity, card) {
    card.classList.add("updating");

    try {
      const response = await fetch("/cart/change.js", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          line: line,
          quantity: quantity,
        }),
      });

      if (!response.ok) throw new Error("Failed to update quantity");

      const cart = await response.json();

      // Update input value
      const input = card.querySelector(".qty-input");
      input.value = quantity;

      // Update cart count and refresh shipping bar
      this.updateCartCount(cart.item_count);
      this.updateShippingProgress(cart.total_price);
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert("Failed to update quantity. Please try again.");
    } finally {
      card.classList.remove("updating");
    }
  }

  async removeItem(e) {
    const button = e.currentTarget;
    const line = button.dataset.line;
    const card = button.closest(".cart-item-card");

    if (!confirm("Remove this item from your quote?")) return;

    card.classList.add("updating");

    try {
      const response = await fetch("/cart/change.js", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          line: line,
          quantity: 0,
        }),
      });

      if (!response.ok) throw new Error("Failed to remove item");

      const cart = await response.json();

      // Remove card
      card.remove();

      // Update cart count
      this.updateCartCount(cart.item_count);

      // If cart is empty, reload page to show empty state
      if (cart.item_count === 0) {
        location.reload();
      } else {
        // Update shipping progress
        this.updateShippingProgress(cart.total_price);
      }
    } catch (error) {
      console.error("Error removing item:", error);
      alert("Failed to remove item. Please try again.");
      card.classList.remove("updating");
    }
  }

  updateNotes(e) {
    const textarea = e.currentTarget;
    const key = textarea.dataset.key;
    const notes = textarea.value;

    // Debounce to avoid too many requests
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.saveNotes(key, notes);
    }, 500);
  }

  async saveNotes(key, notes) {
    try {
      const response = await fetch("/cart/update.js", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          attributes: {
            [key]: notes,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to save notes");

      console.log("Notes saved for:", key);
    } catch (error) {
      console.error("Error saving notes:", error);
    }
  }

  updateCartCount(count) {
    // Update cart badge in header
    const cartBadge = document.querySelector(".cart-count-badge");
    if (cartBadge) {
      cartBadge.textContent = count;
      if (count === 0) {
        cartBadge.style.display = "none";
      }
    }
  }

  updateShippingProgress(totalPrice) {
    const threshold = 10000; // $100 in cents
    const remaining = threshold - totalPrice;
    const progressPercent = Math.min((totalPrice / threshold) * 100, 100);

    // Update progress bar
    const progressFill = document.querySelector(".shipping-progress-fill");
    if (progressFill) {
      progressFill.style.width = `${progressPercent}%`;
    }

    // Update text
    const badge = document.querySelector(".shipping-badge");
    const message = document.querySelector(".shipping-message");

    if (badge && message) {
      if (remaining > 0) {
        badge.textContent = "FREE SHIPPING";
        badge.classList.remove("success");
        message.textContent = `Add $${(remaining / 100).toFixed(2)} more`;
        message.classList.remove("success");
      } else {
        badge.textContent = "✓ FREE SHIPPING";
        badge.classList.add("success");
        message.textContent = "You've unlocked free shipping!";
        message.classList.add("success");
      }
    }

    // Update summary total
    const summaryValue = document.querySelector(
      ".summary-row.total .summary-value",
    );
    if (summaryValue) {
      summaryValue.textContent = `$${(totalPrice / 100).toFixed(2)}`;
    }

    // Update items total
    const itemsValue = document.querySelectorAll(".summary-value")[0];
    if (itemsValue) {
      itemsValue.textContent = `$${(totalPrice / 100).toFixed(2)}`;
    }
  }
}

// Initialize on DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    new QuoteCart();
  });
} else {
  new QuoteCart();
}

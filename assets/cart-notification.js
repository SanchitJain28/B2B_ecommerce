class CartNotification extends HTMLElement {
  constructor() {
    super();

    this.notification = document.getElementById("cart-notification");
    this.header = document.querySelector("sticky-header");
    this.onBodyClick = this.handleBodyClick.bind(this);
    this.closeTimeout = null;

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.notification.addEventListener("keyup", (evt) => {
      if (evt.code === "Escape") this.close();
    });

    this.querySelectorAll(
      ".cart-notification__close, .cart-notification__continue",
    ).forEach((btn) => {
      btn.addEventListener("click", this.close.bind(this));
    });
  }

  open() {
    this.clearCloseTimeout();

    this.notification.classList.add("active");

    this.notification.addEventListener(
      "transitionend",
      () => {
        this.notification.focus();
        trapFocus(this.notification);
      },
      { once: true },
    );

    document.body.addEventListener("click", this.onBodyClick);

    this.closeTimeout = setTimeout(() => this.close(), 8000);
  }

  close() {
    this.clearCloseTimeout();
    this.notification.classList.remove("active");
    document.body.removeEventListener("click", this.onBodyClick);

    if (typeof removeTrapFocus === "function") {
      removeTrapFocus(this.activeElement);
    }
  }

  clearCloseTimeout() {
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = null;
    }
  }

  renderContents(parsedState) {
    this.cartItemKey = parsedState.key;

    this.getSectionsToRender().forEach((section) => {
      const element = document.getElementById(section.id);
      if (element && parsedState.sections[section.id]) {
        element.innerHTML = this.getSectionInnerHTML(
          parsedState.sections[section.id],
          section.selector,
        );
      }
    });

    this.updateQuoteCartButton(parsedState);

    if (this.header) this.header.reveal();
    this.open();
  }

  getSectionsToRender() {
    return [
      {
        id: "cart-notification-product",
        selector: `[id="cart-notification-product-${this.cartItemKey}"]`,
      },
      {
        id: "cart-icon-bubble",
      },
    ];
  }

  getSectionInnerHTML(html, selector = ".shopify-section") {
    return (
      new DOMParser().parseFromString(html, "text/html").querySelector(selector)
        ?.innerHTML || ""
    );
  }

  updateQuoteCartButton(parsedState) {
    const button = document.getElementById("cart-notification-button");
    if (!button) return;

    const itemCount = parsedState.item_count || 0;
    const buttonText =
      itemCount === 1
        ? "View Quote Cart (1 item)"
        : `View Quote Cart (${itemCount} items)`;

    button.textContent = buttonText;
  }

  handleBodyClick(evt) {
    const target = evt.target;
    if (target !== this.notification && !target.closest("cart-notification")) {
      const disclosure = target.closest("details-disclosure, header-menu");
      this.activeElement = disclosure
        ? disclosure.querySelector("summary")
        : null;
      this.close();
    }
  }

  setActiveElement(element) {
    this.activeElement = element;
  }
}

customElements.define("cart-notification", CartNotification);

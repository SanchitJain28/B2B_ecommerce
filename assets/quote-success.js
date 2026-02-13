document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "latest_quote_submission";

  // 1. Retrieve Data
  const rawData = localStorage.getItem(STORAGE_KEY);

  // If no data found (user just typed url), redirect home
  if (!rawData) {
    console.warn("No quote data found. Redirecting...");
    // window.location.href = "/"; // Uncomment this for production
    // For demo, we will insert dummy data so you can see the design
    populatePage(mockData());
    return;
  }

  const quoteData = JSON.parse(rawData);
  populatePage(quoteData);

  // 2. Attach Print Functionality
  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });
});

function populatePage(data) {
  // Safe helper
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || "N/A";
  };

  // Header
  set("conf-name", data.contactName);
  set("conf-id", data.quoteId || "Q-PENDING");

  // Summary Grid
  set("conf-email", data.email);
  set("conf-industry", capitalize(data.industry));
  set("conf-count", `${data.itemCount} Items`);

  // Date formatting
  const dateStr = data.submittedAt
    ? new Date(data.submittedAt).toLocaleDateString()
    : new Date().toLocaleDateString();
  set("conf-date", dateStr);

  // Requirements
  set(
    "conf-reqs",
    data.specialRequirements || "No special requirements noted.",
  );
}

function capitalize(str) {
  if (!str) return "-";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Fallback data for testing if you view page directly without submitting form
function mockData() {
  return {
    quoteId: "Q-DEMO-99",
    contactName: "Portfolio Visitor",
    email: "visitor@example.com",
    industry: "Manufacturing",
    itemCount: 4,
    submittedAt: new Date(),
    specialRequirements: "Looking for bulk pricing on the VFD drives.",
  };
}

const BASE_URL = "https://api.frankfurter.app/latest";

// Supported currencies with their country codes
const supportedCurrencies = {
  "USD": "US", "EUR": "EU", "GBP": "GB", "INR": "IN",
  "JPY": "JP", "AUD": "AU", "CAD": "CA", "HUF": "HU"
};

// Cache DOM elements
const elements = {
  dropdowns: document.querySelectorAll(".dropdown select"),
  btn: document.querySelector("form button"),
  fromCurr: document.querySelector(".from select"),
  toCurr: document.querySelector(".to select"),
  msg: document.querySelector(".msg"),
  amountInput: document.querySelector(".amount input")
};

// Initialize dropdowns with supported currencies
function initializeDropdowns() {
  elements.dropdowns.forEach(select => {
    select.innerHTML = Object.keys(supportedCurrencies)
      .map(currCode => {
        const selected = (select.name === "from" && currCode === "USD") || 
                        (select.name === "to" && currCode === "INR") 
                        ? 'selected' : '';
        return `<option value="${currCode}" ${selected}>${currCode}</option>`;
      })
      .join('');

    select.addEventListener("change", updateFlag);
  });
}

// Update flag image
function updateFlag(event) {
  const select = event?.target || elements.fromCurr;
  const currCode = select.value;
  const img = select.parentElement.querySelector("img");
  img.src = `https://flagsapi.com/${supportedCurrencies[currCode]}/flat/64.png`;
}

// Convert currencies when button is clicked
async function convertCurrency() {
  const amount = Math.max(1, parseFloat(elements.amountInput.value) || 1);
  elements.amountInput.value = amount;

  // Same currency case
  if (elements.fromCurr.value === elements.toCurr.value) {
    elements.msg.textContent = `${amount} ${elements.fromCurr.value} = ${amount} ${elements.toCurr.value}`;
    return;
  }

  try {
    const response = await fetch(`${BASE_URL}?from=${elements.fromCurr.value}&to=${elements.toCurr.value}`);
    if (!response.ok) throw new Error('API request failed');
    
    const data = await response.json();
    const rate = data.rates[elements.toCurr.value];
    const result = (amount * rate).toFixed(2);
    
    elements.msg.textContent = `${amount} ${elements.fromCurr.value} = ${result} ${elements.toCurr.value}`;
  } catch (error) {
    elements.msg.textContent = "Failed to get exchange rate. Please try again.";
    console.error("Conversion error:", error);
  }
}

// Initialize the converter
function initConverter() {
  initializeDropdowns();
  updateFlag({}); // Set initial flags
  elements.btn.addEventListener("click", (e) => {
    e.preventDefault();
    convertCurrency();
  });
}

// Start the converter when DOM is loaded
document.addEventListener("DOMContentLoaded", initConverter);
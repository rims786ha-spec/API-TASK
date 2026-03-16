const fromInput = document.getElementById("fromCountry");
const toInput   = document.getElementById("toCountry");
const fromFlag  = document.getElementById("fromFlag");
const toFlag    = document.getElementById("toFlag");
const result    = document.getElementById("result");
const bgOverlay = document.getElementById("bgOverlay");

// Expanded country list (lowercase keys)
const countries = {
  "india":              { currency: "INR", flag: "IN",  symbol: "₹",   note: "https://images.unsplash.com/photo-1588516903722-3fe6f0b814db?w=1600" },
  "united states":      { currency: "USD", flag: "US",  symbol: "$",   note: "https://images.unsplash.com/photo-1555008872-7d0a3a48a1c9?w=1600" },
  "united kingdom":     { currency: "GBP", flag: "GB",  symbol: "£",   note: "https://images.unsplash.com/photo-1555766496-7c7b5a0d176a?w=1600" },
  "japan":              { currency: "JPY", flag: "JP",  symbol: "¥",   note: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=1600" },
  "australia":          { currency: "AUD", flag: "AU",  symbol: "A$",  note: "https://images.unsplash.com/photo-1523482580672-f109ba8f9c2b?w=1600" },
  "canada":             { currency: "CAD", flag: "CA",  symbol: "C$",  note: "https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=1600" },
  "germany":            { currency: "EUR", flag: "DE",  symbol: "€",   note: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1600" },
  "france":             { currency: "EUR", flag: "FR",  symbol: "€",   note: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600" },
  "italy":              { currency: "EUR", flag: "IT",  symbol: "€",   note: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=1600" },
  "china":              { currency: "CNY", flag: "CN",  symbol: "¥",   note: "https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=1600" },
  "singapore":          { currency: "SGD", flag: "SG",  symbol: "S$",  note: "https://images.unsplash.com/photo-1525625293385-3f8f99389edd?w=1600" },
  "switzerland":        { currency: "CHF", flag: "CH",  symbol: "CHF", note: "https://images.unsplash.com/photo-1525154182568-34821324ed05?w=1600" },
  "south korea":        { currency: "KRW", flag: "KR",  symbol: "₩",   note: "https://images.unsplash.com/photo-1542854276-370d178d3c30?w=1600" },
  "brazil":             { currency: "BRL", flag: "BR",  symbol: "R$",  note: "https://images.unsplash.com/photo-1555529669-e8a1c1f13500?w=1600" },
  "russia":             { currency: "RUB", flag: "RU",  symbol: "₽",   note: "https://images.unsplash.com/photo-1563460718592-6c3e8f85d8d4?w=1600" },
  // Add more countries here...
};

// Live flag update
function updateFlag(input, flagElement) {
  const name = input.value.trim().toLowerCase();
  if (countries[name]) {
    flagElement.src = `https://flagsapi.com/${countries[name].flag}/flat/64.png`;
    flagElement.style.opacity = "1";
  } else {
    flagElement.src = "https://flagsapi.com/XX/flat/64.png";
    flagElement.style.opacity = "0.5";
  }
}

fromInput.addEventListener("input", () => updateFlag(fromInput, fromFlag));
toInput.addEventListener("input",   () => updateFlag(toInput,   toFlag));

// Enter key support
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") convertCurrency();
});

async function convertCurrency() {
  const amountStr = document.getElementById("amount").value.trim();
  const fromName  = fromInput.value.trim().toLowerCase();
  const toName    = toInput.value.trim().toLowerCase();

  if (!amountStr || isNaN(amountStr) || Number(amountStr) <= 0) {
    result.innerText = "Please enter a valid positive amount";
    return;
  }

  if (!countries[fromName] || !countries[toName]) {
    result.innerText = "Country not found – check spelling";
    return;
  }

  const amount = Number(amountStr);
  const fromCur = countries[fromName].currency;
  const toCur   = countries[toName].currency;

  result.innerText = "Converting...";

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${fromCur}`);
    if (!res.ok) throw new Error("API error");
    const data = await res.json();

    if (!data.rates?.[toCur]) throw new Error("Rate not available");

    const rate = data.rates[toCur];
    const converted = (amount * rate).toFixed(2);

    result.innerHTML = `${amount} ${fromCur} ≈ <strong> ${countries[toName].symbol}${converted} ${toCur}</strong>`;

    // Background = to country image
    bgOverlay.style.backgroundImage = `url('${countries[toName].note}')`;
    bgOverlay.style.opacity = "0.22"; // slight increase for visibility

    // Rain both symbols
    startRain(countries[fromName].symbol, countries[toName].symbol);

  } catch (err) {
    console.error(err);
    result.innerText = "Sorry, conversion failed. Try again later.";
  }
}

function startRain(sym1, sym2) {
  // Remove old rain
  document.querySelectorAll(".symbolRain").forEach(el => el.remove());

  const count = 220; // more drops for better effect

  for (let i = 0; i < count; i++) {
    const span = document.createElement("span");
    span.className = "symbolRain";

    span.textContent = Math.random() > 0.5 ? sym1 : sym2;

    span.style.left = Math.random() * 100 + "vw";
    span.style.fontSize = (28 + Math.random() * 70) + "px";
    span.style.color = `hsl(${Math.random() * 360}, 100%, 90%)`;
    span.style.opacity = 0.6 + Math.random() * 0.4;
    span.style.animationDuration = (5 + Math.random() * 7) + "s";
    span.style.animationDelay = Math.random() * 3 + "s";

    document.body.appendChild(span);

    setTimeout(() => span.remove(), 14000);
  }
}
import { QUOTES } from "./data.js";

let quoteIndex = 0;
let quoteTimer = null;
let quotePaused = false;
const QUOTE_INTERVAL = 3000;
const QUOTE_FADE = 350;

export function renderQuote() {
  const textEl = document.getElementById("quote-text");
  const authorEl = document.getElementById("quote-author");
  if (!textEl || !authorEl) return;
  const quote = QUOTES[quoteIndex];
  if (!quote) return;

  textEl.style.opacity = "0";
  authorEl.style.opacity = "0";
  setTimeout(() => {
    textEl.textContent = `"${quote.text}"`;
    authorEl.textContent = quote.author;
    textEl.style.opacity = "1";
    authorEl.style.opacity = "1";
  }, QUOTE_FADE);
}

export function advanceQuote() {
  if (quotePaused) return;
  quoteIndex = (quoteIndex + 1) % QUOTES.length;
  renderQuote();
}

export function startQuotes() {
  const cardEl = document.getElementById("quote-card");
  if (!cardEl) return;
  renderQuote();
  if (quoteTimer) clearInterval(quoteTimer);
  quoteTimer = setInterval(advanceQuote, QUOTE_INTERVAL);

  cardEl.addEventListener("mouseenter", () => {
    quotePaused = true;
  });
  cardEl.addEventListener("mouseleave", () => {
    quotePaused = false;
  });
}

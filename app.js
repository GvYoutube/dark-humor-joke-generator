const jokes = {
  absurd: {
    life: [
      "My life is like a loading screen. There is a lot of waiting, unclear progress, and I am fairly sure the final level is just another menu.",
      "I tried to plan my future, but it kept saying I needed to update the terms and conditions.",
      "Life is like a group chat: awkward, loud, and somehow everyone has already seen the notification."
    ],
    work: [
      "My job has the same retirement plan as a vending machine: occasionally it gives something back if you shake it hard enough.",
      "Every meeting starts with a slide saying, “Let’s align.” We align for 45 minutes, and then disconnect in silence.",
      "I submitted a productivity report proving I was busy. It was the busiest report in the whole department."
    ],
    relationships: [
      "We communicate in complete honesty now. Mostly because neither of us remembers the password to the old group chat.",
      "My relationship has reached the next stage: we send each other grocery lists and emotionally charged weather updates.",
      "I asked for a sign. My partner left a shopping list on the fridge."
    ],
    technology: [
      "My cloud storage is mostly full of photographs of mistakes I have not emotionally processed.",
      "The password reset email said I would be notified of suspicious activity. It is 2026; the whole account is suspicious.",
      "I taught my smart speaker to ignore me. It was already ahead of the training curve."
    ],
    afterlife: [
      "Heaven’s help desk has a 36-month hold time. Hell has one of those satisfying immediate callback options.",
      "I found eternal rest. Unfortunately, it is in the waiting room.",
      "The afterlife is just Wi-Fi with no terms. You are finally connected, but no one has the password."
    ]
  },
  macabre: {
    life: [
      "Life is short, so I stopped saving anything for later. The graveyard has terrible storage units.",
      "I am living one day at a time. The previous management had very poor boundaries.",
      "I made a bucket list, but the bucket may have to serve as the container."
    ],
    work: [
      "Our company slogan is “People are our greatest asset.” HR keeps transferring the rest of us to the liabilities column.",
      "The team called it a “lean organization.” The morgue was more selective about headcount.",
      "I asked for a life-changing career opportunity. They offered me an open office."
    ],
    relationships: [
      "My ex left a small piece of themselves in my life. It was mostly a Venmo request.",
      "We broke up respectfully. We agreed to haunt each other with plausible deniability.",
      "True love is finding someone who can tolerate you until the estate executor arrives."
    ],
    technology: [
      "My laptop has entered the afterlife. It still asks me to accept the terms.",
      "Big Tech knows everything about me except why I am still opening the app.",
      "The computer asked to remember this device. I told it we all had a short time left."
    ],
    afterlife: [
      "I want a small, tasteful gravestone. The Wi-Fi password is too long to carve.",
      "The grim reaper has terrible bedside manner, but excellent follow-through.",
      "Heaven is peaceful. Hell is peaceful too. The difference is which one has the never-ending notification."
    ]
  },
  playful: {
    life: [
      "I have survived every terrible decision so far, mostly because I make a habit of calling them plot development.",
      "My comfort zone is gone. It was evicted for unpaid optimism.",
      "I am doing great, financially speaking. I can name every person I owe."
    ],
    work: [
      "I am not underqualified. I am simply overprepared for the exit interview.",
      "My office chair and I have a long-term arrangement: it supports me, and I pretend it is ergonomic.",
      "The deadline was aggressive. It arrived wearing a baseball bat and a calendar invite."
    ],
    relationships: [
      "My type is emotionally unavailable. It is easier to blame someone far away.",
      "We are taking things one day at a time, but only because the monthly subscription has been paused.",
      "My relationship status is “it’s complicated,” but the spreadsheet has several tabs."
    ],
    technology: [
      "My phone battery and I share one important trait: neither of us lasts the full day.",
      "I named my computer Hope. It crashes every time I ask it to run without an update.",
      "The algorithm knows me better than I do, which is impressive given how little I want to know."
    ],
    afterlife: [
      "I am not afraid of ghosts. I am afraid of the ghost haunting my email inbox.",
      "When I die, I want to become a legend. Or at least an efficient archive.",
      "The afterlife is probably just one more place to leave a three-star review."
    ]
  }
};

const jokeText = document.querySelector("#joke-text");
const jokeMeta = document.querySelector("#joke-meta");
const toneOptions = document.querySelector("#tone-options");
const topicSelect = document.querySelector("#topic-select");
const generateButton = document.querySelector("#generate-button");
const copyButton = document.querySelector("#copy-button");
const historyToggle = document.querySelector("#history-toggle");
const historyClose = document.querySelector("#history-close");
const historyPanel = document.querySelector("#history-panel");
const backdrop = document.querySelector("#backdrop");
const historyList = document.querySelector("#history-list");
const clearHistory = document.querySelector("#clear-history");
const toast = document.querySelector("#toast");

let currentTone = "absurd";
let currentJoke = jokeText.textContent.replaceAll("“", "").replaceAll("”", "");
let history = JSON.parse(localStorage.getItem("grimly-history") || "[]");

function savePreferences() {
  localStorage.setItem("grimly-preferences", JSON.stringify({
    tone: currentTone,
    topic: topicSelect.value
  }));
}

function restorePreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem("grimly-preferences") || "{}");
    if (saved.tone && jokes[saved.tone]) {
      currentTone = saved.tone;
      toneOptions.querySelectorAll(".option").forEach((button) => {
        const active = button.dataset.value === currentTone;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }
    if (saved.topic && [...topicSelect.options].some((option) => option.value === saved.topic)) {
      topicSelect.value = saved.topic;
    }
  } catch {
    localStorage.removeItem("grimly-preferences");
  }
}

function generateJoke() {
  let topic = topicSelect.value;
  if (topic === "random") {
    const topics = Object.keys(jokes[currentTone]);
    topic = topics[Math.floor(Math.random() * topics.length)];
  }

  const options = jokes[currentTone][topic];
  let joke = options[Math.floor(Math.random() * options.length)];
  if (options.length > 1) {
    let attempts = 0;
    while (joke === currentJoke && attempts < 8) {
      joke = options[Math.floor(Math.random() * options.length)];
      attempts += 1;
    }
  }

  currentJoke = joke;
  jokeText.animate(
    [
      { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: 260, easing: "ease-out" }
  );
  jokeText.textContent = `“${joke}”`;
  jokeMeta.textContent = `${currentTone.toUpperCase()} • ${topic.toUpperCase()}`;

  history = [{ joke, tone: currentTone, topic }, ...history.filter((item) => item.joke !== joke)].slice(0, 12);
  localStorage.setItem("grimly-history", JSON.stringify(history));
  renderHistory();
  savePreferences();
}

toneOptions.addEventListener("click", (event) => {
  const button = event.target.closest(".option");
  if (!button) return;

  currentTone = button.dataset.value;
  toneOptions.querySelectorAll(".option").forEach((option) => {
    const active = option === button;
    option.classList.toggle("active", active);
    option.setAttribute("aria-pressed", String(active));
  });
  savePreferences();
});

topicSelect.addEventListener("change", savePreferences);
generateButton.addEventListener("click", generateJoke);

copyButton.addEventListener("click", async () => {
  const text = jokeText.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1800);
});

function openHistory() {
  historyPanel.classList.add("open");
  backdrop.classList.add("open");
  historyPanel.setAttribute("aria-hidden", "false");
  historyToggle.setAttribute("aria-expanded", "true");
  historyClose.focus();
}

function closeHistory() {
  historyPanel.classList.remove("open");
  backdrop.classList.remove("open");
  historyPanel.setAttribute("aria-hidden", "true");
  historyToggle.setAttribute("aria-expanded", "false");
  historyToggle.focus();
}

function renderHistory() {
  if (!history.length) {
    historyList.innerHTML = '<p class="history-item">No jokes yet. Generate one to begin.</p>';
    return;
  }
  historyList.innerHTML = history.map((item) =>
    `<p class="history-item"><span>${item.tone} • ${item.topic}</span>“${item.joke}”</p>`
  ).join("");
}

historyToggle.addEventListener("click", openHistory);
historyClose.addEventListener("click", closeHistory);
backdrop.addEventListener("click", closeHistory);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && historyPanel.classList.contains("open")) closeHistory();
});

clearHistory.addEventListener("click", () => {
  history = [];
  localStorage.removeItem("grimly-history");
  renderHistory();
});

restorePreferences();
try {
  history = JSON.parse(localStorage.getItem("grimly-history") || "[]");
} catch {
  localStorage.removeItem("grimly-history");
  history = [];
}
renderHistory();

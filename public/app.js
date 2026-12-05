
const chat = document.getElementById("chatMessages");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const solutionBtn = document.getElementById("solutionBtn");
const newRunBtn = document.getElementById("newRun");

let sessionToken = null;
let turn = 0;
let hintsUsed = 0;
let clarificationsUsed = 0;
let finished = false;
let waiting = false;

function addMessage(text, type) {
  const message = document.createElement("div");
  message.className = `message ${type}`;

  const name = document.createElement("div");
  name.className = "message-name";
  name.textContent = type === "tutor" ? "MENTORA" : "YOU";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  message.append(name, bubble);
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function updateCounters() {
  document.getElementById("turnCount").textContent = `${turn} / 3`;
  document.getElementById("hintCount").textContent = `${hintsUsed} / 2`;
  document.getElementById("clarificationCount").textContent =
    `${clarificationsUsed} / 1`;
}

function updateFromResponse(result) {
  if (result.sessionToken) {
    sessionToken = result.sessionToken;
  }

  if (result.stats) {
    turn = result.stats.turns;
    hintsUsed = result.stats.hintsUsed;
    clarificationsUsed = result.stats.clarificationsUsed;
  }

  updateCounters();
}

function finishSession(result) {
  if (finished) return;

  document.getElementById("understandingLabel").textContent =
    result.understandingLabel || "Getting Started";

  document.getElementById("evidence").textContent =
    result.evidence || "Your learning session has ended.";

  document.getElementById("nextStep").textContent =
    result.nextStep || "Practise tracing Binary Search again.";

  document.getElementById("summary").classList.remove("hidden");

  finished = true;
  waiting = false;

  input.disabled = true;
  sendBtn.disabled = true;
  solutionBtn.disabled = true;

  document.getElementById("turnMessage").textContent =
    "Session completed. Start a new run to practise again.";
}

async function submitAnswer(message, showSolution = false) {
  if (finished || waiting) return;
  if (!showSolution && !message.trim()) return;

  waiting = true;
  sendBtn.disabled = true;
  solutionBtn.disabled = true;

  if (!showSolution) {
    addMessage(message, "learner");
    input.value = "";

    document.getElementById("turnMessage").textContent =
      "MENTORA is thinking...";
  } else {
    addMessage("Show Solution", "learner");
  }

  try {
    const response = await fetch("/api/tutor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        sessionToken,
        message,
        showSolution
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "AI request failed.");
    }

    updateFromResponse(result);

    if (result.message) {
      addMessage(result.message, "tutor");
    }

    if (
      result.action === "summary" ||
      result.action === "solution"
    ) {
      finishSession(result);
      return;
    }

    waiting = false;

    sendBtn.disabled = false;
    solutionBtn.disabled = false;

    document.getElementById("turnMessage").textContent =
      `${Math.max(0, 3 - turn)} learner turns remaining.`;

  } catch (error) {
    addMessage(error.message, "tutor");

    waiting = false;
    sendBtn.disabled = false;
    solutionBtn.disabled = false;

    document.getElementById("turnMessage").textContent =
      "Request failed. Please retry.";
  }
}

sendBtn.addEventListener("click", () => {
  submitAnswer(input.value);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendBtn.click();
  }
});

solutionBtn.addEventListener("click", () => {
  submitAnswer("", true);
});

newRunBtn.addEventListener("click", () => {
  sessionToken = null;

  turn = 0;
  hintsUsed = 0;
  clarificationsUsed = 0;
  finished = false;
  waiting = false;

  chat.innerHTML = "";

  addMessage(
    "Welcome back! Let's practise Binary Search again. Explain how you would find 31 in the sorted array.",
    "tutor"
  );

  input.disabled = false;
  sendBtn.disabled = false;
  solutionBtn.disabled = false;

  document.getElementById("summary").classList.add("hidden");

  document.getElementById("turnMessage").textContent =
    "Your first attempt starts here.";

  updateCounters();
});

addMessage(
  "Welcome to MENTORA! Let's practise Binary Search. How would you find 31 in the sorted array?",
  "tutor"
);

updateCounters();

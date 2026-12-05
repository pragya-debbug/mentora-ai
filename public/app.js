const chat = document.getElementById("chatMessages");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const solutionBtn = document.getElementById("solutionBtn");
const newRunBtn = document.getElementById("newRun");
const headerNewRunBtn = document.getElementById("headerNewRun");
const turnMessage = document.getElementById("turnMessage");
const summaryEl = document.getElementById("summary");

const WELCOME_MESSAGE =
  "Welcome to MENTORA! Let's practise Binary Search together.\n\nWalk through the complete trace to find 31 in the sorted array (initial low/high, each mid index and value, how the boundaries update, and the final index).";

const RESET_WELCOME_MESSAGE =
  "Welcome back! Let's practise Binary Search again. Share your complete step-by-step trace to find 31 and state its final index.";

const ACTION_BADGES = {
  hint1: { label: "Hint 1 of 2", variant: "hint" },
  hint2: { label: "Hint 2 of 2", variant: "hint" },
  clarification: { label: "Clarification", variant: "clarification" },
  redirect: { label: "Redirect", variant: "redirect" },
  solution: { label: "Reference Solution", variant: "solution" },
  summary: { label: "Complete", variant: "summary" }
};

let sessionToken = null;
let turn = 0;
let hintsUsed = 0;
let clarificationsUsed = 0;
let finished = false;
let waiting = false;

function addMessage(text, type, badge = null) {
  const message = document.createElement("div");
  message.className = `message ${type}`;
  if (type === "error") {
    message.setAttribute("role", "alert");
  }

  const header = document.createElement("div");
  header.className = "message-meta";

  const name = document.createElement("div");
  name.className = "message-name";
  name.textContent = type === "learner" ? "YOU" : "MENTORA";
  header.appendChild(name);

  if (badge && badge.label) {
    const tag = document.createElement("span");
    tag.className = `message-badge message-badge--${badge.variant}`;
    tag.textContent = badge.label;
    header.appendChild(tag);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  message.append(header, bubble);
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

function setControlsBusy(isBusy) {
  waiting = isBusy;
  sendBtn.disabled = isBusy || finished;
  solutionBtn.disabled = isBusy || finished;
  sendBtn.setAttribute("aria-busy", String(isBusy));
}

function finishSession(result) {
  if (finished) return;

  document.getElementById("understandingLabel").textContent =
    result.understandingLabel || "Getting Started";

  document.getElementById("evidence").textContent =
    result.evidence || "Your learning session has ended.";

  document.getElementById("nextStep").textContent =
    result.nextStep ||
    "Practise tracing or implementing Binary Search in your preferred language.";

  summaryEl.classList.remove("hidden");

  finished = true;
  setControlsBusy(false);
  input.disabled = true;

  turnMessage.textContent =
    "Session completed. Start a new run to practise again.";
}

function resetRun(greeting = RESET_WELCOME_MESSAGE) {
  sessionToken = null;
  turn = 0;
  hintsUsed = 0;
  clarificationsUsed = 0;
  finished = false;
  waiting = false;

  chat.innerHTML = "";
  addMessage(greeting, "tutor");

  input.value = "";
  input.disabled = false;
  setControlsBusy(false);

  summaryEl.classList.add("hidden");
  turnMessage.textContent = "Your first attempt starts here.";

  updateCounters();
  input.focus();
}

async function parseJsonSafe(response) {
  const raw = await response.text();
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function submitAnswer(message, showSolution = false) {
  if (finished || waiting) return;
  if (!showSolution && !message.trim()) return;

  setControlsBusy(true);

  if (!showSolution) {
    addMessage(message, "learner");
    input.value = "";
    turnMessage.textContent = "MENTORA is thinking...";
  } else {
    addMessage("Show Solution", "learner");
    turnMessage.textContent = "Loading reference solution...";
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

    const result = await parseJsonSafe(response);

    if (!result) {
      throw new Error("The server returned an unexpected response. Please retry.");
    }

    if (!response.ok) {
      throw new Error(result.error || "AI request failed.");
    }

    updateFromResponse(result);

    if (result.message) {
      addMessage(result.message, "tutor", ACTION_BADGES[result.action] || null);
    }

    if (
      result.action === "summary" ||
      result.action === "solution"
    ) {
      finishSession(result);
      return;
    }

    setControlsBusy(false);

    const remaining = Math.max(0, 3 - turn);
    turnMessage.textContent =
      remaining === 1
        ? "1 learner turn remaining."
        : `${remaining} learner turns remaining.`;
  } catch (error) {
    addMessage(error.message, "error", { label: "Error", variant: "error" });

    setControlsBusy(false);
    turnMessage.textContent = "Request failed. Please retry or start a new run.";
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
  resetRun(RESET_WELCOME_MESSAGE);
});

headerNewRunBtn.addEventListener("click", () => {
  resetRun(RESET_WELCOME_MESSAGE);
});

addMessage(WELCOME_MESSAGE, "tutor");
updateCounters();

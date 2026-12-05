# MENTORA AI — Teach, Don't Tell

**An AI-powered learning companion that guides students through Binary Search reasoning instead of giving away direct answers.**

🌐 **Live Demo:** https://mentora-ai-beta.vercel.app/

## 💡 The Problem

Traditional AI tools often hand students complete answers immediately, encouraging answer-copying instead of independent reasoning. MENTORA AI solves this by enforcing a structured **"Teach, Don't Tell"** tutoring loop.

## 🏗️ Architecture & Technology Stack

- **Frontend:** Vanilla HTML, CSS, and JavaScript ([`public/index.html`](public/index.html), [`public/style.css`](public/style.css), [`public/app.js`](public/app.js)) — responsive layout with 0–8 array index indicators, WCAG AA contrast improvements, `:focus-visible` outlines, action badges (`Hint 1 of 2`, `Hint 2 of 2`, `Clarification`, `Redirect`, `Reference Solution`, `Complete`, `Error`), and `role="alert"` error announcements.
- **Backend:** Node.js and Express (`server.js`) exporting `app` for serverless deployment and listening locally when run directly.
- **AI Integration:** Google Gemini API (`@google/genai`) with structured JSON schema output (`responseSchema`), Concept Card grounding, and a 15-second request timeout.
- **Testing:** Node.js built-in test runner (`node:test`) in [`tests/tutor.test.js`](tests/tutor.test.js).
- **Deployment & VCS:** Vercel, Git, and GitHub.

## ✨ Features & PromptWars Challenge Rules

MENTORA guides learners through tracing **Binary Search** on the sorted zero-indexed array `[3, 8, 12, 17, 23, 31, 38, 42, 56]` for target `31`, grounded strictly in the Binary Search Concept Card:

- **Maximum 3 learner turns** per run (enforced server-side).
- **Maximum 2 progressive hints** (`Hint 1 of 2`, `Hint 2 of 2`) grounded in the Concept Card.
- **Maximum 1 neutral clarification** (a second clarification redirects without consuming a hint; a Turn 3 clarification answers neutrally and closes the run cleanly with the reference solution).
- **Learning outcome labels:**
  - **Demonstrated Understanding:** Complete trace and final index on the first attempt with 0 hints used.
  - **Developing:** Complete trace after receiving progressive hint(s).
  - **Getting Started:** Reference solution revealed after 3 unsuccessful attempts or via **Show Solution**.
- **On-demand Show Solution:** Immediately reveals the worked reference solution and ends the run.
- **Off-topic & prompt-injection handling:** Redirects off-topic or rule-override messages without revealing hints or protected instructions.
- **New Run:** Resets the session and UI at any time (via **New Run** in the chat header or **Start New Run** in the summary).
- **Actionable next step:** Concludes each run with a clear, language-agnostic next learning step.

## 🔐 Session Handling & Security Measures

- **Server-side secrets:** `GEMINI_API_KEY` and `SESSION_SECRET` remain strictly on the backend.
- **Signed session state:** Session counters (`turns`, `hintsUsed`, `clarificationsUsed`, `finished`, `history`, `sessionId`, `expiresAt`) are HMAC-SHA256 signed and verified with `crypto.timingSafeEqual`.
- **Turn preservation on AI errors:** Gemini API failures or timeouts return `503` without issuing an updated `sessionToken`, so failed requests never consume learner turns.
- **Prompt-injection & leak guards:** Deterministic pattern checks intercept instruction-override/exfiltration attempts, and a response sanitizer blocks accidental solution leaks (`index 5`, `array[5]`, `mid = 5`) inside hints or clarifications.
- **Input & HTTP hardening:** `20kb` JSON body limit, `2000`-character message limit, JSON parse error handler (`400`), `x-powered-by` disabled, and security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Content-Security-Policy`).

## ⚙️ Environment Variables

Create a `.env` file in the project root (excluded from Git via `.gitignore`):

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Yes | Google Gemini API key used by the backend. |
| `SESSION_SECRET` | Yes | Random secret string used to sign and verify HMAC session tokens. |
| `GEMINI_MODEL` | No | Gemini model ID (defaults to `gemini-2.5-flash-lite` if omitted). |
| `PORT` | No | Local HTTP port (defaults to `3000`). |

## 🚀 Local Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/pragya-debbug/mentora-ai.git
   cd mentora-ai
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure `.env`**
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   SESSION_SECRET=your_random_secret
   GEMINI_MODEL=gemini-2.5-flash-lite
   ```
4. **Start the application locally**
   ```bash
   npm start
   ```
   Open `http://localhost:3000`.

## 🧪 Automated Testing

Run the automated test suite with Node's built-in test runner:

```bash
npm test
```

The test suite ([`tests/tutor.test.js`](tests/tutor.test.js)) runs **11 automated backend tests** in-process against Express using a mocked AI evaluation function (no live Gemini API calls or real student data):

1. `/api/health` status, security headers, and static HTML serving.
2. First-attempt correct trace → `Demonstrated Understanding` and run completion (`409` afterward).
3. Incorrect attempt followed by correct trace → progressive `hint1` then `Developing`.
4. Three unsuccessful attempts → max 2 hints (`hint1`, `hint2`) and reference solution + `Getting Started` on Turn 3.
5. `showSolution: true` → immediate reference solution without calling AI.
6. Off-topic and prompt-injection redirection without revealing hints or bypassing rules.
7. Clarification rules: 1 allowed clarification, 2nd clarification redirects without consuming a hint, and Turn 3 clarification closes cleanly.
8. Solution-leak guard blocking leaked `index 5` / `array[5]` / `mid = 5` in hints and clarifications.
9. `New Run` starting a fresh session after a completed run.
10. Gemini API failures (`503`) not consuming learner turns.
11. Rejection of tampered, expired, malformed, and non-string tokens, malformed JSON bodies, and oversized messages (`> 2000` chars) without consuming turns.

## ☁️ Deploying to Vercel

1. Import the GitHub repository into Vercel (Express `app` is exported from `server.js` and static assets are served from `public/`).
2. Add the required environment variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY`
   - `SESSION_SECRET`
   - `GEMINI_MODEL` *(optional)*
3. Deploy and verify `/api/health` returns `{"status":"ok","app":"MENTORA"}`.

## ⚠️ Known Limitations

- **Stateless token replay:** Because session state is stored inside the signed `sessionToken` with no server-side revocation store, an earlier valid token can be replayed until its 2-hour expiry.
- **No per-IP rate limiting:** Express does not enforce per-IP request throttling in application code.
- **Manual/live checks outstanding:** Automated tests mock the AI evaluator; live end-to-end Gemini API calls, live browser viewport checks, and screen-reader testing remain to be run manually in a browser environment.

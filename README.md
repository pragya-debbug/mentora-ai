# MENTORA AI — Teach, Don't Tell

**An AI-powered learning companion that helps students understand concepts through guided practice rather than simply giving away answers.**


## 🌐 Live Demo

**Try MENTORA AI:** [Launch the Live Application](https://mentora-ai-beta.vercel.app/)

Experience AI-powered guided learning and discover how MENTORA helps students understand concepts instead of simply receiving answers.


## 💡 The Problem
Traditional AI tutors often reveal answers too quickly, encouraging passive learning instead of genuine understanding.

## 🚀 Our Solution
MENTORA AI uses guided, conversational tutoring to help learners think independently.

### ✨ Key Features
- AI-powered interactive tutoring
- Progressive hints instead of instant answers
- Maximum 3 learner turns per session
- Limited hints and clarification requests
- Reference solution when needed
- Learning outcome classification:
  - Demonstrated Understanding
  - Developing
  - Getting Started
- New Run functionality

## 🛠️ Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- AI: Google Gemini API
- Environment management: dotenv

## 🔐 Security
- API key stored server-side in environment variables
- `.env` excluded from Git
- No real student data required for the demo

## ▶️ Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/pragya-debbug/mentora-ai.git
   cd mentora-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```env
   GEMINI_API_KEY=your_api_key
   GEMINI_MODEL=your_supported_model
   PORT=3000
   ```

4. Start the server:
   ```bash
   node server.js
   ```

5. Open `http://localhost:3000`.

## 🌱 Our Vision
To make AI a learning partner that develops independent thinking, not a shortcut around it.

**MENTORA AI — Learn by thinking. Grow by understanding.**
# 🌋 Tiki Run - NPC Board2Code Hackathon

A logic-first, fully digital adaptation of the physical Tiki board game mechanics, built entirely from scratch in 24 hours for the **NPC Board2Code Hackathon**.

**Tiki Run** translates a complex, physical stacking game into a fast-paced, highly responsive digital experience. The game is fully automated with a custom, framework-agnostic JavaScript rule engine that accurately mirrors the physical board game mechanics.

---

## 🌟 Key Features

* **Flexible Matchmaking (Player Select):** Choose between a **2-Player duel** or a chaotic **4-Player royale** directly from the animated Lobby Screen.
* **Fully Responsive UI:** A premium, glassmorphism-inspired aesthetic that scales perfectly. The game board is built with dynamic flex-wrapping, ensuring **100% mobile compatibility** without breaking or relying on horizontal scrolling.
* **Intelligent Rule Engine:** Safely handles complex board mechanics such as clamping sub-stacks, exact vertical order preservation during moves, and in-place stack permutation.
* **Dynamic Turn History:** An auto-logging history console that tracks every move and permutation for complete game transparency.
* **Session Persistence & Reset:** Instantly reset to a fresh board or rotate player counts via the dedicated unmount/remount architecture using the *Change Players* utility.

---

## 🧠 The Architecture (Logic-First)

This project strictly adheres to a **Model-View-Controller (MVC)** framework to intelligently abstract the core board rules from the UI:

* **Model (`GameEngine.js`)**: Acting as the pure JavaScript brain, it validates the 1-3 move constraints, stacking logic, and non-linear scoring. No external game-logic or physics libraries were used.
* **Controller (`useGame.js`)**: A custom React Hook that acts as the translator, catching UI clicks and ensuring only valid active-player actions mutate the state tree. It isolates the `GameEngine` from React's render loop until a valid state mutation is confirmed.
* **View (`App.jsx` + `index.css`)**: A sleek, high-contrast UI overlaying modern web capabilities (CSS Grid, Flexbox wrapping, responsive layouts) on top of the raw JS engine. 

---

## 📜 How To Play (Rules & Mechanics)

**Objective**: Score the most points by maneuvering your Tikis to the top of the stacks and pushing them further down the board!

### ⚙️ The Setup:
- Depending on the lobby selection, 2 or 4 Players participate, each controlling **3 unique Tiki tokens** (e.g., `Ku`, `Lono`, `Kane`, `Kanaloa`).
- All deployed Tikis start tightly packed on **Position 0**.
- The game operates on a strict `Pass-and-Play` turn structure.

### ⚡ The Locked Mechanics (On Your Turn):
You must click on any active stack and choose ONE of two distinct actions:

#### 1. Move Action (Forward Only)
- You may select the top **1, 2, or 3** tokens of any stack on the board.
- You push that entire clamped sub-stack *exactly 1 slot forward*.
- The moving pieces uniquely **retain their exact internal vertical order** as they settle onto the new stack!

#### 2. Reorder Action (Tactical Permutation)
- Instead of moving, you may manipulate the stack's internal "pecking order".
- You may select the top **2 or 3** tokens of a stack and physically *Reverse* them.
- *Strategy:* Use this mechanic strategically to bury opponents' Tikis or propel your own to the coveted Top (1st Place) slot right before a major move.

---

## 🏆 Scoring System

The game automatically tracks, calculates, and dynamically assigns scoring values based on two distinct parameters: **hierarchy** and **momentum**.

* **Placement Value:** Tokens derive their base score based on their height in their immediate stack.
  * 🥇 **1st Place (Top):** 10 pts
  * 🥈 **2nd Place:** 5 pts
  * 🥉 **3rd Place:** 2 pts
  * 💀 **4th+ Place (Buried):** 0 pts
* **Momentum Multiplier:** A piece's Placement Value is multiplied by the board slot number it currently sits in (+1). A top Tiki at Position 4 securely nets far more value than a top Tiki lagging at Position 0!

**Game End Condition**:
The match concludes instantly when all Tikis reach the final board slot, OR after a maximum cap of 120 turns to prevent stalemates. The player holding the highest total score dominates!

---

## 🏃‍♂️ Quick Start & Installation

To run this application locally and begin playing:

1. Clone or download the repository to your local machine.
2. Open the directory in your terminal and install dependencies:
```bash
npm install
```
3. Start the Vite development server:
```bash
npm run dev
```
4. Click the `localhost` link provided in your terminal to initialize the web application.

---

*Submission crafted with passion for the NPC Board2Code Hackathon (2026).*

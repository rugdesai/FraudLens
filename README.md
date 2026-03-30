# 🔍 FraudLens — Rule-Based Fraud Detection System

> A database-centric fraud detection system built with SQL rule analysis, Node.js, and React.  
> **Team 4** · Database Management Systems Project

---

## 👥 Team

| Name | Roll Number |
|------|-------------|
| Rugveda Desai | 245816300 |
| Aishani Sharma | 245816400 |
| Atharva Tyagi | 245816436 |
| KNV Maithreya | 245816378 |

---

## 📌 What is FraudLens?

FraudLens detects suspicious financial transactions using **pure SQL logic** — no machine learning involved. It uses:

- Relational DB design (3NF normalized schema)
- SQL window functions, triggers, and stored procedures
- Rule-based anomaly detection (frequency, geo mismatch, spending spikes, etc.)
- Risk scoring per transaction
- A full dashboard UI to monitor alerts in real time

---

## 🗂️ Project Structure

```
fraudlens/
├── frontend/               ← React frontend (Vite)
│   ├── src/
│   │   ├── components/     ← Reusable UI components
│   │   ├── pages/          ← Dashboard, Alerts, Transactions, etc.
│   │   ├── data/           ← Mock DB & seed data
│   │   └── utils/          ← Fraud rule engine
│   ├── index.html
│   └── package.json
│
├── backend/                ← Node.js + Express API
│   ├── routes/             ← API route handlers
│   ├── middleware/         ← Auth (JWT), error handling
│   ├── db/                 ← DB schema, seed, queries
│   └── server.js
│
├── database/               ← All SQL files
│   ├── schema.sql          ← CREATE TABLE statements (3NF)
│   ├── seed.sql            ← Sample data
│   ├── triggers.sql        ← Auto-flagging triggers
│   ├── procedures.sql      ← Stored procedures
│   └── queries.sql         ← Detection rule queries
│
├── demo/
│   └── fraudlens.html      ← ✅ Standalone demo (open in browser, no setup needed)
│
├── docs/
│   └── FraudLens_Team4.docx
│
└── README.md
```

---

## 🚀 Quick Start

### Option A — Just open the demo (no setup needed)
```bash
# Just open this file in any browser:
demo/fraudlens.html
```

### Option B — Full stack setup

**1. Clone the repo**
```bash
git clone https://github.com/YOUR_USERNAME/fraudlens.git
cd fraudlens
```

**2. Set up the database (PostgreSQL)**
```bash
psql -U postgres -c "CREATE DATABASE fraudlens;"
psql -U postgres -d fraudlens -f database/schema.sql
psql -U postgres -d fraudlens -f database/seed.sql
psql -U postgres -d fraudlens -f database/triggers.sql
psql -U postgres -d fraudlens -f database/procedures.sql
```

**3. Start the backend**
```bash
cd backend
npm install
cp .env.example .env      # fill in your DB credentials
npm start
```

**4. Start the frontend**
```bash
cd frontend
npm install
npm run dev
```

**5. Open** `http://localhost:5173`

---

## 🛡️ Detection Rules

| Rule | Logic | SQL Technique |
|------|-------|---------------|
| High Amount Threshold | Amount > ₹1,00,000 | WHERE clause |
| Frequency Burst | > 5 txns in 1 hour | Window function |
| Spending Spike | Amount > 3× 30-day avg | Rolling AVG window |
| Geographic Mismatch | Txn city ≠ home city | JOIN + filter |
| Night-Time High Value | 1AM–4AM + amount > ₹50K | EXTRACT(HOUR) |
| Risky Merchant Category | Crypto / Gambling | IN clause |

---

## 🗄️ Database Schema (3NF)

```
customers ──< accounts ──< transactions >── fraud_alerts
                                  │
                             rules_config
```

---

## 🔧 Tech Stack

- **Database:** PostgreSQL
- **Backend:** Node.js, Express.js, pg driver, JWT, bcrypt  
- **Frontend:** React (Vite), Tailwind CSS, Chart.js

---

## 📄 License

Academic project — not for commercial use.

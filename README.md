# NiveshPilot Lite – Personal Finance Tracker

A full-stack MERN application to track personal income, expenses, monthly budgets, and financial summaries through a clean dark-themed dashboard.

## Features

- Add, edit, and delete income and expense transactions.
- Categorize transactions by type.
- View total income, total expenses, and current balance.
- Set and update monthly expense budgets.
- View budget usage and remaining budget.
- Store transaction and budget data in MongoDB.
- Validate transaction amounts and categories.
- Responsive dark-themed dashboard.

## Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS
- Axios
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

## Project Architecture

```text
NiveshPilot-Lite/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── lib/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/atharvabonde/NiveshPilot-Lite.git
cd NiveshPilot-Lite
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB placeholder with your own connection string.

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5001`.

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Overview

The Express backend provides endpoints for:

- Transaction creation, retrieval, updating, and deletion.
- Budget creation and updates.
- Dashboard and monthly financial summaries.
- API health checking.

## Validation and Error Handling

- Transaction amounts must be positive numbers.
- Transaction categories are checked against the selected transaction type.
- Backend errors are handled through centralized error-handling middleware.
- MongoDB stores application data persistently.
## Screenshots

### Dashboard
![NiveshPilot Lite Dashboard](screenshots/dashboard.png)

### Transactions
![NiveshPilot Lite Transactions](screenshots/transactions.png)

## Testing

The following workflows were manually tested:

- Adding income and expense transactions.
- Editing existing transactions.
- Deleting transactions.
- Setting and updating monthly budgets.
- Checking dashboard calculations.
- Refreshing the application to verify MongoDB persistence.
- Rejecting invalid transaction amounts.
- Checking category options for income and expense transactions.

## Code0 AI Development Experience

Code0, the Frigga VS Code extension, was used during development for code review and validation improvements.

Development activities:

1. **Code review:** Used Code0 to review the transaction form and identify validation gaps. Independently reviewed the suggested changes before implementation.
2. **Amount validation:** Added frontend validation to reject empty, invalid, zero, and negative transaction amounts. Verified that an invalid amount was rejected
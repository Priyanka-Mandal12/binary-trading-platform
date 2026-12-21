# Binary Trading Platform

A modern, responsive web-based binary trading platform built with React. The application provides an interactive trading dashboard with market charts, asset selection, trade management, demo trade execution, account statistics, and trade history.

**GitHub Repository:** [Binary Trading Platform](https://github.com/Priyanka-Mandal12/binary-trading-platform)

**Live Application:** [https://binary-trading-platform.vercel.app/](https://binary-trading-platform.vercel.app/)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Live Demo](#live-demo)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Project Architecture](#project-architecture)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Available Scripts](#available-scripts)
9. [Application Pages](#application-pages)
10. [Trading Workflow](#trading-workflow)
11. [Market Data and Charting](#market-data-and-charting)
12. [State Management and Local Storage](#state-management-and-local-storage)
13. [API and Backend Integration](#api-and-backend-integration)
14. [Deployment](#deployment)
15. [Important Notes](#important-notes)
16. [Future Enhancements](#future-enhancements)

---

## Project Overview

Binary Trading Platform is a frontend application designed to provide users with an intuitive trading experience through a centralized dashboard.

The application brings together market visualization, trading controls, open trade monitoring, completed trade results, and account-level statistics.

The frontend is structured with reusable React components, shared application state, dedicated service modules, and separate pages to support maintainability and future backend integration.

Currently, the application includes a simulated demo trading environment. Real trading operations, account balances, market feeds, and trade settlements require integration with the backend services.

## Live Demo

- **Website:** https://binary-trading-platform.vercel.app/
- **Source Code:** https://github.com/Priyanka-Mandal12/binary-trading-platform

The application is deployed using Vercel, with the frontend project configured as the deployment root directory.

---

## Features

### 1. Trading Dashboard

- Centralized trading interface.
- Interactive financial market chart.
- Asset selection.
- Timeframe selection.
- Live-style price display using demo market data.
- Integrated trading controls.
- Responsive dashboard layout.

### 2. Interactive Market Charts

- Candlestick chart visualization.
- Multiple chart timeframes.
- Zoom and reset controls.
- Chart resizing support.
- Trade entry markers.
- Visual distinction between BUY and SELL trade directions.

### 3. Trading Controls

- Asset selection.
- Investment amount input.
- Trade duration selection.
- Payout information display when configured.
- BUY and SELL actions.
- Minimum and maximum investment validation.
- Trade submission state and validation feedback.

### 4. Open Trade Management

- Display currently open demo trades.
- Show asset, investment amount, direction, and entry information.
- Countdown timer for trade expiry.
- Monitor trade status.
- Select a trade to inspect its details.

### 5. Trade Results

- Display completed trade information.
- WIN and LOSS status indicators.
- Investment and profit/loss information.
- Entry and exit price details when available.
- Trade timestamps and identifiers.
- Demo settlement labels.

### 6. Dashboard Statistics

- Total trades.
- Winning trades.
- Losing trades.
- Win rate.
- Profit/loss statistics when available.
- Open trade overview.
- Recent completed trades.

Statistics are calculated from the available demo trade records. Account-level financial values remain dependent on backend integration.

### 7. Trade History

- Dedicated trade history page.
- Display completed trades.
- Inspect individual trade results.
- Review trade details and settlement information.

### 8. Authentication Interface

- Login page.
- Registration page.
- Forgot password page.

Authentication interfaces are included in the frontend. Actual authentication and secure session management depend on backend integration.

### 9. Local Storage Persistence

The demo application uses browser Local Storage to preserve selected trading preferences and demo trade records across page refreshes.

Persisted information includes:

- Selected asset.
- Selected timeframe.
- Investment amount.
- Trade duration.
- Open demo trades.
- Completed demo trades.

### 10. Responsive Design

- Responsive dashboard layout.
- Mobile-friendly component arrangements.
- Desktop trading interface.
- Adaptive chart and trading panel sizing.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based frontend development |
| JavaScript | Application logic |
| Vite | Development server and build tooling |
| Tailwind CSS | Utility-first styling |
| React Router DOM | Client-side navigation |
| Redux Toolkit | Existing application state management where used |
| React Context API | Shared trading state |
| Lightweight Charts | Financial chart visualization |
| Axios | HTTP communication |
| Socket.IO Client | Real-time communication integration |
| Lucide React | Icon library |
| Local Storage | Demo data persistence |
| Vercel | Frontend hosting and deployment |
| Git and GitHub | Version control and source code hosting |

---

## Project Architecture

The application follows a modular frontend architecture.

### 1. Pages Layer

Responsible for rendering individual application screens.

### 2. Components Layer

Contains reusable UI components organized by functionality.

### 3. Context Layer

Maintains shared application state, including selected trading preferences and demo trades.

### 4. Hooks Layer

Encapsulates reusable application logic, including market data, account information, and trade operations.

### 5. Services Layer

Separates API communication, market data handling, authentication, trade operations, account operations, and socket communication from UI components.

This separation helps keep the application maintainable and prepares it for backend integration.

---

## Project Structure

```text
binary-trading-platform/
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── chart/
│   │   │   ├── trading/
│   │   │   ├── history/
│   │   │   └── layout/
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── TradingContext.jsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useMarketData.js
│   │   │   ├── useMarketSocket.js
│   │   │   ├── useAccountBalance.js
│   │   │   ├── useOpenTrades.js
│   │   │   ├── useTradeHistory.js
│   │   │   ├── useTradeExecution.js
│   │   │   ├── useMarketAssets.js
│   │   │   ├── useLivePrice.js
│   │   │   └── useTrades.js
│   │   │
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── RegisterPage.jsx
│   │   │   │   └── ForgotPasswordPage.jsx
│   │   │   │
│   │   │   ├── TradingPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── TradeHistoryPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   │
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── marketService.js
│   │   │   ├── tradeService.js
│   │   │   ├── accountService.js
│   │   │   ├── socketService.js
│   │   │   └── demoMarketService.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── vercel.json
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

*The structure above represents the main application organization; individual files may evolve as development continues.*

---

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

Make sure the following are installed:

- Node.js (LTS version recommended).
- npm.
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/Priyanka-Mandal12/binary-trading-platform.git
```

### 2. Navigate to the Frontend Directory

```bash
cd binary-trading-platform/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Vite will display a local development URL in the terminal, usually:

```text
http://localhost:5173
```

Open the displayed URL in your browser.

---

## Available Scripts

Run these commands from the `frontend` directory.

| Command | Description |
|---|---|
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates the production build |
| `npm run preview` | Previews the production build locally |

---

## Application Pages

| Route | Description |
|---|---|
| `/` | Main trading interface |
| `/dashboard` | Trading dashboard and statistics |
| `/history` | Completed trade history |
| `/login` | User login interface |
| `/register` | User registration interface |
| `/forgot-password` | Password recovery interface |

Unknown routes are handled through the application's Not Found page.

---

## Trading Workflow

The current demo trading workflow operates as follows:

1. The user selects a trading asset.
2. The user selects a chart timeframe.
3. The user enters an investment amount.
4. The user selects a trade duration.
5. The user chooses BUY or SELL.
6. The frontend validates the entered trade information.
7. A simulated demo trade is added to the open trades list.
8. A countdown tracks the demo trade duration.
9. The demo settlement logic calculates a simulated outcome.
10. The completed trade is moved into trade history.
11. Dashboard statistics are updated using available completed trade records.

**Important:** This workflow currently demonstrates frontend functionality. It is not a real-money trading execution system.

---

## Market Data and Charting

The application uses Lightweight Charts to render interactive candlestick charts.

The demo market data service generates synthetic OHLC candle data for supported assets.

Example demo assets include:

- EUR/USD
- GBP/USD
- USD/JPY
- AUD/USD
- USD/CHF
- BTC/USD
- ETH/USD

Supported timeframes include:

- 5 seconds
- 15 seconds
- 30 seconds
- 1 minute
- 5 minutes
- 15 minutes
- 30 minutes
- 1 hour
- 4 hours
- 1 day

The synthetic market data is intended for frontend development and demonstration only. It must not be treated as real financial market data.

---

## State Management and Local Storage

The application uses React Context API for shared trading state.

The `TradingContext` manages:

- Selected trading asset.
- Selected chart timeframe.
- Investment amount.
- Trade duration.
- Open demo trades.
- Completed demo trades.
- Chart trade markers.

### Local Storage Implementation

Demo trading information is persisted using the browser's Local Storage API.

Storage key:

```text
binary-trading-demo-state
```

The application restores saved demo data when the user reloads the page.

**Limitations:**

- Data is stored locally in the current browser.
- Clearing browser site data removes saved information.
- Local Storage is not a secure database.
- Local Storage must not be used as the source of truth for real account balances, financial transactions, or trade settlements.

For production use, authoritative account and trade records should be stored and managed by the backend.

---

## API and Backend Integration

The frontend uses a service-based structure to support communication with backend APIs.

The main service modules are:

| Service | Responsibility |
|---|---|
| `api.js` | Shared HTTP client configuration |
| `authService.js` | Authentication-related API operations |
| `marketService.js` | Market data requests |
| `tradeService.js` | Trade-related API operations |
| `accountService.js` | Account and balance requests |
| `socketService.js` | Socket communication |
| `demoMarketService.js` | Synthetic market data for demonstration |

The frontend is structured to support integration with backend services.

The following operations should be handled authoritatively by the backend when integrated:

- User authentication and authorization.
- Account balances.
- Market prices and quotes.
- Trade validation and execution.
- Trade settlement.
- Profit and loss calculations.
- Trade history.
- Transaction records.

The frontend should never be treated as the authority for real financial transactions or settlement outcomes.

---

## Deployment

The frontend is deployed on Vercel.

### Production URL

https://binary-trading-platform.vercel.app/

### Vercel Configuration

The Vercel project uses the following settings:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### React Router Configuration

The project includes a `vercel.json` configuration file to support client-side routing.

It rewrites incoming application routes to `index.html`, allowing React Router to handle navigation.

This prevents 404 errors when directly opening or refreshing routes such as `/dashboard`, `/history`, and `/login`.

### Deployment Workflow

The project uses GitHub as its source repository.

To publish updated frontend changes:

```bash
git add .
git commit -m "Describe your changes"
git push origin main
```

Vercel automatically detects the new commit and starts a deployment.

Once the deployment status becomes **Ready**, the latest frontend version is available on the production URL.

---

## Important Notes

- The application currently includes a demo trading environment.
- Market prices and generated candles are synthetic.
- Demo trade outcomes are simulated.
- Demo records are stored in browser Local Storage.
- Authentication screens do not by themselves provide secure authentication.
- Real-time market feeds depend on a working backend/socket connection.
- Real financial operations require backend validation and authoritative settlement.
- Never use demo results or synthetic market data for actual investment decisions.

---

## Future Enhancements

Potential development improvements include:

- Complete backend API integration.
- Secure authentication and authorization.
- Real-time market data integration.
- Backend-authoritative trade execution.
- Persistent user accounts and balances.
- Server-side trade settlement.
- Transaction and deposit/withdrawal management.
- Enhanced account profile management.
- Improved real-time notifications.
- Automated frontend and backend testing.
- Production monitoring and error handling.

---

## Contributing

Contributions and improvements are welcome.

For significant changes, create a separate feature branch, test the implementation, and submit a pull request for review.

---

## License

No open-source license has been specified for this repository yet. All rights remain with the repository owner unless a license is added.

---

## Project Links

**GitHub Repository:**  
https://github.com/Priyanka-Mandal12/binary-trading-platform

**Live Application:**  
https://binary-trading-platform.vercel.app/

---

**Binary Trading Platform**  
Built with React, Vite, Tailwind CSS, and Lightweight Charts.

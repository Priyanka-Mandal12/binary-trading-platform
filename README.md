# Binary Trading Platform

A responsive, web-based binary trading platform frontend built with React, Vite, Redux Toolkit, and Tailwind CSS. The application provides a trading dashboard with interactive candlestick charts, asset selection, trading controls, demo trade execution, trade monitoring, trade history, and account-related interfaces.

**GitHub Repository:** https://github.com/Priyanka-Mandal12/binary-trading-platform

**Live Application:** https://binary-trading-platform.vercel.app/

---

## 1. Project Overview

Binary Trading Platform is a frontend application designed to provide users with a simple and organized interface for binary trading.

The application brings together the main parts of a trading experience:

- Market and asset selection.
- Candlestick chart visualization.
- Trading amount and duration selection.
- BUY and SELL trade actions.
- Open trade monitoring.
- Trade countdown and expiry.
- Trade results and history.
- Account and authentication interfaces.
- Centralized application state management.

The frontend has been developed with a modular architecture so that individual features can be maintained independently and connected to backend services.

**Current implementation status:** The frontend includes a working simulated demo trading flow. Market candle data can fall back to generated demo data when the backend market-data endpoint is unavailable. Real user authentication, account balances, live market feeds, and real trade execution require a functioning backend.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React | Building the user interface using reusable components |
| JavaScript | Application logic |
| Vite | Development server and production build |
| Tailwind CSS | Responsive styling and layout |
| React Router DOM | Client-side navigation |
| Redux Toolkit | Centralized state management |
| React Redux | Connecting components to Redux |
| Axios | HTTP requests to backend APIs |
| Socket.IO Client | Real-time communication integration |
| Lightweight Charts | Financial candlestick chart visualization |
| Lucide React | Icons |
| Browser Local Storage | Persistence of demo trading information |
| Vercel | Frontend hosting |
| Git and GitHub | Version control and source code management |

---

## 3. Implemented Features

### 3.1 Trading Dashboard

The main trading dashboard provides the primary interface for users.

Implemented functionality includes:

- Centralized trading screen.
- Market asset selector.
- Timeframe selection.
- Candlestick chart.
- Market price information.
- Trading controls.
- BUY and SELL actions.
- Open trade information.
- Trade countdown.
- Trade result display.
- Responsive dashboard layout.

The dashboard is organized into reusable components rather than placing all trading functionality in one large component.

### 3.2 Asset Selection

The application includes an asset selector with search functionality.

Default supported demo assets include:

**Forex**
- EUR/USD
- GBP/USD
- USD/JPY
- AUD/USD
- USD/CHF

**Cryptocurrency**
- BTC/USD
- ETH/USD

Assets are also organized by category, including Forex, Cryptocurrency, Commodities, and Indices.

The application has a default asset configuration so that the selector can display supported demo assets even when the backend asset endpoint is unavailable.

### 3.3 Interactive Candlestick Chart

The trading chart is implemented using Lightweight Charts.

Implemented functionality includes:

- Candlestick visualization.
- OHLC market data.
- Asset-based chart updates.
- Timeframe-based chart updates.
- Chart resizing support.
- Zoom and chart navigation.
- Automatic chart content fitting.
- Trade entry markers.
- Visual representation of BUY and SELL directions.
- Loading and empty-data states.

The chart is designed to receive candle data through the market-data layer instead of directly requesting information from the UI.

### 3.4 Market Data Management

Market data is managed through dedicated services, Redux state, and custom hooks.

The frontend supports:

- Fetching available market assets.
- Requesting historical candle data.
- Requesting the latest market price.
- Requesting market status.
- Receiving market price updates through Socket.IO integration.

**Backend-first market candle fallback**

A fallback mechanism has been implemented for candlestick data:

1. The application first requests candles from the configured backend API.
2. If the backend request fails or returns invalid or empty candle data, the application requests generated candles from the local demo market service.
3. The returned data is stored in the Redux market state.
4. The chart receives the candle data and displays it.

The market state also tracks the source of candle data (`backend` or `demo`) and any fallback warning.

This allows the chart and simulated trading workflow to remain usable during frontend development without requiring a running backend market-data service.

**Important:** Generated demo candles are not real exchange prices or a live financial market feed.

### 3.5 Trading Controls

The trading panel provides the controls required to initiate a demo trade.

Implemented functionality includes:

- Investment amount input.
- Trade duration selection.
- Selected asset information.
- BUY action.
- SELL action.
- Input validation.
- Minimum and maximum amount validation when configured.
- Trade submission state.
- Validation feedback.

BUY represents a prediction that the price will move higher, while SELL represents a prediction that the price will move lower.

### 3.6 Demo Trade Execution

A simulated trade execution flow has been implemented.

When a user initiates a BUY or SELL action:

1. The selected asset and trading parameters are collected.
2. The latest available candle is used to obtain the entry price.
3. The application creates a demo trade record.
4. The trade is added to the open trades state.
5. An expiry time is calculated using the selected duration.
6. The trade is monitored through its countdown.
7. The trade is settled through the simulated settlement flow.
8. The completed trade is moved into the completed trades collection.
9. The result is made available to the UI.

Demo trades are marked as simulated so that they are not confused with real backend-executed trades.

**This is frontend simulation only. It does not submit real financial transactions.**

### 3.7 Open Trade Management

The application supports monitoring currently open demo trades.

Implemented information includes:

- Trade identifier.
- Selected asset.
- Trade direction.
- Investment amount.
- Entry price.
- Trade opening time.
- Expiry time.
- Remaining countdown.
- Trade status.

The countdown component is designed to update the remaining time and support the trade expiry workflow.

### 3.8 Trade Expiry and Results

The application includes a simulated trade settlement flow.

Implemented functionality includes:

- Trade expiry handling.
- Simulated outcome calculation.
- WIN and LOSS result states.
- Entry and exit price information when available.
- Investment information.
- Profit/loss information.
- Trade timestamps.
- Demo settlement identification.
- Completed trade records.

The result interface displays the outcome after a demo trade is settled.

The simulated outcome should not be treated as an actual market settlement or guaranteed trading result.

### 3.9 Trade History

A dedicated trade history interface is included.

It is designed to display completed trade records and their associated information.

The frontend supports:

- Viewing completed trades.
- Reviewing trade direction.
- Reviewing investment amounts.
- Viewing trade results.
- Inspecting available entry and exit details.
- Reviewing settlement information.

The trade history state is maintained separately from the market-data state.

### 3.10 Authentication Interface

The frontend includes authentication-related interfaces and service modules.

The authentication architecture includes:

- Login interface.
- Registration interface.
- Forgot-password and reset-password service operations.
- Authentication Redux state.
- Authentication loading and error handling.
- Current-user initialization on application startup.
- Logout service operation.

An `AuthInitializer` component is used to initialize the authentication state when the application starts.

The authentication service is structured to communicate with backend authentication endpoints.

**Backend requirement:** Actual login, registration, session validation, logout, password recovery, and secure user authentication require corresponding backend implementation.

### 3.11 Account and Balance Management

A dedicated account service and Redux account state are included.

The frontend is structured to retrieve and manage account-related information, including:

- Account balance.
- Account profile.
- Account transactions.

The trading dashboard includes an available-balance display.

The balance is intended to come from the backend account service. The frontend does not treat an unavailable backend balance as a real or verified balance.

### 3.12 Exposure Management

The project includes a dedicated exposure service and Redux exposure slice.

These modules provide the frontend integration structure for retrieving and managing trading exposure information.

The backend team will need to confirm the actual exposure response structure and calculation rules before this functionality can be considered fully integrated.

---

## 4. Project Architecture

The application follows a modular frontend architecture.

### 4.1 Pages Layer

The pages layer represents the main application screens.

It is responsible for combining reusable components, hooks, and Redux state to display each screen.

### 4.2 Components Layer

Reusable UI components are separated by functionality.

The project includes components for:

- Authentication.
- Trading.
- Charts.
- Trade results.
- Countdown timers.
- Dashboard information.
- Trade history.
- Shared layout and interface elements.

This separation makes individual features easier to maintain and update.

### 4.3 Hooks Layer

Custom React hooks handle reusable application logic.

Examples include:

| Hook | Responsibility |
|---|---|
| `useMarketData` | Fetching market candle data and exposing market state |
| `useMarketAssets` | Loading available market assets |
| `useLivePrice` | Reading and subscribing to market price updates |
| `useMarketSocket` | Managing the shared market socket connection |
| `useAccountBalance` | Accessing account balance information |
| `useOpenTrades` | Accessing open trade information |
| `useTradeExecution` | Handling the backend trade execution request flow |

Hooks keep API and state-management logic separate from the visual components.

### 4.4 Services Layer

Dedicated service modules handle communication with external backend services.

The service layer includes:

- `api.js`
- `authService.js`
- `accountService.js`
- `marketService.js`
- `tradeService.js`
- `exposureService.js`
- `socketService.js`
- `demoMarketService.js`

The Axios instance is centralized in `api.js`.

This avoids duplicating HTTP configuration throughout the application.

### 4.5 Redux Store Layer

Redux Toolkit is used for centralized state management.

The store includes feature slices for:

| Redux Slice | Responsibility |
|---|---|
| `authSlice` | Authentication and current-user state |
| `accountSlice` | Account information and balance |
| `marketSlice` | Assets, candles, market prices, and socket status |
| `tradingSlice` | Selected trading settings and demo trade operations |
| `historySlice` | Trade history information |
| `exposureSlice` | Trading exposure information |

Components access shared state through `useSelector` and dispatch actions through `useDispatch`.

---

## 5. Project Structure

The main frontend source code is organized as follows:

```text
frontend/
│
├── public/
│
├── src/
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── chart/
│   │   ├── trading/
│   │   ├── dashboard/
│   │   ├── history/
│   │   └── common/
│   │
│   ├── constants/
│   │   ├── assets.js
│   │   └── backendContract.js
│   │
│   ├── hooks/
│   │   ├── useMarketData.js
│   │   ├── useMarketAssets.js
│   │   ├── useLivePrice.js
│   │   ├── useMarketSocket.js
│   │   ├── useAccountBalance.js
│   │   ├── useOpenTrades.js
│   │   └── useTradeExecution.js
│   │
│   ├── pages/
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── accountService.js
│   │   ├── marketService.js
│   │   ├── tradeService.js
│   │   ├── exposureService.js
│   │   ├── socketService.js
│   │   └── demoMarketService.js
│   │
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── accountSlice.js
│   │   │   ├── marketSlice.js
│   │   │   ├── tradingSlice.js
│   │   │   ├── historySlice.js
│   │   │   └── exposureSlice.js
│   │   │
│   │   └── store.js
│   │
│   ├── routes/
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```

This is a functional overview of the source organization. Individual files may be added as features evolve.

---

## 6. Getting Started

### Prerequisites

Install the following before running the application:

- Node.js (a current supported LTS version is recommended).
- npm.
- Git.

### Clone the repository

```bash
git clone https://github.com/Priyanka-Mandal12/binary-trading-platform.git
```

### Navigate to the frontend directory

```bash
cd binary-trading-platform/frontend
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the frontend directory if backend integration is required.

Use `.env.example` as the reference.

Example:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

The values above are examples only. Replace them with the actual backend URLs supplied by the backend team.

For local frontend development without a running backend, the market candle fallback can provide generated demo candle data.

### Start the development server

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

---

## 7. Available Scripts

Run these commands from the `frontend` directory.

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint checks |

### Production build

```bash
npm run build
```

The production files are generated in the `dist/` directory.

### Code quality check

```bash
npm run lint
```

---

## 8. API and Backend Integration

The frontend uses a centralized Axios instance and dedicated service modules.

The backend contract is documented in:

```text
src/constants/backendContract.js
```

The endpoint definitions are provisional integration expectations. They are not proof that a backend implementation already exists.

### 8.1 Expected Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/logout` | End the user session |
| GET | `/auth/me` | Retrieve the current user |
| POST | `/auth/forgot-password` | Request password recovery |
| POST | `/auth/reset-password` | Reset a password |

### 8.2 Expected Account Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/account/balance` | Retrieve available account balance |
| GET | `/account/profile` | Retrieve account profile |
| GET | `/account/transactions` | Retrieve account transactions |

### 8.3 Expected Market Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/market/assets` | Retrieve supported trading assets |
| GET | `/market/candles` | Retrieve historical candle data |
| GET | `/market/price` | Retrieve the latest market price |
| GET | `/market/status` | Retrieve market availability information |

### 8.4 Expected Trading Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/trades` | Submit a trade |
| GET | `/trades/open` | Retrieve open trades |
| GET | `/trades/history` | Retrieve completed trades |
| GET | `/trades/statistics` | Retrieve trading statistics |
| GET | `/trades/:id` | Retrieve a specific trade |

### 8.5 Expected Exposure Endpoint

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/exposure` | Retrieve trading exposure information |

The exact methods, request bodies, response formats, authentication requirements, and error formats must be confirmed with the backend team.

---

## 9. Real-Time Socket Integration

The frontend includes a Socket.IO client service and a market socket hook.

The expected event names are maintained in:

```text
src/constants/backendContract.js
```

The provisional event contract includes:

| Event | Expected Purpose |
|---|---|
| `market:price` | Receive market price updates |
| `market:candle` | Receive candle updates |
| `trade:update` | Receive trade status updates |
| `trade:settled` | Receive trade settlement information |
| `account:balance` | Receive account balance updates |
| `exposure:update` | Receive exposure updates |

These names are proposed frontend integration expectations.

The backend team must confirm the actual event names, payload structures, connection authentication, subscription rules, and reconnection behavior.

The frontend socket integration should not be considered a verified live market feed until it has been tested against the actual backend.

---

## 10. State Persistence

The demo trading state uses browser Local Storage.

The persisted trading information includes:

- Selected asset.
- Selected timeframe.
- Investment amount.
- Trade duration.
- Open demo trades.
- Completed demo trades.

The Redux store manages the shared application state.

Local Storage is intended for demo preferences and demo trading continuity. It must not be treated as the authoritative source for real account balances, real trades, or financial transactions.

For production, the backend should remain the source of truth for account and trade records.

---

## 11. Deployment

The frontend is deployed using Vercel.

**Live URL:**

https://binary-trading-platform.vercel.app/

The project includes a `vercel.json` configuration for single-page application routing.

For deployment:

1. Connect the GitHub repository to Vercel.
2. Set the frontend directory as the deployment root.
3. Install dependencies using `npm install`.
4. Use `npm run build` as the build command.
5. Use `dist` as the output directory.
6. Configure the required environment variables in Vercel.
7. Deploy the application.

The GitHub `main` branch is the primary branch used for the current project.

---

## 12. Current Implementation Status

The following table distinguishes implemented frontend work from functionality that still depends on backend integration.

| Feature | Current Status |
|---|---|
| React and Vite frontend | Implemented |
| Responsive trading dashboard | Implemented |
| Asset selector | Implemented with default demo assets |
| Candlestick chart | Implemented |
| Backend candle API service | Implemented |
| Generated demo candle service | Implemented |
| Backend-first candle fallback | Implemented |
| Redux market state | Implemented |
| Socket.IO client structure | Implemented |
| Market price event handling | Implemented |
| Trading controls | Implemented |
| Simulated BUY/SELL execution | Implemented |
| Demo trade countdown | Implemented |
| Simulated trade settlement | Implemented |
| Trade result interface | Implemented |
| Trade history interface | Implemented |
| Authentication frontend and service structure | Implemented |
| Account service and Redux structure | Implemented |
| Exposure service and Redux structure | Implemented |
| Real authentication | Requires backend |
| Verified live market feed | Requires backend |
| Real account balance | Requires backend |
| Real trade execution | Requires backend |
| Authoritative trade settlement | Requires backend |
| Production account transactions | Requires backend |
| Verified exposure calculations | Requires backend |

---

## 13. Backend Integration Requirements

The frontend architecture is prepared for backend integration, but the following items need to be agreed upon before end-to-end integration.

### Authentication
- Confirm login and registration request formats.
- Confirm token-based or cookie-based authentication.
- Confirm session expiry and refresh behavior.
- Confirm the current-user response.
- Confirm logout and password recovery behavior.

### Market Data
- Confirm supported assets and asset identifiers.
- Confirm candle response format.
- Confirm timeframe definitions.
- Confirm timestamps and timezone conventions.
- Confirm price precision.
- Confirm historical candle limits.
- Confirm live price and candle socket events.

### Trading
- Confirm trade submission request format.
- Confirm supported trade directions.
- Confirm minimum and maximum investment amounts.
- Confirm duration options.
- Confirm payout rules.
- Confirm trade identifiers and statuses.
- Confirm server-side expiry and settlement rules.
- Confirm how wins, losses, refunds, and cancellations are represented.

### Account and Exposure
- Confirm balance response structure.
- Confirm account currency.
- Confirm transaction history format.
- Confirm exposure calculation and update rules.

### Error Handling and Security
- Agree on consistent API error responses.
- Confirm authentication requirements for protected endpoints.
- Confirm authorization and user ownership rules.
- Validate all financial calculations on the backend.
- Ensure real trades cannot be created or settled solely through client-side state.

**Important:** The backend must be authoritative for real market prices, account balances, trade execution, trade settlement, and financial records. Frontend validation is for user experience and must not replace backend validation.

---

## 14. Important Notes

1. This repository contains the frontend application.
2. The current demo trading flow is simulated.
3. Generated demo candles are used when backend candle requests fail or return empty data.
4. Demo trades and their results are not real financial transactions.
5. Socket.IO integration is structured around provisional event names and needs backend verification.
6. Backend endpoint definitions are integration expectations and must be agreed upon with the backend team.
7. Environment variables beginning with `VITE_` are exposed to the browser. Never store private API keys, database credentials, or server secrets in frontend environment variables.
8. Real trading and account operations must be validated and executed by secure backend services.

---

## 15. Future Enhancements

The next development milestones include:

- Complete backend authentication integration.
- Connect real market asset and candle APIs.
- Integrate live market price and candle updates.
- Connect actual trade execution APIs.
- Integrate server-authoritative trade expiry and settlement.
- Connect real account balance and transaction history.
- Complete exposure management integration.
- Add stronger loading, retry, and error states.
- Verify all frontend and backend request/response contracts.
- Improve production performance through code splitting and bundle optimization.
- Perform end-to-end testing with the backend.

---

## 16. Project Summary

Binary Trading Platform is a modular React-based trading frontend with a working simulated demo trading experience.

The project includes market visualization, asset selection, trading controls, demo trade execution, countdowns, settlement results, trade history, authentication interfaces, account services, exposure integration structure, centralized Redux state management, and API and Socket.IO service layers.

The frontend has been prepared to support backend integration through dedicated service modules and a centralized provisional backend contract.

The next major milestone is to connect and validate these frontend services against the actual backend implementation so that simulated functionality can be replaced with secure, server-authoritative trading operations.

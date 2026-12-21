# Binary Trading Platform

A modern, responsive web-based binary trading platform built with React, Vite, and Redux Toolkit. The application provides an interactive trading dashboard with market charts, asset selection, trade management, simulated demo trade execution, account statistics, and trade history.

**GitHub Repository:** [Binary Trading Platform](https://github.com/Priyanka-Mandal12/binary-trading-platform)

**Live Application:** [https://binary-trading-platform.vercel.app/](https://binary-trading-platform.vercel.app/)

---

## Table of Contents

1. Project Overview
2. Live Demo
3. Features
4. Technology Stack
5. Project Architecture
6. Project Structure
7. Getting Started
8. Available Scripts
9. Application Pages
10. Trading Workflow
11. Market Data and Charting
12. State Management and Local Storage
13. API and Backend Integration
14. Deployment
15. Important Notes
16. Future Enhancements

---

## Project Overview

Binary Trading Platform is a frontend application designed to provide users with an intuitive and responsive trading experience.

The application brings together market visualization, trading controls, open trade monitoring, completed trade results, and account-level statistics through a centralized application interface.

The frontend follows a modular architecture using reusable React components, Redux Toolkit for centralized state management, custom hooks, and dedicated service modules.

The application currently includes a simulated demo trading environment. Real trading operations, account balances, live market feeds, and trade settlements require integration with backend services.

## Live Demo

- **Website:** https://binary-trading-platform.vercel.app/
- **Source Code:** https://github.com/Priyanka-Mandal12/binary-trading-platform

The application is deployed using Vercel, with the frontend configured as the deployment root directory.

---

## Features

### 1. Trading Dashboard

- Centralized trading interface.
- Interactive financial market chart.
- Asset selection.
- Timeframe selection.
- Demo market price display.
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
- Select trades to inspect their details.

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

Statistics are calculated from available demo trade records. Actual account-level financial values depend on backend integration.

### 7. Trade History

- Dedicated trade history page.
- Display completed trades.
- Inspect individual trade results.
- Review trade details and settlement information.

### 8. Authentication Interface

- Login page.
- Registration page.
- Forgot password page.
- Redux-based authentication state.
- Authentication loading and error handling.

The authentication interface is implemented on the frontend. Secure authentication and session management require a functioning backend.

### 9. Centralized State Management

Redux Toolkit is used to manage shared application state through dedicated feature slices.

The application includes centralized state management for:

- Authentication.
- Account information.
- Market data.
- Trading operations.
- Trade history.

React Redux hooks (`useSelector` and `useDispatch`) connect application components and pages to the Redux store.

### 10. Local Storage Persistence

The demo trading application uses browser Local Storage to preserve selected trading preferences and demo trade records across page refreshes.

Persisted information includes:

- Selected asset.
- Selected timeframe.
- Investment amount.
- Trade duration.
- Open demo trades.
- Completed demo trades.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based frontend development |
| JavaScript | Application logic |
| Vite | Development server and build tooling |
| Tailwind CSS | Utility-first styling |
| React Router DOM | Client-side navigation |
| Redux Toolkit | Centralized application state management |
| React Redux | Connecting React components to Redux |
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

Responsible for rendering individual application screens, including the trading interface, dashboard, authentication pages, and trade history.

### 2. Components Layer

Contains reusable UI components organized by functionality, including:

- Authentication.
- Charts.
- Trading.
- Dashboard.
- History.
- Common UI elements.
- Application layout.

### 3. Redux Store Layer

Redux Toolkit provides centralized management of shared application state.

The store combines five feature slices:

| Redux Slice | Responsibility |
|---|---|
| authSlice

# TRADEX – Binary Trading Platform

A full-stack, web-based binary trading platform featuring user authentication, interactive market charts, simulated market data, demo trade execution, virtual balance management, and real-time communication between the frontend and backend.

**Live Application:** https://binary-trading-platform.vercel.app

**Repository:** https://github.com/Priyanka-Mandal12/binary-trading-platform

---

## 1. Project Overview

TRADEX is a full-stack binary trading platform developed to demonstrate the core functionality and workflow of a modern online trading application.

The platform provides users with an interactive trading interface where they can register, log in, view simulated market movements, select trading assets, configure trade durations, execute demo trades, and monitor trade results.

The application follows a client-server architecture. The React frontend communicates with a Node.js backend through REST APIs and Socket.IO. MongoDB is used for persistent data storage.

The current implementation operates exclusively in **DEMO MODE**. Market prices are simulated, and all trades use virtual funds. It does not execute real-money transactions or connect to a live financial market.

### Project Objectives

- Develop a complete frontend and backend trading application.
- Implement secure user registration and authentication.
- Integrate frontend functionality with backend APIs.
- Provide interactive charts and simulated market movements.
- Implement demo trade execution and result processing.
- Manage virtual balances and trading records.
- Establish real-time communication using Socket.IO.
- Provide a deployable, testable, and maintainable application architecture.

---

## 2. Live Deployment

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://binary-trading-platform.vercel.app |
| Backend | Render | https://binary-trading-platform-bxz4.onrender.com |
| Backend Health Check | Render | https://binary-trading-platform-bxz4.onrender.com/health |

The frontend and backend are deployed independently.

- Vercel hosts the production frontend.
- Render hosts the backend API and Socket.IO server.
- MongoDB provides database persistence.

---

## 3. Key Features

### 3.1 User Authentication

- User registration.
- User login and logout.
- Authentication using backend-issued session tokens.
- Protected authenticated functionality.
- Current-user/session verification.
- Password recovery and reset API workflows.

### 3.2 Trading Interface

- Interactive trading terminal.
- Asset selection.
- Market chart visualization.
- Trade duration selection.
- Trade direction selection.
- Trade amount configuration.
- Demo trade execution.
- Active trade monitoring.
- Trade result display after execution.

### 3.3 Market Simulation

- Simulated market price movements.
- Development market simulation.
- Chart updates based on simulated market data.
- No dependency on live financial market feeds in the current demo implementation.

### 3.4 Demo Trading

- Virtual trading balance.
- Demo trade placement.
- Trade execution and processing.
- Trade outcome calculation.
- Balance updates based on demo trade results.
- Active trade tracking.
- Trading history and result information.

### 3.5 Backend Integration

- REST API communication.
- Authentication API integration.
- MongoDB database integration.
- Socket.IO real-time communication.
- Centralized frontend API configuration.
- Backend health monitoring.
- Error handling and request validation.

---

## 4. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| Vite 8 | Development server and build tooling |
| JavaScript | Application logic |
| Redux Toolkit | Centralized state management |
| React Redux | Connecting React components with Redux |
| React Router | Application routing |
| Axios | HTTP API communication |
| Tailwind CSS 4 | Styling and responsive layouts |
| Lucide React | Icons |
| Lightweight Charts | Financial chart visualization |
| Socket.IO Client | Real-time backend communication |
| Redux Persist | Persistent client-side state |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | HTTP API framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Socket.IO | Real-time communication |
| JSON Web Token / token-based authentication | Authentication mechanism, as implemented |
| Node.js Crypto | Cryptographic utility functions |
| Native Node Test Runner | Automated backend testing |

### Deployment and Infrastructure

| Technology | Purpose |
|---|---|
| Git and GitHub | Version control and source management |
| Vercel | Frontend deployment |
| Render | Backend hosting |
| MongoDB | Persistent database |

---

## 5. System Architecture

TRADEX follows a client-server architecture.

```text
                    USER
                      |
                      v
             REACT FRONTEND
                (Vercel)
                      |
          +-----------+-----------+
          |                       |
          v                       v
      REST APIs              Socket.IO
          |                       |
          +-----------+-----------+
                      |
                      v
              NODE.JS BACKEND
                 (Render)
                      |
          +-----------+-----------+
          |                       |
          v                       v
      API SERVICES          TRADING SERVICES
          |                       |
          +-----------+-----------+
                      |
                      v
                 MONGODB
```

### Architecture Explanation

**Frontend Layer**

The frontend is responsible for rendering the trading interface, collecting user inputs, managing application state, displaying market charts, and communicating with backend services.

**API Communication Layer**

Axios handles HTTP requests between the frontend and backend. Socket.IO Client provides the real-time communication channel.

**Backend Layer**

The backend processes authentication requests, validates incoming data, executes demo trading operations, manages application logic, and communicates with the database.

**Database Layer**

MongoDB stores persistent application information using Mongoose models and schemas.

---

## 6. Project Structure

The repository is organized into separate frontend and backend applications.

```text
binary-trading-platform/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   │   └── slices/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── utils/
│   │   └── server.js
│   │
│   ├── tests/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: This is a logical overview of the application structure. Individual folders and files may vary with implementation.*

### Important Frontend Directories

- `components/` – Reusable interface components.
- `pages/` – Application pages and screens.
- `routes/` – Frontend routing configuration.
- `services/` – API and authentication service functions.
- `store/` – Redux store and application state.
- `constants/` – Application configuration and shared constants.
- `hooks/` – Reusable React hooks.
- `utils/` – Helper functions.

### Important Backend Directories

- `config/` – Database and application configuration.
- `controllers/` – Request handling and controller logic.
- `middleware/` – Authentication, validation, and request processing.
- `models/` – MongoDB schemas and models.
- `routes/` – API route definitions.
- `services/` – Business logic and trading services.
- `sockets/` – Socket.IO communication.
- `utils/` – Shared backend utilities.
- `tests/` – Automated backend tests.

---

## 7. Prerequisites

Before running the project locally, install:

- Node.js (compatible with the project's Vite and backend dependencies).
- npm.
- MongoDB instance or MongoDB Atlas account.
- Git.
- A modern web browser.

Check the installed versions:

```bash
node --version
npm --version
git --version
```

---

## 8. Installation and Local Setup

Clone the repository:

```bash
git clone https://github.com/Priyanka-Mandal12/binary-trading-platform.git
```

Navigate to the project:

```bash
cd binary-trading-platform
```

### 8.1 Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Configure the backend environment variables in a local `.env` file.

Example configuration:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

CLIENT_ORIGIN=http://localhost:5173

MARKET_DATA_MODE=DEMO
DEMO_TRADING_ENABLED=true
```

Use the actual variable names and supported values expected by the backend implementation. Never commit real database credentials or secrets to GitHub.

Start the backend:

```bash
npm start
```

The backend should start on the configured port.

Check backend health:

```text
http://localhost:5000/health
```

The actual port depends on the backend configuration.

### 8.2 Frontend Setup

Open a separate terminal.

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Vite normally starts the frontend at:

```text
http://localhost:5173
```

The frontend and backend must both be running for the complete application to work.

---

## 9. Environment Variables

Environment variables configure the connection between the frontend, backend, and database.

### Frontend Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL for backend REST APIs |
| `VITE_SOCKET_URL` | Backend URL for Socket.IO communication |

Production frontend configuration:

```env
VITE_API_BASE_URL=https://binary-trading-platform-bxz4.onrender.com/api

VITE_SOCKET_URL=https://binary-trading-platform-bxz4.onrender.com
```

### Backend Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `NODE_ENV` | Runtime environment |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `MARKET_DATA_MODE` | Market data operating mode |
| `DEMO_TRADING_ENABLED` | Enables demo trading functionality |

Additional environment variables may be required depending on the backend authentication and security configuration.

**Important:**

- Never expose database connection strings.
- Never commit `.env` files.
- Never expose authentication secrets.
- Configure production variables through the hosting provider.
- Vite environment variables prefixed with `VITE_` are embedded into the client-side build and must never contain secrets.

---

## 10. How to Operate the Application

### Step 1: Open the Application

Visit:

https://binary-trading-platform.vercel.app

### Step 2: Register an Account

- Open the registration page.
- Enter the required registration details.
- Submit the registration form.
- The frontend sends the registration request to the backend.
- The backend validates and processes the request.

### Step 3: Log In

- Enter the registered account credentials.
- Submit the login form.
- The backend verifies the credentials.
- On successful authentication, the application establishes the authenticated session.

### Step 4: Open the Trading Interface

After authentication, access the trading terminal.

The trading interface provides:

- Asset selection.
- Market chart.
- Trading direction.
- Trade amount.
- Trade duration.
- Trade execution controls.

### Step 5: Configure a Demo Trade

Select the desired asset and configure the trade parameters.

Choose the trading direction and enter the virtual trade amount.

### Step 6: Execute the Trade

Submit the trade through the trading interface.

The frontend sends the trade request to the backend, where the trading logic processes the demo transaction.

### Step 7: Monitor the Trade

Monitor the active trade through the trading interface.

The application displays the relevant trade information and updates the result after the demo trade is processed.

### Step 8: Review the Trade Result

After the trade completes, the application displays the outcome and corresponding virtual balance information.

All operations are simulated and do not involve actual financial transactions.

---

## 11. Backend API Integration

The frontend uses Axios to communicate with the backend.

The centralized API configuration is maintained in:

```text
frontend/src/services/api.js
```

The API base URL is configured using:

```javascript
import.meta.env.VITE_API_BASE_URL
```

The application also uses a request interceptor to attach the stored authentication token when available.

### API Base URL

```text
/api
```

### Confirmed Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |

The current-user, logout, password recovery, password reset, trading, and other API operations are implemented through the application's backend service layer. Refer to the backend route files for their exact HTTP methods, paths, and request schemas.

### Health Check

```http
GET /health
```

Used to verify whether the backend service is responding.

---

## 12. Real-Time Communication

The application uses Socket.IO for real-time communication between the frontend and backend.

### Frontend

Socket communication is configured through:

```env
VITE_SOCKET_URL
```

### Backend

The backend hosts the Socket.IO server alongside the HTTP application.

The real-time communication layer supports the application's live-update requirements, including simulated market and trading-related updates as implemented.

The frontend and backend must use compatible Socket.IO configurations, and the backend must allow the deployed frontend origin.

---

## 13. Database Integration

MongoDB is used as the persistent database.

Mongoose provides schema definitions, data modeling, and database operations.

The backend establishes a database connection using:

```env
MONGODB_URI
```

The database supports persistent application records, including user and trading-related data as defined by the backend models.

The application should be operated with an appropriately configured MongoDB database and restricted production credentials.

---

## 14. State Management

Redux Toolkit manages the frontend application state.

React Redux connects the store to React components.

Redux Persist is used to persist selected client-side state across browser sessions.

The authentication layer manages:

- Current user.
- Authentication status.
- Session initialization.
- Login and registration loading states.
- Authentication errors.
- Success messages.

The API service attaches the stored session token to applicable backend requests.

Persistent client-side state should not be treated as the authoritative source of financial or trading records. Backend validation and persistence remain essential.

---

## 15. Testing

The backend includes automated tests using Node.js's built-in test runner.

### Run Backend Tests

Navigate to the backend directory:

```bash
cd backend
```

Run:

```bash
npm test
```

The test suite covers implemented backend functionality, including authentication, validation, and application services.

The completed backend test run reported:

**57 tests passed successfully.**

### Build the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Run:

```bash
npm run build
```

This generates the production frontend build in:

```text
frontend/dist/
```

### Recommended End-to-End Verification

Before releasing a new version, verify:

- Frontend loads successfully.
- Backend health endpoint responds.
- User registration works.
- User login works.
- Authenticated requests work.
- MongoDB connection is successful.
- Market simulation updates correctly.
- Demo trade execution works.
- Active trade information is displayed.
- Trade results are calculated and displayed.
- Virtual balance updates correctly.
- Socket.IO communication works.
- Logout works correctly.

---

## 16. Production Deployment

The application is deployed using Vercel and Render.

### Frontend Deployment – Vercel

The frontend is deployed from the GitHub repository.

Configuration:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Required Production environment variables:

```env
VITE_API_BASE_URL=https://binary-trading-platform-bxz4.onrender.com/api

VITE_SOCKET_URL=https://binary-trading-platform-bxz4.onrender.com
```

Environment variables must be available during the frontend build. A new production build is required after changing them.

### Backend Deployment – Render

The backend is deployed independently on Render.

Configuration:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Configure the backend environment variables in Render's dashboard.

Ensure that:

- MongoDB credentials are valid.
- The frontend origin is allowed.
- Demo trading is enabled.
- Market data mode is configured for simulation.
- Production secrets remain private.

### Deployment Workflow

1. Make changes in the appropriate application directory.
2. Run the backend test suite.
3. Build the frontend.
4. Verify frontend and backend integration.
5. Commit the changes to Git.
6. Push approved changes to GitHub.
7. Allow the hosting platforms to deploy the updated application.
8. Verify the production deployment.
9. Test the critical application workflows.

---

## 17. Security Considerations

The following security practices should be maintained:

- Passwords must be handled securely by the backend.
- Authentication must be verified server-side.
- Protected API routes must enforce authorization.
- Request data must be validated.
- Database credentials must remain private.
- Environment variables must not contain secrets in the frontend.
- CORS should allow only trusted frontend origins.
- Sensitive session information must be handled carefully.
- Trade operations must be validated by the backend.
- Virtual balance calculations must be controlled by backend business logic.

The frontend should never be trusted as the authoritative source for trade execution, account balance, or transaction results.

---

## 18. Current Project Scope and Limitations

The current application is designed as a demo/paper-trading platform.

| Area | Current Scope |
|---|---|
| Trading Mode | Demo trading |
| Market Data | Simulated market data |
| Balance | Virtual balance |
| Trade Execution | Simulated backend processing |
| Database | MongoDB |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Communication | REST API and Socket.IO |
| Real-Money Transactions | Not supported |
| Live Market Feed | Not integrated |

### Important Disclaimer

TRADEX is currently a demonstration project for simulated binary trading workflows.

It does not provide real-money trading, actual financial execution, live broker connectivity, or guaranteed market prices.

All displayed trading activity must be understood as simulated activity using virtual funds.

---

## 19. Troubleshooting

### Frontend Does Not Start

Check that dependencies are installed:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

If Vite reports that another development process is already running, check the existing process before starting another instance.

### Backend Does Not Start

Check:

- Node.js and npm installation.
- Backend dependencies.
- Environment variables.
- Database connection configuration.
- Backend logs.

### API Returns an Error

Check:

- `VITE_API_BASE_URL`.
- Backend service availability.
- API route and HTTP method.
- Request payload.
- Authentication token.
- CORS configuration.

### Database Connection Fails

Check:

- `MONGODB_URI`.
- MongoDB network access.
- Database credentials.
- Database service availability.

### Socket.IO Does Not Connect

Check:

- `VITE_SOCKET_URL`.
- Backend availability.
- CORS settings.
- Socket.IO server configuration.
- Browser console errors.

### Production Changes Are Not Visible

Vite embeds frontend environment variables during the build.

After modifying frontend environment variables in Vercel, trigger a fresh production deployment and verify the new build.

---

## 20. Future Enhancements

Possible future improvements include:

- Additional automated backend and integration tests.
- More comprehensive monitoring and logging.
- Improved market simulation controls.
- Enhanced account and trading analytics.
- Additional asset and chart configuration options.
- Improved application security and audit logging.
- Performance optimization and scalability improvements.
- Additional deployment and operational automation.

These are potential enhancements and are not necessarily part of the current implementation.

---

## 21. Development Guidelines

When contributing to the project:

1. Understand the existing frontend and backend architecture.
2. Preserve the existing application interface unless a UI change is required.
3. Keep frontend and backend responsibilities separated.
4. Validate all incoming backend requests.
5. Keep sensitive configuration outside source control.
6. Test changes before deployment.
7. Maintain backward compatibility for existing API integrations where possible.
8. Update documentation when application behavior or configuration changes.
9. Do not introduce real-money trading or live financial integrations without an explicit project-scope change.

---

## 22. Project Summary

TRADEX is a full-stack binary trading demonstration platform built using React, Redux Toolkit, Node.js, Express, MongoDB, and Socket.IO.

It demonstrates how a modern trading application can connect an interactive frontend with backend authentication, database persistence, simulated market data, demo trade execution, and real-time communication.

The project is deployed using Vercel for the frontend and Render for the backend.

**Live Application:** https://binary-trading-platform.vercel.app

**GitHub Repository:** https://github.com/Priyanka-Mandal12/binary-trading-platform

**Project Mode:** Demo / Paper Trading Only

**Status:** Deployed and tested.

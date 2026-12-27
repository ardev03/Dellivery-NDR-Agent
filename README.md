# Dellivery NDR Agent

An AI-powered Non-Delivery Report (NDR) resolution agent designed to automate customer communication and help delivery operations teams resolve failed delivery attempts.

## 1. Problem Statement

Failed delivery attempts increase Return-to-Origin (RTO) costs and create additional workload for operations teams.

Dellivery NDR Agent aims to reduce manual intervention by using AI to understand customer messages, identify their intent, and assist with delivery resolution.

## 2. Key Features

- AI-powered customer message classification.
- English, Hindi and Hinglish message handling.
- Tamil intent classification support.
- Customer conversation flow for delivery reattempts.
- TMS API integration for NDR and shipment information.
- Reattempt scheduling with date and time-slot confirmation.
- Support for address update, prepaid, RTO and opt-out intents.
- Dry-run mode to prevent unintended live shipment updates.

## 3. Technology Stack

### Backend

- Node.js
- Express.js
- Google Gemini API
- Axios
- Bottleneck

### Frontend

- React.js
- Vite
- JavaScript
- CSS

### Integration

- Dellivery Sandbox TMS API
- REST APIs

## 4. Project Structure

```text
Dellivery-NDR-Agent/
│
├── backend/
│   ├── src/
│   │   ├── agent/
│   │   │   ├── agentOrchestrator.js
│   │   │   ├── ndrAgent.js
│   │   │   ├── intentClassifier.js
│   │   │   └── evaluateClassifier.js
│   │   │
│   │   ├── services/
│   │   │   └── tms.service.js
│   │   │
│   │   └── server.js
│   │
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── data/
│   └── Excluded from GitHub
│
├── .gitignore
└── README.md
```

## 5. Prerequisites

Before running the project, install:

- Node.js
- npm
- Git
- Google Gemini API key
- Dellivery Sandbox TMS API key

## 6. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/ardev03/Dellivery-NDR-Agent.git

cd Dellivery-NDR-Agent
```

### Step 2: Install Backend Dependencies

```bash
cd backend

npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

```env
PORT=5000

TMS_BASE_URL=https://d2fx6o52qv8n2b.cloudfront.net

TMS_API_KEY=your_tms_api_key

GEMINI_API_KEY=your_gemini_api_key

DRY_RUN=true
```

Replace the placeholder values with your own API credentials.

**Never upload `.env` or API credentials to GitHub.**

### Step 4: Start Backend Server

```bash
node src/server.js
```

Backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/health
```

### Step 5: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend

npm install
```

### Step 6: Start Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 7. Backend API Endpoints

| Method | Endpoint                        | Description                |
| ------ | ------------------------------- | -------------------------- |
| GET    | `/health`                       | Backend health check       |
| GET    | `/api/ndr`                      | Fetch NDR records          |
| GET    | `/api/shipments/:awb`           | Fetch shipment details     |
| POST   | `/api/agent/message`            | Process customer messages  |
| POST   | `/api/shipments/:awb/reattempt` | Request delivery reattempt |
| POST   | `/api/shipments/:awb/address`   | Update shipment address    |
| POST   | `/api/shipments/:awb/prepaid`   | Switch payment mode        |
| POST   | `/api/shipments/:awb/rto`       | Request RTO                |
| POST   | `/api/shipments/:awb/opt-out`   | Opt out of notifications   |

## 8. AI Agent Workflow

1. Retrieve NDR and shipment information from TMS.
2. Receive customer messages.
3. Analyze the customer's intent using AI.
4. Identify the appropriate resolution path.
5. Ask for required information and confirmation.
6. Prepare the appropriate shipment action.
7. Use dry-run mode during development to avoid unintended TMS updates.

## 9. Safety and Security

- API keys are stored in environment variables.
- `.env` files are excluded using `.gitignore`.
- `node_modules` is excluded from GitHub.
- Raw assignment datasets are excluded from the repository.
- Dry-run mode is enabled during development.
- Live shipment updates require appropriate validation and authorization.

## 10. Development Status

### Implemented and Locally Tested

- Backend server setup.
- Health check API.
- TMS NDR retrieval.
- AI intent classification.
- Multilingual intent test cases.
- Reattempt conversation flow.
- Date and delivery-slot confirmation.
- Dry-run confirmation workflow.

### Remaining Development

- Complete address verification and TMS write-back.
- Evaluation API endpoints.
- Persistent conversation storage.
- Operations dashboard and shipment timeline.
- Complete end-to-end testing.

_Note: This is an actively developed MVP. Features listed under remaining development are not yet complete._

## 11. GitHub Repository

[https://github.com/ardev03/Dellivery-NDR-Agent](https://github.com/ardev03/Dellivery-NDR-Agent)

---

**Project Name:** Dellivery NDR Agent  
**Project Type:** AI-powered Delivery Operations Automation  
**Backend:** Node.js and Express.js  
**Frontend:** React.js and Vite

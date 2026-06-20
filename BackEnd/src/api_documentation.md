# API Documentation

The Smart Phishing & Scam Detection Assistant REST API is organized around RESTful principles. All request and response bodies use JSON format.

## Authentication & Authorization

All endpoints except `/api/auth/**` and `/api/public/**` require a valid JWT bearer token. Include the token in the `Authorization` header as:
`Authorization: Bearer <your_jwt_token>`

---

### 1. User Registration
Creates a new user account and returns a valid JWT session token.

* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "johndoe@example.com",
    "password": "securepassword123",
    "role": "USER"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "username": "johndoe",
    "email": "johndoe@example.com",
    "role": "USER"
  }
  ```

---

### 2. User Login
Authenticates an existing user and issues a JWT token.

* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "username": "johndoe", // Can be username or email
    "password": "securepassword123"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "username": "johndoe",
    "email": "johndoe@example.com",
    "role": "USER"
  }
  ```

---

## Threat Scanning Endpoints

### 3. Phishing URL Scan
Analyzes a URL for typosquatting, subdomain abuse, and suspicious keyword combinations.

* **URL**: `/api/scans/url`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "url": "http://secure-paypal-login.net/update-billing"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "id": 1,
    "type": "URL",
    "content": "http://secure-paypal-login.net/update-billing",
    "title": "URL Scan: secure-paypal-login.net",
    "riskScore": 95,
    "threatLevel": "HIGH_RISK",
    "explanation": "### 🛡️ Threat Analysis Report\n...",
    "createdAt": "2026-06-17T11:30:00"
  }
  ```

---

### 4. Message Content Scan
Analyzes email, SMS, or WhatsApp message bodies for financial baits, pressure language, and malicious hyperlinks.

* **URL**: `/api/scans/message`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "content": "URGENT: Your account is suspended. Confirm your identity immediately at http://paypal-secure-update.net/login to prevent block.",
    "type": "SMS" // Supported: SMS, WHATSAPP, EMAIL
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "id": 2,
    "type": "SMS",
    "content": "URGENT: Your account is...",
    "title": "SMS Scan: URGENT: Your account...",
    "riskScore": 100,
    "threatLevel": "HIGH_RISK",
    "explanation": "### 🛡️ Threat Analysis Report\n...",
    "createdAt": "2026-06-17T11:32:00"
  }
  ```

---

### 5. Fake Job Offer Detection
Inspects job listings and offers for upfront equipment fee scams, chat-based interviews, and free host recruiter emails.

* **URL**: `/api/scans/job-offer`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "title": "Remote Data Entry Clerk",
    "description": "Simple data entry from home. Earn $1500 weekly. No experience required. Refunable training fee deposit of $50 required. Chat interview conducted via Telegram.",
    "contactEmail": "hr-recruiting@gmail.com",
    "salaryInfo": "$1500/week"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "title": "Remote Data Entry Clerk",
    "riskScore": 95,
    "threatLevel": "HIGH_RISK",
    "reasons": [
      "Upfront payment request detected: 'refundable fee'...",
      "Recruiter contact email uses a free domain (hr-recruiting@gmail.com)...",
      "Interviews conducted entirely through mobile chat apps (telegram)..."
    ],
    "verdict": "FAKE_JOB_FRAUD",
    "timestamp": 1781700000000
  }
  ```

---

## Report History & Search

### 6. User Scan History
Fetches a paginated history of scans performed by the currently authenticated user.

* **URL**: `/api/scans/history?page=0&size=10`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**:
  ```json
  {
    "content": [
      {
        "id": 2,
        "type": "SMS",
        "content": "URGENT: Your account...",
        "riskScore": 100,
        "threatLevel": "HIGH_RISK",
        "createdAt": "2026-06-17T11:32:00"
      }
    ],
    "totalPages": 1,
    "totalElements": 1,
    "size": 10,
    "number": 0
  }
  ```

---

### 7. Search & Filter Reports
Allows users to search public logs by keywords or filter by risk levels.

* **URL**: `/api/scans/reports?query=paypal&threatLevel=HIGH_RISK&page=0&size=10`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**:
  ```json
  {
    "content": [
      {
        "id": 1,
        "type": "URL",
        "content": "http://secure-paypal-login.net/update-billing",
        "riskScore": 95,
        "threatLevel": "HIGH_RISK"
      }
    ],
    "totalPages": 1,
    "totalElements": 1
  }
  ```

---

## Admin Analytics Dashboard

### 8. Admin Dashboard Stats
Provides system metrics, totals, daily scan activity trends, and recent threats. Mapped to ADMIN users only.

* **URL**: `/api/admin/dashboard`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <token>` (Must belong to ADMIN role)
* **Success Response (200 OK)**:
  ```json
  {
    "totalUsers": 24,
    "totalScans": 352,
    "highRiskScans": 98,
    "recentThreats": [
      {
        "id": 15,
        "type": "URL",
        "content": "http://g00gle-accounts-login.xyz",
        "riskScore": 85,
        "threatLevel": "HIGH_RISK"
      }
    ],
    "dailyAnalytics": [
      {
        "scan_date": "2026-06-17",
        "scan_count": 42
      }
    ]
  }
  ```

---

## Public Integration Endpoints

### 9. Browser Extension Public API
Unauthenticated endpoint designed for web browser extensions to scan pages on-the-fly.

* **URL**: `/api/public/extension/scan?url=http://secure-netflix-billing.com`
* **Method**: `GET`
* **Success Response (200 OK)**:
  ```json
  {
    "url": "http://secure-netflix-billing.com",
    "riskScore": 90,
    "threatLevel": "HIGH_RISK",
    "verdict": "BLOCKED",
    "reasons": [
      "Typosquatting: Domain contains the brand name 'netflix'...",
      "Matches blacklisted suspicious domain: support-netflix-billing.com..."
    ],
    "timestamp": 1781700000000
  }
  ```

---

### 10. WhatsApp Webhook API
Integrates with Twilio or custom WhatsApp message gateways to automatically grade text forwards and respond.

* **URL**: `/api/public/whatsapp/webhook`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "from": "whatsapp:+14155238886",
    "body": "Congrats! You won 1 million dollars gift card! Claim prize here: http://secure-g00gle.com"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "from": "whatsapp:+14155238886",
    "isScam": true,
    "riskScore": 100,
    "reasons": [
      "Financial or reward bait detected: 'prize'...",
      "Urgency pressure phrase detected: 'immediate'...",
      "Embedded Link [http://secure-g00gle.com]: Visual homograph mimicry detected..."
    ],
    "replyText": "🚨 *SMART SCAM DETECT ALERT* 🚨\nThis message has been flagged as a *HIGH RISK SCAM* (Score: 100%).\n⚠️ *DO NOT* click any links or provide personal information."
  }
  ```

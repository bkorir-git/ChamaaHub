# ChamaaHub – Chama & Savings Group Management Platform

**Simplifying savings groups through technology.**

ChamaaHub is a web-based platform designed to help savings groups (Chamas) manage their financial activities digitally. It provides tools for managing members, tracking contributions, handling loan applications, monitoring repayments, and maintaining transparent financial records.

The platform aims to simplify group administration, improve accountability, and make financial information accessible to members.

## 🌐 Live Application

- **Frontend:** https://chamaahub-henna.vercel.app/
- **Backend API:** https://chamaahub.onrender.com/api/v1/
- **GitHub Repository:** https://github.com/bkorir-git/ChamaaHub

## ✨ Key Features

### 👨‍💼 System Administrator
- Create and manage Chairperson accounts.
- View and manage registered Chamas.
- Oversee platform activities.

### 👥 Chairperson
- Create and manage a Chama.
- Register and manage members.
- Set contribution amounts and frequencies.
- Create and track group contributions.
- Review and approve manual contribution payments.
- Manage loan applications and repayments.
- Monitor group financial activities.

### 🙋 Members
- Access group information.
- View contribution records.
- Submit contribution payments.
- Make contributions through M-Pesa STK Push.
- Apply for loans.
- Track loan balances and repayments.
- View transaction history.

### 💰 Financial Management
- Contribution tracking and payment verification.
- M-Pesa Daraja API integration.
- Manual payment submission and approval.
- Loan application and repayment tracking.
- Financial records and reporting.

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Bootstrap, CSS |
| Icons | Lucide React |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | JWT (JSON Web Tokens) |
| Database | SQLite (development), PostgreSQL (production) |
| Payment Integration | Safaricom Daraja API |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git & GitHub |

## 🔐 Authentication & Security

ChamaaHub uses JWT-based authentication to secure communication between the React frontend and Django REST Framework backend.

- Access tokens authenticate protected API requests.
- Refresh tokens support obtaining new access tokens.
- Bearer token authorization is used for API requests.
- Role-based permissions restrict access to relevant functionality.

## 💳 M-Pesa Integration

The platform integrates with the Safaricom Daraja API to support M-Pesa STK Push payments.

The payment workflow includes:
1. A member initiates a contribution payment.
2. The backend sends an STK Push request.
3. The member receives a payment prompt.
4. Safaricom sends the transaction result to the configured callback endpoint.
5. The backend verifies the payment details and updates the contribution record.

Manual payments can also be submitted for review and approval.

## 🏗️ Application Architecture

```text
             USERS
               |
               v
       REACT FRONTEND
          (Vite)
               |
         REST API / JWT
               |
               v
       DJANGO BACKEND
      (Django REST API)
               |
       +-------+-------+
       |               |
       v               v
   DATABASE       SAFARICOM
 (PostgreSQL)     DARAJA API
```

## 🚀 Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/bkorir-git/ChamaaHub.git
cd ChamaaHub
```

### 2. Backend setup

```bash
python -m venv .venv
```

Activate the virtual environment:

**Windows:**
```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the required environment variables for your local backend, database, and Daraja credentials before using integrations.

## 📁 Project Structure

```text
ChamaaHub/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── myapp/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   └── ...
│
├── chamaahub/
│   ├── settings.py
│   ├── urls.py
│   └── ...
│
├── manage.py
└── requirements.txt
```

## 🎯 Project Objective

ChamaaHub aims to digitize the management of savings groups by providing a centralized platform for financial tracking, contribution management, loan administration, and improved transparency.

## 👨‍💻 Developer

**Brian Kiptoo Korir**

Full-Stack Developer

- GitHub: [@bkorir-git](https://github.com/bkorir-git)

---

⭐ If you find this project interesting, consider giving the repository a star.

**Built with Python, Django, React, and a passion for solving real-world problems through technology.**
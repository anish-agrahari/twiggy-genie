# 🍔 Twiggy Genie

**An AI-powered food ordering and restaurant discovery platform.**

Twiggy Genie is a full-stack food ordering application that allows users to explore restaurants, discover dishes, manage their cart, place orders, and receive personalized food recommendations.

## 🌐 Live Demo

- **Frontend:** https://twiggy-genie-blue-eta.vercel.app/
- **Backend API:** https://twiggy-genie-8yri.onrender.com
- **API Documentation:** https://twiggy-genie-8yri.onrender.com/docs

## ✨ Features

- User registration and login
- User profile management
- Restaurant discovery and browsing
- Dish search, filtering, and pagination
- Cuisine-based filtering
- Vegetarian and Jain-friendly dish information
- Shopping cart management
- Checkout and order placement
- Cash on Delivery (COD)
- Simulated online payment
- Order history and cancellation
- Food recommendation system

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Data Validation | Pydantic |
| Deployment – Frontend | Vercel |
| Deployment – Backend | Render |
| Database Hosting | Neon |

## 🏗️ Project Architecture

```text
Twiggy Genie
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   ├── create_tables.py
│   └── import_dataset.py
│
├── requirements.txt
├── .gitignore
└── README.md
```

## 📊 Dataset

The application database is populated with:

- 120 restaurants
- 3,000 dishes
- Multiple cuisine categories
- Restaurant and dish information across multiple Indian cities

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/anish-agrahari/twiggy-genie.git
cd twiggy-genie
```

### 2. Set up the backend

```bash
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Configure the following variables using your own PostgreSQL database credentials:

```env
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
SECRET_KEY=your_secret_key
```

Never commit your `.env` file or expose database credentials.

### 4. Start the backend

```bash
cd backend
uvicorn app.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Security

- Password hashing
- JWT-based authentication
- Environment-based configuration
- Cross-Origin Resource Sharing (CORS) configuration

## 💳 Payment Information

The application currently supports Cash on Delivery and simulated online payments. Online payment simulation does not process real financial transactions.

## ☁️ Deployment

- Frontend hosted on Vercel.
- Backend hosted on Render.
- PostgreSQL database hosted on Neon.

**Note:** The Render free instance may sleep during inactivity, resulting in a delay on the first request.

## 👨‍💻 Developer

Developed as a full-stack food ordering and restaurant discovery project.

**GitHub:** https://github.com/anish-agrahari/twiggy-genie

---

*Twiggy Genie – Discover food. Explore restaurants. Order with ease.*

# Library & Book Rental Management System

A MERN stack web application that allows users to browse books, search for books, manage rental carts, and rent books online with email confirmation.

## Technologies Used

- MongoDB
- Express.js
- React.js
- Node.js
- JWT Authentication
- Multer & MongoDB GridFS
- Nodemailer

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/GivanthaKottapolage/Library_and_book_management_system.git
cd Library_and_book_management_system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure your MongoDB connection string and JWT secret.

Seed the demo books:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL provided by Vite (usually `http://localhost:5173`).

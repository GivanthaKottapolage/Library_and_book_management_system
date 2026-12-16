# Library & Book Rental Management System

A MERN stack web application that allows users to browse books, search and filter the catalog, manage rental carts, and rent books online with email confirmation.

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
cd Library_&_Book_Rental_Management_System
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

Open the local URL provided by Vite (usually `http://localhost:5173`).

## Notes

- MongoDB Atlas is required for database storage and transaction support.
- The seed script creates 22 demo books with cover images stored in GridFS.
- Ethereal Email is used for testing rental confirmation emails.
- Do not upload your `.env` files or sensitive credentials to GitHub.
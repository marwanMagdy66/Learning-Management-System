# Learning Management System (LMS)

A full-stack Learning Management System built to provide a platform where instructors can create and manage courses, while students can explore courses, purchase access, and learn through structured lessons.

The project follows a monorepo structure, keeping the backend and frontend in separate directories.

## Project Structure

```text
Learning-Management-System/
├── backend/       # NestJS REST API
├── frontend/      # React application
└── README.md
```

## Tech Stack

### Backend
- Node.js
- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Paymob Payment Integration

### Frontend
- React
- TypeScript
- Vite

## Core Features

- Role-based access control:
  - Admin
  - Instructor
  - Student
- User authentication and authorization
- Course creation and management
- Course sections and lessons
- Course prerequisites and requirements
- Course audience definition (Who this course is for)
- Course purchasing and student enrollment
- Payment processing integration
- Protected course content
- Structured learning experience

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/marwanMagdy66/Learning-Management-System.git
cd Learning-Management-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your environment variables using the backend `.env.example` file.

Then run the database migrations:

```bash
npx prisma migrate dev
```

Start the backend development server:

```bash
npm run start:dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables using the frontend `.env.example` file.

Start the development server:

```bash
npm run dev
```

## Environment Variables

The backend and frontend require separate environment configuration files.

- Backend: `backend/.env`
- Frontend: `frontend/.env`

Never commit real environment variables, API keys, or database credentials to the repository.

## Development Status

This project is under active development. New features, improvements, and integrations are being added as development progresses.

## Author

**Marwan Magdy**

- GitHub: [marwanMagdy66](https://github.com/marwanMagdy66)
- LinkedIn: [Marwan Magdy](https://www.linkedin.com/in/marwan-magdy-31a619232/)
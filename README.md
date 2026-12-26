# MentorLagbe – Smart Tuition & Mentorship Platform

MentorLagbe is a web-based tuition and mentorship platform connecting students with tutors. Students can explore tuition opportunities, apply, manage applications, and bookmark tuition posts. Tutors can publish tuition posts and manage applicants. Admins manage users, tuition approvals, and platform activities.

## Project Structure

```text
MentorLagbe/
├── client/     # Next.js frontend
└── server/     # Express.js backend
```

## Technologies Used

### Client
- Next.js 16.5.2
- React 19.3.1
- JavaScript
- Tailwind CSS 4
- Better Auth

### Server
- Node.js
- Express.js
- MongoDB
- Mongoose
- Better Auth
- JWT
- Stripe

## Key Features

### Student
- Secure registration and login.
- Browse approved and active tuition posts.
- Search and filter tuition opportunities.
- View tuition details and apply.
- Manage submitted applications.
- Bookmark tuition posts.
- Upgrade to Student Pro.

### Tutor
- Register and log in as a tutor.
- Create and manage tuition posts.
- View student applications.
- Accept or reject applicants.
- Upgrade to Tutor Pro for additional facilities.

### Admin
- Manage registered users.
- Activate or deactivate user accounts.
- Approve or reject tuition posts.
- Monitor payments and revenue.

### Additional Features
- Role-based authentication and authorization.
- JWT-protected API routes.
- Stripe payment integration.
- Free and Pro membership plans.
- Responsive interface.
- Light and dark theme support.

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB database
- Stripe account for payment testing

### 1. Clone the Repository

```bash
git clone [YOUR_REPOSITORY_URL]
```

### 2. Setup the Server

```bash
cd server
npm install
```

Create a `.env` file inside the server directory. See the Server README for the required environment variables.

Start the backend:

```bash
npm run dev
```

### 3. Setup the Client

Open another terminal:

```bash
cd client
npm install
```

Create a `.env.local` file inside the client directory:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

The frontend currently uses `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}` as its backend API address.

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Admin and Test Credentials

Credentials will be provided separately for project evaluation.

- Admin Email: [ADMIN_EMAIL]
- Admin Password: [ADMIN_PASSWORD]
- Tutor Email: [TUTOR_EMAIL]
- Tutor Password: [TUTOR_PASSWORD]
- Student Email: [STUDENT_EMAIL]
- Student Password: [STUDENT_PASSWORD]

## Live Demo

[Live Website URL – To be added]

## Security

Never commit `.env`, `.env.local`, API keys, database credentials, or other secret values to GitHub.

## Author

**Sumaiya Islam Rouja**

- GitHub: https://github.com/itzsumu
- LinkedIn: https://www.linkedin.com/in/sumaiya-islam-rouja-9b50132ab/

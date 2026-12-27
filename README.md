# MentorLagbe – Smart Tuition & Mentorship Platform

MentorLagbe is a web-based tuition and mentorship platform that connects students with tutors. Students can explore tuition opportunities, submit applications, manage their applications, and bookmark tuition posts. Tutors can publish tuition opportunities and manage student applications. Admins can manage users, tuition approvals, and platform activities.

## Live Demo

**Frontend:** https://mentorlagbe-client-ym9b.onrender.com

**Backend API:** https://mentorlagbe-server-zhnn.onrender.com

## Project Structure

```text
MentorLagbe/
├── client/     # Next.js frontend
└── server/     # Express.js backend
```

## Technologies Used

- Next.js 16
- React
- JavaScript
- Tailwind CSS
- Better Auth
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Stripe

## Key Features

### Student
- Secure registration and login.
- Browse approved and active tuition posts.
- Search and filter tuition opportunities.
- View tuition details and apply.
- Manage submitted applications and track their status.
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
- Monitor payments and platform activities.

### Additional Features
- Role-based authentication and authorization.
- JWT-protected API routes.
- Stripe payment integration.
- Free and Pro membership plans.
- Responsive user interface.
- Light and dark theme support.

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB
- Stripe account (for payment testing)

### 1. Clone the Repository

```bash
git clone https://github.com/itzsumu/MentorLagbe-client.git
```

### 2. Navigate to the Client Folder

```bash
cd client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the client directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

For production, configure `NEXT_PUBLIC_API_URL` with the deployed backend API URL:

```env
NEXT_PUBLIC_API_URL=https://mentorlagbe-server-zhnn.onrender.com/api
```

### 5. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Test Accounts

Admin, Tutor, and Student test account credentials will be provided separately for project evaluation.

## Related Project

**Backend Server:** https://mentorlagbe-server-zhnn.onrender.com

## Security

- Never commit `.env` or `.env.local` files.
- Keep API keys, database credentials, and secret values private.
- Use environment variables for sensitive configuration.

## Author

**Sumaiya Islam Rouja**

- GitHub: https://github.com/itzsumu
- LinkedIn: https://www.linkedin.com/in/sumaiya-islam-rouja-9b50132ab/
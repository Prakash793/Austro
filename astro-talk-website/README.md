# Astro Talk - Free Astrology Website

A beautiful, free astrology website where users can register, login, and get personalized astrology readings based on their date of birth.

## Features

- ✨ User Registration & Login
- 🔐 Admin and User roles
- 🔮 Personalized Astrology Readings based on Date of Birth
- ⭐ Zodiac Sign Calculation
- 🔢 Numerology (Life Path Number)
- 💫 Daily Horoscope
- 💕 Compatibility Information
- 🍀 Lucky Numbers, Colors, and Days
- 👑 Admin Panel to view all users

## Tech Stack

- **Frontend**: React.js with React Router
- **Backend**: Node.js with Express
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Installation

1. Navigate to the project directory:
```bash
cd astro-talk-website
```

2. Install server dependencies:
```bash
npm install
```

3. Install client dependencies:
```bash
cd client
npm install
cd ..
```

Or install all at once:
```bash
npm run install-all
```

## Running the Application

### Development Mode

1. Start the backend server:
```bash
npm start
# or for auto-reload:
npm run dev
```

2. In a new terminal, start the frontend:
```bash
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Production Build

1. Build the React app:
```bash
npm run build
```

2. Start the server (it will serve the built React app):
```bash
npm start
```

## Default Admin Credentials

- **Email**: admin@astrotalk.com
- **Password**: admin123

## API Endpoints

- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `POST /api/astrology-reading` - Get astrology reading (requires authentication)
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/verify` - Verify JWT token

## Project Structure

```
astro-talk-website/
├── server.js              # Express server and API routes
├── package.json           # Server dependencies
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── App.js        # Main app component
│   │   └── index.js      # Entry point
│   └── package.json      # Client dependencies
└── README.md
```

## Features in Detail

### Authentication
- Secure user registration and login
- JWT-based authentication
- Role-based access (Admin/User)

### Astrology Reading
When a user enters their date of birth, the system calculates:
- Zodiac Sign (based on birth date)
- Zodiac Element, Ruling Planet, and Symbol
- Life Path Number (Numerology)
- Daily Horoscope
- Personality Traits
- Compatibility with other signs
- Lucky Numbers, Colors, and Days

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens expire after 7 days
- Admin routes are protected
- CORS enabled for development

## License

MIT License - Free to use and modify

## Contributing

Feel free to submit issues and enhancement requests!


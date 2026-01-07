const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('client/build'));

// In-memory database (replace with real DB in production)
const users = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@astrotalk.com',
    password: '$2a$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', // password: admin123
    role: 'admin'
  }
];

// Initialize admin password
(async () => {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  users[0].password = hashedPassword;
})();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Register new user
app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password: hashedPassword,
      role: 'user'
    };

    users.push(newUser);

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get astrology reading based on DOB
app.post('/api/astrology-reading', authenticateToken, (req, res) => {
  try {
    const { dateOfBirth, time, place } = req.body;

    if (!dateOfBirth) {
      return res.status(400).json({ error: 'Date of birth is required' });
    }

    const dob = new Date(dateOfBirth);
    const reading = calculateAstrologyReading(dob, time, place);

    res.json(reading);
  } catch (error) {
    res.status(500).json({ error: 'Error calculating astrology reading' });
  }
});

// Calculate astrology reading
function calculateAstrologyReading(dob, time, place) {
  const month = dob.getMonth() + 1;
  const day = dob.getDate();
  const year = dob.getFullYear();

  // Determine zodiac sign
  const zodiacSign = getZodiacSign(month, day);
  
  // Calculate age
  const today = new Date();
  const age = today.getFullYear() - year;
  
  // Get zodiac details
  const zodiacInfo = zodiacSigns[zodiacSign];
  
  // Calculate numerology
  const lifePathNumber = calculateLifePathNumber(day, month, year);
  
  // Generate personalized reading
  const reading = {
    zodiacSign,
    zodiacInfo,
    dateOfBirth: dob.toISOString().split('T')[0],
    age,
    lifePathNumber,
    numerology: numerologyMeanings[lifePathNumber],
    dailyHoroscope: generateDailyHoroscope(zodiacSign),
    personality: generatePersonalityReading(zodiacSign),
    compatibility: generateCompatibility(zodiacSign),
    luckyNumbers: generateLuckyNumbers(zodiacSign, day, month, year),
    luckyColors: zodiacInfo.luckyColors,
    luckyDays: zodiacInfo.luckyDays
  };

  return reading;
}

// Get zodiac sign from date
function getZodiacSign(month, day) {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
  return 'Pisces';
}

// Calculate life path number
function calculateLifePathNumber(day, month, year) {
  const reduceNumber = (num) => {
    while (num > 9 && num !== 11 && num !== 22 && num !== 33) {
      num = num.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    }
    return num;
  };
  
  const dayReduced = reduceNumber(day);
  const monthReduced = reduceNumber(month);
  const yearReduced = reduceNumber(year);
  
  const lifePath = reduceNumber(dayReduced + monthReduced + yearReduced);
  return lifePath;
}

// Zodiac signs information
const zodiacSigns = {
  Aries: {
    element: 'Fire',
    rulingPlanet: 'Mars',
    symbol: 'Ram',
    luckyColors: ['Red', 'White'],
    luckyDays: ['Tuesday', 'Thursday'],
    traits: ['Courageous', 'Energetic', 'Independent', 'Impulsive']
  },
  Taurus: {
    element: 'Earth',
    rulingPlanet: 'Venus',
    symbol: 'Bull',
    luckyColors: ['Green', 'Pink'],
    luckyDays: ['Friday', 'Monday'],
    traits: ['Reliable', 'Patient', 'Practical', 'Stubborn']
  },
  Gemini: {
    element: 'Air',
    rulingPlanet: 'Mercury',
    symbol: 'Twins',
    luckyColors: ['Yellow', 'Silver'],
    luckyDays: ['Wednesday', 'Friday'],
    traits: ['Curious', 'Adaptable', 'Communicative', 'Indecisive']
  },
  Cancer: {
    element: 'Water',
    rulingPlanet: 'Moon',
    symbol: 'Crab',
    luckyColors: ['White', 'Silver'],
    luckyDays: ['Monday', 'Thursday'],
    traits: ['Intuitive', 'Emotional', 'Nurturing', 'Moody']
  },
  Leo: {
    element: 'Fire',
    rulingPlanet: 'Sun',
    symbol: 'Lion',
    luckyColors: ['Gold', 'Orange'],
    luckyDays: ['Sunday', 'Tuesday'],
    traits: ['Confident', 'Creative', 'Generous', 'Arrogant']
  },
  Virgo: {
    element: 'Earth',
    rulingPlanet: 'Mercury',
    symbol: 'Virgin',
    luckyColors: ['Navy Blue', 'Beige'],
    luckyDays: ['Wednesday', 'Friday'],
    traits: ['Analytical', 'Practical', 'Perfectionist', 'Critical']
  },
  Libra: {
    element: 'Air',
    rulingPlanet: 'Venus',
    symbol: 'Scales',
    luckyColors: ['Pink', 'Light Blue'],
    luckyDays: ['Friday', 'Saturday'],
    traits: ['Diplomatic', 'Harmonious', 'Social', 'Indecisive']
  },
  Scorpio: {
    element: 'Water',
    rulingPlanet: 'Pluto',
    symbol: 'Scorpion',
    luckyColors: ['Black', 'Deep Red'],
    luckyDays: ['Tuesday', 'Thursday'],
    traits: ['Intense', 'Passionate', 'Mysterious', 'Jealous']
  },
  Sagittarius: {
    element: 'Fire',
    rulingPlanet: 'Jupiter',
    symbol: 'Archer',
    luckyColors: ['Purple', 'Blue'],
    luckyDays: ['Thursday', 'Friday'],
    traits: ['Adventurous', 'Optimistic', 'Philosophical', 'Impatient']
  },
  Capricorn: {
    element: 'Earth',
    rulingPlanet: 'Saturn',
    symbol: 'Goat',
    luckyColors: ['Brown', 'Black'],
    luckyDays: ['Saturday', 'Tuesday'],
    traits: ['Ambitious', 'Disciplined', 'Responsible', 'Pessimistic']
  },
  Aquarius: {
    element: 'Air',
    rulingPlanet: 'Uranus',
    symbol: 'Water Bearer',
    luckyColors: ['Blue', 'Silver'],
    luckyDays: ['Saturday', 'Sunday'],
    traits: ['Independent', 'Innovative', 'Humanitarian', 'Unpredictable']
  },
  Pisces: {
    element: 'Water',
    rulingPlanet: 'Neptune',
    symbol: 'Fish',
    luckyColors: ['Sea Green', 'Lavender'],
    luckyDays: ['Thursday', 'Monday'],
    traits: ['Compassionate', 'Artistic', 'Intuitive', 'Escapist']
  }
};

// Numerology meanings
const numerologyMeanings = {
  1: 'Leader, independent, pioneering',
  2: 'Cooperative, diplomatic, peacemaker',
  3: 'Creative, expressive, optimistic',
  4: 'Practical, organized, builder',
  5: 'Adventurous, freedom-loving, curious',
  6: 'Nurturing, responsible, harmonious',
  7: 'Spiritual, analytical, introspective',
  8: 'Ambitious, materialistic, powerful',
  9: 'Humanitarian, compassionate, idealistic',
  11: 'Intuitive, inspirational, visionary',
  22: 'Master builder, practical idealist',
  33: 'Master teacher, compassionate healer'
};

// Generate daily horoscope
function generateDailyHoroscope(sign) {
  const horoscopes = {
    Aries: 'Today brings new opportunities for leadership. Trust your instincts and take bold steps forward.',
    Taurus: 'Focus on stability and long-term goals. Your patience will be rewarded.',
    Gemini: 'Communication is key today. Express your ideas clearly and listen to others.',
    Cancer: 'Emotional connections deepen. Trust your intuition in personal matters.',
    Leo: 'Your creative energy is high. Share your talents and inspire others.',
    Virgo: 'Attention to detail pays off. Organize your thoughts and plans carefully.',
    Libra: 'Balance and harmony are important. Seek compromise in relationships.',
    Scorpio: 'Transformation is possible. Let go of what no longer serves you.',
    Sagittarius: 'Adventure calls. Explore new ideas and expand your horizons.',
    Capricorn: 'Hard work brings recognition. Stay focused on your goals.',
    Aquarius: 'Innovation and originality shine. Think outside the box.',
    Pisces: 'Intuition guides you. Trust your inner voice and creative impulses.'
  };
  return horoscopes[sign] || 'A day of possibilities awaits you.';
}

// Generate personality reading
function generatePersonalityReading(sign) {
  const info = zodiacSigns[sign];
  return `As a ${sign}, you are influenced by the ${info.element} element and ruled by ${info.rulingPlanet}. Your symbol, the ${info.symbol}, represents your core nature. You are known for being ${info.traits.join(', ')}.`;
}

// Generate compatibility
function generateCompatibility(sign) {
  const compatibility = {
    Aries: 'Best with: Leo, Sagittarius, Gemini | Challenging with: Cancer, Capricorn',
    Taurus: 'Best with: Virgo, Capricorn, Cancer | Challenging with: Leo, Aquarius',
    Gemini: 'Best with: Libra, Aquarius, Aries | Challenging with: Virgo, Pisces',
    Cancer: 'Best with: Scorpio, Pisces, Taurus | Challenging with: Aries, Libra',
    Leo: 'Best with: Aries, Sagittarius, Gemini | Challenging with: Scorpio, Taurus',
    Virgo: 'Best with: Taurus, Capricorn, Cancer | Challenging with: Gemini, Sagittarius',
    Libra: 'Best with: Gemini, Aquarius, Leo | Challenging with: Cancer, Capricorn',
    Scorpio: 'Best with: Cancer, Pisces, Virgo | Challenging with: Leo, Aquarius',
    Sagittarius: 'Best with: Aries, Leo, Aquarius | Challenging with: Virgo, Pisces',
    Capricorn: 'Best with: Taurus, Virgo, Scorpio | Challenging with: Aries, Libra',
    Aquarius: 'Best with: Gemini, Libra, Sagittarius | Challenging with: Taurus, Scorpio',
    Pisces: 'Best with: Cancer, Scorpio, Taurus | Challenging with: Gemini, Sagittarius'
  };
  return compatibility[sign] || 'Compatibility varies with individual connections.';
}

// Generate lucky numbers
function generateLuckyNumbers(sign, day, month, year) {
  const baseNumbers = {
    Aries: [1, 8, 17],
    Taurus: [2, 6, 24],
    Gemini: [3, 12, 21],
    Cancer: [4, 7, 28],
    Leo: [5, 19, 23],
    Virgo: [6, 15, 24],
    Libra: [7, 14, 27],
    Scorpio: [8, 13, 22],
    Sagittarius: [9, 18, 27],
    Capricorn: [10, 16, 26],
    Aquarius: [11, 20, 29],
    Pisces: [12, 19, 30]
  };
  
  const numbers = baseNumbers[sign] || [1, 7, 14];
  const personalNumber = day % 9 || 9;
  return [...new Set([...numbers, personalNumber])].slice(0, 5);
}

// Admin route to get all users (protected)
app.get('/api/admin/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  const userList = users.map(u => ({
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role
  }));
  
  res.json({ users: userList });
});

// Verify token
app.get('/api/verify', authenticateToken, (req, res) => {
  res.json({ user: req.user, valid: true });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


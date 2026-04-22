require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(async () => {
  console.log('MongoDB connected');
  // Seed users
  await seedUsers();
}).catch(err => console.log(err));

const seedUsers = async () => {
  const users = [
    { username: 'ops', email: 'ops@demo.com', password: 'ops123', role: 'OPS' },
    { username: 'finance', email: 'finance@demo.com', password: 'fin123', role: 'FINANCE' },
  ];

  for (const userData of users) {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = new User({ ...userData, password: hashedPassword });
      await user.save();
      console.log(`Seeded user: ${userData.email}`);
    }
  }
};

// Routes
app.use('/auth', require('./src/routes/auth'));
app.use('/vendors', require('./src/routes/vendors'));
app.use('/payouts', require('./src/routes/payouts'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
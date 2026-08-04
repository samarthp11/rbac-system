const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Signup: create a new user with a hashed password
async function signup(username, password, role) {
  const hashedPassword = await bcrypt.hash(password, 10); // 10 = hashing strength

  const newUser = new User({
    username,
    password: hashedPassword,
    role: role || 'Employee'
  });

  await newUser.save();
  return newUser;
}

// Login: verify password, issue a JWT token if correct
async function login(username, password) {
  const user = await User.findOne({ username });
  if (!user) {
    throw new Error("User not found");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Incorrect password");
  }

  // Token contains user id and role — this is what we'll check later for permissions
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return token;
}

module.exports = { signup, login };
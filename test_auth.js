require('dotenv').config();
const mongoose = require('mongoose');
const { signup, login } = require('./auth');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  // Create a test user
const user = await signup('bob', 'password123', 'Manager');
console.log("User created:", user.username, user.role);

const token = await login('bob', 'password123');
console.log("Login successful, token:", token);
  mongoose.connection.close();
}

run().catch(err => console.log("Error:", err.message));
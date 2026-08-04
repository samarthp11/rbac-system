const Resource = require('./models/Resource');
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { signup, login } = require('./auth');
const { verifyToken, requireRole } = require('./middleware/auth');

const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("Connection error:", err));

// Public route: signup
app.post('/signup', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await signup(username, password, role);
    res.json({ message: "User created", username: user.username, role: user.role });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Public route: login
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const token = await login(username, password);
    res.json({ token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// View all resources — anyone logged in can view
app.get('/resources', verifyToken, async (req, res) => {
  const resources = await Resource.find();
  res.json(resources);
});

// Create a resource — Admin and Manager only
app.post('/resources', verifyToken, requireRole('Admin', 'Manager'), async (req, res) => {
  const { title, content } = req.body;
  const resource = new Resource({ title, content, createdBy: req.user.id });
  await resource.save();
  res.json({ message: "Resource created", resource });
});

// Edit a resource — Admin and Manager only
app.put('/resources/:id', verifyToken, requireRole('Admin', 'Manager'), async (req, res) => {
  const { title, content } = req.body;
  const resource = await Resource.findByIdAndUpdate(
    req.params.id,
    { title, content },
    { new: true }
  );
  res.json({ message: "Resource updated", resource });
});

// Delete a resource — Admin only
app.delete('/resources/:id', verifyToken, requireRole('Admin'), async (req, res) => {
  await Resource.findByIdAndDelete(req.params.id);
  res.json({ message: "Resource deleted" });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
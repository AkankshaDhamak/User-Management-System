const express = require('express');
const router = express.Router();   // ✅ THIS LINE WAS MISSING

const User = require('../models/User'); // adjust path if needed

// ================= REGISTER =================
router.post('/register', async (req, res) => {
  try {
    const { name, email, contact, password } = req.body;

    const user = new User({ name, email, contact, password });
    await user.save();

    res.json({ message: 'Registered Successfully' });

  } catch (err) {
    res.status(500).json({ message: 'Error', error: err });
  }
});

// ================= LOGIN =================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    res.json({ user });

  } catch (err) {
    res.status(500).json({ message: 'Error', error: err });
  }
});

// ================= UPDATE =================
router.put('/update/:id', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, req.body);
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});

// ================= DELETE =================
router.delete('/delete/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});

module.exports = router;   // ✅ EXPORT ROUTER
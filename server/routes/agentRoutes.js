const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const DistributedList = require('../models/DistributedList')
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Create new agent (Admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    // Only allow admin to create agents
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const { name, email, mobile, password } = req.body;

    // Basic validations
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ msg: 'All fields are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: 'Invalid email format' });
    }

    if (password.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters long' });
    }

    const mobileRegex = /^(\+?[0-9]{1,3}[- ]?)?[0-9]{10}$/;

    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({ msg: 'Invalid mobile number. Please include 10 digits, with optional country code.' });
    }

    // Check if agent already exists
    let existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'Agent with this email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const agent = new User({
      name,
      email,
      mobile,
      password: hashedPassword,
      role: 'agent'
    });

    await agent.save();
    res.status(201).json({ msg: 'Agent created successfully', agent });
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get all agents
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }
    const agents = await User.find({ role: 'agent' }).select('-password');
    res.json(agents);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Delete agent (with reassignment of their items)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const agentId = req.params.id;
    const agent = await User.findByIdAndDelete(agentId);

    if (!agent) {
      return res.status(404).json({ msg: 'Agent not found' });
    }

    // 🔹 Find items belonging to this agent
    const agentLists = await DistributedList.find({ agentId });

    if (agentLists.length > 0) {
      // Collect all items from this agent
      let itemsToReassign = [];
      agentLists.forEach(list => {
        itemsToReassign = itemsToReassign.concat(list.items);
      });

      // Remove old lists
      await DistributedList.deleteMany({ agentId });

      // Get remaining agents
      const remainingAgents = await User.find({ role: 'agent' });
      if (remainingAgents.length === 0) {
        return res.status(400).json({ msg: 'No agents available to reassign items' });
      }

      // Redistribute items round-robin
      const redistributed = {};
      remainingAgents.forEach(a => (redistributed[a._id] = []));

      itemsToReassign.forEach((item, idx) => {
        const targetAgent = remainingAgents[idx % remainingAgents.length];
        redistributed[targetAgent._id].push(item);
      });

      // Save back to DB
      for (let targetAgentId of Object.keys(redistributed)) {
        if (redistributed[targetAgentId].length > 0) {
          await DistributedList.create({
            agentId: targetAgentId,
            items: redistributed[targetAgentId],
          });
        }
      }
    }

    res.json({ msg: 'Agent deleted and items reassigned successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Server error' });
  }
});


module.exports = router;

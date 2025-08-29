const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  mobile: { type: String },  // for agents
  role: { type: String, enum: ['admin', 'agent'], default: 'agent' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

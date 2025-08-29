const mongoose = require('mongoose');

const distributedListSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      firstName: { type: String, required: true },
      phone: { type: String, required: true },
      notes: { type: String }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('DistributedList', distributedListSchema);

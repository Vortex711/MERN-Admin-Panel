import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import DistributedList from '../models/DistributedList.js';

const router = express.Router();

/**
 * GET /api/dashboard/stats
 * Returns:
 * {
 *   totalAgents: number,
 *   totalItems: number,
 *   agentDistribution: [{ agentId, name, itemCount }],
 *   topAgents: [{ agentId, name, itemCount }]    // first 5 from agentDistribution
 * }
 */
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    // Parallelize the heavy work
    const [totalAgents, itemsAgg, distribution] = await Promise.all([
      // number of agents
      User.countDocuments({ role: 'agent' }),

      // total items across all DistributedList docs
      DistributedList.aggregate([
        { $project: { count: { $size: '$items' } } },
        { $group: { _id: null, total: { $sum: '$count' } } },
      ]),

      // items per agent (summing across multiple DistributedList docs per agent)
      DistributedList.aggregate([
        { $project: { agentId: 1, count: { $size: '$items' } } },
        { $group: { _id: '$agentId', itemCount: { $sum: '$count' } } },
        {
          $lookup: {
            from: 'users',            // Mongoose collection for User
            localField: '_id',
            foreignField: '_id',
            as: 'agent',
          },
        },
        { $unwind: '$agent' },
        {
          $project: {
            _id: 0,
            agentId: '$_id',
            name: '$agent.name',
            itemCount: 1,
          },
        },
        { $sort: { itemCount: -1, name: 1 } },
      ]),
    ]);

    const totalItems = itemsAgg[0]?.total || 0;
    const topAgents = distribution.slice(0, 5);

    res.json({
      totalAgents,
      totalItems,
      agentDistribution: distribution,
      topAgents,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

export default router

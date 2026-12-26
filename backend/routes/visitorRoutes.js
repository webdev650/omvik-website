const express = require('express');
const router = express.Router();
const {
  trackVisitor,
  getVisitorReport,
} = require('../controllers/visitorController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/track', trackVisitor);
router.get('/report', protect, admin, getVisitorReport);

module.exports = router;

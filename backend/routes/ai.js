const express = require('express');
const router = express.Router();
const { getRecommendation, rankEmployees } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/recommend', getRecommendation);
router.get('/rank', rankEmployees);

module.exports = router;

const router = require('express').Router();
const { profile, updateProfile, getBaker } = require('../controllers/bakerController');
const { verifyToken } = require('../middleware/authMiddleware');

// Authenticated baker profile routes
router.get('/profile', verifyToken, profile);
router.post('/profile', verifyToken, updateProfile);
router.put('/profile', verifyToken, updateProfile);

// Public storefront route by slug (defined after /profile to avoid parameter collision)
router.get('/:slug', getBaker);

module.exports = router;

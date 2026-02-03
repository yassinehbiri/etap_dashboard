const express = require('express');
const router = express.Router();
const { getAlerts } = require('../controllers/alertController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getAlerts);

module.exports = router;


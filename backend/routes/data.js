const express = require('express');
const router = express.Router();
const {
  getAllWells,
  getWellById,
  getProductionTrends,
  updateWellData,
  getKPIs,
} = require('../controllers/dataController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/wells', auth, getAllWells);
router.get('/well/:id', auth, getWellById);
router.get('/trends', auth, getProductionTrends);
router.get('/kpis', auth, getKPIs);
router.post('/update', auth, adminOnly, updateWellData);

module.exports = router;


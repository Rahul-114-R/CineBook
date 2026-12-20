const express = require('express');
const router = express.Router();
const foodController = require('../controllers/food.controller');

router.get('/', foodController.listFood);

module.exports = router;
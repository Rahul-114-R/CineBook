const foodRepository = require('../repositories/food.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/food
const listFood = asyncHandler(async (req, res) => {
  const [categories, items] = await Promise.all([
    foodRepository.listCategories(),
    foodRepository.listItems(),
  ]);
  apiSuccess(res, { categories, items });
});

module.exports = { listFood };
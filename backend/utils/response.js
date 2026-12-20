// Standardized API response envelope used across all controllers.
function apiSuccess(res, data = {}, message = 'Operation successful', status = 200) {
  return res.status(status).json({ success: true, data, message });
}

function apiError(res, message = 'Something went wrong', status = 400, data = null) {
  return res.status(status).json({ success: false, data, message });
}

module.exports = { apiSuccess, apiError };
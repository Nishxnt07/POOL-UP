const User = require('../models/User');

/**
 * Update user reliability score based on trip completion/cancellation
 * @param {String} userId - User ID
 * @param {String} action - 'complete', 'cancel', 'no-show'
 * @param {Boolean} isLastMinute - Whether cancellation was last minute (within 2 hours)
 */
async function updateReliabilityScore(userId, action, isLastMinute = false) {
  try {
    const user = await User.findById(userId);
    if (!user) return;
    
    let change = 0;
    
    switch (action) {
      case 'complete':
        // Small positive boost for completing trips
        change = 0.1;
        break;
      case 'cancel':
        // Negative impact for cancellations
        change = isLastMinute ? -0.5 : -0.3;
        break;
      case 'no-show':
        // Strong negative impact for no-shows
        change = -0.8;
        break;
      default:
        return;
    }
    
    // Update score within bounds (0-5)
    user.reliabilityScore = Math.max(0, Math.min(5, user.reliabilityScore + change));
    await user.save();
    
    return user.reliabilityScore;
  } catch (error) {
    console.error('Error updating reliability score:', error);
    return null;
  }
}

/**
 * Get reliability label based on score
 * @param {Number} score - Reliability score (0-5)
 * @returns {String} Label (High/Medium/Low)
 */
function getReliabilityLabel(score) {
  if (score >= 4.5) return 'High';
  if (score >= 3.0) return 'Medium';
  return 'Low';
}

/**
 * Check if cancellation is last minute (within 2 hours of ride)
 * @param {Date} rideDateTime - Ride date and time
 * @returns {Boolean}
 */
function isLastMinuteCancellation(rideDateTime) {
  const now = new Date();
  const rideTime = new Date(rideDateTime);
  const hoursUntilRide = (rideTime - now) / (1000 * 60 * 60);
  return hoursUntilRide <= 2 && hoursUntilRide > 0;
}

module.exports = {
  updateReliabilityScore,
  getReliabilityLabel,
  isLastMinuteCancellation
};







/**
 * Calculate fare for a ride
 * @param {Number} distanceKm - Distance in kilometers
 * @param {Number} baseFare - Base fare set by driver
 * @param {Date} dateTime - Date and time of the ride
 * @param {Number} seatsBooked - Number of seats being booked
 * @returns {Object} Fare breakdown
 */
function calculateFare(distanceKm, baseFare, dateTime, seatsBooked = 1) {
  // Time of day adjustment
  const hour = dateTime.getHours();
  let timeOfDayMultiplier = 1.0;
  let timeOfDayLabel = 'Off-peak';
  
  // Peak hours: 7-9 AM, 5-8 PM
  if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
    timeOfDayMultiplier = 1.2;
    timeOfDayLabel = 'Peak hours';
  }
  
  // Distance component (simple linear: ₹2 per km)
  const distanceComponent = distanceKm * 2;
  
  // Platform fee (₹5 per seat)
  const platformFeePerSeat = 5;
  const totalPlatformFee = platformFeePerSeat * seatsBooked;
  
  // Surge factor (for now, based on time of day only)
  let surgeFactor = timeOfDayMultiplier;
  
  // Final calculation
  const farePerSeat = (baseFare + distanceComponent) * surgeFactor + platformFeePerSeat;
  const totalFare = farePerSeat * seatsBooked;
  
  return {
    baseFare,
    distanceKm,
    distanceComponent,
    timeOfDayMultiplier,
    timeOfDayLabel,
    surgeFactor,
    platformFeePerSeat,
    totalPlatformFee,
    farePerSeat: Math.round(farePerSeat * 100) / 100,
    totalFare: Math.round(totalFare * 100) / 100
  };
}

/**
 * Generate fare breakdown explanation text
 * @param {Object} breakdown - Fare breakdown object
 * @returns {String} Explanation text
 */
function getFareExplanation(breakdown) {
  let explanation = `The fare is calculated based on:`;
  explanation += `\n• Base fare: ₹${breakdown.baseFare}`;
  explanation += `\n• Distance (${breakdown.distanceKm} km): ₹${breakdown.distanceComponent}`;
  explanation += `\n• Time of day (${breakdown.timeOfDayLabel}): ${(breakdown.timeOfDayMultiplier * 100).toFixed(0)}% multiplier`;
  
  if (breakdown.surgeFactor > 1.0) {
    explanation += `\n• Surge factor: ${(breakdown.surgeFactor * 100).toFixed(0)}% (due to ${breakdown.timeOfDayLabel.toLowerCase()})`;
  }
  
  explanation += `\n• Platform fee: ₹${breakdown.platformFeePerSeat} per seat`;
  explanation += `\n\nFinal fare per seat: ₹${breakdown.farePerSeat}`;
  
  return explanation;
}

module.exports = {
  calculateFare,
  getFareExplanation
};







/**
 * Calculate social match score between rider and driver
 * @param {Object} rider - Rider user object
 * @param {Object} driver - Driver user object
 * @returns {Object} Match info with score and tags
 */
function calculateSocialMatch(rider, driver) {
  const tags = [];
  let matchScore = 0;
  
  // Check workplace/college match
  if (rider.workplaceOrCollege && 
      driver.workplaceOrCollege && 
      rider.workplaceOrCollege.toLowerCase() === driver.workplaceOrCollege.toLowerCase()) {
    tags.push('Same workplace/college');
    matchScore += 3;
  }
  
  // Check community/area match
  if (rider.communityOrArea && 
      driver.communityOrArea && 
      rider.communityOrArea.toLowerCase() === driver.communityOrArea.toLowerCase()) {
    tags.push('Same community');
    matchScore += 2;
  }
  
  // Check language match
  if (rider.preferredLanguage && 
      driver.preferredLanguage && 
      rider.preferredLanguage.toLowerCase() === driver.preferredLanguage.toLowerCase()) {
    tags.push(`Speaks ${rider.preferredLanguage}`);
    matchScore += 1;
  }
  
  // Gender match (for women-only rides)
  if (rider.gender === 'female' && driver.gender === 'female') {
    tags.push('Women-only ride');
    matchScore += 1;
  }
  
  return {
    score: matchScore,
    tags: tags,
    hasMatch: matchScore > 0
  };
}

/**
 * Sort rides by social match score (highest first)
 * @param {Array} rides - Array of ride objects with populated driver
 * @param {Object} currentUser - Current user (rider)
 * @returns {Array} Sorted rides
 */
function sortRidesBySocialMatch(rides, currentUser) {
  return rides.map(ride => {
    const match = calculateSocialMatch(currentUser, ride.driver);
    return {
      ...ride.toObject(),
      socialMatch: match
    };
  }).sort((a, b) => {
    // First sort by social match score
    if (b.socialMatch.score !== a.socialMatch.score) {
      return b.socialMatch.score - a.socialMatch.score;
    }
    // Then by date (soonest first)
    return new Date(a.date) - new Date(b.date);
  });
}

module.exports = {
  calculateSocialMatch,
  sortRidesBySocialMatch
};







const cache = require('./cache');

const API_BASE = 'https://places.googleapis.com/v1/places:searchText';

const DAILY_LIMIT = 100;
let dailyCalls = 0;
let lastResetDate = new Date().toDateString();

function checkAndResetDailyCounter() {
  const today = new Date().toDateString();
  if (today !== lastResetDate) {
    dailyCalls = 0;
    lastResetDate = today;
  }
}

async function searchVenues(neighborhood, venueType) {
  const cacheKey = `${neighborhood.id}:${venueType}`;
  const cached = cache.get(cacheKey);
  if (cached) return { data: cached, fromCache: true };

  checkAndResetDailyCounter();
  if (dailyCalls >= DAILY_LIMIT) {
    throw new Error(`Daily API limit reached (${DAILY_LIMIT} calls). Try again tomorrow.`);
  }

  const typeFilter = venueType === 'bar'
    ? 'bars and cocktail lounges'
    : 'restaurants';

  const query = `new ${typeFilter} in ${neighborhood.name}, Chicago`;

  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
      'X-Goog-FieldMask': [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.rating',
        'places.userRatingCount',
        'places.priceLevel',
        'places.types',
        'places.editorialSummary',
        'places.photos',
        'places.googleMapsUri',
        'places.currentOpeningHours',
        'places.websiteUri',
        'places.primaryType'
      ].join(',')
    },
    body: JSON.stringify({
      textQuery: query,
      locationBias: {
        circle: {
          center: { latitude: neighborhood.center.lat, longitude: neighborhood.center.lng },
          radius: neighborhood.radius
        }
      },
      maxResultCount: 20,
      languageCode: 'en'
    })
  });

  dailyCalls++;

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Google Places API error: ${response.status} — ${err}`);
  }

  const result = await response.json();
  const places = (result.places || []).map(formatPlace);

  cache.set(cacheKey, places);
  return { data: places, fromCache: false };
}

function formatPlace(place) {
  return {
    placeId: place.id,
    name: place.displayName?.text || 'Unknown',
    address: place.formattedAddress || '',
    rating: place.rating || null,
    reviewCount: place.userRatingCount || 0,
    priceLevel: place.priceLevel || null,
    types: place.types || [],
    primaryType: place.primaryType || null,
    description: place.editorialSummary?.text || '',
    photoRef: place.photos?.[0]?.name || null,
    mapsUrl: place.googleMapsUri || '',
    website: place.websiteUri || '',
    hours: place.currentOpeningHours?.weekdayDescriptions || []
  };
}

function getPhotoUrl(photoRef, maxWidth = 400) {
  if (!photoRef) return null;
  return `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=${maxWidth}&key=${process.env.GOOGLE_PLACES_API_KEY}`;
}

function getApiStats() {
  checkAndResetDailyCounter();
  return { dailyCalls, dailyLimit: DAILY_LIMIT, cacheStats: cache.stats() };
}

module.exports = { searchVenues, getPhotoUrl, getApiStats };

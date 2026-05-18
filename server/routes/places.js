const express = require('express');
const router = express.Router();
const { NEIGHBORHOODS } = require('../config/neighborhoods');
const { searchVenues, getPhotoUrl, getApiStats } = require('../services/googlePlaces');
const { generateBuzzScores } = require('../services/claudeBuzz');

router.get('/venues/:neighborhoodId', async (req, res) => {
  try {
    const { neighborhoodId } = req.params;
    const { type = 'all' } = req.query;

    const neighborhood = NEIGHBORHOODS.find(n => n.id === neighborhoodId);
    if (!neighborhood) {
      return res.status(404).json({ error: 'Neighborhood not found' });
    }

    let allVenues = [];
    const types = type === 'all' ? ['bar', 'restaurant'] : [type];

    for (const venueType of types) {
      const result = await searchVenues(neighborhood, venueType);
      const tagged = result.data.map(v => ({ ...v, venueType }));
      allVenues = allVenues.concat(tagged);
    }

    const deduped = deduplicateVenues(allVenues);
    const withBuzz = await generateBuzzScores(deduped, neighborhood.name);
    withBuzz.sort((a, b) => b.buzzScore - a.buzzScore);

    res.json({
      neighborhood: neighborhood.name,
      count: withBuzz.length,
      venues: withBuzz
    });
  } catch (err) {
    console.error('Venue search error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.get('/photo', (req, res) => {
  const { ref, width } = req.query;
  if (!ref) return res.status(400).json({ error: 'Photo ref required' });
  const url = getPhotoUrl(ref, parseInt(width) || 400);
  res.redirect(url);
});

router.get('/neighborhoods', (req, res) => {
  res.json(NEIGHBORHOODS.map(n => ({
    id: n.id,
    name: n.name,
    description: n.description
  })));
});

router.get('/stats', (req, res) => {
  res.json(getApiStats());
});

function deduplicateVenues(venues) {
  const seen = new Map();
  for (const v of venues) {
    if (!seen.has(v.placeId)) {
      seen.set(v.placeId, v);
    }
  }
  return Array.from(seen.values());
}

module.exports = router;

const NEIGHBORHOODS = [
  {
    id: 'wicker-park',
    name: 'Wicker Park',
    center: { lat: 41.9088, lng: -87.6796 },
    radius: 1200,
    description: 'Trendy bars, craft cocktails, and eclectic dining'
  },
  {
    id: 'gold-coast',
    name: 'Gold Coast',
    center: { lat: 41.9028, lng: -87.6278 },
    radius: 1000,
    description: 'Upscale lounges, rooftop bars, and fine dining'
  },
  {
    id: 'edgewater',
    name: 'Edgewater',
    center: { lat: 41.9834, lng: -87.6600 },
    radius: 1200,
    description: 'Neighborhood gems, lakefront vibes, and hidden spots'
  }
];

const VENUE_TYPES = {
  bar: ['bar', 'night_club', 'wine_bar'],
  restaurant: ['restaurant', 'cafe', 'meal_takeaway']
};

module.exports = { NEIGHBORHOODS, VENUE_TYPES };

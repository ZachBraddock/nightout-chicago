const API = {
  baseUrl: window.location.origin,

  async getNeighborhoods() {
    const res = await fetch(`${this.baseUrl}/api/places/neighborhoods`);
    if (!res.ok) throw new Error('Failed to load neighborhoods');
    return res.json();
  },

  async getVenues(neighborhoodId, type = 'all') {
    const res = await fetch(
      `${this.baseUrl}/api/places/venues/${neighborhoodId}?type=${type}`
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error);
    }
    return res.json();
  },

  getPhotoUrl(photoRef, width = 400) {
    if (!photoRef) return null;
    return `${this.baseUrl}/api/places/photo?ref=${encodeURIComponent(photoRef)}&width=${width}`;
  },

  async getFavorites(token) {
    const res = await fetch(`${this.baseUrl}/api/favorites`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to load favorites');
    return res.json();
  },

  async addFavorite(token, venue) {
    const res = await fetch(`${this.baseUrl}/api/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(venue)
    });
    if (!res.ok) throw new Error('Failed to save favorite');
    return res.json();
  },

  async removeFavorite(token, placeId) {
    const res = await fetch(`${this.baseUrl}/api/favorites/${placeId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to remove favorite');
    return res.json();
  }
};

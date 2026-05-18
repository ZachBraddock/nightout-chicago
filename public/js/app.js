document.addEventListener('DOMContentLoaded', () => {
  const state = {
    neighborhoods: [],
    activeHood: null,
    activeFilter: 'all',
    venues: [],
    favorites: []
  };

  init();

  async function init() {
    setupFilters();
    setupAuthUI();
    initAuth();
    await loadNeighborhoods();
  }

  async function loadNeighborhoods() {
    try {
      const data = await API.getNeighborhoods();
      state.neighborhoods = data;
      state.activeHood = data[0]?.id || null;
      UI.renderNeighborhoods(data, state.activeHood, selectNeighborhood);
      if (state.activeHood) loadVenues();
    } catch (err) {
      UI.showToast('Failed to load neighborhoods');
      console.error(err);
    }
  }

  function selectNeighborhood(id) {
    state.activeHood = id;
    UI.renderNeighborhoods(state.neighborhoods, id, selectNeighborhood);
    loadVenues();
  }

  function setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeFilter = btn.dataset.type;
        loadVenues();
      });
    });
  }

  async function loadVenues() {
    UI.showLoading();
    try {
      const result = await API.getVenues(state.activeHood, state.activeFilter);
      state.venues = result.venues;
      UI.renderVenues(state.venues);
    } catch (err) {
      UI.showToast(err.message);
      document.getElementById('loading').classList.add('hidden');
      console.error(err);
    }
  }

  function initAuth() {
    const metaTag = document.querySelector('meta[name="supabase-url"]');
    const supabaseUrl = metaTag?.content || window.SUPABASE_URL || '';
    const supabaseKey = document.querySelector('meta[name="supabase-key"]')?.content
      || window.SUPABASE_ANON_KEY || '';

    Auth.onAuthChange = async (user) => {
      UI.updateAuthButton(user);
      if (user) {
        await loadFavorites();
      } else {
        state.favorites = [];
        UI.setFavoriteIds([]);
      }
    };

    Auth.init(supabaseUrl, supabaseKey);
  }

  function setupAuthUI() {
    const authBtn = document.getElementById('authBtn');
    const modal = document.getElementById('authModal');
    const modalClose = document.getElementById('modalClose');
    const googleBtn = document.getElementById('googleSignIn');

    authBtn.addEventListener('click', () => {
      if (Auth.isSignedIn()) {
        Auth.signOut();
        UI.showToast('Signed out');
      } else {
        modal.classList.remove('hidden');
      }
    });

    modalClose.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    googleBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
      Auth.signInWithGoogle();
    });
  }

  async function loadFavorites() {
    try {
      const token = Auth.getToken();
      if (!token) return;
      state.favorites = await API.getFavorites(token);
      UI.setFavoriteIds(state.favorites.map(f => f.place_id));
      if (state.venues.length) UI.renderVenues(state.venues);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    }
  }

  window.toggleFavorite = async function (placeId) {
    if (!Auth.isSignedIn()) {
      document.getElementById('authModal').classList.remove('hidden');
      return;
    }

    const token = Auth.getToken();
    const venue = state.venues.find(v => v.placeId === placeId);
    if (!venue) return;

    try {
      if (UI.favoriteIds.has(placeId)) {
        await API.removeFavorite(token, placeId);
        UI.favoriteIds.delete(placeId);
        UI.showToast('Removed from favorites');
      } else {
        await API.addFavorite(token, {
          placeId: venue.placeId,
          name: venue.name,
          neighborhood: state.activeHood,
          venueType: venue.venueType,
          buzzScore: venue.buzzScore,
          address: venue.address
        });
        UI.favoriteIds.add(placeId);
        UI.showToast('Saved to favorites!');
      }
      UI.renderVenues(state.venues);
    } catch (err) {
      UI.showToast('Failed to update favorite');
      console.error(err);
    }
  };
});

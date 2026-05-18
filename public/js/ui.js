const UI = {
  favoriteIds: new Set(),

  renderNeighborhoods(neighborhoods, activeId, onSelect) {
    const nav = document.getElementById('neighborhoodNav');
    nav.innerHTML = neighborhoods.map(n => `
      <button class="hood-btn ${n.id === activeId ? 'active' : ''}" data-id="${n.id}">
        ${n.name}
      </button>
    `).join('');

    nav.querySelectorAll('.hood-btn').forEach(btn => {
      btn.addEventListener('click', () => onSelect(btn.dataset.id));
    });
  },

  renderVenues(venues) {
    const list = document.getElementById('venueList');
    const loading = document.getElementById('loading');
    const empty = document.getElementById('emptyState');

    loading.classList.add('hidden');

    if (!venues.length) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    list.innerHTML = venues.map((v, i) => this.venueCard(v, i)).join('');

    list.querySelectorAll('.save-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const placeId = btn.dataset.placeId;
        if (typeof window.toggleFavorite === 'function') {
          window.toggleFavorite(placeId);
        }
      });
    });
  },

  venueCard(venue, index) {
    const isSaved = this.favoriteIds.has(venue.placeId);
    const priceDisplay = this.formatPrice(venue.priceLevel);
    const newnessClass = (venue.newness === 'established') ? 'established'
      : (venue.newness === 'classic') ? 'classic' : '';

    return `
      <article class="venue-card" style="animation-delay: ${index * 0.05}s" data-place-id="${venue.placeId}">
        <div class="card-header">
          <div>
            <h3 class="venue-name">${this.escape(venue.name)}</h3>
          </div>
          <div class="buzz-badge">
            <span class="buzz-score">${venue.buzzScore || '—'}</span>
            <span class="buzz-label">Buzz</span>
          </div>
        </div>

        <div class="venue-meta">
          ${venue.rating ? `<span class="venue-rating"><span class="star">&#9733;</span> ${venue.rating}</span>` : ''}
          ${venue.reviewCount ? `<span>${venue.reviewCount} reviews</span>` : ''}
          ${priceDisplay ? `<span class="price">${priceDisplay}</span>` : ''}
          ${venue.newness ? `<span class="newness-badge ${newnessClass}">${venue.newness}</span>` : ''}
          <span class="venue-type-badge">${venue.venueType || venue.primaryType || ''}</span>
        </div>

        <p class="venue-address">${this.escape(venue.address)}</p>

        ${venue.whyHot ? `<p class="why-hot">"${this.escape(venue.whyHot)}"</p>` : ''}

        ${venue.tags?.length ? `
          <div class="venue-tags">
            ${venue.tags.map(t => `<span class="tag">${this.escape(t)}</span>`).join('')}
          </div>
        ` : ''}

        <div class="card-actions">
          <button class="action-btn save-btn ${isSaved ? 'saved' : ''}" data-place-id="${venue.placeId}">
            ${isSaved ? '&#9829; Saved' : '&#9825; Save'}
          </button>
          ${venue.mapsUrl ? `
            <a class="action-btn maps-btn" href="${venue.mapsUrl}" target="_blank" rel="noopener">
              &#8599; Maps
            </a>
          ` : ''}
          ${venue.website ? `
            <a class="action-btn" href="${venue.website}" target="_blank" rel="noopener">
              &#127760; Site
            </a>
          ` : ''}
        </div>
      </article>
    `;
  },

  formatPrice(level) {
    const map = {
      PRICE_LEVEL_FREE: 'Free',
      PRICE_LEVEL_INEXPENSIVE: '$',
      PRICE_LEVEL_MODERATE: '$$',
      PRICE_LEVEL_EXPENSIVE: '$$$',
      PRICE_LEVEL_VERY_EXPENSIVE: '$$$$'
    };
    return map[level] || '';
  },

  showLoading() {
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('emptyState').classList.add('hidden');
    document.getElementById('venueList').innerHTML = '';
    document.getElementById('venueList').appendChild(document.getElementById('loading'));
  },

  showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 300);
    }, duration);
  },

  updateAuthButton(user) {
    const btn = document.getElementById('authBtn');
    if (user) {
      btn.textContent = user.user_metadata?.full_name?.split(' ')[0] || 'Account';
      btn.classList.add('signed-in');
    } else {
      btn.textContent = 'Sign In';
      btn.classList.remove('signed-in');
    }
  },

  setFavoriteIds(ids) {
    this.favoriteIds = new Set(ids);
  },

  escape(str) {
    if (!str) return '';
    const el = document.createElement('span');
    el.textContent = str;
    return el.innerHTML;
  }
};

const cache = new Map();

const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

function get(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TWENTY_FOUR_HOURS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function set(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

function clear() {
  cache.clear();
}

function stats() {
  let valid = 0;
  const now = Date.now();
  for (const [, entry] of cache) {
    if (now - entry.timestamp <= TWENTY_FOUR_HOURS) valid++;
  }
  return { total: cache.size, valid };
}

module.exports = { get, set, clear, stats };

# NightOut Chicago

Discover the hottest new bars and restaurants in Chicago neighborhoods. AI-powered buzz scoring, real-time Google Places data, and save your favorites.

## Setup

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in your keys:

```
GOOGLE_PLACES_API_KEY=...
ANTHROPIC_API_KEY=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
```

### 2. Supabase Database

Run this SQL in your Supabase SQL Editor to create the favorites table:

```sql
CREATE TABLE favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  place_id TEXT NOT NULL,
  name TEXT NOT NULL,
  neighborhood TEXT,
  venue_type TEXT,
  buzz_score INTEGER,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX favorites_user_place ON favorites(user_id, place_id);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own favorites"
  ON favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON favorites FOR DELETE
  USING (auth.uid() = user_id);
```

### 3. Supabase Auth

Enable Google OAuth in your Supabase dashboard under Authentication > Providers > Google.

### 4. Run Locally

```bash
npm install
npm run dev
```

### 5. Deploy to Railway

Connect your GitHub repo to Railway. Set the environment variables in the Railway dashboard.

## Architecture

- **Frontend**: Mobile-first HTML/CSS/JS served as static files
- **Backend**: Express.js proxy for Google Places API with 24-hour caching
- **AI**: Claude Sonnet scores venues on buzz/trendiness
- **Auth**: Supabase Auth with Google OAuth
- **Database**: Supabase Postgres with RLS for favorites

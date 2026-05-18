const Anthropic = require('@anthropic-ai/sdk');

let client = null;

function getClient() {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

async function generateBuzzScores(venues, neighborhood) {
  if (!venues.length) return [];

  const venueList = venues.map((v, i) => (
    `${i + 1}. "${v.name}" — ${v.address}
   Rating: ${v.rating || 'N/A'} (${v.reviewCount} reviews)
   Price: ${v.priceLevel || 'N/A'}
   Type: ${v.primaryType || v.types?.[0] || 'venue'}
   Description: ${v.description || 'No description available'}`
  )).join('\n\n');

  const prompt = `You are a Chicago nightlife expert and social media analyst. Analyze these venues in ${neighborhood} and score each one.

For EACH venue, provide:
1. A "buzz score" from 1-100 based on: how new/trendy it likely is, review momentum, type appeal for the neighborhood, social media potential
2. A short "why it's hot" blurb (1-2 sentences, conversational and exciting — like a friend recommending it)
3. 2-3 relevant tags (e.g., "craft cocktails", "late night", "date spot", "rooftop", "speakeasy vibes")
4. An estimated "newness" indicator: "just opened", "new", "established", or "classic"

Weight heavily toward venues that seem NEW (last 4-6 months), have high ratings with fewer reviews (signals a new hot spot), and match current Chicago dining/drinking trends.

Venues:
${venueList}

Respond in this exact JSON format (no markdown, just raw JSON):
[
  {
    "index": 1,
    "buzzScore": 85,
    "whyHot": "The blurb here",
    "tags": ["tag1", "tag2"],
    "newness": "just opened"
  }
]`;

  const response = await getClient().messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text.trim();
  const scores = JSON.parse(text);

  return venues.map((venue, i) => {
    const score = scores.find(s => s.index === i + 1) || {
      buzzScore: 50,
      whyHot: 'A solid spot worth checking out.',
      tags: [],
      newness: 'established'
    };
    return {
      ...venue,
      buzzScore: score.buzzScore,
      whyHot: score.whyHot,
      tags: score.tags,
      newness: score.newness
    };
  });
}

module.exports = { generateBuzzScores };

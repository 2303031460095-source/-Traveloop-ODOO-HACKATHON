const express = require('express');
const { requireAuth } = require('../middleware/auth.jwt');
const { pool } = require('../db');
const OpenAI = require('openai');

const router = express.Router();

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Mock functions for demonstration when API key is not present
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockCoverImages = [
  'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1000&q=80', // Paris
  'https://images.unsplash.com/photo-1542051812871-7575008502af?auto=format&fit=crop&w=1000&q=80', // Tokyo
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80', // Mountains
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80', // Beach
];

router.post('/generate-cover', requireAuth, async (req, res, next) => {
  try {
    const { title, description } = req.body;
    let imageUrl = '';

    if (openai) {
      const prompt = `A breathtaking, cinematic travel photography cover image for a trip titled "${title}". Description: ${description || 'A beautiful journey.'}`;
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
      });
      imageUrl = response.data[0].url;
    } else {
      // Mock generation
      await delay(2000);
      imageUrl = mockCoverImages[Math.floor(Math.random() * mockCoverImages.length)];
    }

    res.json({ imageUrl });
  } catch (e) {
    next(e);
  }
});

router.post('/generate-audio', requireAuth, async (req, res, next) => {
  try {
    const { tripId } = req.body;
    if (!tripId) return res.status(400).json({ error: { message: 'tripId is required' } });

    // Verify ownership
    const trip = (await pool.query('select * from trips where id=$1', [tripId])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (trip.user_id !== req.user.sub && req.user.role !== 'admin') return res.status(403).json({ error: { message: 'Forbidden' } });

    // Build the script
    const stops = (await pool.query('select * from stops where trip_id=$1 order by stop_order asc', [tripId])).rows;
    let script = `Welcome to your upcoming trip: ${trip.title}. `;
    if (trip.description) script += `${trip.description}. `;
    
    if (stops.length > 0) {
      script += `You will be visiting ${stops.length} destinations. `;
      stops.forEach((stop, i) => {
        script += `Stop ${i + 1} is ${stop.city_name}, ${stop.country}. `;
      });
    } else {
      script += `You haven't added any destinations to your itinerary yet. `;
    }
    script += `Have a wonderful journey!`;

    let audioUrl = '';

    if (openai) {
      // In a real production app, we would stream this to an S3 bucket.
      // For this implementation, we will use a data URI or a temporary file.
      // Since it's an audio file, a data URI is okay for short text, but better to save it locally.
      const fs = require('fs');
      const path = require('path');
      
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: "alloy",
        input: script,
      });
      const buffer = Buffer.from(await mp3.arrayBuffer());
      const filename = `trip_${tripId}_audio.mp3`;
      const filepath = path.join(__dirname, '..', 'public', 'audio', filename);
      
      // Ensure dir exists
      if (!fs.existsSync(path.join(__dirname, '..', 'public', 'audio'))) {
        fs.mkdirSync(path.join(__dirname, '..', 'public', 'audio'), { recursive: true });
      }
      
      fs.writeFileSync(filepath, buffer);
      audioUrl = `/audio/${filename}`;
    } else {
      // Mock audio generation
      await delay(2000);
      // We will provide a static sample audio file or an empty string with a toast message
      audioUrl = 'mock-audio'; // We will handle this in frontend to show a toast instead
    }

    // Save to DB
    if (audioUrl && audioUrl !== 'mock-audio') {
       await pool.query('update trips set audio_url=$1 where id=$2', [audioUrl, tripId]);
    }

    res.json({ audioUrl, script });
  } catch (e) {
    next(e);
  }
});

const seasonalMocks = {
  Spring: [
    { title: 'Kyoto Cherry Blossoms', location: 'Kyoto, Japan', image_url: '/images/kyoto.png', summary: 'A serene escape into Japan’s cultural heart during the beautiful Sakura season.', importance: 'It is the cultural and historical soul of Japan, housing thousands of classical temples.', history: 'Serving as the imperial capital of Japan for over a millennium, it miraculously survived WWII.' },
    { title: 'Keukenhof Gardens', location: 'Lisse, Netherlands', image_url: 'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?auto=format&fit=crop&w=600&q=80', summary: 'Walk through millions of blooming tulips.', importance: 'One of the world\'s largest flower gardens.', history: 'Established in 1949 to present a flower exhibit where growers from all over the Netherlands and Europe could show off their hybrids.' },
    { title: 'Washington D.C. Spring', location: 'Washington D.C., USA', image_url: 'https://images.unsplash.com/photo-1523428096881-5bd79d043006?auto=format&fit=crop&w=600&q=80', summary: 'Historic monuments surrounded by cherry blossoms.', importance: 'The political center of the United States.', history: 'The famous cherry trees were a gift from Mayor Yukio Ozaki of Tokyo City to the city of Washington, D.C. in 1912.' }
  ],
  Summer: [
    { title: 'Santorini Sunsets', location: 'Santorini, Greece', image_url: '/images/santorini.png', summary: 'A romantic, sun-drenched island getaway famous for its dramatic views and architecture.', importance: 'An architectural marvel built directly into the rim of an active volcano caldera.', history: 'The island\'s shape is the result of the Minoan eruption around 1600 BC, which may have inspired the myth of Atlantis.' },
    { title: 'Amalfi Coast Retreat', location: 'Amalfi Coast, Italy', image_url: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=600&q=80', summary: 'Cliffside colorful villages and crystal clear waters.', importance: 'A breathtaking stretch of coastline renowned for its rugged terrain and scenic beauty.', history: 'During the 10th–11th centuries, the Duchy of Amalfi was an independent de facto state centered on the city of Amalfi.' },
    { title: 'Maui Beach Escape', location: 'Maui, Hawaii', image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', summary: 'Tropical paradise with pristine beaches and volcanoes.', importance: 'Known for its world-famous beaches, the sacred Iao Valley, and magnificent sunrises.', history: 'Polynesians arrived on Maui in around 450 AD, navigating by the stars from the Marquesas Islands.' }
  ],
  Autumn: [
    { title: 'New England Fall Foliage', location: 'Vermont, USA', image_url: 'https://images.unsplash.com/photo-1507041957456-9c397ce39c14?auto=format&fit=crop&w=600&q=80', summary: 'Breathtaking vibrant autumn colors across historic towns.', importance: 'Famous for its vibrant, changing leaves that attract visitors from around the world.', history: 'Indigenous peoples lived in this region for thousands of years before European settlers arrived in the early 17th century.' },
    { title: 'Bavarian Autumn', location: 'Munich, Germany', image_url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80', summary: 'Castles, forests, and Oktoberfest festivities.', importance: 'The cultural center of Bavaria, famous for its architecture, culture, and the annual Oktoberfest beer celebration.', history: 'The city was founded in 1158 by Henry the Lion, Duke of Saxony, and became the capital of the Duchy of Bavaria in 1255.' },
    { title: 'Kyoto Maple Leaves', location: 'Kyoto, Japan', image_url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80', summary: 'Ancient temples surrounded by fiery red maple trees.', importance: 'A premier destination to view the spectacular momiji (maple leaf) changing colors.', history: 'The autumn leaf viewing tradition, or momijigari, has been a popular activity in Japan since the Heian period.' }
  ],
  Winter: [
    { title: 'Swiss Alps Skiing', location: 'Zermatt, Switzerland', image_url: '/images/zermatt.png', summary: 'The ultimate winter wonderland with cozy streets and world-class skiing.', importance: 'The gateway to the Matterhorn, the most recognizable mountain peak in the world.', history: 'Zermatt was a quiet agricultural village until 1865 when the first successful ascent of the Matterhorn put it on the global map.' },
    { title: 'Lapland Northern Lights', location: 'Lapland, Finland', image_url: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=600&q=80', summary: 'Snowy wilderness and spectacular auroras.', importance: 'One of the best places on Earth to witness the Aurora Borealis and experience true Arctic conditions.', history: 'The indigenous Sámi people have inhabited the region for thousands of years, living a nomadic lifestyle based on reindeer herding.' },
    { title: 'Banff Winter Wonderland', location: 'Banff, Canada', image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', summary: 'Frozen lakes and majestic snowy peaks.', importance: 'Canada\'s first national park and the flagship of the nation\'s park system.', history: 'Settlement began in the 1880s after the transcontinental railway was built, leading to the discovery of natural hot springs.' }
  ]
};

router.get('/seasonal-suggestions', requireAuth, async (req, res, next) => {
  try {
    const { season } = req.query;
    if (!season || !['Spring', 'Summer', 'Autumn', 'Winter'].includes(season)) {
      return res.status(400).json({ error: { message: 'Valid season is required' } });
    }

    if (openai) {
      const prompt = `Suggest 3 amazing travel destinations for the ${season} season. Return the response strictly as a JSON array of objects, where each object has:
- 'title' (string)
- 'location' (string)
- 'summary' (string): A quick summary of the trip
- 'importance' (string): The importance of the location
- 'history' (string): A touch of its history
- 'image_url' (string): A placeholder unsplash image url
Do not include markdown formatting like \`\`\`json in the response, just the raw JSON array.`;
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }]
      });
      try {
        const suggestions = JSON.parse(response.choices[0].message.content.trim());
        return res.json({ suggestions });
      } catch (e) {
        console.error("Failed to parse AI suggestions:", response.choices[0].message.content);
        return res.json({ suggestions: seasonalMocks[season] });
      }
    } else {
      await delay(1000);
      return res.json({ suggestions: seasonalMocks[season] });
    }
  } catch (e) {
    next(e);
  }
});

router.get('/trip-script', requireAuth, async (req, res, next) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ error: { message: 'Trip title is required' } });
    }

    if (openai) {
      const prompt = `Act as a professional travel documentary writer. I have a trip titled "${title}". Generate a short video script for this destination.
Return the response strictly as a JSON object with:
- 'summary' (string): A quick 1-2 sentence summary of the destination.
- 'importance' (string): The cultural or geographical importance of this location.
- 'history' (string): A fascinating touch of its history (1-2 sentences).
Do not include markdown formatting like \`\`\`json in the response, just the raw JSON object.`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }]
      });
      try {
        const script = JSON.parse(response.choices[0].message.content.trim());
        return res.json({ script });
      } catch (e) {
        console.error("Failed to parse AI script:", response.choices[0].message.content);
        // Fallback below
      }
    }
    
    // Fallback if no OpenAI or parsing fails
    await delay(1500);
    return res.json({ 
      script: {
        summary: `A breathtaking journey exploring the highlights of ${title}.`,
        importance: `This destination holds unique charm and incredible sights that make it a must-visit location.`,
        history: `With a rich cultural heritage, ${title} has evolved over centuries into the incredible place it is today.`
      }
    });

  } catch (e) {
    next(e);
  }
});

module.exports = router;

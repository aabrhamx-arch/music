const cron = require("node-cron");

const SEARCH_TERMS = [
  "Ethiopian music",
  "New Ethiopian music",
  "Amharic music",
  "አዲስ አማርኛ ሙዚቃ",
  "Oromo music",
  "Afaan Oromoo music",
  "Tigrinya music",
  "Ethiopian gospel music",
  "Ethiopian traditional music",
  "Ethio jazz"
];

function classifyLanguage(text) {
  const s = (text || "").toLowerCase();
  if (/oromo|afaan|oromoo/.test(s)) return "Afaan Oromo";
  if (/tigrinya|tigri|ትግርኛ/.test(s)) return "Tigrinya";
  if (/somali|ሶማሊ/.test(s)) return "Somali";
  if (/gospel|mezmur|መዝሙር/.test(s)) return "Amharic";
  if (/amharic|ethiopian|አማርኛ/.test(s)) return "Amharic";
  return "Other";
}

function classifyGenre(text) {
  const s = (text || "").toLowerCase();
  if (/gospel|mezmur|መዝሙር/.test(s)) return "Gospel";
  if (/traditional|krar|masenqo|ክራር/.test(s)) return "Traditional";
  if (/jazz/.test(s)) return "Ethio-jazz";
  if (/hip.?hop|rap/.test(s)) return "Hip-hop";
  return "Modern";
}

async function youtubeSearch(query, apiKey) {
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  const params = {
    part: "snippet",
    q: query,
    type: "video",
    maxResults: "25",
    order: "date",
    regionCode: "ET",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    key: apiKey
  };
  Object.entries(params).forEach(([k,v]) => url.searchParams.set(k,v));
  const response = await fetch(url);
  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || `YouTube API error ${response.status}`;
    throw new Error(message);
  }
  return payload.items || [];
}

async function collectFromYouTube(db, apiKey, options = {}) {
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is missing. Add it to your .env file.");
  const terms = options.terms || SEARCH_TERMS;
  const maxQueries = Number(options.maxQueries || 3);
  const chosenTerms = terms.slice(0, maxQueries);
  let found = 0, inserted = 0, duplicates = 0, failedQueries = [];
  const insert = db.prepare(`
    INSERT OR IGNORE INTO songs
    (title, artist, album, language, genre, source, source_url, embed_url, thumbnail_url,
     published_at, channel_id, channel_title, status, collected_at)
    VALUES (@title,@artist,@album,@language,@genre,@source,@source_url,@embed_url,@thumbnail_url,
     @published_at,@channel_id,@channel_title,'pending',datetime('now'))
  `);

  for (const term of chosenTerms) {
    try {
      const items = await youtubeSearch(term, apiKey);
      for (const item of items) {
        const videoId = item.id?.videoId;
        const snippet = item.snippet || {};
        if (!videoId || !snippet.title) continue;
        found++;
        const sourceUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const titleAndChannel = `${snippet.title} ${snippet.channelTitle || ""} ${term}`;
        const result = insert.run({
          title: snippet.title,
          artist: snippet.channelTitle || "Unknown artist / channel",
          album: "",
          language: classifyLanguage(titleAndChannel),
          genre: classifyGenre(titleAndChannel),
          source: "YouTube",
          source_url: sourceUrl,
          embed_url: `https://www.youtube-nocookie.com/embed/${videoId}`,
          thumbnail_url: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || "",
          published_at: snippet.publishedAt || null,
          channel_id: snippet.channelId || "",
          channel_title: snippet.channelTitle || ""
        });
        if (result.changes) inserted++; else duplicates++;
      }
    } catch (error) {
      failedQueries.push({term, error:error.message});
    }
  }
  return {source:"YouTube", queries:chosenTerms, found, inserted, duplicates, failedQueries};
}

function startScheduledCollector(db, apiKey, interval) {
  const schedule = interval || "0 */6 * * *";
  if (!cron.validate(schedule)) throw new Error(`Invalid COLLECTOR_INTERVAL: ${schedule}`);
  const task = cron.schedule(schedule, async () => {
    try {
      const result = await collectFromYouTube(db, apiKey, {maxQueries:3});
      db.prepare("INSERT INTO collector_runs (source, status, summary) VALUES (?, ?, ?)")
        .run("YouTube", "success", JSON.stringify(result));
      console.log("[collector] completed", result);
    } catch (error) {
      db.prepare("INSERT INTO collector_runs (source, status, summary) VALUES (?, ?, ?)")
        .run("YouTube", "error", error.message);
      console.error("[collector] failed:", error.message);
    }
  });
  return task;
}

module.exports = {collectFromYouTube, startScheduledCollector, SEARCH_TERMS};

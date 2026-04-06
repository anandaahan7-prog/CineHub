const TMDB_KEY = process.env.REACT_APP_TMDB_API_KEY || "";

export const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

export const TMDB_GENRES_ID_NAME = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

export const TMDB_GENRE_NAME_TO_ID = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Biography: 18,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Musical: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Sci-Fi": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

const BASE = "https://api.themoviedb.org/3";

function tmdbUrl(endpoint, params = {}) {
  const q = new URLSearchParams({ api_key: TMDB_KEY, language: "en-US", ...params });
  return `${BASE}${endpoint}?${q}`;
}

export async function tmdbGet(endpoint, params = {}) {
  if (!TMDB_KEY) throw new Error("Missing REACT_APP_TMDB_API_KEY");
  const res = await fetch(tmdbUrl(endpoint, params));
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || res.statusText);
  }
  return res.json();
}

export function firstGenreName(genreIds) {
  if (!genreIds?.length) return "";
  const gid = genreIds[0];
  return TMDB_GENRES_ID_NAME[gid] || "";
}

export function mapMovieListItem(m) {
  const poster = m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null;
  const year = (m.release_date || "").slice(0, 4) || "—";
  const va = m.vote_average != null && m.vote_count > 0 ? m.vote_average.toFixed(1) : "—";
  return {
    id: String(m.id),
    Title: m.title || "Untitled",
    Year: year,
    Poster: poster,
    voteAverage: va,
    genreIds: m.genre_ids || [],
    Genre: firstGenreName(m.genre_ids),
  };
}

export function buildAiPitch(json) {
  const names = (json.genres || []).map((g) => g.name);
  const top = names.slice(0, 2).join(" & ") || "cinema";
  const v = json.vote_average != null ? json.vote_average.toFixed(1) : "?";
  const pop = json.popularity > 40 ? "buzzing with fans" : "a quieter gem";
  return `TMDB users score this ${v}/10 — ${top} energy, ${pop}. If that matches your mood tonight, queue it up.`;
}

export function mapMovieDetail(json) {
  const poster = json.poster_path ? `${TMDB_IMG}${json.poster_path}` : null;
  const genres = (json.genres || []).map((g) => g.name);
  const crew = json.credits?.crew || [];
  const director = crew.find((c) => c.job === "Director")?.name || "N/A";
  const writer =
    crew.find((c) => c.job === "Screenplay")?.name ||
    crew.filter((c) => c.department === "Writing")[0]?.name ||
    "N/A";
  const cast = (json.credits?.cast || [])
    .slice(0, 14)
    .map((c) => c.name)
    .join(", ");
  const runtime = json.runtime ? `${json.runtime} min` : "N/A";
  const year = (json.release_date || "").slice(0, 4) || "—";
  const voted = json.vote_average != null ? json.vote_average.toFixed(1) : "—";
  const imdbExt = json.external_ids?.imdb_id;
  return {
    id: String(json.id),
    Title: json.title,
    Year: year,
    Poster: poster,
    Plot: json.overview || "No overview available.",
    Runtime: runtime,
    Rated: json.adult ? "R" : "PG-13",
    Genre: genres.join(", ") || "—",
    Director: director,
    Writer: writer,
    Released: json.release_date || "N/A",
    BoxOffice: json.revenue ? `$${(json.revenue / 1e6).toFixed(1)}M` : "N/A",
    Actors: cast || "N/A",
    Awards: json.tagline || "",
    voteAverage: voted,
    imdbRating: voted,
    Ratings: [{ Source: "TMDB", Value: `${voted}/10` }],
    genreIds: (json.genres || []).map((g) => g.id),
    imdbExternal: imdbExt,
    aiPitch: buildAiPitch(json),
  };
}

export async function searchMovies(query, year) {
  const params = { query, include_adult: "false" };
  if (year) params.year = year;
  const d = await tmdbGet("/search/movie", params);
  const list = (d.results || []).map(mapMovieListItem);
  return { list, total: d.total_results || 0 };
}

export async function fetchMovieDetail(movieId) {
  const json = await tmdbGet(`/movie/${movieId}`, {
    append_to_response: "credits,external_ids",
  });
  return mapMovieDetail(json);
}

export async function fetchTrendingWeek() {
  const d = await tmdbGet("/trending/movie/week");
  return (d.results || []).slice(0, 18).map(mapMovieListItem);
}

export async function fetchDiscoverByGenreId(genreId) {
  const d = await tmdbGet("/discover/movie", {
    with_genres: String(genreId),
    sort_by: "popularity.desc",
    page: "1",
  });
  return (d.results || []).map(mapMovieListItem);
}

export async function fetchDiscoverForGenres(genreIds, page = 1) {
  if (!genreIds.length) return [];
  const d = await tmdbGet("/discover/movie", {
    with_genres: genreIds.slice(0, 3).join(","),
    sort_by: "vote_average.desc",
    "vote_count.gte": "120",
    page: String(page),
  });
  return (d.results || []).map(mapMovieListItem);
}

export async function fetchRandomPopularDetail() {
  const p = 1 + Math.floor(Math.random() * 8);
  const d = await tmdbGet("/movie/popular", { page: String(p) });
  const results = d.results || [];
  if (!results.length) return null;
  const r = results[Math.floor(Math.random() * results.length)];
  return fetchMovieDetail(r.id);
}

export function aggregateTopGenreIds(watchlist, limit = 3) {
  const counts = {};
  for (const m of watchlist) {
    for (const gid of m.genreIds || []) {
      counts[gid] = (counts[gid] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([gid]) => Number(gid));
}

export function buildTasteInsight(watchlist, watchedCount) {
  const n = watchlist.length;
  if (n === 0) {
    return "Add a few films to your watchlist — CineAI will learn your taste and surface smarter picks here.";
  }
  const pct = Math.round((watchedCount / n) * 100);
  const topIds = aggregateTopGenreIds(watchlist, 1);
  const topName = topIds.length ? TMDB_GENRES_ID_NAME[topIds[0]] || "mixed" : "mixed";
  return `You’re tracking ${n} title${n === 1 ? "" : "s"} (${pct}% marked watched). Your strongest signal: **${topName}**. Below are discover picks weighted to that profile.`;
}

export function parseCineAiCommand(text, moodQueries) {
  const t = (text || "").toLowerCase().trim();
  if (!t) return null;
  if (t.includes("trend") || t.includes("hot")) return { type: "page", page: "discover" };
  if (t.includes("watchlist") || t.includes("my list")) return { type: "page", page: "watchlist" };
  if (t.includes("random") || t.includes("pick")) return { type: "random" };
  const mood = moodQueries.find((m) => t.includes(m.query.split(" ")[0]) || t.includes(m.label.toLowerCase().split(" ")[0]));
  if (mood) return { type: "search", query: mood.query };
  if (t.length > 2) return { type: "search", query: text.trim() };
  return null;
}

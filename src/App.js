import React, { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";

// Override with REACT_APP_OMDB_API_KEY in .env.local if needed.
const OMDB_KEY_AahanAnand = process.env.REACT_APP_OMDB_API_KEY || "5d0e57e";
const OMDB_24BCE2564      = `https://www.omdbapi.com/?apikey=${OMDB_KEY_AahanAnand}`;

// OMDb `s=` search matches titles, not sentences — use short keywords that return results.
const MOODS_AahanAnand = [
  { emoji:"😂", label:"Make Me Laugh",   query:"comedy" },
  { emoji:"😱", label:"Scare Me",        query:"horror" },
  { emoji:"🥺", label:"Make Me Cry",     query:"drama" },
  { emoji:"🤩", label:"Blow My Mind",    query:"sci-fi" },
  { emoji:"❤️", label:"Feel the Love",   query:"romance" },
  { emoji:"💥", label:"Hype Me Up",      query:"action" },
  { emoji:"🧠", label:"Make Me Think",   query:"thriller" },
  { emoji:"🌍", label:"Take Me Away",    query:"adventure" },
];

const GENRES_AahanAnand = [
  "Action","Adventure","Animation","Biography","Comedy",
  "Crime","Documentary","Drama","Fantasy","History",
  "Horror","Musical","Mystery","Romance","Sci-Fi",
  "Thriller","War","Western",
];

const TIERS_24BCE2564 = [
  { id:"S", label:"S",  color:"#ef4444", bg:"rgba(239,68,68,0.12)"   },
  { id:"A", label:"A",  color:"#f97316", bg:"rgba(249,115,22,0.12)"  },
  { id:"B", label:"B",  color:"#eab308", bg:"rgba(234,179,8,0.12)"   },
  { id:"C", label:"C",  color:"#22c55e", bg:"rgba(34,197,94,0.12)"   },
  { id:"D", label:"D",  color:"#60a5fa", bg:"rgba(96,165,250,0.12)"  },
  { id:"F", label:"F",  color:"#a78bfa", bg:"rgba(167,139,250,0.12)" },
];

const RANDOM_POOL_AahanAnand = [
  "Inception","Interstellar","Parasite","The Dark Knight","Pulp Fiction",
  "Schindler's List","The Godfather","Forrest Gump","The Matrix",
  "Goodfellas","Fight Club","Spirited Away","Whiplash","1917",
  "Joker","Mad Max Fury Road","Arrival","Her","Blade Runner 2049",
  "Get Out","Everything Everywhere","Oppenheimer","Dune","Avatar",
  "La La Land","Ford v Ferrari","The Revenant","Gone Girl","Dunkirk",
];

const SORTS_24BCE2564 = [
  { value:"default",    label:"Default"      },
  { value:"title_asc",  label:"Title A–Z"    },
  { value:"title_desc", label:"Title Z–A"    },
  { value:"year_desc",  label:"Newest First" },
  { value:"year_asc",   label:"Oldest First" },
  { value:"rating",     label:"Top Rated"    },
];

const titleSort_AahanAnand = (m) => m.Title || m.title || "";
const yearNum_AahanAnand = (m) => parseInt(String(m.Year || m.year || "0"), 10) || 0;
const imdbNum_AahanAnand = (m) => {
  const v = parseFloat(m.imdbRating);
  return m.imdbRating && m.imdbRating !== "N/A" && !isNaN(v) ? v : 0;
};

/** @param preferImdbRatingSort - finder search: sort "Top Rated" by IMDb; watchlist: by your stars */
const sortList_AahanAnand = (arr, by, userRatings, preferImdbRatingSort = false) => {
  const a = [...arr];
  switch (by) {
    case "title_asc":  return a.sort((x,y) => titleSort_AahanAnand(x).localeCompare(titleSort_AahanAnand(y)));
    case "title_desc": return a.sort((x,y) => titleSort_AahanAnand(y).localeCompare(titleSort_AahanAnand(x)));
    case "year_desc":  return a.sort((x,y) => yearNum_AahanAnand(y) - yearNum_AahanAnand(x));
    case "year_asc":   return a.sort((x,y) => yearNum_AahanAnand(x) - yearNum_AahanAnand(y));
    case "rating":
      return a.sort((x,y) => {
        if (preferImdbRatingSort) {
          const ix = imdbNum_AahanAnand(x);
          const iy = imdbNum_AahanAnand(y);
          if (iy !== ix) return iy - ix;
          return (userRatings[y.imdbID] || 0) - (userRatings[x.imdbID] || 0);
        }
        return (userRatings[y.imdbID] || 0) - (userRatings[x.imdbID] || 0);
      });
    default:           return a;
  }
};

/** OMDb search rows omit imdbRating; fetch short detail per title so Min IMDb + sort work. */
const enrichOmdbSearchWithRatings_AahanAnand = async (rows) => {
  if (!rows?.length) return [];
  return Promise.all(
    rows.map(async (m) => {
      try {
        const res = await fetch(`${OMDB_24BCE2564}&i=${encodeURIComponent(m.imdbID)}&plot=short`);
        const j = await res.json();
        if (j.Response === "True" && j.imdbRating && j.imdbRating !== "N/A") {
          return { ...m, imdbRating: j.imdbRating };
        }
      } catch {}
      return { ...m, imdbRating: m.imdbRating || "N/A" };
    })
  );
};

const lsGet  = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const lsSet  = (k, v)   => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const trailerYoutubeUrl_AahanAnand = (title, year) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title || ""} ${year || ""} movie official trailer`.trim())}`;

const openTrailer_AahanAnand = (title, year) => {
  const a = document.createElement("a");
  a.href = trailerYoutubeUrl_AahanAnand(title, year);
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.click();
};

function ParticleBg_AahanAnand() {
  return (
    <div className="particle-bg" aria-hidden="true">
      {[...Array(20)].map((_, i) => (
        <div key={i} className="particle" style={{
          left: `${Math.random()*100}%`,
          animationDelay: `${Math.random()*8}s`,
          animationDuration: `${6+Math.random()*8}s`,
          width: `${2+Math.random()*3}px`,
          height: `${2+Math.random()*3}px`,
          opacity: 0.15+Math.random()*0.25,
        }} />
      ))}
    </div>
  );
}

function ToastContainer_AahanAnand({ toasts_24BCE2564, onDismiss }) {
  return (
    <div className="toast-container">
      {toasts_24BCE2564.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} onClick={() => onDismiss(t.id)}>
          <span className="toast-icon">{t.icon}</span>
          <span className="toast-msg">{t.msg}</span>
          <button className="toast-x">×</button>
        </div>
      ))}
    </div>
  );
}

function StarRating_AahanAnand({ value_24BCE2564, onChange, size = "md", readonly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div className={`star-rating star-${size}`}>
      {[1,2,3,4,5].map((s) => (
        <span
          key={s}
          className={`star ${s <= (hover||value_24BCE2564) ? "on" : ""} ${readonly ? "readonly":""}`}
          onClick={() => !readonly && onChange && onChange(s === value_24BCE2564 ? 0 : s)}
          onMouseEnter={() => !readonly && setHover(s)}
          onMouseLeave={() => !readonly && setHover(0)}
        >★</span>
      ))}
    </div>
  );
}

function MovieCard_AahanAnand({ movie_24BCE2564, inWL, onAdd, onRemove, onDetails, userRating }) {
  const [ripple, setRipple] = useState(false);
  const handleWL = (e) => {
    e.stopPropagation();
    setRipple(true);
    setTimeout(() => setRipple(false), 500);
    inWL ? onRemove(movie_24BCE2564.imdbID) : onAdd(movie_24BCE2564);
  };
  return (
    <div className="movie-card" onClick={() => onDetails(movie_24BCE2564.imdbID)}>
      <div className="card-poster-wrap">
        {movie_24BCE2564.Poster && movie_24BCE2564.Poster !== "N/A"
          ? <img src={movie_24BCE2564.Poster} alt={movie_24BCE2564.Title} loading="lazy"/>
          : <div className="no-poster"><span>🎬</span><small>No Poster</small></div>
        }
        <div className="card-gradient-overlay"/>
        <div className="card-hover-actions">
          <button type="button" className="card-hover-btn" onClick={(e) => { e.stopPropagation(); onDetails(movie_24BCE2564.imdbID); }}>View Details</button>
          <button type="button" className="card-hover-btn card-trailer-btn" onClick={(e) => { e.stopPropagation(); openTrailer_AahanAnand(movie_24BCE2564.Title, movie_24BCE2564.Year); }}>▶ Trailer</button>
        </div>
        {inWL && <div className="wl-chip">✓</div>}
        {movie_24BCE2564.imdbRating && movie_24BCE2564.imdbRating !== "N/A" && (
          <div className="card-imdb-badge">⭐ {movie_24BCE2564.imdbRating}</div>
        )}
      </div>
      <div className="card-body">
        <div className="card-title" title={movie_24BCE2564.Title}>{movie_24BCE2564.Title}</div>
        <div className="card-year">{movie_24BCE2564.Year}</div>
        {userRating > 0 && <StarRating_AahanAnand value_24BCE2564={userRating} size="xs" readonly />}
        <button className={`btn-wl-card ${inWL?"added":""} ${ripple?"ripple":""}`} onClick={handleWL}>
          {inWL ? "✓ In Watchlist" : "+ Watchlist"}
        </button>
      </div>
    </div>
  );
}

function MovieModal_AahanAnand({
  detail_24BCE2564, loading, onClose,
  inWL, onAdd, onRemove,
  note, onNoteChange,
  userRating, onRatingChange,
  isWatched, onToggleWatched,
  onAddToTier,
}) {
  const [localNote, setLocalNote] = useState(note);
  const [noteTimer, setNoteTimer] = useState(null);

  useEffect(() => { setLocalNote(note); }, [note]);

  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", fn); document.body.style.overflow = ""; };
  }, [onClose]);

  const handleNoteChange = (v) => {
    setLocalNote(v);
    clearTimeout(noteTimer);
    setNoteTimer(setTimeout(() => onNoteChange(v), 600));
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>
        {loading ? (
          <div className="modal-loading-state">
            <div className="modal-spinner-ring"/>
            <p>Fetching details…</p>
          </div>
        ) : detail_24BCE2564 ? (
          <>
            <div className="modal-hero" style={detail_24BCE2564.Poster && detail_24BCE2564.Poster!=="N/A" ? {
              backgroundImage:`linear-gradient(to right, var(--bg2) 35%, transparent 100%), url(${detail_24BCE2564.Poster})`,
              backgroundSize:"cover",backgroundPosition:"center right",
            }:{}}>
              <div className="modal-poster-col">
                {detail_24BCE2564.Poster && detail_24BCE2564.Poster!=="N/A"
                  ? <img src={detail_24BCE2564.Poster} alt={detail_24BCE2564.Title} className="modal-poster-img"/>
                  : <div className="modal-poster-ph">🎬</div>
                }
              </div>
              <div className="modal-info-col">
                <div className="modal-genre-tag">{detail_24BCE2564.Genre?.split(",")[0] || "Movie"}</div>
                <h2 className="modal-film-title">{detail_24BCE2564.Title}</h2>
                <div className="modal-chips">
                  {detail_24BCE2564.imdbRating !== "N/A" && <span className="chip gold">⭐ {detail_24BCE2564.imdbRating}/10</span>}
                  <span className="chip">{detail_24BCE2564.Year}</span>
                  <span className="chip">{detail_24BCE2564.Runtime}</span>
                  <span className="chip">{detail_24BCE2564.Rated}</span>
                  {detail_24BCE2564.Country && <span className="chip">{detail_24BCE2564.Country.split(",")[0]}</span>}
                </div>
                <button
                  type="button"
                  className="btn-modal-trailer"
                  onClick={() => openTrailer_AahanAnand(detail_24BCE2564.Title, detail_24BCE2564.Year)}
                >
                  ▶ Watch trailer on YouTube
                </button>
                {detail_24BCE2564.Awards && detail_24BCE2564.Awards!=="N/A" && (
                  <div className="modal-awards">🏆 {detail_24BCE2564.Awards}</div>
                )}
                <div className="modal-crew-grid">
                  <div><span className="crew-lbl">Director</span><span className="crew-val">{detail_24BCE2564.Director}</span></div>
                  <div><span className="crew-lbl">Writer</span><span className="crew-val">{detail_24BCE2564.Writer?.split(",")[0]}</span></div>
                  <div><span className="crew-lbl">Released</span><span className="crew-val">{detail_24BCE2564.Released}</span></div>
                  <div><span className="crew-lbl">Box Office</span><span className="crew-val">{detail_24BCE2564.BoxOffice||"N/A"}</span></div>
                </div>
              </div>
            </div>

            <div className="modal-body">
              
              <div className="modal-sec">
                <div className="modal-sec-label">📖 Plot</div>
                <p className="modal-plot">{detail_24BCE2564.Plot}</p>
              </div>

              
              <div className="modal-sec">
                <div className="modal-sec-label">🎭 Cast</div>
                <div className="cast-row">
                  {(detail_24BCE2564.Actors||"").split(",").map(a => (
                    <span key={a} className="cast-pill">{a.trim()}</span>
                  ))}
                </div>
              </div>

              
              {detail_24BCE2564.Ratings?.length > 0 && (
                <div className="modal-sec">
                  <div className="modal-sec-label">📊 Ratings</div>
                  <div className="ratings-row-grid">
                    {detail_24BCE2564.Ratings.map(r => (
                      <div key={r.Source} className="rating-tile">
                        <div className="rating-tile-val">{r.Value}</div>
                        <div className="rating-tile-src">{r.Source.replace("Internet Movie Database","IMDb")}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              
              <div className="modal-sec user-review-sec">
                <div className="modal-sec-label">✍️ Your Review</div>
                <div className="user-review-grid">
                  <div className="user-review-block">
                    <div className="review-field-label">Your Rating</div>
                    <StarRating_AahanAnand
                      value_24BCE2564={userRating}
                      onChange={onRatingChange}
                      size="lg"
                    />
                  </div>
                  <div className="user-review-block">
                    <div className="review-field-label">Watch Status</div>
                    <button className={`btn-watch-status ${isWatched?"watched":""}`} onClick={onToggleWatched}>
                      {isWatched ? "✅ Watched" : "⬜ Mark as Watched"}
                    </button>
                  </div>
                  <div className="user-review-block" style={{gridColumn:"1/-1"}}>
                    <div className="review-field-label">Personal Notes</div>
                    <textarea
                      className="note-textarea"
                      placeholder="Write your thoughts, review, or why you want to watch this…"
                      value={localNote}
                      onChange={e => handleNoteChange(e.target.value)}
                      rows={3}
                    />
                    <div className="note-autosave">Auto-saved ✓</div>
                  </div>
                </div>
              </div>

              
              <div className="modal-sec">
                <div className="modal-sec-label">🏆 Add to Tier List</div>
                <div className="tier-quick-row">
                  {TIERS_24BCE2564.map(t => (
                    <button
                      key={t.id}
                      className="tier-quick-btn"
                      style={{borderColor:t.color,color:t.color,background:t.bg}}
                      onClick={() => onAddToTier(detail_24BCE2564, t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer modal-footer-row">
              <button
                className={`btn-modal-wl ${inWL?"remove":""}`}
                onClick={() => inWL
                  ? onRemove(detail_24BCE2564.imdbID)
                  : onAdd({imdbID:detail_24BCE2564.imdbID,Title:detail_24BCE2564.Title,Year:detail_24BCE2564.Year,Poster:detail_24BCE2564.Poster,imdbRating:detail_24BCE2564.imdbRating})
                }
              >
                {inWL ? "🗑 Remove from Watchlist" : "+ Add to Watchlist"}
              </button>
              <button
                type="button"
                className="btn-modal-trailer-ft"
                onClick={() => openTrailer_AahanAnand(detail_24BCE2564.Title, detail_24BCE2564.Year)}
              >
                ▶ Trailer
              </button>
              <button className="btn-modal-close-ft" onClick={onClose}>Close</button>
            </div>
          </>
        ) : (
          <div className="modal-loading-state"><p>⚠️ Failed to load details.</p></div>
        )}
      </div>
    </div>
  );
}

function RandomMovieModal_AahanAnand({ onClose, onOpenDetail, onAddToWL, isInWL }) {
  const [movie_24BCE2564, setMovie] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [spinAnim, setSpinAnim]     = useState(false);

  const fetchRandom_AahanAnand = useCallback(async () => {
    setSpinAnim(true);
    setLoading(true);
    setMovie(null);
    const title = RANDOM_POOL_AahanAnand[Math.floor(Math.random()*RANDOM_POOL_AahanAnand.length)];
    try {
      const res = await fetch(`${OMDB_24BCE2564}&t=${encodeURIComponent(title)}&plot=short`);
      const d   = await res.json();
      if (d.Response === "True") setMovie(d);
    } catch {}
    finally {
      setLoading(false);
      setTimeout(() => setSpinAnim(false), 400);
    }
  }, []);

  useEffect(() => { fetchRandom_AahanAnand(); }, [fetchRandom_AahanAnand]);

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal-box random-modal">
        <button className="modal-close-btn" onClick={onClose}>✕</button>
        <div className="random-header">
          <div className="random-title-label">🎲 Random Movie Pick</div>
          <h2 className="random-heading">Tonight's Pick</h2>
          <p className="random-sub">Can't decide? Let us choose for you.</p>
        </div>

        {loading ? (
          <div className="random-loading">
            <div className="roulette-spinner">🎬</div>
            <p>Picking something great…</p>
          </div>
        ) : movie_24BCE2564 ? (
          <div className={`random-result ${spinAnim?"spin-in":""}`}>
            <div className="random-card">
              {movie_24BCE2564.Poster && movie_24BCE2564.Poster!=="N/A"
                ? <img src={movie_24BCE2564.Poster} alt={movie_24BCE2564.Title} className="random-poster"/>
                : <div className="random-poster-ph">🎬</div>
              }
              <div className="random-info">
                <div className="random-genre">{movie_24BCE2564.Genre?.split(",")[0]}</div>
                <div className="random-movie-title">{movie_24BCE2564.Title}</div>
                <div className="random-meta">
                  <span>{movie_24BCE2564.Year}</span>
                  <span>{movie_24BCE2564.Runtime}</span>
                  {movie_24BCE2564.imdbRating!=="N/A" && <span>⭐ {movie_24BCE2564.imdbRating}/10</span>}
                </div>
                <p className="random-plot">{movie_24BCE2564.Plot}</p>
                <div className="random-actions">
                  <button type="button" className="btn-primary" onClick={() => { onOpenDetail(movie_24BCE2564.imdbID); onClose(); }}>
                    Full Details
                  </button>
                  <button
                    type="button"
                    className="btn-trailer-random"
                    onClick={() => openTrailer_AahanAnand(movie_24BCE2564.Title, movie_24BCE2564.Year)}
                  >
                    ▶ Trailer
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${isInWL(movie_24BCE2564.imdbID)?"added":""}`}
                    onClick={() => isInWL(movie_24BCE2564.imdbID)
                      ? null
                      : onAddToWL({imdbID:movie_24BCE2564.imdbID,Title:movie_24BCE2564.Title,Year:movie_24BCE2564.Year,Poster:movie_24BCE2564.Poster,imdbRating:movie_24BCE2564.imdbRating})
                    }
                  >
                    {isInWL(movie_24BCE2564.imdbID) ? "✓ In Watchlist" : "+ Watchlist"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="random-footer">
          <button className="btn-spin" onClick={fetchRandom_AahanAnand} disabled={loading}>
            {loading ? "Picking…" : "🎲 Pick Another"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TierList_AahanAnand({ tierData_24BCE2564, onRemoveFromTier, onMoveToTier, untiered }) {
  const [dragItem, setDragItem] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const handleDrop_AahanAnand = (tierId) => {
    if (dragItem) {
      onMoveToTier(dragItem.imdbID, tierId);
      setDragItem(null);
      setDragOver(null);
    }
  };

  return (
    <div className="tierlist-wrap">
      {TIERS_24BCE2564.map(tier => {
        const items = tierData_24BCE2564[tier.id] || [];
        return (
          <div
            key={tier.id}
            className={`tier-row ${dragOver===tier.id?"drag-over":""}`}
            onDragOver={e=>{e.preventDefault();setDragOver(tier.id);}}
            onDragLeave={()=>setDragOver(null)}
            onDrop={()=>handleDrop_AahanAnand(tier.id)}
          >
            <div className="tier-label-col" style={{background:tier.color}}>
              <span className="tier-letter">{tier.label}</span>
            </div>
            <div className="tier-items-col" style={{background:tier.bg}}>
              {items.length===0 && (
                <div className="tier-empty-hint">Drop movies here</div>
              )}
              {items.map(movie => (
                <div
                  key={movie.imdbID}
                  className="tier-movie-item"
                  draggable
                  onDragStart={()=>setDragItem(movie)}
                  onDragEnd={()=>{setDragItem(null);setDragOver(null);}}
                  title={movie.title}
                >
                  {movie.poster && movie.poster!=="N/A"
                    ? <img src={movie.poster} alt={movie.title} className="tier-movie-img"/>
                    : <div className="tier-movie-ph">🎬</div>
                  }
                  <div className="tier-movie-name">{movie.title}</div>
                  <button
                    className="tier-remove-btn"
                    onClick={()=>onRemoveFromTier(movie.imdbID,tier.id)}
                    title="Remove"
                  >×</button>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      
      {untiered.length > 0 && (
        <div className="tier-untiered">
          <div className="tier-untiered-label">📦 Untiered (from watchlist — drag to a tier)</div>
          <div className="tier-untiered-pool">
            {untiered.map(movie => (
              <div
                key={movie.imdbID}
                className="tier-movie-item untiered"
                draggable
                onDragStart={()=>setDragItem(movie)}
                onDragEnd={()=>{setDragItem(null);setDragOver(null);}}
                title={movie.title}
              >
                {movie.poster && movie.poster!=="N/A"
                  ? <img src={movie.poster} alt={movie.title} className="tier-movie-img"/>
                  : <div className="tier-movie-ph">🎬</div>
                }
                <div className="tier-movie-name">{movie.title}</div>
              </div>
            ))}
          </div>
          <p className="tier-drag-hint">💡 Drag movies into a tier, or click a tier button in any movie's detail popup</p>
        </div>
      )}
    </div>
  );
}

function LoginPage_AahanAnand({ onLogin }) {
  const [mode, setMode]       = useState("login");
  const [username, setUser]   = useState("");
  const [password, setPass]   = useState("");
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const users_24BCE2564 = lsGet("cv_users", {});

  const handleSubmit_AahanAnand = (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!username.trim() || !password.trim()) { setError("Please fill in all fields."); return; }
    if (password.length < 4) { setError("Password must be at least 4 characters."); return; }

    setLoading(true);
    setTimeout(() => {
      if (mode === "register") {
        if (users_24BCE2564[username]) { setError("Username already exists."); setLoading(false); return; }
        const newUsers = { ...users_24BCE2564, [username]: { password, createdAt: new Date().toISOString() } };
        lsSet("cv_users", newUsers);
        setSuccess("Account created! Logging you in…");
        setTimeout(() => { lsSet("cv_current_user", username); onLogin(username); }, 900);
      } else {
        const u = users_24BCE2564[username];
        if (!u || u.password !== password) { setError("Invalid username or password."); setLoading(false); return; }
        lsSet("cv_current_user", username);
        onLogin(username);
      }
      setLoading(false);
    }, 600);
  };

  const handleDemo_AahanAnand = () => {
    const demoUsers = lsGet("cv_users", {});
    if (!demoUsers["demo"]) {
      lsSet("cv_users", {...demoUsers, demo:{password:"demo",createdAt:new Date().toISOString()}});
    }
    lsSet("cv_current_user","demo");
    onLogin("demo");
  };

  return (
    <div className="login-page">
      <ParticleBg_AahanAnand/>
      <div className="login-box">
        <div className="login-logo">🎬 <span>CINE</span>HUB</div>
        <div className="login-tagline">Your personal cinema universe</div>

        <div className="login-tabs">
          <button className={`login-tab ${mode==="login"?"active":""}`} onClick={()=>{setMode("login");setError("");}}>Sign In</button>
          <button className={`login-tab ${mode==="register"?"active":""}`} onClick={()=>{setMode("register");setError("");}}>Register</button>
        </div>

        <form className="login-form" onSubmit={handleSubmit_AahanAnand} autoComplete="off">
          <div className="login-field">
            <label>Username</label>
            <input
              type="text"
              className="login-input"
              placeholder="Enter username"
              value={username}
              onChange={e=>setUser(e.target.value)}
              autoFocus
            />
          </div>
          <div className="login-field">
            <label>Password</label>
            <input
              type="password"
              className="login-input"
              placeholder="Enter password"
              value={password}
              onChange={e=>setPass(e.target.value)}
            />
          </div>

          {error   && <div className="login-error">{error}</div>}
          {success && <div className="login-success">{success}</div>}

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? <span className="login-spinner"/> : mode==="login"?"Sign In →":"Create Account →"}
          </button>
        </form>

        <div className="login-divider"><span>or</span></div>
        <button className="btn-demo" onClick={handleDemo_AahanAnand}>
          ⚡ Continue as Demo User
        </button>

        <div className="login-footer-meta">
          <span>BCSE203E · Aahan Anand · 24BCE2564</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {

  const [currentUser_AahanAnand, setCurrentUser] = useState(() => lsGet("cv_current_user", null));

  const [theme_24BCE2564, setTheme] = useState(() => lsGet("cv_theme","dark"));
  useEffect(() => { document.documentElement.setAttribute("data-theme",theme_24BCE2564); lsSet("cv_theme",theme_24BCE2564); }, [theme_24BCE2564]);

  const [page_AahanAnand, setPage] = useState("discover");

  const [ts_24BCE2564, setTs] = useState("");
  useEffect(()=>{
    const t=()=>setTs(new Date().toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"medium"}));
    t(); const i=setInterval(t,1000); return()=>clearInterval(i);
  },[]);

  const uk = (k) => `cv_${currentUser_AahanAnand}_${k}`;

  const [watchlist_AahanAnand_24BCE2564, setWL] = useState(() => lsGet(uk("wl"),[]) );
  useEffect(()=>{ lsSet(uk("wl"),watchlist_AahanAnand_24BCE2564); },[watchlist_AahanAnand_24BCE2564]);

  const [notes_AahanAnand, setNotes]     = useState(()=>lsGet(uk("notes"),{}));
  const [ratings_24BCE2564, setRatings]  = useState(()=>lsGet(uk("ratings"),{}));
  useEffect(()=>lsSet(uk("notes"),notes_AahanAnand),[notes_AahanAnand]);
  useEffect(()=>lsSet(uk("ratings"),ratings_24BCE2564),[ratings_24BCE2564]);

  const [tierData_AahanAnand, setTierData] = useState(()=>lsGet(uk("tiers"),{}));
  useEffect(()=>lsSet(uk("tiers"),tierData_AahanAnand),[tierData_AahanAnand]);

  const [query_24BCE2564, setQuery]     = useState("");
  const [results_AahanAnand, setResults] = useState([]);
  const [searching_24BCE2564, setSearching] = useState(false);
  const [searchErr_AahanAnand, setSearchErr] = useState("");
  const [resultLabel, setResultLabel]   = useState("");
  const [yearFilter, setYearFilter]     = useState("");
  const [minRating, setMinRating]       = useState(0);
  const [sortBy, setSortBy]             = useState("default");

  const [modalOpen_AahanAnand, setModalOpen]   = useState(false);
  const [modalDetail_24BCE2564, setModalDetail] = useState(null);
  const [modalLoading, setModalLoading]         = useState(false);

  const [randomOpen_24BCE2564, setRandomOpen] = useState(false);

  const [wlFilter, setWlFilter] = useState("all");
  const [wlSort, setWlSort]     = useState("default");
  const [wlSearch, setWlSearch] = useState("");

  const [trending_AahanAnand, setTrending]           = useState([]);
  const [trendingLoading_24BCE2564, setTrendLoading] = useState(false);

  const [recentlyViewed_AahanAnand, setRecentlyViewed] = useState([]);

  const [toasts_AahanAnand, setToasts] = useState([]);
  const toastId = useRef(0);
  const showToast_24BCE2564 = useCallback((msg, type="info", icon="🎬") => {
    const id = ++toastId.current;
    setToasts(p=>[...p,{id,msg,type,icon}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),3200);
  },[]);
  const dismissToast = (id) => setToasts(p=>p.filter(t=>t.id!==id));

  useEffect(()=>{
    if(!currentUser_AahanAnand) return;
    setWL(lsGet(uk("wl"),[]));
    setNotes(lsGet(uk("notes"),{}));
    setRatings(lsGet(uk("ratings"),{}));
    setTierData(lsGet(uk("tiers"),{}));
  },[currentUser_AahanAnand]);

  useEffect(() => {
    if (currentUser_AahanAnand)
      lsSet("cv_" + currentUser_AahanAnand + "_recent", recentlyViewed_AahanAnand);
  }, [recentlyViewed_AahanAnand, currentUser_AahanAnand]);

  useEffect(() => {
    if (currentUser_AahanAnand)
      setRecentlyViewed(lsGet("cv_" + currentUser_AahanAnand + "_recent", []));
  }, [currentUser_AahanAnand]);

  const doSearch_AahanAnand = useCallback(async (q) => {
    const query = q || query_24BCE2564;
    if (!query.trim()) return;
    setSearching(true); setSearchErr(""); setResults([]);
    const yp = yearFilter ? `&y=${yearFilter}` : "";
    try {
      const res = await fetch(`${OMDB_24BCE2564}&s=${encodeURIComponent(query)}&type=movie${yp}`);
      const d   = await res.json();
      if (d.Response==="True") {
        const enriched = await enrichOmdbSearchWithRatings_AahanAnand(d.Search);
        setResults(enriched);
        setResultLabel(`"${query}" — ${enriched.length} results`);
      } else {
        setSearchErr(d.Error||"No results found.");
        setResultLabel("");
      }
    } catch { setSearchErr("Network error."); }
    finally  { setSearching(false); }
  },[query_24BCE2564, yearFilter]);

  const addToRecent_AahanAnand = useCallback((movie) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(m => m.imdbID !== movie.imdbID);
      return [{
        imdbID: movie.imdbID,
        title:  movie.Title  || movie.title,
        year:   movie.Year   || movie.year,
        poster: movie.Poster || movie.poster,
        imdbRating: movie.imdbRating || "N/A",
        viewedAt_AahanAnand: new Date().toISOString(),
      }, ...filtered].slice(0, 12);
    });
  }, []);

  const openModal_AahanAnand = useCallback(async (imdbID) => {
    setModalOpen(true); setModalDetail(null); setModalLoading(true);
    try {
      const res = await fetch(`${OMDB_24BCE2564}&i=${imdbID}&plot=full`);
      const d   = await res.json();
      if (d.Response==="True") {
        setModalDetail(d);

        addToRecent_AahanAnand({
          imdbID: d.imdbID,
          Title:  d.Title,
          Year:   d.Year,
          Poster: d.Poster,
          imdbRating: d.imdbRating,
        });
      }
    } catch {} finally { setModalLoading(false); }
  },[addToRecent_AahanAnand]);

  const closeModal_AahanAnand = useCallback(()=>{ setModalOpen(false); setModalDetail(null); },[]);

  const isInWL_24BCE2564 = useCallback((id) =>
    watchlist_AahanAnand_24BCE2564.some(m=>m.imdbID===id),
  [watchlist_AahanAnand_24BCE2564]);

  const addToWL_AahanAnand = useCallback((movie) => {
    if (!watchlist_AahanAnand_24BCE2564.some(m=>m.imdbID===movie.imdbID)) {
      setWL(p=>[...p,{imdbID:movie.imdbID,title:movie.Title,year:movie.Year,poster:movie.Poster,imdbRating:movie.imdbRating||"N/A",watched_24BCE2564:false,addedAt_AahanAnand:new Date().toISOString()}]);
      showToast_24BCE2564(`"${movie.Title}" added to watchlist!`,"success","🎬");
    }
  },[watchlist_AahanAnand_24BCE2564, showToast_24BCE2564]);

  const removeFromWL_AahanAnand = useCallback((id) => {
    const m = watchlist_AahanAnand_24BCE2564.find(x=>x.imdbID===id);
    setWL(p=>p.filter(x=>x.imdbID!==id));
    showToast_24BCE2564(`"${m?.title}" removed`,"error","🗑");
  },[watchlist_AahanAnand_24BCE2564, showToast_24BCE2564]);

  const toggleWatched_AahanAnand = useCallback((id) => {
    setWL(p=>p.map(m=>m.imdbID===id?{...m,watched_24BCE2564:!m.watched_24BCE2564}:m));
    showToast_24BCE2564("Watch status updated!","success","✅");
  },[showToast_24BCE2564]);

  const toggleWatchedFromModal = useCallback(()=>{
    if(!modalDetail_24BCE2564) return;
    if(!watchlist_AahanAnand_24BCE2564.some(m=>m.imdbID===modalDetail_24BCE2564.imdbID)){
      addToWL_AahanAnand({imdbID:modalDetail_24BCE2564.imdbID,Title:modalDetail_24BCE2564.Title,Year:modalDetail_24BCE2564.Year,Poster:modalDetail_24BCE2564.Poster,imdbRating:modalDetail_24BCE2564.imdbRating});
    }
    toggleWatched_AahanAnand(modalDetail_24BCE2564.imdbID);
  },[modalDetail_24BCE2564, watchlist_AahanAnand_24BCE2564, addToWL_AahanAnand, toggleWatched_AahanAnand]);

  const setNote_AahanAnand  = useCallback((id,v)  => setNotes(p=>({...p,[id]:v})),[]);
  const setRating_AahanAnand = useCallback((id,v) => {
    setRatings(p=>({...p,[id]:v}));
    const stars = ["","⭐","⭐⭐","⭐⭐⭐","⭐⭐⭐⭐","⭐⭐⭐⭐⭐"];
    showToast_24BCE2564(`You rated it ${stars[v] || "—"}!`,"success","⭐");
  },[showToast_24BCE2564]);

  const fetchTrending_AahanAnand = useCallback(async () => {
    setTrendLoading(true);
    const TRENDING_TITLES_24BCE2564 = [
      "Oppenheimer","Dune","Avatar","Joker","Spider-Man",
      "Top Gun","Black Panther","Guardians","Barbie","The Batman",
      "Interstellar","Inception","Parasite","1917","Tenet",
    ];
    try {
      const results_trend = await Promise.all(
        TRENDING_TITLES_24BCE2564.map(t =>
          fetch(OMDB_24BCE2564 + "&t=" + encodeURIComponent(t) + "&type=movie")
            .then(r => r.json())
            .catch(() => null)
        )
      );
      setTrending(results_trend.filter(d => d && d.Response === "True"));
    } catch {}
    finally { setTrendLoading(false); }
  }, []);

  useEffect(() => {
    if (trending_AahanAnand.length === 0) fetchTrending_AahanAnand();
  }, [trending_AahanAnand.length, fetchTrending_AahanAnand]);

  const discoverSearchRef = useRef(null);
  const finderSearchRef = useRef(null);

  const exportWatchlistJson_AahanAnand = useCallback(() => {
    if (!watchlist_AahanAnand_24BCE2564.length) {
      showToast_24BCE2564("Watchlist is empty", "info", "📋");
      return;
    }
    const payload = {
      app: "CineHub",
      exportedAt: new Date().toISOString(),
      user: currentUser_AahanAnand,
      items: watchlist_AahanAnand_24BCE2564.map((m) => ({
        imdbID: m.imdbID,
        title: m.title,
        year: m.year,
        watched: m.watched_24BCE2564,
        rating: ratings_24BCE2564[m.imdbID] || 0,
        note: notes_AahanAnand[m.imdbID] || "",
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cinehub-watchlist-${currentUser_AahanAnand}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast_24BCE2564("Watchlist downloaded", "success", "📥");
  }, [watchlist_AahanAnand_24BCE2564, ratings_24BCE2564, notes_AahanAnand, currentUser_AahanAnand, showToast_24BCE2564]);

  const copyWatchlistTitles_AahanAnand = useCallback(async () => {
    if (!watchlist_AahanAnand_24BCE2564.length) {
      showToast_24BCE2564("Nothing to copy", "info", "📋");
      return;
    }
    const text = watchlist_AahanAnand_24BCE2564.map((m) => m.title).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast_24BCE2564("Titles copied to clipboard", "success", "📋");
    } catch {
      showToast_24BCE2564("Clipboard unavailable", "error", "❌");
    }
  }, [watchlist_AahanAnand_24BCE2564, showToast_24BCE2564]);

  const [showBackTop_24BCE2564, setShowBackTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (!currentUser_AahanAnand) return;
      if (modalOpen_AahanAnand || randomOpen_24BCE2564) return;
      const el = e.target;
      const tag = el.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPage("finder");
        setTimeout(() => finderSearchRef.current?.focus(), 0);
        return;
      }
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (page_AahanAnand === "finder") finderSearchRef.current?.focus();
        else if (page_AahanAnand === "discover") discoverSearchRef.current?.focus();
        else {
          setPage("finder");
          setTimeout(() => finderSearchRef.current?.focus(), 0);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentUser_AahanAnand, page_AahanAnand, modalOpen_AahanAnand, randomOpen_24BCE2564, setPage]);

  const handleLogin_AahanAnand  = (username) => { setCurrentUser(username); };
  const handleLogout_AahanAnand = () => { lsSet("cv_current_user",null); setCurrentUser(null); setPage("discover"); };

  if (!currentUser_AahanAnand) return <LoginPage_AahanAnand onLogin={handleLogin_AahanAnand}/>;

  const addToTier_AahanAnand = (movie, tierId) => {
    setTierData(prev => {
      const next = {...prev};

      Object.keys(next).forEach(k=>{ next[k]=(next[k]||[]).filter(m=>m.imdbID!==movie.imdbID); });
      next[tierId] = [...(next[tierId]||[]),{imdbID:movie.imdbID,title:movie.Title||movie.title,poster:movie.Poster||movie.poster,year:movie.Year||movie.year}];
      return next;
    });
    const tier = TIERS_24BCE2564.find(t=>t.id===tierId);
    showToast_24BCE2564(`"${movie.Title||movie.title}" → ${tier?.label} Tier!`,"success","🏆");
  };

  const removeFromTier_AahanAnand = (imdbID, tierId) => {
    setTierData(prev=>({...prev,[tierId]:(prev[tierId]||[]).filter(m=>m.imdbID!==imdbID)}));
    showToast_24BCE2564("Removed from tier","error","🗑");
  };

  const moveToTier_AahanAnand = (imdbID, tierId) => {
    const movie = Object.values(tierData_AahanAnand).flat().find(m=>m.imdbID===imdbID)
                || watchlist_AahanAnand_24BCE2564.find(m=>m.imdbID===imdbID);
    if (movie) addToTier_AahanAnand({imdbID:movie.imdbID,Title:movie.title||movie.Title,Poster:movie.poster||movie.Poster,Year:movie.year||movie.Year}, tierId);
  };

  const tieredIds = new Set(Object.values(tierData_AahanAnand).flat().map(m=>m.imdbID));
  const untiered_AahanAnand = watchlist_AahanAnand_24BCE2564.filter(m=>!tieredIds.has(m.imdbID));

  const processedWL = (() => {
    let l = watchlist_AahanAnand_24BCE2564;
    if (wlFilter==="pending") l=l.filter(m=>!m.watched_24BCE2564);
    if (wlFilter==="watched") l=l.filter(m=>m.watched_24BCE2564);
    if (wlFilter==="rated")   l=l.filter(m=>ratings_24BCE2564[m.imdbID]>0);
    if (wlFilter==="noted")   l=l.filter(m=>notes_AahanAnand[m.imdbID]);
    if (wlSearch) l=l.filter(m=>m.title.toLowerCase().includes(wlSearch.toLowerCase()));
    return sortList_AahanAnand(l, wlSort, ratings_24BCE2564);
  })();

  const totalWL   = watchlist_AahanAnand_24BCE2564.length;
  const watchedWL = watchlist_AahanAnand_24BCE2564.filter(m=>m.watched_24BCE2564).length;
  const ratedWL   = watchlist_AahanAnand_24BCE2564.filter(m=>ratings_24BCE2564[m.imdbID]>0).length;
  const avgRating = (() => {
    const r = watchlist_AahanAnand_24BCE2564.map(m=>ratings_24BCE2564[m.imdbID]).filter(Boolean);
    return r.length ? (r.reduce((a,b)=>a+b,0)/r.length).toFixed(1) : "—";
  })();

  const filteredResults = sortList_AahanAnand(
    results_AahanAnand.filter((m) => {
      if (minRating > 0) {
        const r = parseFloat(m.imdbRating);
        if (isNaN(r) || r < minRating) return false;
      }
      return true;
    }),
    sortBy,
    ratings_24BCE2564,
    true
  );

  const modalIsWatched = modalDetail_24BCE2564
    ? watchlist_AahanAnand_24BCE2564.find(m=>m.imdbID===modalDetail_24BCE2564.imdbID)?.watched_24BCE2564
    : false;

  const QUICK_24BCE2564 = ["Inception","Oppenheimer","Dune","Parasite","The Dark Knight","Interstellar","Joker","Avatar"];

  return (
    <div className="app">
      <ParticleBg_AahanAnand/>

      
      <header className="top-bar">
        <div className="topbar-left">
          <div className="logo">🎬 <span>CINE</span>HUB</div>
          <div className="ts-pill">{ts_24BCE2564}</div>
        </div>
        <div className="topbar-center">
          <button className="btn-random-top" onClick={()=>setRandomOpen(true)}>
            🎲 Random Movie
          </button>
        </div>
        <div className="topbar-right">
          <div className="user-pill">
            <span className="user-avatar">{currentUser_AahanAnand[0].toUpperCase()}</span>
            <span className="user-name">{currentUser_AahanAnand}</span>
          </div>
          <button className="btn-icon-top" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")} title="Toggle theme">
            {theme_24BCE2564==="dark"?"☀️":"🌙"}
          </button>
          <button className="btn-icon-top btn-logout" onClick={handleLogout_AahanAnand} title="Log out">⏏</button>
        </div>
      </header>

      
      <nav className="nav-bar">
        {[
          {id:"discover", icon:"🌟", label:"Discover"},
          {id:"finder",   icon:"🔍", label:"Search"},
          {id:"genres",   icon:"🎭", label:"Genres"},
          {id:"mood",     icon:"💡", label:"Mood"},
          {id:"watchlist",icon:"📋", label:"Watchlist", badge:totalWL||null},
          {id:"tierlist", icon:"🏆", label:"Tier List"},
        ].map(tab=>(
          <button key={tab.id} className={`nav-btn ${page_AahanAnand===tab.id?"active":""}`} onClick={()=>setPage(tab.id)}>
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
            {tab.badge && <span className="nav-badge">{tab.badge}</span>}
          </button>
        ))}
      </nav>

      <main className="main-content">

        
        {page_AahanAnand==="discover" && (
          <div className="page-discover">
            <div className="discover-hero">
              <div className="discover-hero-badge">Welcome back, {currentUser_AahanAnand} 👋</div>
              <h1 className="discover-title">Your Personal<br/><span className="accent">Cinema Universe</span></h1>
              <p className="discover-sub">Search · Browse · Rank · Track · Discover</p>
              <div className="discover-search-row">
                <input ref={discoverSearchRef} className="discover-search-input" type="text" placeholder="Search any movie… ( / to focus )"
                  value={query_24BCE2564}
                  onChange={e=>setQuery(e.target.value)}
                  onKeyDown={e=>{if(e.key==="Enter"){setPage("finder");doSearch_AahanAnand();}}}
                />
                <button className="btn-primary" onClick={()=>{setPage("finder");doSearch_AahanAnand();}}>Search →</button>
                <button className="btn-random-hero" onClick={()=>setRandomOpen(true)}>🎲</button>
              </div>
            </div>

            <div className="discover-stats">
              {[
                {icon:"📋",val:totalWL,   lbl:"Watchlist"},
                {icon:"✅",val:watchedWL, lbl:"Watched"},
                {icon:"⏳",val:totalWL-watchedWL,lbl:"Pending"},
                {icon:"⭐",val:ratedWL,   lbl:"Rated"},
                {icon:"🏆",val:avgRating, lbl:"Avg Stars"},
              ].map(s=>(
                <div key={s.lbl} className="dstat-card">
                  <div className="dstat-icon">{s.icon}</div>
                  <div className="dstat-val">{s.val}</div>
                  <div className="dstat-lbl">{s.lbl}</div>
                </div>
              ))}
            </div>

            <div className="discover-section-title">🎭 Pick a Mood</div>
            <div className="mood-grid-sm">
              {MOODS_AahanAnand.map(m=>(
                <button key={m.label} className="mood-card-sm" onClick={()=>{setQuery(m.query);setPage("finder");doSearch_AahanAnand(m.query);}}>
                  <span className="mood-em">{m.emoji}</span>
                  <span className="mood-lbl">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="discover-section-title">🎬 Browse Genres</div>
            <div className="genre-strip">
              {GENRES_AahanAnand.slice(0,12).map(g=>(
                <button key={g} className="genre-pill" onClick={()=>{setQuery(g);setPage("finder");doSearch_AahanAnand(g);}}>
                  {g}
                </button>
              ))}
            </div>

            
            <div className="section-row-header">
              <div className="discover-section-title" style={{marginBottom:0}}>🔥 Trending Now</div>
              <button className="section-refresh-btn" onClick={fetchTrending_AahanAnand} disabled={trendingLoading_24BCE2564}>
                {trendingLoading_24BCE2564 ? "⏳" : "↻ Refresh"}
              </button>
            </div>
            {trendingLoading_24BCE2564 ? (
              <div className="scroll-row-skeleton">
                {[...Array(6)].map((_,i)=>(
                  <div key={i} className="scroll-skeleton-card" style={{animationDelay:`${i*80}ms`}}>
                    <div className="scroll-skel-poster"/>
                    <div className="scroll-skel-line w70"/>
                    <div className="scroll-skel-line w45"/>
                  </div>
                ))}
              </div>
            ) : (
              <div className="scroll-row-wrap">
                <div className="scroll-row">
                  {trending_AahanAnand.map(m=>(
                    <div key={m.imdbID} className="scroll-card" onClick={()=>openModal_AahanAnand(m.imdbID)}>
                      <div className="scroll-card-poster">
                        {m.Poster && m.Poster !== "N/A"
                          ? <img src={m.Poster} alt={m.Title} loading="lazy"/>
                          : <div className="scroll-no-poster">🎬</div>
                        }
                        <div className="scroll-card-overlay">
                          <span className="scroll-card-play">▶</span>
                        </div>
                        {m.imdbRating && m.imdbRating !== "N/A" && (
                          <div className="scroll-card-rating">⭐ {m.imdbRating}</div>
                        )}
                        {watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID) && (
                          <div className="scroll-card-wl-badge">✓</div>
                        )}
                      </div>
                      <div className="scroll-card-info">
                        <div className="scroll-card-title">{m.Title}</div>
                        <div className="scroll-card-meta">{m.Year} · {m.Genre?.split(",")[0]}</div>
                        <button
                          type="button"
                          className={`scroll-card-add-btn ${watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID)?"added":""}`}
                          onClick={e=>{
                            e.stopPropagation();
                            watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID)
                              ? removeFromWL_AahanAnand(m.imdbID)
                              : addToWL_AahanAnand({imdbID:m.imdbID,Title:m.Title,Year:m.Year,Poster:m.Poster,imdbRating:m.imdbRating});
                          }}
                        >
                          {watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID) ? "✓ Added" : "+ Add"}
                        </button>
                        <button type="button" className="scroll-card-trailer-btn" onClick={e=>{ e.stopPropagation(); openTrailer_AahanAnand(m.Title, m.Year); }}>▶ Trailer</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            
            {recentlyViewed_AahanAnand.length > 0 && (
              <>
                <div className="section-row-header">
                  <div className="discover-section-title" style={{marginBottom:0}}>🕐 Recently Viewed</div>
                  <button className="section-clear-btn" onClick={()=>setRecentlyViewed([])}>
                    Clear
                  </button>
                </div>
                <div className="scroll-row-wrap">
                  <div className="scroll-row">
                    {recentlyViewed_AahanAnand.map(m=>(
                      <div key={m.imdbID + m.viewedAt_AahanAnand} className="scroll-card" onClick={()=>openModal_AahanAnand(m.imdbID)}>
                        <div className="scroll-card-poster">
                          {m.poster && m.poster !== "N/A"
                            ? <img src={m.poster} alt={m.title} loading="lazy"/>
                            : <div className="scroll-no-poster">🎬</div>
                          }
                          <div className="scroll-card-overlay">
                            <span className="scroll-card-play">▶</span>
                          </div>
                          {m.imdbRating && m.imdbRating !== "N/A" && (
                            <div className="scroll-card-rating">⭐ {m.imdbRating}</div>
                          )}
                          {watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID) && (
                            <div className="scroll-card-wl-badge">✓</div>
                          )}
                          <div className="scroll-card-time-badge">
                            {(() => {
                              const mins = Math.floor((Date.now() - new Date(m.viewedAt_AahanAnand)) / 60000);
                              if (mins < 60) return mins + "m ago";
                              const hrs = Math.floor(mins / 60);
                              if (hrs < 24) return hrs + "h ago";
                              return Math.floor(hrs / 24) + "d ago";
                            })()}
                          </div>
                        </div>
                        <div className="scroll-card-info">
                          <div className="scroll-card-title">{m.title}</div>
                          <div className="scroll-card-meta">{m.year}</div>
                          <button
                            type="button"
                            className={`scroll-card-add-btn ${watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID)?"added":""}`}
                            onClick={e=>{
                              e.stopPropagation();
                              watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID)
                                ? removeFromWL_AahanAnand(m.imdbID)
                                : addToWL_AahanAnand({imdbID:m.imdbID,Title:m.title,Year:m.year,Poster:m.poster,imdbRating:m.imdbRating});
                            }}
                          >
                            {watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID) ? "✓ Added" : "+ Add"}
                          </button>
                          <button type="button" className="scroll-card-trailer-btn" onClick={e=>{ e.stopPropagation(); openTrailer_AahanAnand(m.title, m.year); }}>▶ Trailer</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        
        {page_AahanAnand==="finder" && (
          <div className="page-finder">
            <div className="search-panel">
              <div className="search-panel-title">🔍 Search Movies</div>
              <div className="search-main-row">
                <input ref={finderSearchRef} className="search-input" type="text" placeholder="Type a movie title… (Ctrl+K)"
                  value={query_24BCE2564} onChange={e=>setQuery(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&doSearch_AahanAnand()}
                />
                <button className="btn-primary" onClick={()=>doSearch_AahanAnand()} disabled={searching_24BCE2564}>
                  {searching_24BCE2564?"⏳":"Search"}
                </button>
              </div>
              <div className="filters-row">
                <div className="filter-group">
                  <label>Year</label>
                  <input type="number" className="filter-input" placeholder="e.g. 2024" value={yearFilter} onChange={e=>setYearFilter(e.target.value)} min="1900" max="2030"/>
                </div>
                <div className="filter-group">
                  <label>Min IMDb</label>
                  <select className="filter-select" value={minRating} onChange={e=>setMinRating(parseFloat(e.target.value))}>
                    <option value={0}>Any</option>
                    {[5,6,7,7.5,8,8.5,9].map(v=><option key={v} value={v}>{v}+</option>)}
                  </select>
                </div>
                <div className="filter-group">
                  <label>Sort By</label>
                  <select className="filter-select" value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                    {SORTS_24BCE2564.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <button className="btn-reset" onClick={()=>{setYearFilter("");setMinRating(0);setSortBy("default");}}>Reset</button>
              </div>
              <div className="quick-row">
                <span className="quick-label">Popular:</span>
                {QUICK_24BCE2564.map(t=>(
                  <button key={t} className="quick-pill" onClick={()=>{setQuery(t);doSearch_AahanAnand(t);}}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {resultLabel && <div className="results-label">{resultLabel}{minRating>0&&` · Filtered: ${filteredResults.length}`}</div>}
            {searching_24BCE2564 && (
              <div className="skeleton-grid">
                {[...Array(8)].map((_,i)=>(
                  <div key={i} className="skeleton-card" style={{animationDelay:`${i*80}ms`}}>
                    <div className="skel-poster"/><div className="skel-body"><div className="skel-line w80"/><div className="skel-line w50"/></div>
                  </div>
                ))}
              </div>
            )}
            {searchErr_AahanAnand && <div className="error-box">❌ {searchErr_AahanAnand}</div>}
            {!searching_24BCE2564 && !searchErr_AahanAnand && results_AahanAnand.length===0 && (
              <div className="empty-state"><div className="empty-icon">🎥</div><h3>Search for any movie</h3><p>Results are fetched live from OMDB</p></div>
            )}
            <div className="movie-grid">
              {filteredResults.map(m=>(
                <MovieCard_AahanAnand key={m.imdbID} movie_24BCE2564={m}
                  inWL={watchlist_AahanAnand_24BCE2564.some(w=>w.imdbID===m.imdbID)}
                  onAdd={addToWL_AahanAnand} onRemove={removeFromWL_AahanAnand}
                  onDetails={openModal_AahanAnand}
                  userRating={ratings_24BCE2564[m.imdbID]||0}
                />
              ))}
            </div>
          </div>
        )}

        
        {page_AahanAnand==="genres" && (
          <div className="page-genres">
            <div className="page-heading"><h2>Browse by Genre</h2><p>Tap any genre to discover movies</p></div>
            <div className="genres-big-grid">
              {GENRES_AahanAnand.map((g,i)=>(
                <button key={g} className="genre-big-card" style={{animationDelay:`${i*35}ms`}}
                  onClick={()=>{setQuery(g);setPage("finder");doSearch_AahanAnand(g);}}>
                  <span className="genre-card-name">{g}</span>
                  <span className="genre-card-arrow">→</span>
                </button>
              ))}
            </div>
          </div>
        )}

        
        {page_AahanAnand==="mood" && (
          <div className="page-mood">
            <div className="page-heading"><h2>What's Your Mood?</h2><p>We'll find the perfect movie for how you feel</p></div>
            <div className="mood-big-grid">
              {MOODS_AahanAnand.map((m,i)=>(
                <button key={m.label} className="mood-big-card" style={{animationDelay:`${i*60}ms`}}
                  onClick={()=>{setQuery(m.query);setPage("finder");doSearch_AahanAnand(m.query);}}>
                  <span className="mood-big-emoji">{m.emoji}</span>
                  <span className="mood-big-label">{m.label}</span>
                  <span className="mood-big-query">{m.query}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        
        {page_AahanAnand==="watchlist" && (
          <div className="page-watchlist">
            <div className="wl-header">
              <div><h2 className="wl-page-title">My Watchlist</h2><p className="wl-page-sub">Track, rate and review your movies</p></div>
              <div className="wl-header-actions">
                <button type="button" className="btn-wl-export" disabled={totalWL===0} onClick={copyWatchlistTitles_AahanAnand} title="Copy all titles">📋 Copy titles</button>
                <button type="button" className="btn-wl-export btn-wl-export-primary" disabled={totalWL===0} onClick={exportWatchlistJson_AahanAnand} title="Download JSON backup">📥 Export JSON</button>
              </div>
            </div>
            <div className="wl-stats-row">
              {[{icon:"📋",val:totalWL,lbl:"Total"},{icon:"✅",val:watchedWL,lbl:"Watched"},{icon:"⏳",val:totalWL-watchedWL,lbl:"Pending"},{icon:"⭐",val:ratedWL,lbl:"Rated"},{icon:"🏆",val:avgRating,lbl:"Avg Stars"}].map(s=>(
                <div key={s.lbl} className="wl-stat"><div className="wl-stat-icon">{s.icon}</div><div className="wl-stat-val">{s.val}</div><div className="wl-stat-lbl">{s.lbl}</div></div>
              ))}
            </div>

            <div className="wl-controls">
              <input className="wl-search-input" type="text" placeholder="🔍 Search watchlist…" value={wlSearch} onChange={e=>setWlSearch(e.target.value)}/>
              <div className="wl-filter-btns">
                {["all","pending","watched","rated","noted"].map(f=>(
                  <button key={f} className={`filter-btn ${wlFilter===f?"active":""}`} onClick={()=>setWlFilter(f)}>
                    {f==="all"?"All":f==="pending"?"To Watch":f==="watched"?"Watched":f==="rated"?"Rated":"Has Notes"}
                  </button>
                ))}
              </div>
              <select className="filter-select" value={wlSort} onChange={e=>setWlSort(e.target.value)}>
                {SORTS_24BCE2564.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {processedWL.length===0 ? (
              <div className="empty-state"><div className="empty-icon">🍿</div><h3>{totalWL===0?"Your watchlist is empty":"No matches"}</h3><p>{totalWL===0?"Search movies and add them here!":"Try a different filter"}</p></div>
            ):(
              <div className="wl-list">
                {processedWL.map(m=>(
                  <div key={m.imdbID} className={`wl-item ${m.watched_24BCE2564?"is-watched":""}`}>
                    <div className="wl-left-bar"/>
                    <div className="wl-poster-sm" onClick={()=>openModal_AahanAnand(m.imdbID)} style={{cursor:"pointer"}}>
                      {m.poster&&m.poster!=="N/A"?<img src={m.poster} alt={m.title}/>:<div className="wl-poster-ph">🎬</div>}
                    </div>
                    <div className="wl-item-info">
                      <div className="wl-item-title" onClick={()=>openModal_AahanAnand(m.imdbID)} style={{cursor:"pointer"}}>{m.title}</div>
                      <div className="wl-item-meta">
                        {m.year}
                        {m.imdbRating&&m.imdbRating!=="N/A"&&<span className="wl-imdb-badge">⭐{m.imdbRating}</span>}
                        <span className="wl-added-date">Added {new Date(m.addedAt_AahanAnand).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</span>
                      </div>
                      <div className="wl-user-row">
                        <span className="user-lbl">Your rating:</span>
                        <StarRating_AahanAnand value_24BCE2564={ratings_24BCE2564[m.imdbID]||0} onChange={v=>setRating_AahanAnand(m.imdbID,v)} size="sm"/>
                      </div>
                      {notes_AahanAnand[m.imdbID]&&<div className="wl-note-preview">📝 {notes_AahanAnand[m.imdbID]}</div>}
                    </div>
                    <div className="wl-item-actions">
                      <span className={`status-badge ${m.watched_24BCE2564?"watched":"pending"}`}>{m.watched_24BCE2564?"✅ Watched":"⏳ Pending"}</span>
                      <div className="wl-btn-row">
                        <button type="button" className="btn-xs btn-toggle" onClick={()=>toggleWatched_AahanAnand(m.imdbID)}>{m.watched_24BCE2564?"Unwatch":"✓ Watched"}</button>
                        <button type="button" className="btn-xs btn-trailer-wl" title="Trailer on YouTube" onClick={()=>openTrailer_AahanAnand(m.title, m.year)}>▶</button>
                        <button type="button" className="btn-xs btn-detail" onClick={()=>openModal_AahanAnand(m.imdbID)}>ℹ</button>
                        <button type="button" className="btn-xs btn-del" onClick={()=>removeFromWL_AahanAnand(m.imdbID)}>🗑</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        
        {page_AahanAnand==="tierlist" && (
          <div className="page-tierlist">
            <div className="page-heading">
              <h2>🏆 Tier List</h2>
              <p>Drag movies into tiers · Add from watchlist or any movie detail popup</p>
            </div>
            {totalWL===0?(
              <div className="empty-state"><div className="empty-icon">🎭</div><h3>Add movies to your watchlist first</h3><p>Then they'll appear here to be tiered!</p></div>
            ):(
              <TierList_AahanAnand
                tierData_24BCE2564={tierData_AahanAnand}
                onRemoveFromTier={removeFromTier_AahanAnand}
                onMoveToTier={moveToTier_AahanAnand}
                untiered={untiered_AahanAnand}
              />
            )}
          </div>
        )}

      </main>

      
      {modalOpen_AahanAnand && (
        <MovieModal_AahanAnand
          detail_24BCE2564={modalDetail_24BCE2564}
          loading={modalLoading}
          onClose={closeModal_AahanAnand}
          inWL={modalDetail_24BCE2564 ? watchlist_AahanAnand_24BCE2564.some(m=>m.imdbID===modalDetail_24BCE2564.imdbID) : false}
          onAdd={addToWL_AahanAnand}
          onRemove={removeFromWL_AahanAnand}
          note={modalDetail_24BCE2564?notes_AahanAnand[modalDetail_24BCE2564.imdbID]||"":""}
          onNoteChange={v=>modalDetail_24BCE2564&&setNote_AahanAnand(modalDetail_24BCE2564.imdbID,v)}
          userRating={modalDetail_24BCE2564?ratings_24BCE2564[modalDetail_24BCE2564.imdbID]||0:0}
          onRatingChange={v=>modalDetail_24BCE2564&&setRating_AahanAnand(modalDetail_24BCE2564.imdbID,v)}
          isWatched={modalIsWatched}
          onToggleWatched={toggleWatchedFromModal}
          onAddToTier={addToTier_AahanAnand}
        />
      )}

      {randomOpen_24BCE2564 && (
        <RandomMovieModal_AahanAnand
          onClose={()=>setRandomOpen(false)}
          onOpenDetail={openModal_AahanAnand}
          onAddToWL={addToWL_AahanAnand}
          isInWL={(id) => watchlist_AahanAnand_24BCE2564.some(m=>m.imdbID===id)}
        />
      )}

      {showBackTop_24BCE2564 && (
        <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">↑</button>
      )}

      <footer className="app-shortcuts" aria-label="Keyboard shortcuts">
        <span><kbd className="kbd-hint">Ctrl</kbd><kbd className="kbd-hint">K</kbd> Search</span>
        <span className="app-shortcuts-dot" aria-hidden>·</span>
        <span><kbd className="kbd-hint">/</kbd> Focus search</span>
        <span className="app-shortcuts-dot" aria-hidden>·</span>
        <span><kbd className="kbd-hint">Esc</kbd> Close dialogs</span>
      </footer>

      
      <ToastContainer_AahanAnand toasts_24BCE2564={toasts_AahanAnand} onDismiss={dismissToast}/>
    </div>
  );
}
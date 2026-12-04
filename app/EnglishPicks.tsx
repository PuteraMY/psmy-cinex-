'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LayoutGrid, List, Search } from 'lucide-react';
import RailControls from './RailControls';
import { ENGLISH_PICKS } from './englishPicks';

const FORMAT_OPTIONS = ['All', 'Feature films', 'Shorts'] as const;
type Format = typeof FORMAT_OPTIONS[number];

export default function EnglishPicks() {
  const [format, setFormat] = useState<Format>('All');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All genres');
  const [showGrid, setShowGrid] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const genres = Array.from(new Set(ENGLISH_PICKS.map(film => film.genreGroup))).sort();
  const queryKey = query.trim().toLowerCase();
  const results = ENGLISH_PICKS.filter(film => {
    const kindMatches = format === 'All' ||
      (format === 'Feature films' ? film.format === 'Feature film' : film.format !== 'Feature film');
    return kindMatches && (genre === 'All genres' || film.genreGroup === genre) &&
      (!queryKey || (film.title + ' ' + film.genre + ' ' + film.year).toLowerCase().includes(queryKey));
  });

  useEffect(() => {
    if (rail.current) rail.current.scrollLeft = 0;
  }, [queryKey, genre, format]);

  return (
    <section className="cinex-english" id="english-picks" aria-labelledby="english-picks-heading">
      <div className="cinex-english-heading">
        <div>
          <h2 id="english-picks-heading">English picks</h2>
          <p>Features and shorts in English. Opens on the film’s official channel or a licensed provider.</p>
        </div>
        <div className="cinex-english-tools">
          <button type="button" className="cinex-english-view" aria-pressed={showGrid}
            aria-controls="english-film-rail"
            onClick={() => setShowGrid(value => !value)}>
            {showGrid ? <List size={16} aria-hidden="true" /> : <LayoutGrid size={16} aria-hidden="true" />}
            {showGrid ? 'Show shelf' : 'Show grid'}
          </button>
          {!showGrid && results.length > 0 && <RailControls railId="english-film-rail" label="English picks" count={results.length} />}
        </div>
      </div>
      <div className="cinex-english-filters">
        <label className="cinex-english-search">
          <Search size={17} aria-hidden="true" />
          <span className="cinex-visually-hidden">Search English films</span>
          <input type="search" placeholder="Search English films" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <div role="group" aria-label="English film format" className="cinex-english-formats">
          {FORMAT_OPTIONS.map(option => (
            <button type="button" key={option} aria-pressed={format === option} onClick={() => setFormat(option)}>{option}</button>
          ))}
        </div>
        <label className="cinex-english-genre">
          <span className="cinex-visually-hidden">English film genre</span>
          <select value={genre} onChange={event => setGenre(event.target.value)}>
            <option>All genres</option>
            {genres.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <p className="cinex-english-result" role="status">{results.length} of {ENGLISH_PICKS.length} titles</p>
      </div>
      <div className={showGrid ? 'cinex-english-expanded' : 'cinex-rail cinex-english-rail'}
        ref={rail} id="english-film-rail" role="region" aria-label="English-language film selection">
        {results.map(film => (
          <article className="cinex-english-card" key={film.id}>
            <div className="cinex-english-art" data-fit={film.artworkFit ?? 'cover'}>
              <span aria-hidden="true" className="cinex-english-art-fallback">{film.title}</span>
              <img alt="" src={film.artwork} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                ref={img => { if (img?.complete && img.naturalWidth > 120) img.dataset.ready = 'true'; }}
                onLoad={e => { if (e.currentTarget.naturalWidth > 120) e.currentTarget.dataset.ready = 'true'; }}
                onError={e => { delete e.currentTarget.dataset.ready; }} />
              <span className="cinex-english-format">{film.format}</span>
            </div>
            <div className="cinex-english-summary">
              <p className="cinex-english-meta">{film.genre} · {film.year} · {film.duration}</p>
              <h3>{film.title}</h3>
              <p className="cinex-english-synopsis">{film.description}</p>
              <a href={film.watch} target="_blank" rel="noopener noreferrer" className="cinex-english-watch"
                aria-label={'Watch ' + film.title + ' on ' + film.provider + ' (opens in a new tab)'}>
                Watch on {film.provider.includes('YouTube') ? 'YouTube' : film.provider.includes('Vimeo') ? 'Vimeo' : film.provider === 'Plex' ? 'Plex' : 'film site'}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
      {!results.length && <div className="cinex-english-empty">
        <p>No matching English films.</p>
        <button type="button" className="cinex-english-view" onClick={() => { setQuery(''); setGenre('All genres'); setFormat('All'); }}>Clear filters</button>
      </div>}
      <p className="cinex-english-note">Films open with the provider. Regional access, ads and age ratings can vary.</p>
    </section>
  );
}

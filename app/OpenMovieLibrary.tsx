'use client';

import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import RailControls from './RailControls';
import ScreeningPlayer from './ScreeningPlayer';
import { OPEN_MOVIES } from './openMovies';

export default function OpenMovieLibrary({ expanded, onExpandChange }: {
  expanded: boolean;
  onExpandChange: (value: boolean) => void;
}) {
  const playerHeading = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState(OPEN_MOVIES[0].id);
  const selected = OPEN_MOVIES.find(movie => movie.id === selectedId) || OPEN_MOVIES[0];

  const openShort = (id: string) => {
    setSelectedId(id);
    onExpandChange(true);
    // Jump only when opening the stage, not when switching between shorts.
    if (!expanded) requestAnimationFrame(() => {
      playerHeading.current?.focus({ preventScroll: true });
      playerHeading.current?.scrollIntoView({ block: 'start' });
    });
  };

  return (
    <div className="open-movies-library">
      <div className="open-movies-heading">
        <div>
          <h2 id="open-movies-heading">Short films</h2>
          <p>Six open films from Blender Studio.</p>
        </div>
        <RailControls railId="open-short-rail" label="short films" count={OPEN_MOVIES.length} />
      </div>
      <div className="open-movies-list cinex-rail" id="open-short-rail" role="group" aria-label="Choose an open movie">
        {OPEN_MOVIES.map(movie => (
          <button
            type="button"
            key={movie.id}
            className={'open-movie-choice' + (expanded && movie.id === selected.id ? ' selected' : '')}
            aria-label={'Watch ' + movie.title}
            aria-pressed={expanded && movie.id === selected.id}
            onClick={() => openShort(movie.id)}
          >
            <span className="open-movie-artwork">
              <img src={movie.thumbnail} alt="" loading="lazy" decoding="async"
                ref={img => { if (img?.complete && img.naturalWidth) img.dataset.ready = 'true'; }}
                onLoad={event => { event.currentTarget.dataset.ready = 'true'; }}
                onError={event => { delete event.currentTarget.dataset.ready; }} />
              <span className="cinex-short-fallback" aria-hidden="true">{movie.title}</span>
              <span className="open-movie-runtime">{movie.duration}</span>
            </span>
            <span className="open-movie-name">{movie.title}</span>
            <span className="open-movie-year">{movie.year} · {movie.genre}</span>
          </button>
        ))}
      </div>
      <button type="button" className="cinex-shorts-toggle" aria-expanded={expanded} aria-controls="cinex-short-stage"
        onClick={() => onExpandChange(!expanded)}>
        <span>{expanded ? 'Close shorts player' : 'Explore 6 open shorts'}</span><ChevronDown size={16} aria-hidden="true"/>
      </button>
      <div id="cinex-short-stage" hidden={!expanded}>
      {expanded && <>
      <div className="open-movie-current" ref={playerHeading} tabIndex={-1} aria-live="polite">
        <span>Now screening</span>
        <strong>{selected.title}</strong>
        <span>{selected.duration} · {selected.license}</span>
      </div>
      <ScreeningPlayer key={selected.id} film={selected} />
      <div className="open-movie-credits">
        <div>
          <h3>{selected.title}</h3>
          <p className="open-movie-tagline">{selected.subtitle}</p>
          <p>{selected.description}</p>
          <p className="fine">{selected.credit}. Original film, unaltered. CINEX does not claim ownership.</p>
        </div>
        <div className="open-movie-links">
          <a href={selected.officialPage} target="_blank" rel="noopener noreferrer">WATCH AT BLENDER</a>
          <a href={selected.projectUrl} target="_blank" rel="noopener noreferrer">PROJECT & CREDITS</a>
          <a href={selected.licenseUrl} target="_blank" rel="noopener noreferrer">{selected.license} LICENSE</a>
        </div>
      </div>
      <p className="fine open-movie-disclaimer">Videos are streamed through the official Blender Open Movies channel. Commercial films elsewhere in the CINEX discovery collection are not offered as free full-length streams.</p>
      </>}
      </div>
    </div>
  );
}

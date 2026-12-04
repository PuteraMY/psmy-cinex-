'use client';

import { ArrowUpRight } from 'lucide-react';
import RailControls from './RailControls';
import { ENGLISH_PICKS } from './englishPicks';

export default function EnglishPicks() {
  return (
    <section className="cinex-english" id="english-picks" aria-labelledby="english-picks-heading">
      <div className="cinex-english-heading">
        <div>
          <h2 id="english-picks-heading">English picks</h2>
          <p>Features and shorts in English. Opens on the film’s official channel or a licensed provider.</p>
        </div>
        <RailControls railId="english-film-rail" label="English picks" count={ENGLISH_PICKS.length} />
      </div>
      <div className="cinex-rail cinex-english-rail" id="english-film-rail" role="region" aria-label="English-language film selection">
        {ENGLISH_PICKS.map(film => (
          <article className="cinex-english-card" key={film.id}>
            <div className="cinex-english-art" data-fit={'artworkFit' in film ? film.artworkFit : 'cover'}>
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
      <p className="cinex-english-note">Availability and ads depend on the provider and region. Some shorts contain strong language or violence.</p>
    </section>
  );
}

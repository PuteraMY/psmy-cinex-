'use client';
import {useEffect,useMemo,useState} from 'react';
import {ArrowUpRight,Heart,Play,X,ChevronDown} from 'lucide-react';
import {useDialogFocus} from './useDialogFocus';
import OpenMovieLibrary from './OpenMovieLibrary';
import FeatureFilmLibrary from './FeatureFilmLibrary';
import { FEATURE_FILMS, formatFeatureRuntime } from './featureFilms';
type Movie={key:string;title:string;description:string;image:string;backdrop:string;genres:string[];rating:number;year:string;kind:string;trailer:string;link:string};
const categories=['TV Shows','Anime','Films','My List'] as const;type Category=typeof categories[number];
const clean=(s?:string)=>String(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"');
function tv(x:any):Movie{return {key:'tv-'+x.id,title:x.name,description:clean(x.summary),image:x.image?.original||x.image?.medium||'',backdrop:x.image?.original||'',genres:x.genres||[],rating:x.rating?.average||0,year:x.premiered?.slice(0,4)||'—',kind:'TV SERIES',trailer:'',link:x.officialSite||x.url||''}}
function anime(x:any):Movie{return {key:'anime-'+x.mal_id,title:x.title_english||x.title,description:clean(x.synopsis),image:x.images?.webp?.large_image_url||x.images?.jpg?.large_image_url||'',backdrop:x.images?.webp?.large_image_url||'',genres:(x.genres||[]).map((g:any)=>g.name),rating:x.score||0,year:String(x.year||x.aired?.from?.slice(0,4)||'—'),kind:'ANIME',trailer:x.trailer?.embed_url||'',link:x.url||''}}
function film(x:any):Movie{return {key:'film-'+x.id,title:x.title,description:clean(x.description),image:x.image||'',backdrop:x.movie_banner||x.image||'',genres:['Animation','Fantasy'],rating:Number(x.rt_score||0)/10,year:String(x.release_date||'—'),kind:'FILM',trailer:'',link:''}}
const api:Record<string,string>={'TV Shows':'https://api.tvmaze.com/shows?page=0',Anime:'https://api.jikan.moe/v4/top/anime?limit=25',Films:'https://ghibliapi.vercel.app/films'};
const readList=():Movie[]=>{try{return JSON.parse(localStorage.getItem('cinex-v2-list')||'[]')}catch{return []}};
export default function Home(){
const [browseOpen,setBrowseOpen]=useState(false);
const [shortsOpen,setShortsOpen]=useState(false);
const [category,setCategory]=useState<Category>('TV Shows'),[movies,setMovies]=useState<Movie[]>([]),[saved,setSaved]=useState<Movie[]>([]),[listHydrated,setListHydrated]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[search,setSearch]=useState(''),[genre,setGenre]=useState('All genres'),[sort,setSort]=useState('featured'),[limit,setLimit]=useState(20),[selected,setSelected]=useState<Movie|null>(null),[trailer,setTrailer]=useState(false),[refresh,setRefresh]=useState(0);
useEffect(()=>{setSaved(readList());setListHydrated(true);if(new URLSearchParams(window.location.search).get('catalog')==='1')setBrowseOpen(true)},[]);
useEffect(()=>{if(listHydrated)localStorage.setItem('cinex-v2-list',JSON.stringify(saved))},[saved,listHydrated]);
useEffect(()=>{if(!browseOpen){setLoading(false);return}if(category==='My List'){setMovies(saved);setError('');setLoading(false);return}const ctrl=new AbortController();setLoading(true);setError('');fetch(api[category],{signal:ctrl.signal}).then(r=>{if(!r.ok)throw new Error('API '+r.status);return r.json()}).then(raw=>{const data=category==='TV Shows'?raw.slice(0,160).map(tv):category==='Anime'?raw.data.map(anime):raw.map(film);setMovies(data);setLoading(false)}).catch(e=>{if(e.name!=='AbortError'){setError('The collection is temporarily unavailable. Please retry.');setLoading(false)}});return()=>ctrl.abort()},[category,refresh,browseOpen]);
useEffect(()=>{if(category==='My List')setMovies(saved)},[saved,category]);
useEffect(()=>{setSearch('');setGenre('All genres');setLimit(20);setSort('featured')},[category]);
const dialogRef=useDialogFocus(Boolean(selected),()=>setSelected(null));
const genres=useMemo(()=>['All genres',...Array.from(new Set(movies.flatMap(x=>x.genres))).slice(0,30)],[movies]);
const results=useMemo(()=>{const q=search.toLowerCase().trim();let a=movies.filter(x=>(genre==='All genres'||x.genres.includes(genre))&&(!q||[x.title,x.description,x.genres.join(' ')].join(' ').toLowerCase().includes(q)));if(sort==='rating')a.sort((a,b)=>b.rating-a.rating);if(sort==='newest')a.sort((a,b)=>Number(b.year)-Number(a.year));if(sort==='az')a.sort((a,b)=>a.title.localeCompare(b.title));return a},[movies,genre,search,sort]);
const heroFilm=FEATURE_FILMS.find(x=>x.id==='sita-sings-the-blues')||FEATURE_FILMS[0];
const isSaved=(x:Movie)=>saved.some(y=>y.key===x.key);
const toggle=(x:Movie)=>setSaved(old=>old.some(y=>y.key===x.key)?old.filter(y=>y.key!==x.key):[...old,x]);
const choose=(c:Category)=>{setCategory(c);setSelected(null)};
const open=(x:Movie)=>{setTrailer(false);setSelected(x)};
const jump=()=>{setBrowseOpen(true);requestAnimationFrame(()=>requestAnimationFrame(()=>{const catalog=document.getElementById('discover');catalog?.focus({preventScroll:true});catalog?.scrollIntoView()}))};
const playHeroFilm=()=>window.dispatchEvent(new CustomEvent('cinex-watch-feature',{detail:heroFilm.id}));
const youtube=(x:Movie)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(x.title+' official trailer');
const watch=(x:Movie)=>'https://www.google.com/search?q='+encodeURIComponent(x.title+' '+x.year+' where to watch legally Malaysia');
return <>
<a className="cinex-skip" href="#screening">Skip to films</a>
<header className="top cinex-masthead" id="home">
  <a className="brand" href="#home" aria-label="CINEX home">CINE<span>X.</span></a>
  <nav className="nav" aria-label="Main navigation">
    <a className="watch-free-nav" href="#screening">Watch Free</a>
    <button type="button" className={browseOpen ? 'active' : ''} aria-expanded={browseOpen} onClick={jump}>Explore titles</button>
    {browseOpen && categories.map(c => <button key={c} className={category === c ? 'active' : ''} aria-pressed={category === c} onClick={() => { choose(c); jump(); }}>{c}{c === 'My List' && saved.length > 0 ? ' ' + saved.length : ''}</button>)}
  </nav>
  <span className="top-right">Curated by PSMY</span>
</header>
<main className="cinex-program">
  <section className="hero" aria-labelledby="featured-title">
    <div className="shell cinex-hero-shell">
      <div className="hero-content">
        <p className="cinex-premiere">Featured screening</p>
        <h1 id="featured-title">SITA SINGS<br/>THE BLUES.</h1>
        <p className="cinex-hero-synopsis">{heroFilm.synopsis}</p>
        <ul className="cinex-hero-meta" aria-label="Film details"><li>{heroFilm.year}</li><li>{heroFilm.type}</li><li>{formatFeatureRuntime(heroFilm.minutes)}</li></ul>
        <div className="actions">
          <button className="btn primary cinex-ticket" onClick={playHeroFilm}><Play size={17} fill="currentColor" aria-hidden="true"/> Watch Sita in CINEX</button>
          <a className="btn cinex-hero-library" href="#screening">Browse full films <ChevronDown size={17} aria-hidden="true"/></a>
        </div>
      </div>
      <figure className="cinex-hero-still">
        <div className="hero-bg" style={{backgroundImage:'url("'+heroFilm.image+'")'}} aria-hidden="true"/>
        <figcaption><span>Sita Sings the Blues</span><span>A film by Nina Paley</span></figcaption>
      </figure>
    </div>
  </section>
  <section className="screening" id="screening">
    <div className="shell">
      <FeatureFilmLibrary/>
      <section className="cinex-open-shorts" aria-label="Optional licensed short films">
        <button type="button" className="cinex-shorts-toggle" aria-expanded={shortsOpen} onClick={() => setShortsOpen(value => !value)}>
          <span>Explore 6 open shorts</span><small>Animated short films from Blender Studio</small><ChevronDown size={20} aria-hidden="true"/>
        </button>
        {shortsOpen && <OpenMovieLibrary/>}
      </section>
    </div>
  </section>
{browseOpen&&<section className="shell section" id="discover" tabIndex={-1}><div className="section-top"><div><h2>Discover more titles</h2><p className="section-desc"><strong>NOT FULL STREAMS.</strong> Find TV shows, anime and films, save them to your list, or look for legal viewing options.</p></div><div className="count" aria-live="polite">{results.length} titles</div></div><div className="tabs">{categories.map(c=><button key={c} className={category===c?'active':''} aria-pressed={category===c} onClick={()=>choose(c)}>{c}</button>)}</div><div className="filters"><input className="search" aria-label="Search titles" type="search" placeholder="Search titles and genres" value={search} onChange={e=>setSearch(e.target.value)}/><select className="select" aria-label="Genre" value={genre} onChange={e=>setGenre(e.target.value)}>{genres.map(g=><option key={g}>{g}</option>)}</select><select className="select" aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="rating">Top rated</option><option value="newest">Newest</option><option value="az">A–Z</option></select><button className="btn" onClick={()=>setRefresh(v=>v+1)} aria-label="Refresh collection">↻</button></div>
{loading?<div className="empty" role="status">Loading titles…</div>:error?<div className="empty">{error}<div className="actions" style={{justifyContent:'center'}}><button className="btn primary" onClick={()=>setRefresh(v=>v+1)}>TRY AGAIN</button></div></div>:results.length===0?<div className="empty">{category==='My List'?'Your list is empty. Save a few stories to get started.':'No titles match your search.'}</div>:<><div className="grid">{results.slice(0,limit).map(x=><article className="tile" key={x.key}><button className="poster" onClick={()=>open(x)} aria-label={'Explore '+x.title}>{x.image?<img src={x.image} alt={'Poster for '+x.title} loading="lazy"/>:<span>CINEX</span>}<span className="label">{x.kind}</span></button><div className="tile-meta"><span>{x.year}</span><b>{x.rating>0?'★ '+x.rating.toFixed(1):''}</b></div><h3>{x.title}</h3><div className="tile-bottom"><span>{x.genres.slice(0,2).join(' · ')||'Entertainment'}</span><button className="heart" onClick={()=>toggle(x)} aria-label={isSaved(x)?'Remove from My List':'Add to My List'}>{isSaved(x)?'♥':'♡'}</button></div></article>)}</div>{limit<results.length&&<div className="loadmore"><button className="btn" onClick={()=>setLimit(v=>v+20)}>LOAD MORE <ChevronDown size={17}/></button></div>}</>}</section>}
</main>
<footer className="footer"><div className="footer-grid"><div><div className="brand">CINE<span>X.</span></div><p>Free, licensed cinema and a separate guide to more titles.</p></div><div><div className="eyebrow">Designed and developed by PSMY</div></div></div><small>© 2026 CINEX BY PSMY. Independent portfolio project. All movie and series imagery belongs to its rights holders. CINEX does not host unlicensed commercial films or TV episodes.</small></footer>
{selected&&<div className="overlay" onClick={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section ref={dialogRef} tabIndex={-1} className="dialog" role="dialog" aria-modal="true" aria-label={selected.title}><button className="dialog-close" aria-label="Close" onClick={()=>setSelected(null)}><X size={20}/></button><div className="dialog-cover" style={{backgroundImage:selected.backdrop?'linear-gradient(0deg,#111827,transparent),url("'+selected.backdrop+'")':''}}/><div className="dialog-body"><div className="eyebrow">{selected.kind} / {selected.year}</div><h2>{selected.title}</h2><div className="dialog-meta">★ {selected.rating?selected.rating.toFixed(1)+'/10 · ':''}{selected.genres.join(' · ')}</div><p>{selected.description||'Synopsis unavailable.'}</p><div className="dialog-actions"><button className="btn primary" onClick={()=>toggle(selected)}><Heart size={16}/>{isSaved(selected)?'SAVED TO MY LIST':'ADD TO MY LIST'}</button>{selected.trailer?<button className="btn" onClick={()=>setTrailer(!trailer)}><Play size={16}/>{trailer?'HIDE TRAILER':'PLAY OFFICIAL TRAILER'}</button>:<a className="btn" href={youtube(selected)} target="_blank" rel="noopener noreferrer">FIND OFFICIAL TRAILER ↗</a>}<a className="btn" href={watch(selected)} target="_blank" rel="noopener noreferrer">WHERE TO WATCH ↗</a>{selected.link&&<a className="btn" href={selected.link} target="_blank" rel="noopener noreferrer">SOURCE PAGE ↗</a>}</div>{trailer&&selected.trailer&&<div className="trailer"><iframe src={selected.trailer} title="Official trailer" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div>}<p className="fine">Commercial titles are discovery listings; their availability on legal streaming services varies by region.</p></div></section></div>}</>}

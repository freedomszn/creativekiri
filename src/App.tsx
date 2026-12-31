import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { articleDate, articleId, articleTitle, blocks } from './data/article';

gsap.registerPlugin(ScrollTrigger);

type ReactionKey = 'like';

interface Comment { id: number; name: string | null; body: string; created_at: string }
interface ApiState {
  counts: Record<string, number>;
  mine: string | null;
  comments: Comment[];
  views: number;
  finished: number;
  reader?: string;
}

/* Identity without an account: one persistent reader id kept in both a
   first-party cookie and localStorage, so clearing one alone does not
   reset who you are. The server enforces one reaction per person. */
function cookieReaderId(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)ck-reader=([A-Za-z0-9-]{8,64})/);
  return match ? match[1] : null;
}

function persistReaderId(id: string) {
  try { localStorage.setItem('ck-reader', id); } catch { /* private mode */ }
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `ck-reader=${id}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`;
}

function readerId(): string {
  let id = cookieReaderId();
  if (!id) {
    try { id = localStorage.getItem('ck-reader'); } catch { id = null; }
  }
  if (!id) id = crypto.randomUUID();
  persistReaderId(id);
  return id;
}

function HeartIcon({ filled }: { filled: boolean }) {
  const d = "M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z";
  return (
    <svg className={`heart${filled ? ' filled' : ''}`} viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="ck-heart-clip"><path d={d} /></clipPath>
      </defs>
      <g clipPath="url(#ck-heart-clip)">
        <rect className="heart-fill" x="0" y="0" width="24" height="24" />
      </g>
      <path d={d} className="heart-outline" fill="none" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

async function api<T>(path: string, init?: RequestInit): Promise<T | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(path, {
      headers: { 'content-type': 'application/json' },
      ...init,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

/* React Bits pattern: BlurText. Segments keep their own tone through
   the animation, so grey words stay grey and ink words stay ink. */
function BlurText({ text, segments }: { text: string; segments?: { text: string; className: string }[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const words = ref.current?.querySelectorAll('.blur-word');
    if (!words?.length) return;
    const tween = gsap.fromTo(
      words,
      { opacity: 0, filter: 'blur(10px)', y: 8 },
      { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' },
    );
    return () => { tween.kill(); };
  }, [text]);
  const parts = segments ?? [{ text, className: '' }];
  return (
    <span ref={ref} aria-label={text}>
      {parts.flatMap((part, p) =>
        part.text.split(' ').filter(Boolean).map((word, i) => (
          <span key={`${p}-${i}`} className={`blur-word ${part.className}`} aria-hidden="true">{word}&nbsp;</span>
        )),
      )}
    </span>
  );
}

/* React Bits patterns, clean equivalents, adapted monochrome:
   TiltedCard (3D tilt, inner parallax, shifting shadow), BorderGlow
   (soft mesh-gradient border glow following cursor direction and
   intensifying near the edges) and SpotlightCard (soft radial light
   following the pointer, catching the edge, merged with the glare).
   Soft borders: large radius, feathered inner edge, no hard outline.
   Spring lerp gives the smooth lilt back to flat on leave. Fine
   pointers only; touch gets idle float plus breathing glow, and
   scrolling is never blocked. */
function TiltedPortrait() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const current = useRef({ rx: 0, ry: 0, scale: 1, glare: 0, px: 0, py: 0, gx: 50, gy: 50, edge: 0, angle: 0 });
  const target = useRef({ ...current.current });

  const apply = () => {
    const el = sceneRef.current;
    if (!el) return;
    const c = current.current;
    el.style.setProperty('--tilt-rx', `${c.rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${c.ry.toFixed(2)}deg`);
    el.style.setProperty('--tilt-scale', c.scale.toFixed(3));
    el.style.setProperty('--tilt-glare', c.glare.toFixed(3));
    el.style.setProperty('--tilt-px', c.px.toFixed(3));
    el.style.setProperty('--tilt-py', c.py.toFixed(3));
    el.style.setProperty('--tilt-gx', `${c.gx.toFixed(1)}%`);
    el.style.setProperty('--tilt-gy', `${c.gy.toFixed(1)}%`);
    el.style.setProperty('--card-edge', c.edge.toFixed(3));
    el.style.setProperty('--card-angle', `${c.angle.toFixed(1)}deg`);
  };

  const tick = () => {
    const c = current.current;
    const t = target.current;
    const ease = 0.085;
    let moving = false;
    (Object.keys(c) as (keyof typeof c)[]).forEach((key) => {
      const delta = t[key] - c[key];
      if (Math.abs(delta) > 0.001) moving = true;
      c[key] += delta * ease;
    });
    apply();
    frameRef.current = moving ? requestAnimationFrame(tick) : 0;
  };

  const kick = () => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const amplitude = 9;
    /* BorderGlow: proximity to the nearest edge (0 centre, 1 at edge)
       drives glow intensity; angle points from centre to cursor. */
    const edge = 1 - Math.min(nx, 1 - nx, ny, 1 - ny) * 2;
    target.current = {
      rx: (0.5 - ny) * amplitude,
      ry: (nx - 0.5) * amplitude,
      scale: 1.02,
      glare: 1,
      px: nx - 0.5,
      py: ny - 0.5,
      gx: nx * 100,
      gy: ny * 100,
      edge: Math.min(1, Math.max(0, edge)),
      angle: (Math.atan2(ny - 0.5, nx - 0.5) * 180) / Math.PI + 90,
    };
    kick();
  };

  const onLeave = () => {
    target.current = { ...target.current, rx: 0, ry: 0, scale: 1, glare: 0, px: 0, py: 0, edge: 0 };
    kick();
  };

  return (
    <figure className="portrait">
      <div className="tilt-float">
        <div
          className="tilt-scene"
          ref={sceneRef}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <div className="tilt-shadow" aria-hidden="true" />
          <div className="tilt-card">
            <div className="border-glow" aria-hidden="true" />
            <div className="tilt-media">
              <img
                src="/head-transparent.png"
                alt="Black sharp-chinned head with cinematic eyes on cream"
                width={1024}
                height={1024}
                loading="eager"
                decoding="async"
                draggable={false}
              />
              <div className="edge-feather" aria-hidden="true" />
              <div className="tilt-glare" aria-hidden="true" />
            </div>
            <div className="border-ring" aria-hidden="true" />
          </div>
        </div>
      </div>
    </figure>
  );
}

/* Quiet floating navigation, bottom-up only: hidden at the top so
   nothing jumps straight to the bottom; once scrolled down it
   offers back to top. Sits bottom-left, opposite the like button. */
function ScrollNav() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      setVisible(window.scrollY > Math.max(400, window.innerHeight));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const go = () => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    window.scrollTo({ top: 0, behavior });
  };

  return (
    <button
      type="button"
      className={`scroll-nav${visible ? ' visible' : ''}`}
      onClick={go}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg
        className="scroll-nav-arrow up"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M12 4v15m0 0 6-6m-6 6-6-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

/* Clear way home from the article, top and bottom. Quiet Felix
   letter style: small grey text, ink on hover, arrow nudges left. */
function BackLink({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={`back-link ${className}`}
      onClick={onClick}
      aria-label="Back to homepage"
    >
      <svg className="back-arrow" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path d="M20 12H5m0 0 6-6m-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Creative Kiri</span>
    </button>
  );
}

export default function App() {
  const [view, setView] = useState<'index' | 'article'>(() => (
    window.location.pathname === '/article' || window.location.pathname === '/article/'
      || window.location.hash === '#article' ? 'article' : 'index'
  ));
  const [state, setState] = useState<ApiState | null>(null);
  const [likeSaving, setLikeSaving] = useState(false);
  const [name, setName] = useState('');
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [notice, setNotice] = useState('');
  const [reader, setReader] = useState(readerId);
  const [sparks, setSparks] = useState<number[]>([]);
  const likeWrapRef = useRef<HTMLDivElement>(null);
  const likeMagnetRef = useRef<HTMLDivElement>(null);
  const heartSlotRef = useRef<HTMLSpanElement>(null);
  const likePendingRef = useRef(false);
  /* Bumped by every local mutation. A state load that started before a
     mutation must never land afterwards and overwrite it with stale
     counts (the like appeared, then silently reverted). */
  const stateVersionRef = useRef(0);
  const articleRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const entryTitleRef = useRef<HTMLSpanElement>(null);
  const transitioningRef = useRef(false);
  const entranceDirRef = useRef<1 | -1>(1);
  const progressRef = useRef<HTMLDivElement>(null);

  /* Sleek GSAP page transition: current page fades/slides out, the
     next settles in from the opposite direction. Title lifts first
     on the way into the article. Inline styles are always cleared,
     so an interrupted transition can never leave a page invisible. */
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const switchView = useCallback((next: 'index' | 'article', dir: 1 | -1) => {
    entranceDirRef.current = dir;
    setView(next);
    window.scrollTo({ top: 0 });
  }, []);
  const transitionTo = useCallback((next: 'index' | 'article') => {
    const dir: 1 | -1 = next === 'article' ? 1 : -1;
    const page = pageRef.current;
    if (transitioningRef.current) {
      /* Interrupted (e.g. back gesture mid-transition): never get
         stuck, jump straight to the requested view. */
      if (page) gsap.killTweensOf(page);
      transitioningRef.current = false;
      switchView(next, dir);
      return;
    }
    if (!page || reducedMotion()) { switchView(next, dir); return; }
    transitioningRef.current = true;
    page.style.animation = 'none';
    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => { transitioningRef.current = false; },
      onInterrupt: () => { transitioningRef.current = false; gsap.set(page, { clearProps: 'all' }); },
    });
    if (next === 'article' && entryTitleRef.current) {
      tl.to(entryTitleRef.current, { y: -5, scale: 1.015, transformOrigin: 'left center', duration: 0.28, ease: 'power3.out' }, 0);
    }
    tl.to(page, { opacity: 0, y: dir * -18, duration: 0.34, ease: 'power2.in' }, next === 'article' ? 0.08 : 0)
      .add(() => switchView(next, dir));
  }, [switchView]);

  /* Tab title follows the view; homepage stays just "Creative Kiri". */
  useEffect(() => {
    document.title = view === 'article' ? `${articleTitle} — Creative Kiri` : 'Creative Kiri';
  }, [view]);

  /* Entrance for the incoming page (also first load). */
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    window.scrollTo({ top: 0 });
    if (reducedMotion()) { gsap.set(page, { clearProps: 'all' }); return; }
    page.style.animation = 'none';
    const dir = entranceDirRef.current;
    const tween = gsap.fromTo(page,
      { opacity: 0, y: dir * 22 },
      { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out', clearProps: 'opacity,transform' });
    return () => { tween.kill(); gsap.set(page, { clearProps: 'opacity,transform' }); };
  }, [view]);

  /* Real history entries with a clean path, so the phone back
     gesture/button returns home from the article instead of leaving
     the site. Opening the article pushes /article; going home steps
     back through that entry when we created it, otherwise (direct
     load at /article) replaces the path with /. Legacy #article
     links are normalised to /article on load. */
  const pushedArticleRef = useRef(false);
  const openArticle = useCallback(() => {
    if (window.location.pathname !== '/article') {
      window.history.pushState({ ckView: 'article' }, '', '/article');
      pushedArticleRef.current = true;
    }
    transitionTo('article');
  }, [transitionTo]);
  const goHome = useCallback(() => {
    if (pushedArticleRef.current && window.location.pathname === '/article') {
      pushedArticleRef.current = false;
      window.history.back(); /* popstate below switches the view */
      return;
    }
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.replaceState({ ckView: 'index' }, '', '/');
    }
    transitionTo('index');
  }, [transitionTo]);
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    if (window.location.hash === '#article' || window.location.pathname === '/article/') {
      window.history.replaceState({ ckView: 'article' }, '', '/article');
    }
    const onPop = () => {
      pushedArticleRef.current = false;
      if (window.location.hash === '#article') {
        window.history.replaceState({ ckView: 'article' }, '', '/article');
        transitionTo('article');
        return;
      }
      transitionTo(window.location.pathname === '/article' ? 'article' : 'index');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [transitionTo]);

  const syncReader = useCallback((serverReader?: string) => {
    if (serverReader && serverReader !== reader) {
      persistReaderId(serverReader);
      setReader(serverReader);
    }
  }, [reader]);

  const loadState = useCallback(async () => {
    const version = stateVersionRef.current;
    const data = await api<ApiState>(`/api/state?article=${articleId}&reader=${reader}`);
    if (data && stateVersionRef.current === version) {
      syncReader(data.reader);
      setState(data);
    }
    return data;
  }, [reader, syncReader]);

  /* Load reaction counts early; opening the article registers the view. */
  useEffect(() => { void loadState(); }, [view, loadState]);

  /* GSAP ScrollTrigger reveals + reading progress */
  useEffect(() => {
    if (view !== 'article') return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 18 }, {
          opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        });
      });
      if (progressRef.current && articleRef.current) {
        gsap.fromTo(progressRef.current, { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: articleRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
        });
      }
    });
    return () => ctx.revert();
  }, [view]);

  /* Read tracking: depth + active seconds, finished at >=92% and >=60s */
  useEffect(() => {
    if (view !== 'article') return;
    let maxDepth = 0;
    let seconds = 0;
    let finishedSent = false;
    let lastSent = 0;

    const depth = () => {
      const el = articleRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return 1;
      return Math.min(1, Math.max(0, -rect.top / total));
    };
    const send = (force = false) => {
      const now = Date.now();
      if (!force && now - lastSent < 15000) return;
      lastSent = now;
      const finished = maxDepth >= 0.92 && seconds >= 60;
      if (finished) finishedSent = true;
      void api<{ views: number; finished: number; reader?: string }>('/api/read', {
        method: 'POST',
        keepalive: true,
        body: JSON.stringify({ article: articleId, reader, depth: maxDepth, seconds, finished }),
      }).then((data) => {
        if (data) setState((s) => (s ? { ...s, views: data.views, finished: data.finished } : s));
      });
    };
    const onScroll = () => {
      maxDepth = Math.max(maxDepth, depth());
      if (maxDepth >= 0.92 && seconds >= 60 && !finishedSent) send(true);
      else send();
    };
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        seconds += 1;
        if (maxDepth >= 0.92 && seconds >= 60 && !finishedSent) send(true);
      }
    }, 1000);
    window.addEventListener('scroll', onScroll, { passive: true });
    /* Register the view immediately on open, even if they leave early. */
    maxDepth = Math.max(maxDepth, depth());
    send(true);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearInterval(tick);
      send(true);
    };
  }, [view, reader]);

  /* Like button: tap to like, tap again to unlike. One per person.
     Only likes are ever sent or counted. */
  const liked = state?.mine === 'like';

  /* React Bits pattern: ClickSpark, restrained. A few short kimono-red
     dashes burst from the heart only when liking, never on unlike. */
  const burstSparks = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = Date.now();
    setSparks((s) => [...s.slice(-2), id]);
    window.setTimeout(() => setSparks((s) => s.filter((x) => x !== id)), 650);
  };

  /* React Bits pattern: Magnet, subtle. Desktop fine pointers only,
     a few pixels of pull toward the cursor, settles back on leave. */
  const magnetMove = (e: ReactPointerEvent) => {
    const wrap = likeWrapRef.current;
    const magnet = likeMagnetRef.current;
    if (!wrap || !magnet || e.pointerType !== 'mouse') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = wrap.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const pull = 0.18;
    const max = 4;
    const x = Math.max(-max, Math.min(max, dx * pull));
    const y = Math.max(-max, Math.min(max, dy * pull));
    magnet.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  const magnetLeave = () => {
    if (likeMagnetRef.current) likeMagnetRef.current.style.transform = '';
  };

  const toggleLike = async () => {
    /* One save at a time. A fast double-tap used to fire like then
       unlike (or two saves racing out of order), ending at 0. */
    if (likePendingRef.current) return;
    likePendingRef.current = true;
    setLikeSaving(true);
    stateVersionRef.current += 1;
    try {
      /* If the first state load has not landed yet, fetch it before
         deciding: toggling blind from count 0 / not-liked could send
         the wrong action, and the late load then overwrote the tap. */
      let base = state;
      if (!base) {
        base = await api<ApiState>(`/api/state?article=${articleId}&reader=${reader}`);
        if (!base) {
          setNotice('Likes need a connection. Yours was not saved.');
          return;
        }
        syncReader(base.reader);
      }
      const wasLiked = base.mine === 'like';
      const next: ReactionKey | null = wasLiked ? null : 'like';
      if (next) burstSparks();
      const counts = { ...base.counts };
      counts.like = Math.max(0, (counts.like || 0) + (next ? 1 : -1));
      setState({ ...base, counts, mine: next });
      setNotice('');
      /* Settle animation without remounting the heart: remounting with
         a new key made the ink fill snap instead of rising. */
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heartSlotRef.current?.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.05)', offset: 0.45 }, { transform: 'scale(1)' }],
          { duration: 700, easing: 'ease' },
        );
      }
      const data = await api<ApiState>('/api/react', {
        method: 'POST',
        body: JSON.stringify({ article: articleId, reader, reaction: next }),
      });
      if (data) {
        syncReader(data.reader);
        /* Take counts/mine from the server, keep local comments and
           read stats, which may be newer than this response. */
        setState((s) => (s ? { ...s, counts: data.counts, mine: data.mine } : data));
        setNotice('');
      } else {
        /* Roll the optimistic tap back: the heart must not claim a
           like the server never saved. */
        setState((s) => (s ? { ...s, counts: base.counts, mine: base.mine } : base));
        setNotice('Likes need a connection. Yours was not saved.');
      }
    } finally {
      likePendingRef.current = false;
      setLikeSaving(false);
    }
  };
  const postComment = async () => {
    const body = draft.trim();
    if (!body || posting) return;
    stateVersionRef.current += 1;
    setPosting(true);
    const data = await api<{ comment: Comment }>('/api/comment', {
      method: 'POST',
      body: JSON.stringify({ article: articleId, name: name.trim() || undefined, body }),
    });
    setPosting(false);
    if (data?.comment) {
      setState((s) => (s ? { ...s, comments: [...s.comments, data.comment] } : s));
      setDraft('');
      setNotice('');
    } else {
      setNotice('That comment could not be posted. Check the length and links, then try again.');
    }
  };

  const likeCount = state?.counts.like ?? 0;

  if (view === 'index') {
    return (
      <>
      <main className="letter" ref={pageRef}>
        <section className="opening">
          <p className="opening-line">
            <BlurText
              text="Thoughts from Creative Kiri"
              segments={[
                { text: 'Thoughts from', className: 'tone-grey' },
                { text: 'Creative Kiri', className: 'tone-ink' },
              ]}
            />
          </p>
        </section>
        <TiltedPortrait />
        <section className="intro">
          <p>I write about education, technology, systems, and the process of turning ideas into things that work. This is where I share what I’m learning, what I’m building, the questions I’m thinking through, and the occasional observation along the way. Just thoughts, experiences and ideas worth putting into words.</p>
        </section>
        <section className="index-list" aria-label="Thoughts">
          <button type="button" className="entry published" onClick={openArticle} aria-label={`Read: ${articleTitle}`}>
            <span className="entry-title" ref={entryTitleRef}>{articleTitle}</span>
            <span className="entry-desc">What exactly are we paying for? Let’s start with a simple question: how much money do Nigerian universities generate from their students every year? …</span>
            <span className="entry-footer">
              <span className="entry-meta">{articleDate}</span>
              <span className="entry-read" aria-hidden="true">
                Read
                <svg className="entry-arrow" viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
                  <path d="M2.5 8h10M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </span>
          </button>
        </section>
      </main>
      <ScrollNav />
      </>
    );
  }

  return (
    <>
      <div className="progress" ref={progressRef} aria-hidden="true" />
      <main className="letter article" ref={(el) => { articleRef.current = el; pageRef.current = el; }}>
        <div className="article-top"><BackLink onClick={goHome} /></div>
        <p className="meta">{articleDate}</p>
        <h1><BlurText text={`${articleTitle}.`} /></h1>
        <div className="body">
          {blocks.map((block, i) =>
            block.type === 'h2' ? (
              <h2 key={i} className="reveal">{block.text}</h2>
            ) : (
              <p key={i} className={i === 0 ? 'lead reveal' : 'reveal'}>{block.text}</p>
            ),
          )}
        </div>

        {state && (
          <p className="finished-count">
            {state.finished === 1 ? '1 person read this to the end.' : `${state.finished} people read this to the end.`}
          </p>
        )}
        {notice && <p className="notice" role="status">{notice}</p>}

        <section className="comments" id="comments" aria-label="Comments">
          <h2 className="comments-title">Comments</h2>
          {state?.comments.map((comment) => (
            <div className="comment" key={comment.id}>
              <p className="comment-meta">{comment.name || 'Anonymous'}</p>
              <p className="comment-body">{comment.body}</p>
            </div>
          ))}
          {state && state.comments.length === 0 && (
            <p className="comments-empty">No comments yet. Say the first thing.</p>
          )}
          <div className="comment-form">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (optional)"
              maxLength={40}
              aria-label="Name (optional)"
            />
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Drop a comment"
              maxLength={1000}
              rows={3}
              aria-label="Comment"
            />
            <button className="post" onClick={postComment} disabled={posting || !draft.trim()}>
              {posting ? 'Posting' : 'Post comment'}
            </button>
          </div>
        </section>

        <BackLink onClick={goHome} className="return" />
      </main>

      <div className="like-wrap" ref={likeWrapRef} onPointerMove={magnetMove} onPointerLeave={magnetLeave}>
        <div className="like-magnet" ref={likeMagnetRef}>
        <button
          type="button"
          className={`like-btn star-border${liked ? ' liked' : ''}${likeSaving ? ' saving' : ''}`}
          onClick={() => void toggleLike()}
          aria-label={liked ? 'Unlike this thought' : 'Like this thought'}
          aria-pressed={liked}
          aria-busy={likeSaving}
          title={liked ? 'Liked' : 'Like'}
        >
          <span className="heart-slot" ref={heartSlotRef}><HeartIcon filled={liked} /></span>
          <span className="like-count" key={likeCount}>{likeCount.toLocaleString()}</span>
          {sparks.map((burst) => (
            <span className="spark-burst" key={burst} aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  className="spark"
                  key={i}
                  style={{ '--spark-angle': `${i * 45 + 12}deg` } as CSSProperties}
                />
              ))}
            </span>
          ))}
        </button>
        </div>
      </div>

      <ScrollNav />
    </>
  );
}

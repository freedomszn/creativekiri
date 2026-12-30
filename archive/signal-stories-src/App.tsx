import { useEffect, useState } from 'react';
import { articles, type Article } from './data/articles';

type View = 'cover' | 'article';

const published = articles.find((a) => a.status === 'published') as Article;
const forthcoming = articles.filter((a) => a.status === 'forthcoming');

function PillNav({ onCover, onEssay, onForthcoming, dark }: {
  onCover: () => void;
  onEssay: () => void;
  onForthcoming: () => void;
  dark?: boolean;
}) {
  return (
    <header className={`topbar${dark ? ' topbar-dark' : ''}`}>
      <button type="button" className="mark" onClick={onCover} aria-label="Creative Kiri home">
        <span aria-hidden="true">&#8599;</span>
      </button>
      <nav className="pills" aria-label="Blog">
        <button type="button" onClick={onEssay}>Essay</button>
        <button type="button" onClick={onForthcoming}>Forthcoming</button>
      </nav>
      <span className="topbar-spacer" aria-hidden="true" />
    </header>
  );
}

export default function App() {
  const [view, setView] = useState<View>('cover');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const goForthcoming = () => {
    setView('cover');
    requestAnimationFrame(() => {
      document.getElementById('forthcoming')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  if (view === 'article') {
    return (
      <div className="article-page">
        <PillNav
          dark
          onCover={() => setView('cover')}
          onEssay={() => setView('article')}
          onForthcoming={goForthcoming}
        />
        <main className="article">
          <p className="cat-pill">{published.category ?? 'Essay'}</p>
          <h1>{published.title}</h1>
          <p className="article-meta">{published.date} &middot; {published.meta}</p>
          <p className="standfirst">{published.description}</p>
          {published.body?.map((para, i) =>
            i === 4 ? (
              <div key={i}>
                <blockquote>
                  A tool nobody teaches you to use is not education. It is decoration.
                </blockquote>
                <p>{para}</p>
              </div>
            ) : (
              <p key={i} className={i === (published.body?.length ?? 0) - 1 ? 'closing-line' : undefined}>
                {para}
              </p>
            ),
          )}
          <p className="end-mark" aria-hidden="true">&#9632;</p>
          <button type="button" className="back-link" onClick={goForthcoming}>
            Forthcoming pieces
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="cover-page">
      <section className="cover" aria-label="Cover story">
        <div className="cover-sky" aria-hidden="true" />
        <div className="cover-sun" aria-hidden="true" />
        <div className="cover-ridge ridge-back" aria-hidden="true" />
        <div className="cover-ridge ridge-front" aria-hidden="true" />
        <PillNav
          onCover={() => setView('cover')}
          onEssay={() => setView('article')}
          onForthcoming={goForthcoming}
        />
        <p className="cover-standfirst">
          {published.title}
          <span>{published.description}</span>
        </p>
        <h1 className="wordmark" aria-label="Creative Kiri">
          CREATIVE
          <span>KIRI</span>
        </h1>
        <button type="button" className="read-pill" onClick={() => setView('article')}>
          Read the essay
        </button>
      </section>

      <section className="forthcoming" id="forthcoming" aria-label="Forthcoming pieces">
        <p className="section-label">Forthcoming</p>
        <ol>
          {forthcoming.map((a, i) => (
            <li key={a.id}>
              <span className="f-num">{String(i + 2).padStart(3, '0')}</span>
              <span className="f-main">
                <span className="f-title">{a.title}</span>
                <span className="f-desc">{a.description.replace(/ Forthcoming\.$/, '')}</span>
              </span>
              <span className="f-pill">Forthcoming</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="closing">
        <p className="closing-word">KIRI</p>
        <p className="closing-note">Essays, notes and field reports.</p>
      </footer>
    </div>
  );
}

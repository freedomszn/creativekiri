import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { articles } from './data/articles';
import type { Article } from './data/articles';

type View = 'index' | 'article' | 'about' | 'contact' | 'soon';

interface CornerBarProps {
  mode: string;
  onNavigate: (view: View) => void;
  footer?: boolean;
}

function CornerBar({ mode, onNavigate, footer = false }: CornerBarProps) {
  return (
    <header className="corner">
      <span>Creative Kiri</span>
      <span>{footer ? '(Back)' : `(${mode})`}</span>
      <nav aria-label={footer ? 'Footer' : 'Primary'}>
        <button type="button" onClick={() => onNavigate('index')}>
          Writing
        </button>
        <button type="button" onClick={() => onNavigate('about')}>
          About
        </button>
        <button type="button" onClick={() => onNavigate('contact')}>
          Contact
        </button>
      </nav>
    </header>
  );
}

interface IndexViewProps {
  selected: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
}

function IndexView({ selected, onSelect, onOpen }: IndexViewProps) {
  const article: Article = articles[selected];
  const stripRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ down: boolean; startX: number; startScroll: number }>({
    down: false,
    startX: 0,
    startScroll: 0,
  });

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const strip = stripRef.current;
    if (!strip) return;
    dragRef.current = {
      down: true,
      startX: event.clientX,
      startScroll: strip.scrollLeft,
    };
    strip.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const strip = stripRef.current;
    if (!strip || !dragRef.current.down) return;
    strip.scrollLeft =
      dragRef.current.startScroll - (event.clientX - dragRef.current.startX);
  };

  const handlePointerUp = () => {
    dragRef.current.down = false;
  };

  return (
    <main className="middle">
      <div className="caption">
        <b>({String(selected + 1).padStart(2, '0')})</b>
        <span>
          Explore the journal. Essays, notes and field reports. Creative Kiri,
          Uyo.
        </span>
      </div>

      <button
        type="button"
        key={article.id}
        className="focus swap"
        style={{ background: article.plate }}
        onClick={onOpen}
        aria-label={`Open ${article.title}`}
      >
        <span className="shape s1" />
        <span className="shape s2" />
        <span className="shape s3" />
        <span className="word">{article.word}</span>
        <span className="meta">{article.meta}</span>
      </button>

      <div
        ref={stripRef}
        className="strip"
        aria-label="Articles"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {articles.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="thumb"
            style={{ background: item.thumb }}
            aria-label={item.title}
            aria-selected={index === selected}
            onClick={() => onSelect(index)}
            onMouseEnter={() => onSelect(index)}
          >
            <i />
            <span>{String(index + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>

      <div className="title-block">
        <h2>{article.title}</h2>
        <p>{article.description}</p>
        <button type="button" className="read" onClick={onOpen}>
          {article.status === 'published' ? 'Read article' : 'Forthcoming'}
        </button>
      </div>
    </main>
  );
}

interface ArticleViewProps {
  article: Article;
  onBack: () => void;
}

function ArticleView({ article, onBack }: ArticleViewProps) {
  return (
    <article className="article">
      <div className="kicker">
        {article.meta} / {article.category}
      </div>
      <h1>{article.title}</h1>
      <div className="byline">
        <span>Freedom Akpaeno</span>
        <span>100-level Software Engineering, University of Uyo</span>
        <span>{article.date}</span>
      </div>
      {article.body?.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      <button type="button" className="read" onClick={onBack}>
        Back to index
      </button>
    </article>
  );
}

interface SimpleViewProps {
  title: string;
  children: React.ReactNode;
}

function SimpleView({ title, children }: SimpleViewProps) {
  return (
    <div className="simple">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>('index');
  const [selected, setSelected] = useState<number>(0);
  const article: Article = articles[selected];

  const navigate = (next: View) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSelected = () => {
    navigate(article.status === 'published' ? 'article' : 'soon');
  };

  const modeLabel =
    view === 'index'
      ? 'Index'
      : view.charAt(0).toUpperCase() + view.slice(1);

  return (
    <div className="outer">
      <div className="peek-top" aria-hidden="true" />
      <div className="canvas">
        <CornerBar mode={modeLabel} onNavigate={navigate} />

        <div key={view} className="view">
          {view === 'index' && (
            <IndexView
              selected={selected}
              onSelect={setSelected}
              onOpen={openSelected}
            />
          )}

          {view === 'article' && (
            <ArticleView article={article} onBack={() => navigate('index')} />
          )}

          {view === 'about' && (
            <SimpleView title={'Freedom\nAkpaeno'}>
              <p>
                Software Engineering student at the University of Uyo. I build
                systems for solvable problems with code, automation and AI,
                and I write about what I am learning, building and questioning.
              </p>
              <p>
                This journal is where the thinking goes before it becomes a
                product.
              </p>
            </SimpleView>
          )}

          {view === 'contact' && (
            <SimpleView title={'Write\nto me'}>
              <p>
                <a href="mailto:akpaenofreedom@gmail.com">
                  akpaenofreedom@gmail.com
                </a>
              </p>
              <p>Uyo, Akwa Ibom, Nigeria.</p>
            </SimpleView>
          )}

          {view === 'soon' && (
            <SimpleView title={article.title}>
              <p>{article.description}</p>
              <button
                type="button"
                className="read"
                onClick={() => navigate('index')}
              >
                Back to index
              </button>
            </SimpleView>
          )}
        </div>

        <CornerBar mode={modeLabel} onNavigate={navigate} footer />
      </div>
      <div className="peek-bottom" aria-hidden="true" />
    </div>
  );
}

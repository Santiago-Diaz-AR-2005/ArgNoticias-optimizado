import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search, Settings, ExternalLink, TrendingUp, Clock,
  ChevronRight, LayoutDashboard, LogOut, Newspaper,
  Trash2, Plus, MapPin, Wifi, WifiOff, RefreshCw,
} from 'lucide-react';
import { fetchArgentinaNews, fetchTucumanNews } from './services/newsService';

const CATEGORIES = ['general', 'politica', 'economía', 'deportes', 'tecnología'];

const fmtDate = (iso) =>
  new Date(iso || Date.now()).toLocaleDateString('es-AR', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

/* ═══════════════════════════════════════════════════════════════════════════
   PRESENTATIONAL COMPONENTS  (defined at module level — stable references)
═══════════════════════════════════════════════════════════════════════════ */

const SourceBadge = ({ mock }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center', gap: 5,
    fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 99,
    letterSpacing: '0.05em',
    ...(mock
      ? { background: 'rgba(251,191,36,0.15)', color: '#d97706', border: '1px solid rgba(251,191,36,0.3)' }
      : { background: 'rgba(16,185,129,0.12)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)' }),
  }}>
    {mock ? <WifiOff size={9} /> : <Wifi size={9} />}
    {mock ? 'Datos de muestra' : 'En vivo · GNews'}
  </div>
);

const Skeleton = () => (
  <div style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', border: '1px solid #f1f5f9' }}>
    <div className="skeleton" style={{ height: 210 }} />
    <div style={{ padding: 20 }}>
      <div className="skeleton" style={{ height: 10, width: '30%', marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 16, marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 16, width: '75%', marginBottom: 14 }} />
      <div className="skeleton" style={{ height: 12, width: '55%' }} />
    </div>
  </div>
);

const NewsCard = React.memo(({ article, featured = false, violet = false, activeCategory }) => {
  if (!article) return null;
  const accent = violet ? '#7c3aed' : '#2563eb';
  const accentBg = violet ? 'rgba(124,58,237,0.08)' : 'rgba(37,99,235,0.07)';
  return (
    <a
      href={article.url && article.url !== '#' ? article.url : undefined}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'flex', flexDirection: 'column',
        background: '#fff', borderRadius: 20,
        overflow: 'hidden', border: '1px solid #f1f5f9',
        textDecoration: 'none', color: 'inherit',
        transition: 'transform .25s, box-shadow .25s',
        gridColumn: featured ? 'span 2' : 'span 1',
        cursor: article.url && article.url !== '#' ? 'pointer' : 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = violet
          ? '0 20px 40px -12px rgba(124,58,237,0.2)'
          : '0 20px 40px -12px rgba(37,99,235,0.15)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: featured ? 300 : 210, flexShrink: 0 }}>
        <img
          src={article.urlToImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800'}
          alt={article.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .5s', display: 'block' }}
          loading="lazy"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800'; }}
          onMouseEnter={e => { e.target.style.transform = 'scale(1.06)'; }}
          onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
        />
        <span style={{
          position: 'absolute', top: 14, left: 14,
          background: accent, color: '#fff',
          fontSize: 9, fontWeight: 800, padding: '4px 12px',
          borderRadius: 99, letterSpacing: '0.1em', textTransform: 'uppercase',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          {article.category || activeCategory || 'general'}
        </span>
      </div>

      {/* Body */}
      <div style={{ padding: '18px 22px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#94a3b8', fontSize: 11, fontWeight: 500 }}>
            <Clock size={11} /> {fmtDate(article.publishedAt)}
          </span>
          {article.source?.name && (
            <span style={{
              fontSize: 10, fontWeight: 700, color: accent,
              background: accentBg, padding: '2px 8px', borderRadius: 6,
              maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {article.source.name}
            </span>
          )}
        </div>
        <h2 style={{
          fontWeight: 800, fontSize: featured ? 21 : 15,
          lineHeight: 1.3, color: '#0f172a', marginBottom: 10,
          transition: 'color .2s',
        }} className="line-clamp-3">
          {article.title}
        </h2>
        {article.description && (
          <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6, marginBottom: 16, flex: 1 }}
            className="line-clamp-3">
            {article.description}
          </p>
        )}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          color: accent, fontSize: 11, fontWeight: 800,
          letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 'auto',
        }}>
          Leer más <ChevronRight size={13} />
        </div>
      </div>
    </a>
  );
});

const MockBanner = () => (
  <div style={{
    marginTop: 32, padding: '14px 20px',
    background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.25)',
    borderRadius: 14, display: 'flex', alignItems: 'center', gap: 12,
    fontSize: 13, color: '#92400e',
  }}>
    <WifiOff size={15} style={{ flexShrink: 0, color: '#d97706' }} />
    <span>
      Datos de muestra. Cargá tu key de{' '}
      <a href="https://gnews.io" target="_blank" rel="noopener noreferrer" style={{ color: '#d97706', fontWeight: 700 }}>
        gnews.io
      </a>{' '}
      en <code style={{ background: 'rgba(251,191,36,0.2)', padding: '1px 6px', borderRadius: 4, fontFamily: 'monospace', fontSize: 12 }}>.env</code> para noticias en tiempo real.
    </span>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   STATEFUL COMPONENTS  (also at module level — stable references)
═══════════════════════════════════════════════════════════════════════════ */

const AdBanner = React.memo(({ ad, ads, adIdx, setAdIdx }) => {
  if (!ad) return null;
  return (
    <div style={{
      position: 'relative', height: 180, borderRadius: 20, overflow: 'hidden',
      marginBottom: 40, boxShadow: '0 8px 32px -8px rgba(0,0,0,0.18)',
    }}>
      <img src={ad.image} alt={ad.title}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(90deg,rgba(0,0,0,0.82) 0%,rgba(0,0,0,0.3) 60%,transparent 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 40px',
      }}>
        {ad.isPremium && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            background: 'linear-gradient(135deg,#f59e0b,#f97316)',
            color: '#fff', fontSize: 9, fontWeight: 900,
            padding: '3px 10px', borderRadius: 99, width: 'fit-content',
            marginBottom: 10, letterSpacing: '0.12em', textTransform: 'uppercase',
          }}>★ PREMIUM</span>
        )}
        <h3 style={{ color: '#fff', fontSize: 24, fontWeight: 800, lineHeight: 1.2, marginBottom: 10 }}>
          {ad.title}
        </h3>
        <a href={ad.link} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#93c5fd', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
          Saber más <ExternalLink size={12} />
        </a>
      </div>
      {/* Dot indicators */}
      <div style={{ position: 'absolute', bottom: 14, right: 18, display: 'flex', gap: 5 }}>
        {ads.map((_, i) => (
          <button key={i} onClick={() => setAdIdx(i)} style={{
            width: i === adIdx ? 20 : 6, height: 6, borderRadius: 99, padding: 0,
            background: i === adIdx ? '#fff' : 'rgba(255,255,255,0.35)',
            border: 'none', cursor: 'pointer', transition: 'all .3s',
          }} />
        ))}
      </div>
      <span style={{
        position: 'absolute', top: 12, right: 16, fontSize: 9,
        color: 'rgba(255,255,255,0.45)', background: 'rgba(0,0,0,0.3)',
        padding: '2px 8px', borderRadius: 99, letterSpacing: '0.08em', fontWeight: 600,
      }}>PUBLICIDAD</span>
    </div>
  );
});

// ── Navbar ─────────────────────────────────────────────────────────────────
const Navbar = React.memo(({ view, setView, category, setCategory, searchQuery, setSearch, isLoggedIn, tickerNews }) => {
  return (
    <header>
      <nav style={{
        background: 'rgba(9,18,35,0.97)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        position: 'sticky', top: 0, zIndex: 50, color: '#fff',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
            {/* Logo */}
            <button
              onClick={() => { setView('home'); setCategory('general'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              <div style={{
                background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                width: 32, height: 32, borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(37,99,235,0.35)',
              }}>
                <Newspaper size={16} color="#fff" />
              </div>
              <span style={{ fontWeight: 900, fontSize: 17, letterSpacing: '-0.02em', color: '#fff' }}>
                ARG<span style={{ color: '#60a5fa' }}>NEWS</span>
                <span style={{
                  fontSize: 9, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                  borderRadius: 4, padding: '1px 5px', marginLeft: 4,
                  verticalAlign: 'middle', fontWeight: 700, letterSpacing: '0.05em',
                }}>PRO</span>
              </span>
            </button>

            {/* Desktop categories */}
            <div className="hidden-mobile" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => { setCategory(cat); setView('home'); }} style={{
                  fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
                  padding: '5px 12px', borderRadius: 99, border: '1px solid', cursor: 'pointer',
                  transition: 'all .2s', fontFamily: 'inherit',
                  ...(view === 'home' && category === cat
                    ? { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', borderColor: 'rgba(59,130,246,0.4)' }
                    : { background: 'transparent', color: 'rgba(255,255,255,0.55)', borderColor: 'transparent' }),
                }}>{cat}</button>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text" placeholder="Buscar..."
                  value={searchQuery} onChange={e => setSearch(e.target.value)}
                  style={{
                    background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 99, padding: '6px 16px 6px 32px', fontSize: 13, color: '#fff',
                    outline: 'none', width: 155, transition: 'all .3s', fontFamily: 'inherit',
                  }}
                  onFocus={e => { e.target.style.width = '210px'; e.target.style.borderColor = 'rgba(96,165,250,0.5)'; }}
                  onBlur={e => { e.target.style.width = '155px'; e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                />
                <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
              </div>

              <button onClick={() => setView(view === 'tucuman' ? 'home' : 'tucuman')} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
                borderRadius: 99, fontSize: 12, fontWeight: 700, letterSpacing: '0.04em',
                border: '1px solid', cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s',
                ...(view === 'tucuman'
                  ? { background: 'linear-gradient(135deg,#7c3aed,#db2777)', borderColor: 'transparent', color: '#fff' }
                  : { background: 'rgba(124,58,237,0.12)', borderColor: 'rgba(124,58,237,0.35)', color: '#a78bfa' }),
              }}>
                <MapPin size={13} /> Tucumán
              </button>

              <button onClick={() => isLoggedIn ? setView(view === 'admin' ? 'home' : 'admin') : setView('login')} style={{
                width: 34, height: 34, borderRadius: 10, display: 'flex',
                alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                background: view === 'admin' ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', transition: 'all .2s',
              }}>
                <LayoutDashboard size={16} />
              </button>
            </div>
          </div>

          {/* Mobile categories */}
          <div style={{ display: 'flex', gap: 8, paddingBottom: 10, overflowX: 'auto' }}
            className="mobile-only">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setCategory(cat); setView('home'); }} style={{
                flexShrink: 0, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
                textTransform: 'uppercase', padding: '4px 12px', borderRadius: 99, whiteSpace: 'nowrap',
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                background: view === 'home' && category === cat ? '#2563eb' : 'rgba(255,255,255,0.08)',
                color: view === 'home' && category === cat ? '#fff' : 'rgba(255,255,255,0.5)',
              }}>{cat}</button>
            ))}
          </div>
        </div>
      </nav>

      {/* Breaking news ticker */}
      {tickerNews.length > 0 && (
        <div style={{ background: 'linear-gradient(90deg,#1d4ed8,#7c3aed)', padding: '5px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, animation: 'marquee 40s linear infinite' }}>
            <span style={{ background: '#ef4444', color: '#fff', fontSize: 9, fontWeight: 900, padding: '2px 8px', borderRadius: 4, marginRight: 8, letterSpacing: '0.1em', flexShrink: 0 }}>
              ● EN VIVO
            </span>
            {[...tickerNews, ...tickerNews].slice(0, 10).map((n, i) => (
              <React.Fragment key={i}>
                <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: 500 }}>{n.title}</span>
                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 18 }}>·</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </header>
  );
});

// ── Home view ───────────────────────────────────────────────────────────────
const HomeView = React.memo(({ loading, filtered, isMock, onRefresh, ads, adIdx, setAdIdx, tucumanNews, tucumanLoading, isTucumanMock, setView, category }) => (
  <div className="view-enter">
    <AdBanner ad={ads[adIdx]} ads={ads} adIdx={adIdx} setAdIdx={setAdIdx} />

    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
      <div>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#2563eb', textTransform: 'uppercase', marginBottom: 6 }}>
          Argentina · Actualidad
        </p>
        <h1 style={{ fontSize: 'clamp(26px,4vw,36px)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1 }}>
          {category === 'general' ? <>Últimas <span className="text-gradient-blue">Noticias</span></> : <span className="text-gradient-blue" style={{ textTransform: 'capitalize' }}>{category}</span>}
        </h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <SourceBadge mock={isMock} />
        <button onClick={onRefresh} title="Actualizar" style={{
          width: 32, height: 32, borderRadius: 10, background: '#f1f5f9',
          border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#64748b',
        }}>
          <RefreshCw size={14} />
        </button>
      </div>
    </div>

    {loading ? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 22 }}>
        {[1,2,3,4,5,6].map(i => <Skeleton key={i} />)}
      </div>
    ) : filtered.length > 0 ? (
      <div className="news-grid">
        {filtered.map((item, idx) => (
          <NewsCard key={item.id || idx} article={item} featured={idx === 0} activeCategory={category} />
        ))}
      </div>
    ) : (
      <div style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', borderRadius: 24, border: '2px dashed #e2e8f0' }}>
        <p style={{ color: '#94a3b8', fontWeight: 600 }}>No se encontraron noticias.</p>
      </div>
    )}

    {isMock && <MockBanner />}

    {/* Tucumán preview */}
    {!loading && tucumanNews.length > 0 && (
      <section style={{ marginTop: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
          <div style={{
            background: 'linear-gradient(135deg,#7c3aed,#db2777)',
            width: 44, height: 44, borderRadius: 14, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 20px -4px rgba(124,58,237,0.4)',
          }}>
            <MapPin size={20} color="#fff" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#7c3aed', textTransform: 'uppercase', marginBottom: 3 }}>
              Provincia · Local
            </p>
            <h2 style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1, color: '#0f172a' }}>
              Tucumán
            </h2>
          </div>
          <button onClick={() => setView('tucuman')} style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
            color: '#7c3aed', fontSize: 12, fontWeight: 700, padding: '8px 16px',
            borderRadius: 99, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit',
          }}>
            Ver todo <ChevronRight size={14} />
          </button>
        </div>

        {tucumanLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 }}>
            {[1,2,3].map(i => <Skeleton key={i} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 }}>
            {tucumanNews.slice(0, 3).map((item, idx) => (
              <NewsCard key={item.id || idx} article={item} violet activeCategory="tucuman" />
            ))}
          </div>
        )}
      </section>
    )}
  </div>
));

// ── Tucumán full view ──────────────────────────────────────────────────────
const TucumanView = React.memo(({ tucumanNews, tucumanLoading, isTucumanMock, onRefresh }) => (
  <div className="view-enter">
    <div style={{ position: 'relative', height: 'clamp(220px,35vw,320px)', borderRadius: 24, overflow: 'hidden', marginBottom: 48 }}>
      <img src="https://images.unsplash.com/photo-1595925889916-5c4f0bce36da?w=1400" alt="Tucumán"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg,rgba(88,28,135,0.9) 0%,rgba(219,39,119,0.6) 50%,rgba(0,0,0,0.3) 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        padding: 'clamp(24px,4vw,48px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <MapPin size={16} color="#e879f9" />
          <span style={{ color: '#e879f9', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Jardín de la República
          </span>
        </div>
        <h1 style={{ color: '#fff', fontSize: 'clamp(36px,6vw,60px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 8 }}>
          Tucumán
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>Lo más reciente de la provincia</p>
      </div>
      <div style={{ position: 'absolute', top: 18, right: 18 }}><SourceBadge mock={isTucumanMock} /></div>
      <button onClick={onRefresh} style={{
        position: 'absolute', top: 18, left: 18,
        background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff', borderRadius: 10, width: 34, height: 34,
        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        backdropFilter: 'blur(8px)',
      }}>
        <RefreshCw size={14} />
      </button>
    </div>

    {tucumanLoading ? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 22 }}>
        {[1,2,3,4,5,6].map(i => <Skeleton key={i} />)}
      </div>
    ) : tucumanNews.length > 0 ? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(290px,1fr))', gap: 22 }}>
        {tucumanNews.map((item, idx) => (
          <NewsCard key={item.id || idx} article={item} violet activeCategory="tucuman" />
        ))}
      </div>
    ) : (
      <div style={{ padding: '80px 20px', textAlign: 'center', background: '#fff', borderRadius: 24, border: '2px dashed #e2e8f0' }}>
        <p style={{ color: '#94a3b8', fontWeight: 600 }}>No se encontraron noticias de Tucumán.</p>
      </div>
    )}
    {isTucumanMock && <MockBanner />}
  </div>
));

// ── Admin panel ────────────────────────────────────────────────────────────
const AdminPanel = React.memo(({ ads, setAds, localNews, setLocalNews, setView, setIsLoggedIn }) => {
  const [newAd, setNewAd]     = useState({ title: '', image: '', link: '#', isPremium: false });
  const [newPost, setNewPost] = useState({ title: '', description: '', category: 'general', image: '' });

  const inp = {
    width: '100%', padding: '11px 14px', borderRadius: 12,
    border: '1px solid #e2e8f0', fontSize: 14, outline: 'none',
    fontFamily: 'inherit', color: '#0f172a', background: '#f8fafc',
  };

  return (
    <div className="view-enter" style={{ maxWidth: 900, margin: '0 auto', padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36, paddingBottom: 24, borderBottom: '1px solid #f1f5f9' }}>
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#2563eb', textTransform: 'uppercase', marginBottom: 6 }}>Administración</p>
          <h1 style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-0.03em' }}>Panel de Control</h1>
        </div>
        <button onClick={() => { setIsLoggedIn(false); setView('home'); }} style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.08)',
          color: '#dc2626', border: '1px solid rgba(239,68,68,0.2)', padding: '8px 16px',
          borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
        }}>
          <LogOut size={14} /> Salir
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Ads */}
        <div style={{ background: '#fff', borderRadius: 24, padding: 28, border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ background: 'rgba(37,99,235,0.1)', borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={18} color="#2563eb" />
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 800 }}>Publicidad</h2>
          </div>
          <form onSubmit={e => {
            e.preventDefault();
            setAds(prev => [...prev, { ...newAd, id: Date.now() }]);
            setNewAd({ title: '', image: '', link: '#', isPremium: false });
          }} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <input style={inp} placeholder="Título del anuncio" value={newAd.title} onChange={e => setNewAd(p => ({ ...p, title: e.target.value }))} required />
            <input style={inp} placeholder="URL de imagen" value={newAd.image} onChange={e => setNewAd(p => ({ ...p, image: e.target.value }))} required />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#475569', cursor: 'pointer' }}>
              <input type="checkbox" checked={newAd.isPremium} onChange={e => setNewAd(p => ({ ...p, isPremium: e.target.checked }))} />
              Marcar como Premium
            </label>
            <button type="submit" style={{ padding: '11px', borderRadius: 12, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
              AGREGAR ANUNCIO
            </button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ads.map(ad => (
              <div key={ad.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9' }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{ad.title}</span>
                <button onClick={() => setAds(prev => prev.filter(a => a.id !== ad.id))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* New post */}
        <div style={{ background: '#fff', borderRadius: 24, padding: 28, border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ background: 'rgba(37,99,235,0.1)', borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plus size={18} color="#2563eb" />
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 800 }}>Nueva Noticia</h2>
          </div>
          <form onSubmit={e => {
            e.preventDefault();
            setLocalNews(prev => [{
              ...newPost, id: `local-${Date.now()}`,
              urlToImage: newPost.image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
              source: { name: 'Redacción' }, publishedAt: new Date().toISOString(),
            }, ...prev]);
            setNewPost({ title: '', description: '', category: 'general', image: '' });
          }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input style={inp} placeholder="Título" value={newPost.title} onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} required />
            <textarea style={{ ...inp, height: 80, resize: 'none' }} placeholder="Descripción..." value={newPost.description} onChange={e => setNewPost(p => ({ ...p, description: e.target.value }))} required />
            <input style={inp} placeholder="URL de imagen (opcional)" value={newPost.image} onChange={e => setNewPost(p => ({ ...p, image: e.target.value }))} />
            <select style={{ ...inp, appearance: 'none' }} value={newPost.category} onChange={e => setNewPost(p => ({ ...p, category: e.target.value }))}>
              {['general','politica','economía','deportes','tecnología','cultura'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="submit" style={{ padding: 11, borderRadius: 12, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
              PUBLICAR NOTICIA
            </button>
          </form>
        </div>
      </div>
    </div>
  );
});

// ── Login page ─────────────────────────────────────────────────────────────
const LoginPage = React.memo(({ setIsLoggedIn, setView }) => {
  const [pass, setPass] = useState('');
  return (
    <div className="view-enter" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
      <div style={{ background: '#fff', borderRadius: 28, padding: '44px 36px', width: '100%', maxWidth: 360, textAlign: 'center', boxShadow: '0 24px 64px -12px rgba(0,0,0,0.14)', border: '1px solid #f1f5f9' }}>
        <div style={{ width: 60, height: 60, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(37,99,235,0.3)' }}>
          <Settings size={26} color="#fff" />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 6 }}>Acceso Admin</h2>
        <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 24 }}>Ingresá la clave de acceso</p>
        <form onSubmit={e => {
          e.preventDefault();
          pass === 'admin' ? (setIsLoggedIn(true), setView('admin')) : alert('Clave incorrecta');
        }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="password" placeholder="Contraseña"
            value={pass} onChange={e => setPass(e.target.value)} autoFocus
            style={{ width: '100%', padding: 14, borderRadius: 14, border: '1px solid #e2e8f0', textAlign: 'center', fontSize: 15, outline: 'none', letterSpacing: '0.2em', fontFamily: 'inherit', background: '#f8fafc', boxSizing: 'border-box' }}
          />
          <button type="submit" style={{ width: '100%', padding: 14, background: 'linear-gradient(135deg,#0f172a,#1e293b)', color: '#fff', border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.05em' }}>
            INGRESAR
          </button>
        </form>
      </div>
    </div>
  );
});

/* ═══════════════════════════════════════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════════════════════════════════════ */
const App = () => {
  // apiNews y localNews separados para que añadir noticias locales NO dispare
  // un refetch de la API.
  const [apiNews, setApiNews]       = useState([]);
  const [localNews, setLocalNews]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [isMock, setIsMock]         = useState(false);
  const [category, setCategory]     = useState('general');
  const [searchQuery, setSearch]    = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView]             = useState('home');

  const [tucumanNews, setTucumanNews]       = useState([]);
  const [tucumanLoading, setTucumanLoading] = useState(true);
  const [isTucumanMock, setIsTucumanMock]   = useState(false);

  const [ads, setAds] = useState([
    { id: 1, title: 'Oferta Especial Verano', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200', link: '#', isPremium: true },
    { id: 2, title: 'Cursos de Programación Online', image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200', link: '#', isPremium: false },
  ]);
  const [adIdx, setAdIdx] = useState(0);

  // Combina noticias sin re-disparar fetches
  const news = useMemo(() => [...localNews, ...apiNews], [localNews, apiNews]);

  // ── Fetches ──────────────────────────────────────────────────────────
  const loadNational = useCallback(async () => {
    setLoading(true);
    const { articles, isMock: mock } = await fetchArgentinaNews(category);
    setApiNews(articles);
    setIsMock(mock);
    setLoading(false);
  }, [category]); // Solo depende de 'category'

  const loadTucuman = useCallback(async () => {
    setTucumanLoading(true);
    const { articles, isMock: mock } = await fetchTucumanNews();
    setTucumanNews(articles);
    setIsTucumanMock(mock);
    setTucumanLoading(false);
  }, []);

  useEffect(() => { loadNational(); }, [loadNational]);
  useEffect(() => { loadTucuman(); }, [loadTucuman]);

  // ── Ad rotator ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!ads.length) return;
    const t = setInterval(() => setAdIdx(p => (p + 1) % ads.length), 5500);
    return () => clearInterval(t);
  }, [ads.length]);

  // ── Search filter ────────────────────────────────────────────────────
  const filtered = useMemo(() =>
    news.filter(n =>
      n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ), [news, searchQuery]);

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes marquee { from { transform:translateX(0); } to { transform:translateX(-50%); } }
        .news-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:22px; }
        @media(max-width:900px) { .news-grid { grid-template-columns:repeat(2,1fr) !important; } .news-grid>*[style*="span 2"] { grid-column:span 2 !important; } }
        @media(max-width:600px) { .news-grid { grid-template-columns:1fr !important; } .news-grid>*[style*="span 2"] { grid-column:span 1 !important; } }
        .hidden-mobile { } 
        @media(max-width:768px) { .hidden-mobile { display:none !important; } }
        .mobile-only { display:none; }
        @media(max-width:768px) { .mobile-only { display:flex !important; } }
      `}</style>

      <div style={{ minHeight: '100svh', background: '#f8fafc', fontFamily: "'Inter',system-ui,sans-serif" }}>
        <Navbar
          view={view} setView={setView}
          category={category} setCategory={setCategory}
          searchQuery={searchQuery} setSearch={setSearch}
          isLoggedIn={isLoggedIn}
          tickerNews={filtered}
        />

        <main style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 20px' }}>
          {view === 'home' && (
            <HomeView
              loading={loading} filtered={filtered} isMock={isMock}
              onRefresh={loadNational} ads={ads} adIdx={adIdx} setAdIdx={setAdIdx}
              tucumanNews={tucumanNews} tucumanLoading={tucumanLoading} isTucumanMock={isTucumanMock}
              setView={setView} category={category}
            />
          )}
          {view === 'tucuman' && (
            <TucumanView
              tucumanNews={tucumanNews} tucumanLoading={tucumanLoading}
              isTucumanMock={isTucumanMock} onRefresh={loadTucuman}
            />
          )}
          {view === 'admin' && (
            <AdminPanel
              ads={ads} setAds={setAds}
              localNews={localNews} setLocalNews={setLocalNews}
              setView={setView} setIsLoggedIn={setIsLoggedIn}
            />
          )}
          {view === 'login' && (
            <LoginPage setIsLoggedIn={setIsLoggedIn} setView={setView} />
          )}
        </main>

        <footer style={{ marginTop: 80, background: '#090f1f', padding: '44px 24px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Newspaper size={14} color="#fff" />
            </div>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 15, letterSpacing: '-0.02em' }}>
              ARG<span style={{ color: '#60a5fa' }}>NEWS</span> PRO
            </span>
          </div>
          <p style={{ color: '#475569', fontSize: 12, marginBottom: 4 }}>Noticias de Argentina y Tucumán · Powered by GNews</p>
          <p style={{ color: '#334155', fontSize: 11 }}>© {new Date().getFullYear()} — Todos los derechos reservados</p>
        </footer>
      </div>
    </>
  );
};

export default App;
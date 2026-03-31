/**
 * newsService.js
 * Servicio centralizado para consumir la API de GNews.
 * Documentación: https://gnews.io/docs/v4
 *
 * Si VITE_GNEWS_API_KEY no está configurada,
 * todas las funciones retornan datos mock para desarrollo.
 */

const API_KEY = import.meta.env.VITE_GNEWS_API_KEY;
const BASE_URL = 'https://gnews.io/api/v4';

// Mapa de categorías del portal → categorías de GNews
const CATEGORY_MAP = {
  general:    'general',
  politica:   'nation',
  'economía': 'business',
  deportes:   'sports',
  'tecnología': 'technology',
  cultura:    'entertainment',
};

// ---------------------------------------------------------------------------
// CACHE PERMANENTE (localStorage - sobrevive a F5 y cierre de navegador)
// ---------------------------------------------------------------------------
const CACHE_EXPIRATION_MS = 60 * 60 * 1000; // 1 hora de caché

function getCache(key) {
  try {
    const item = localStorage.getItem(`argnews_cache_${key}`);
    if (!item) return null;
    const parsed = JSON.parse(item);
    if (Date.now() - parsed.timestamp > CACHE_EXPIRATION_MS) {
      localStorage.removeItem(`argnews_cache_${key}`);
      return null;
    }
    return parsed.data;
  } catch (e) {
    return null;
  }
}

function setCache(key, data) {
  try {
    localStorage.setItem(`argnews_cache_${key}`, JSON.stringify({
      timestamp: Date.now(),
      data
    }));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage');
  }
}

// ---------------------------------------------------------------------------
// DATOS MOCK (fallback cuando no hay API key o hay error)
// ---------------------------------------------------------------------------
const MOCK_ARGENTINA = [
  {
    id: 'mock-1',
    title: 'Nuevas medidas económicas en Argentina',
    description: 'El ministerio anunció cambios en la política monetaria para estabilizar el peso y fomentar la inversión extranjera.',
    urlToImage: 'https://images.unsplash.com/photo-1612041071731-016027c9be74?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'economía',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'mock-2',
    title: 'Victoria histórica en el Superclásico',
    description: 'Un resumen detallado del encuentro deportivo más importante del país en una tarde llena de emociones.',
    urlToImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'deportes',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'mock-3',
    title: 'Avances en IA en el Polo Tecnológico',
    description: 'Empresas locales exportan software de vanguardia a todo el mundo, posicionando al país como referente regional.',
    urlToImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'tecnología',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'mock-4',
    title: 'El Congreso debate nueva ley de educación',
    description: 'Un proyecto de reforma educativa que propone cambios en el currículo nacional genera debate entre legisladores.',
    urlToImage: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'politica',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'mock-5',
    title: 'Récord de turistas extranjeros en Patagonia',
    description: 'La temporada alta registró un aumento del 25% en visitantes internacionales atraídos por los paisajes del sur.',
    urlToImage: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'general',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'mock-6',
    title: 'Lanzamiento del nuevo plan de vivienda nacional',
    description: 'El gobierno presentó un ambicioso plan para construir 50.000 viviendas en todo el país durante el próximo año.',
    urlToImage: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'politica',
    publishedAt: new Date().toISOString(),
  },
];

const MOCK_TUCUMAN = [
  {
    id: 'tuc-mock-1',
    title: 'Tucumán lidera producción de limones a nivel mundial',
    description: 'La provincia consolida su posición como la principal exportadora de limones y derivados cítricos a nivel global.',
    urlToImage: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'economía',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'tuc-mock-2',
    title: 'Festival de folclore en Tucumán convoca miles de visitantes',
    description: 'El tradicional evento cultural reunió a artistas de todo el país en la tierra del Tucumán histórico.',
    urlToImage: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'cultura',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'tuc-mock-3',
    title: 'San Martín de Tucumán: nueva infraestructura vial',
    description: 'La capital provincial inaugura un tramo clave de la circunvalación que mejorará la movilidad en el Gran San Miguel.',
    urlToImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    url: '#',
    source: { name: 'Demo' },
    category: 'general',
    publishedAt: new Date().toISOString(),
  },
];

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

/**
 * Normaliza un artículo de GNews al formato interno de la app.
 * Adivina la categoría en base a palabras clave.
 */
function normalizeAndCategorize(article, index) {
  const textToScan = ((article.title || '') + ' ' + (article.description || '')).toLowerCase();

  const rules = {
    deportes: ['fútbol', 'futbol', 'goles', 'messi', 'boca', 'river', 'partido', 'campeón', 'copa', 'tenis', 'nba', 'scaloni', 'deporte', 'balón', 'torneo', 'afa'],
    'economía': ['dólar', 'dolar', 'inflación', 'inflacion', 'fmi', 'precios', 'mercado', 'bcra', 'banco', 'tasas', 'inversión', 'finanzas', 'wall street', 'empresas', 'acciones', 'pobreza', 'sueldos'],
    politica: ['gobierno', 'presidente', 'milei', 'congreso', 'diputado', 'senador', 'ley', 'elecciones', 'voto', 'ministerio', 'kirchner', 'macri', 'política', 'judicial', 'juez', 'corte', 'gabinete'],
    'tecnología': [' ia ', ' ai ', 'google', 'apple', 'startup', 'software', ' app ', 'ciberseguridad', 'internet', 'criptomonedas', 'bitcoin', 'tecnología', 'tecnologia', 'celular', 'innovación']
  };

  let identifiedCategory = 'general';
  
  for (const [catName, keywords] of Object.entries(rules)) {
    if (keywords.some(kw => textToScan.includes(kw))) {
      identifiedCategory = catName;
      break;
    }
  }

  return {
    id: `gnews-${index}-${Date.now()}`,
    title: article.title,
    description: article.description,
    urlToImage: article.image,
    url: article.url,
    source: article.source,
    category: identifiedCategory,
    publishedAt: article.publishedAt,
  };
}

// ---------------------------------------------------------------------------
// FUNCIONES PÚBLICAS
// ---------------------------------------------------------------------------

export async function fetchArgentinaNews(category = 'general') {
  if (!API_KEY) {
    const filtered = category === 'general'
      ? MOCK_ARGENTINA
      : MOCK_ARGENTINA.filter(n => n.category === category);
    return { articles: filtered, isMock: true };
  }

  const cacheKey = 'ar-all-news'; // Un solo caché maestro Nacional
  let allArticles = getCache(cacheKey);

  if (!allArticles) {
    console.log('Descargando TODAS las noticias en un solo pedido (Gasta 1 token)');
    try {
      // Pide hasta 50 noticias top. Usamos un CORS Proxy para saltar el bloqueo de Vercel
      const targetUrl = encodeURIComponent(`${BASE_URL}/top-headlines?lang=es&country=ar&max=50&token=${API_KEY}`);
      const proxyUrl = `https://api.allorigins.win/raw?url=${targetUrl}`;
      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error(`GNews error: ${res.status}`);
      const data = await res.json();

      allArticles = (data.articles || []).map((a, i) => normalizeAndCategorize(a, i));
      
      // Guarda de una sola vez la gran masa de noticias localmente filtradas
      setCache(cacheKey, allArticles);
    } catch (err) {
      console.warn('GNews Argentina falló (o te quedaste sin límite/tokens), usando mock:', err.message);
      allArticles = MOCK_ARGENTINA;
      return { articles: category === 'general' ? allArticles : allArticles.filter(n => n.category === category), isMock: true };
    }
  } else {
    console.log('Usando localStorage: Filtro ultrarrápido sin usar tokens.');
  }

  // Filtrado 100% en el Frontend usando el caché
  const filteredOutput = category === 'general' 
    ? allArticles // General muestra todo mezclado para rellenar bien
    : allArticles.filter(a => a.category === category);

  return { articles: filteredOutput, isMock: false };
}

/**
 * Obtiene noticias específicas de Tucumán.
 * @returns {Promise<{ articles: Array, isMock: boolean }>}
 */
export async function fetchTucumanNews() {
  if (!API_KEY) {
    return { articles: MOCK_TUCUMAN, isMock: true };
  }

  const cacheKey = 'tucuman';
  const cachedData = getCache(cacheKey);
  if (cachedData) {
    console.log('Usando localStorage para: Tucumán');
    return { articles: cachedData, isMock: false };
  }

  try {
    // En el plan gratuito, 'sortby=publishedAt' puede causar errores y las tildes a veces fallan.
    const targetUrl = encodeURIComponent(`${BASE_URL}/search?q=Tucuman&lang=es&country=ar&max=6&token=${API_KEY}`);
    const proxyUrl = `https://api.allorigins.win/raw?url=${targetUrl}`;
    
    const res = await fetch(proxyUrl);
    if (!res.ok) throw new Error(`GNews error: ${res.status}`);
    const data = await res.json();

    const articles = (data.articles || []).map((a, i) =>
      // Tucumán al ser una query de búsqueda sí tiene todo de Tucumán
      normalizeAndCategorize(a, i)
    );
    // Forzamos "tucuman" en la categoría visual
    articles.forEach(a => a.category = 'tucuman');

    // Guardar resultado exitoso en LOCALSTORAGE
    setCache(cacheKey, articles);

    return { articles, isMock: false };
  } catch (err) {
    console.warn('GNews Tucumán falló, usando mock:', err.message);
    return { articles: MOCK_TUCUMAN, isMock: true };
  }
}



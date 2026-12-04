import { createSeedDatabase } from '../../data/seed/seedData';

const DB_KEY = 'toronto_pfr_demo_db_v1';
const DEMO_MODE_KEY = 'toronto_pfr_demo_mode_v1';
const ROLE_KEY = 'toronto_pfr_demo_role_v1';
const LANG_KEY = 'toronto_pfr_demo_lang_v1';
const A11Y_KEY = 'toronto_pfr_demo_a11y_v1';

export function loadDatabase() {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.routes) || !Array.isArray(parsed.schedules) || !Array.isArray(parsed.bookings)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    saveDatabase(seed);
    return seed;
  }
}

export function saveDatabase(db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetDatabase() {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function loadDemoMode() {
  try {
    return window.localStorage.getItem(DEMO_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveDemoMode(active) {
  try {
    window.localStorage.setItem(DEMO_MODE_KEY, active ? 'true' : 'false');
  } catch {
    // noop
  }
}

export function loadRole() {
  try {
    const val = window.localStorage.getItem(ROLE_KEY);
    if (val === 'citizen' || val === 'staff' || val === 'admin' || val === 'management') {
      return val;
    }
    return 'citizen';
  } catch {
    return 'citizen';
  }
}

export function saveRole(role) {
  try {
    window.localStorage.setItem(ROLE_KEY, role);
  } catch {
    // noop
  }
}

export function loadLanguage() {
  try {
    const val = window.localStorage.getItem(LANG_KEY);
    return val === 'fr' ? 'fr' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang) {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // noop
  }
}

const DEFAULT_A11Y = {
  textScale: 'md',
  highContrast: false,
  reduceMotion: false,
};

export function loadA11y() {
  try {
    const raw = window.localStorage.getItem(A11Y_KEY);
    if (!raw) return DEFAULT_A11Y;
    const parsed = JSON.parse(raw);
    return {
      textScale:
        parsed.textScale === 'sm' || parsed.textScale === 'md' || parsed.textScale === 'lg' || parsed.textScale === 'xl'
          ? parsed.textScale
          : 'md',
      highContrast: Boolean(parsed.highContrast),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return DEFAULT_A11Y;
  }
}

export function saveA11y(settings) {
  try {
    window.localStorage.setItem(A11Y_KEY, JSON.stringify(settings));
  } catch {
    // noop
  }
}

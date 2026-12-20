(function initHaloCore(global) {
  'use strict';

  if (global.Halo) return;

  const cloneFallback = value => {
    if (value === undefined || value === null) return value;
    if (typeof structuredClone === 'function') return structuredClone(value);
    if (typeof value === 'object') return JSON.parse(JSON.stringify(value));
    return value;
  };

  const reportStorageError = (operation, key, error) => {
    console.warn(`[Halo storage] ${operation} failed for "${key}"`, error);
    global.dispatchEvent(new CustomEvent('halo:storage-error', {
      detail: { operation, key, error }
    }));
  };

  const storage = {
    read(key, fallback = null, validate) {
      try {
        const raw = global.localStorage.getItem(key);
        if (raw === null) return cloneFallback(fallback);
        const value = JSON.parse(raw);
        return typeof validate === 'function' && !validate(value)
          ? cloneFallback(fallback)
          : value;
      } catch (error) {
        reportStorageError('read', key, error);
        return cloneFallback(fallback);
      }
    },

    write(key, value) {
      try {
        global.localStorage.setItem(key, JSON.stringify(value));
        global.dispatchEvent(new CustomEvent('halo:storage-change', {
          detail: { key, value }
        }));
        return true;
      } catch (error) {
        reportStorageError('write', key, error);
        return false;
      }
    },

    remove(key) {
      try {
        global.localStorage.removeItem(key);
        global.dispatchEvent(new CustomEvent('halo:storage-change', {
          detail: { key, value: undefined }
        }));
        return true;
      } catch (error) {
        reportStorageError('remove', key, error);
        return false;
      }
    },

    update(key, fallback, updater, validate) {
      const current = storage.read(key, fallback, validate);
      const next = updater(cloneFallback(current));
      storage.write(key, next);
      return next;
    }
  };

  const storageKeys = Object.freeze({
    notes: 'haloNotes_v1',
    anxietyJournal: 'haloAnxietyJournal_v1',
    anxietyJournalDraft: 'haloAnxietyJournalDraft_v1',
    captureLedger: 'haloCaptureLedger_v1',
    planner: 'plannerState',
    kanban: 'kanbanState',
    taskCompletionLog: 'taskCompletionLog',
    gamification: 'haloGamification_v1',
    ideas: 'ideaGarageState_v1',
    wishlist: 'haloWishlist_v1',
    personalGoals: 'haloPersonalGoals_v1',
    habits: 'haloHabits_v1',
    habitLogs: 'haloHabitLogs_v1',
    moodEntries: 'moodEntries',
    moodParts: 'partsEntries',
    voiceCheckins: 'voiceCheckins',
    cycleRecords: 'cycleRecords_v2',
    financeTransactions: 'halo_fin_tx_v1',
    financeLimits: 'halo_fin_limits_v1',
    financeSavings: 'halo_fin_savings_v1'
  });

  const dom = Object.freeze({
    id: id => document.getElementById(id),
    one: (selector, root = document) => root.querySelector(selector),
    all: (selector, root = document) => Array.from(root.querySelectorAll(selector)),
    on(target, eventName, handler, options) {
      target?.addEventListener(eventName, handler, options);
      return () => target?.removeEventListener(eventName, handler, options);
    },
    delegate(root, eventName, selector, handler, options) {
      const listener = event => {
        const match = event.target.closest(selector);
        if (match && root.contains(match)) handler(event, match);
      };
      root.addEventListener(eventName, listener, options);
      return () => root.removeEventListener(eventName, listener, options);
    }
  });

  const text = Object.freeze({
    escapeHtml(value) {
      return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
    },
    normalizeSearch(value) {
      return String(value ?? '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLocaleLowerCase('ru-RU');
    }
  });

  const date = Object.freeze({
    key(value = new Date()) {
      const current = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(current.getTime())) return '';
      return `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
    },
    startOfDay(value = new Date()) {
      const current = value instanceof Date ? new Date(value) : new Date(value);
      current.setHours(0, 0, 0, 0);
      return current;
    }
  });

  const featureRegistry = new Map();
  const features = Object.freeze({
    register(name, api) {
      if (!name) throw new Error('Feature name is required');
      if (featureRegistry.has(name)) console.warn(`[Halo] Replacing feature "${name}"`);
      featureRegistry.set(name, api);
      global.dispatchEvent(new CustomEvent('halo:feature-ready', { detail: { name, api } }));
      return api;
    },
    get: name => featureRegistry.get(name),
    has: name => featureRegistry.has(name),
    list: () => Array.from(featureRegistry.keys())
  });

  global.Halo = Object.freeze({
    version: '1.0.0',
    storage,
    storageKeys,
    dom,
    text,
    date,
    features
  });
  document.documentElement.dataset.haloCore = 'ready';
})(window);

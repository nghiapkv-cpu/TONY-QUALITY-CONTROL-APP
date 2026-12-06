/* Tony QC — offline storage on IndexedDB (data + photos), in-memory cache for fast UI */
(function (root) {
  'use strict';
  var DB_NAME = 'tony-qc';
  var DB_VER = 1;
  var COLLECTIONS = ['inspections', 'factories', 'products', 'defects'];
  var db = null;
  var cache = { inspections: [], factories: [], products: [], defects: [], settings: {} };

  function open() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var d = req.result;
        COLLECTIONS.concat(['photos']).forEach(function (c) {
          if (!d.objectStoreNames.contains(c)) d.createObjectStore(c, { keyPath: 'id' });
        });
        if (!d.objectStoreNames.contains('settings')) d.createObjectStore('settings');
      };
      req.onsuccess = function () { db = req.result; resolve(db); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function tx(store, mode) { return db.transaction(store, mode || 'readonly').objectStore(store); }
  function reqP(r) { return new Promise(function (res, rej) { r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }

  function uid(prefix) {
    return (prefix || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  async function init() {
    await open();
    for (var i = 0; i < COLLECTIONS.length; i++) {
      var c = COLLECTIONS[i];
      cache[c] = await reqP(tx(c).getAll());
    }
    cache.settings = (await reqP(tx('settings').get('app'))) || {};
    return cache;
  }

  function all(c) { return cache[c]; }
  function get(c, id) { return cache[c].find(function (x) { return x.id === id; }); }

  async function put(c, obj) {
    if (!obj.id) obj.id = uid(c.charAt(0));
    obj.updatedAt = new Date().toISOString();
    if (!obj.createdAt) obj.createdAt = obj.updatedAt;
    var i = cache[c].findIndex(function (x) { return x.id === obj.id; });
    if (i >= 0) cache[c][i] = obj; else cache[c].push(obj);
    await reqP(tx(c, 'readwrite').put(obj));
    return obj;
  }

  async function remove(c, id) {
    cache[c] = cache[c].filter(function (x) { return x.id !== id; });
    await reqP(tx(c, 'readwrite').delete(id));
  }

  function settings() { return cache.settings; }
  async function saveSettings(s) {
    cache.settings = Object.assign({}, cache.settings, s);
    await reqP(tx('settings', 'readwrite').put(cache.settings, 'app'));
    return cache.settings;
  }

  // Photos are kept apart from records so lists stay light.
  async function putPhoto(dataUrl) {
    var p = { id: uid('p'), data: dataUrl };
    await reqP(tx('photos', 'readwrite').put(p));
    return p.id;
  }
  async function getPhoto(id) { var p = await reqP(tx('photos').get(id)); return p ? p.data : null; }
  async function removePhoto(id) { await reqP(tx('photos', 'readwrite').delete(id)); }

  async function exportAll() {
    var out = { app: 'tony-qc', version: 1, exportedAt: new Date().toISOString(), settings: cache.settings };
    COLLECTIONS.forEach(function (c) { out[c] = cache[c]; });
    out.photos = await reqP(tx('photos').getAll());
    return out;
  }

  async function importAll(data, replace) {
    if (!data || data.app !== 'tony-qc') throw new Error('Not a Tony QC backup file');
    if (replace) await clearAll();
    for (var i = 0; i < COLLECTIONS.length; i++) {
      var c = COLLECTIONS[i];
      var rows = data[c] || [];
      for (var j = 0; j < rows.length; j++) await put(c, rows[j]);
    }
    var photos = data.photos || [];
    for (var k = 0; k < photos.length; k++) await reqP(tx('photos', 'readwrite').put(photos[k]));
    if (data.settings) await saveSettings(data.settings);
  }

  async function clearAll() {
    var stores = COLLECTIONS.concat(['photos', 'settings']);
    for (var i = 0; i < stores.length; i++) await reqP(tx(stores[i], 'readwrite').clear());
    COLLECTIONS.forEach(function (c) { cache[c] = []; });
    cache.settings = {};
  }

  root.Store = {
    init: init, all: all, get: get, put: put, remove: remove, uid: uid,
    settings: settings, saveSettings: saveSettings,
    putPhoto: putPhoto, getPhoto: getPhoto, removePhoto: removePhoto,
    exportAll: exportAll, importAll: importAll, clearAll: clearAll
  };
})(this);

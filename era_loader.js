// era_loader.js — resolves the active era and provides data paths.
//
// Resolution order for active era:
//   1. localStorage['settings:activeEra'] if set and valid
//   2. data/current.json → activeEra
//   3. Hardcoded fallback: "2025-26"
//
// Exposes:
//   window.ERA — resolved active era string (set after loadEraConfig)
//   window.ERA_AVAILABLE — array of all available eras
//   window.ERA_META — meta block from the loaded era's data.json
//   window.eraPath(filename) — returns "data/eras/{ERA}/{filename}"
//   window.loadEraConfig() — async; must be awaited before using ERA
//   window.loadEraData() — async; fetches data.json for active era,
//                          sets window.TEAMS, window.CONFERENCES, window.DATA

(function(){
  const FALLBACK_ERA = "2025-26";

  async function loadEraConfig(){
    let current = null;
    try {
      const resp = await fetch('data/current.json');
      if(resp.ok) current = await resp.json();
    } catch(e) { /* fall through to fallback */ }

    const available = (current && Array.isArray(current.availableEras))
      ? current.availableEras : [FALLBACK_ERA];
    const defaultEra = (current && current.activeEra) || FALLBACK_ERA;

    let chosen = null;
    try { chosen = localStorage.getItem('settings:activeEra'); } catch(e){}
    if(!chosen || available.indexOf(chosen) === -1) chosen = defaultEra;

    window.ERA = chosen;
    window.ERA_AVAILABLE = available;
    return { era: chosen, available: available };
  }

  function eraPath(filename){
    if(!window.ERA) throw new Error('loadEraConfig() must be called first');
    return 'data/eras/' + window.ERA + '/' + filename;
  }

  async function loadEraData(){
    if(!window.ERA) await loadEraConfig();
    const resp = await fetch(eraPath('data.json'));
    if(!resp.ok) throw new Error('Failed to load era data: ' + resp.status);
    const data = await resp.json();
    window.TEAMS = data.teams;
    window.CONFERENCES = data.conferences;
    window.DATA = data.teams;  // StatsEngine alias
    window.ERA_META = data.meta;
    return data;
  }

  window.loadEraConfig = loadEraConfig;
  window.loadEraData = loadEraData;
  window.eraPath = eraPath;
})();

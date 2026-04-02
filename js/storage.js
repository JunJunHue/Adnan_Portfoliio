(function () {
  const STORAGE_KEY = "portfolio_site_data_v1";
  const DEFAULT_PATH = "data/portfolio.json";

  let baseline = null;

  async function loadBaseline() {
    const res = await fetch(DEFAULT_PATH, { cache: "no-store" });
    if (!res.ok) throw new Error("Could not load portfolio data.");
    baseline = await res.json();
    return baseline;
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function writeLocal(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function clearLocal() {
    localStorage.removeItem(STORAGE_KEY);
  }

  /** Deep clone */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  async function getData() {
    if (!baseline) await loadBaseline();
    const local = readLocal();
    if (local && typeof local === "object") return clone(local);
    return clone(baseline);
  }

  function saveData(data) {
    writeLocal(clone(data));
  }

  function resetToBaseline() {
    clearLocal();
    return clone(baseline);
  }

  function exportBlob(data) {
    const json = JSON.stringify(data, null, 2);
    return new Blob([json], { type: "application/json" });
  }

  window.PortfolioStorage = {
    loadBaseline,
    getData,
    saveData,
    resetToBaseline,
    clearLocal,
    exportBlob,
    readLocal,
    getBaselineSync() {
      return baseline ? clone(baseline) : null;
    },
  };
})();

/* =====================================================================
   #28 Kolekcija i istorijat gramofonskih ploča — Logika (script.js)
   - Čuva kolekciju u localStorage
   - Filtrira po žanrovima, pretrazi i sortiranju
   - Dinamički množi osnovnu vrednost koeficijentom očuvanosti i računa zbir uživo
   ===================================================================== */

"use strict";

const STORAGE_KEY = "vinil_arhiv_28_kolekcija_v1";

/**
 * Definicija skale očuvanosti i projektnih koeficijenata za obračun.
 * (Primer iz zadatka: Mint = 100%, VG = 70%.)
 */
const CONDITION_GRADES = {
  M: {
    code: "M",
    shortLabel: "Mint (M)",
    title: "Mint — Besprekorno",
    factor: 1.0,
    percent: 100,
    tier: "high",
    description:
      "Savršeno stanje, praktično netaknuta ili neotpakovana ploča bez tragova slušanja i bez oštećenja omota."
  },
  NM: {
    code: "NM",
    shortLabel: "Near Mint (NM)",
    title: "Near Mint — Gotovo novo",
    factor: 0.95,
    percent: 95,
    tier: "high",
    description:
      "Skoro savršena ploča bez vidljivih ogrebotina; mogući tek jedva primetni tragovi pažljivog rukovanja."
  },
  "VG+": {
    code: "VG+",
    shortLabel: "Very Good Plus (VG+)",
    title: "Very Good Plus — Vrlo dobro+",
    factor: 0.85,
    percent: 85,
    tier: "high",
    description:
      "Blagi znaci slušanja kozmetičke prirode koji ne narušavaju reprodukciju; omot može imati diskretne tragove na uglovima."
  },
  VG: {
    code: "VG",
    shortLabel: "Very Good (VG)",
    title: "Very Good — Vrlo dobro",
    factor: 0.7,
    percent: 70,
    tier: "mid",
    description:
      "Uočljivije površinsko šuštanje na tišim delovima i vidljiviji tragovi korišćenja, ali muzika i dalje jasno dominira."
  },
  "G+": {
    code: "G+",
    shortLabel: "Good Plus (G+)",
    title: "Good Plus — Dobro+",
    factor: 0.5,
    percent: 50,
    tier: "mid",
    description:
      "Često slušana ploča sa čujnim šumom i vidljivim ogrebotinama; omot pokazuje izraženo habanje."
  },
  G: {
    code: "G",
    shortLabel: "Good (G)",
    title: "Good — Dobro",
    factor: 0.35,
    percent: 35,
    tier: "low",
    description:
      "Značajan šum i habanje brazdi, ali prolazi bez preskakanja. Omot često ima pocepane ivice ili natpise."
  },
  FP: {
    code: "F/P",
    shortLabel: "Fair / Poor (F/P)",
    title: "Fair / Poor — Loše / Arhivski",
    factor: 0.15,
    percent: 15,
    tier: "low",
    description:
      "Teška oštećenja, preskakanje ili napukline; omot jako oštećen ili nedostaje. Čuva se uglavnom kao arhivski primerak."
  }
};

const CONDITION_ORDER = ["M", "NM", "VG+", "VG", "G+", "G", "FP"];

/**
 * Početni katalog ploča (svi nazivi, godine, izdavači i kat. brojevi su stvarni;
 * basePrice u EUR predstavlja ilustrativnu osnovnu vrednost za demo proračun).
 */
const DEFAULT_RECORDS = [
  {
    id: 1,
    title: "The Dark Side of the Moon",
    artist: "Pink Floyd",
    year: 1973,
    genre: "Rock",
    label: "Harvest — SHVL 804",
    basePrice: 85,
    condition: "VG+",
    note: "Gatefold omot, ilustrativna procena",
    palette: ["#1e293b", "#d98a3c"]
  },
  {
    id: 2,
    title: "Rumours",
    artist: "Fleetwood Mac",
    year: 1977,
    genre: "Rock",
    label: "Warner Bros. — BSK 3010",
    basePrice: 55,
    condition: "NM",
    note: "Teksturirani omot",
    palette: ["#4a3b31", "#cbb59d"]
  },
  {
    id: 3,
    title: "The Rise and Fall of Ziggy Stardust",
    artist: "David Bowie",
    year: 1972,
    genre: "Rock",
    label: "RCA Victor — SF 8287",
    basePrice: 75,
    condition: "VG",
    note: "Klasično britansko izdanje",
    palette: ["#312e81", "#c2410c"]
  },
  {
    id: 4,
    title: "Kind of Blue",
    artist: "Miles Davis",
    year: 1959,
    genre: "Jazz",
    label: "Columbia — CS 8163",
    basePrice: 95,
    condition: "VG+",
    note: "Stereo LP",
    palette: ["#1d4ed8", "#1e293b"]
  },
  {
    id: 5,
    title: "A Love Supreme",
    artist: "John Coltrane",
    year: 1965,
    genre: "Jazz",
    label: "Impulse! — A-77",
    basePrice: 110,
    condition: "M",
    note: "Gatefold izdanje",
    palette: ["#7f1d1d", "#e8b86d"]
  },
  {
    id: 6,
    title: "S' vetrom uz lice",
    artist: "Ekatarina Velika",
    year: 1986,
    genre: "Ex-Yu Rock",
    label: "ZKP RTVL — KD 1382",
    basePrice: 70,
    condition: "VG+",
    note: "Originalno jugoslovensko izdanje",
    palette: ["#1f2937", "#52a37a"]
  },
  {
    id: 7,
    title: "Odbrana i poslednji dani",
    artist: "Idoli",
    year: 1982,
    genre: "Ex-Yu Rock",
    label: "Jugoton — LSY-10011",
    basePrice: 90,
    condition: "VG",
    note: "Kultni album novog talasa",
    palette: ["#713f12", "#f59e0b"]
  },
  {
    id: 8,
    title: "Crna dama",
    artist: "Smak",
    year: 1977,
    genre: "Ex-Yu Rock",
    label: "PGP RTB — LP 55-5307",
    basePrice: 80,
    condition: "G+",
    note: "Trostruki omot (spoljni + gatefold + unutrašnji)",
    palette: ["#18181b", "#b45309"]
  },
  {
    id: 9,
    title: "What's Going On",
    artist: "Marvin Gaye",
    year: 1971,
    genre: "Soul / Funk",
    label: "Tamla — TS 310",
    basePrice: 68,
    condition: "VG+",
    note: "Gatefold omot",
    palette: ["#065f46", "#d97706"]
  },
  {
    id: 10,
    title: "I Never Loved a Man the Way I Love You",
    artist: "Aretha Franklin",
    year: 1967,
    genre: "Soul / Funk",
    label: "Atlantic — SD 8139",
    basePrice: 60,
    condition: "VG",
    note: "Stereo izdanje",
    palette: ["#581c87", "#e8b86d"]
  },
  {
    id: 11,
    title: "Live at the Regal",
    artist: "B.B. King",
    year: 1965,
    genre: "Blues",
    label: "ABC-Paramount — ABCS 509",
    basePrice: 64,
    condition: "G",
    note: "Čuveni koncertni snimak iz 1964.",
    palette: ["#1e3a8a", "#b91c1c"]
  },
  {
    id: 12,
    title: "Trans Europa Express",
    artist: "Kraftwerk",
    year: 1977,
    genre: "Elektronika",
    label: "Kling Klang — 1C 064-82 306",
    basePrice: 72,
    condition: "NM",
    note: "Nemačko stereo izdanje",
    palette: ["#3f3f46", "#dc2626"]
  },
  {
    id: 13,
    title: "Random Access Memories",
    artist: "Daft Punk",
    year: 2013,
    genre: "Elektronika",
    label: "Columbia — 88883716861",
    basePrice: 52,
    condition: "M",
    note: "2×LP, 180 g vinil",
    palette: ["#09090b", "#d4af37"]
  }
];

const GENRE_PALETTES = {
  Rock: ["#292524", "#d97706"],
  "Ex-Yu Rock": ["#1f2937", "#52a37a"],
  Jazz: ["#1e3a8a", "#e8b86d"],
  "Soul / Funk": ["#065f46", "#d98a3c"],
  Blues: ["#172554", "#c2410c"],
  Elektronika: ["#27272a", "#ef4444"]
};

// Stanje aplikacije
let records = loadRecords();
let activeGenre = "ALL";
let searchQuery = "";
let sortBy = "default";
let toastTimer = null;

// Reference na DOM elemente
const dom = {
  heroVinyl: document.getElementById("heroVinyl"),
  heroTonearm: document.getElementById("heroTonearm"),
  toggleSpinBtn: document.getElementById("toggleSpinBtn"),

  kpiCount: document.getElementById("kpiCount"),
  kpiGenreNote: document.getElementById("kpiGenreNote"),
  kpiBaseValue: document.getElementById("kpiBaseValue"),
  kpiCurrentValue: document.getElementById("kpiCurrentValue"),
  kpiDiffText: document.getElementById("kpiDiffText"),
  kpiAvgFactor: document.getElementById("kpiAvgFactor"),
  kpiAllTotal: document.getElementById("kpiAllTotal"),

  genreFilters: document.getElementById("genreFilters"),
  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
  bulkConditionSelect: document.getElementById("bulkConditionSelect"),
  applyBulkBtn: document.getElementById("applyBulkBtn"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  resetCatalogBtn: document.getElementById("resetCatalogBtn"),

  vinylTableBody: document.getElementById("vinylTableBody"),
  footerSummaryLabel: document.getElementById("footerSummaryLabel"),
  footerBaseSum: document.getElementById("footerBaseSum"),
  footerAvgPct: document.getElementById("footerAvgPct"),
  footerCurrentSum: document.getElementById("footerCurrentSum"),
  emptyState: document.getElementById("emptyState"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),

  addRecordForm: document.getElementById("addRecordForm"),
  inputTitle: document.getElementById("inputTitle"),
  inputArtist: document.getElementById("inputArtist"),
  inputYear: document.getElementById("inputYear"),
  inputGenre: document.getElementById("inputGenre"),
  inputLabel: document.getElementById("inputLabel"),
  inputBasePrice: document.getElementById("inputBasePrice"),
  inputCondition: document.getElementById("inputCondition"),
  inputNote: document.getElementById("inputNote"),
  formPreviewFormula: document.getElementById("formPreviewFormula"),

  gradingGuide: document.getElementById("gradingGuide"),
  toast: document.getElementById("toast")
};

/* ======================================================
   GLAVNE FUNKCIJE ZA OBRAČUN VREDNOSTI (Zahtev zadatka)
   ====================================================== */

/**
 * Vraća koeficijent stanja očuvanosti (npr. Mint -> 1.0, VG -> 0.7).
 * @param {string} conditionCode - Oznaka stanja (M, NM, VG+, VG, G+, G, FP)
 * @returns {number}
 */
function dobijKoeficijentStanja(conditionCode) {
  const grade = CONDITION_GRADES[conditionCode];
  return grade ? grade.factor : 0.7;
}

/**
 * Množi osnovnu vrednost ploče sa koeficijentom izabranog stanja očuvanosti.
 * @param {number} osnovnaVrednost - Osnovna vrednost u EUR
 * @param {string} conditionCode - Izabrano stanje očuvanosti
 * @returns {number} Izračunata trenutna vrednost (zaokružena na 2 decimale)
 */
function izracunajVrednostPloce(osnovnaVrednost, conditionCode) {
  const koeficijent = dobijKoeficijentStanja(conditionCode);
  return Math.round(Number(osnovnaVrednost) * koeficijent * 100) / 100;
}

/**
 * Računa ukupnu osnovnu vrednost, trenutnu procenjenu vrednost i prosečan procenat
 * za zadati niz ploča.
 * @param {Array} listaPloca
 * @returns {{baseSum: number, currentSum: number, diff: number, avgPercent: number}}
 */
function izracunajUkupnuVrednostKolekcije(listaPloca) {
  let baseSum = 0;
  let currentSum = 0;

  for (const record of listaPloca) {
    baseSum += Number(record.basePrice) || 0;
    currentSum += izracunajVrednostPloce(record.basePrice, record.condition);
  }

  baseSum = Math.round(baseSum * 100) / 100;
  currentSum = Math.round(currentSum * 100) / 100;
  const diff = Math.round((currentSum - baseSum) * 100) / 100;
  const avgPercent = baseSum > 0 ? Math.round((currentSum / baseSum) * 100) : 0;

  return { baseSum, currentSum, diff, avgPercent };
}

/* =====================================================================
   Pomoćne funkcije za formatiranje i bezbednost (localStorage, XSS)
   ===================================================================== */

const eurFormatter = new Intl.NumberFormat("sr-RS", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatEUR(value) {
  return `${eurFormatter.format(value)} €`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function getInitials(artist) {
  return String(artist || "LP")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] || "")
    .join("")
    .toUpperCase();
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RECORDS.map((r) => ({ ...r }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_RECORDS.map((r) => ({ ...r }));
    return parsed.filter(
      (r) => r && r.title && r.artist && Number(r.basePrice) >= 0 && CONDITION_GRADES[r.condition]
    );
  } catch {
    return DEFAULT_RECORDS.map((r) => ({ ...r }));
  }
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    showToast("Upozorenje: nije moguće sačuvati podatke u localStorage.");
  }
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove("show");
  }, 2600);
}

/* ========================
   Filtriranje i sortiranje
   ======================== */

function getFilteredRecords() {
  const query = searchQuery.trim().toLowerCase();

  const filtered = records.filter((record) => {
    const matchesGenre = activeGenre === "ALL" || record.genre === activeGenre;
    if (!matchesGenre) return false;
    if (!query) return true;

    const haystack = [
      record.title,
      record.artist,
      record.genre,
      record.label,
      record.year,
      record.note
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  return sortRecords(filtered);
}

function sortRecords(list) {
  const copy = [...list];

  switch (sortBy) {
    case "current-desc":
      return copy.sort(
        (a, b) =>
          izracunajVrednostPloce(b.basePrice, b.condition) -
          izracunajVrednostPloce(a.basePrice, a.condition)
      );
    case "current-asc":
      return copy.sort(
        (a, b) =>
          izracunajVrednostPloce(a.basePrice, a.condition) -
          izracunajVrednostPloce(b.basePrice, b.condition)
      );
    case "base-desc":
      return copy.sort((a, b) => b.basePrice - a.basePrice);
    case "year-asc":
      return copy.sort((a, b) => a.year - b.year);
    case "year-desc":
      return copy.sort((a, b) => b.year - a.year);
    case "artist-asc":
      return copy.sort((a, b) => a.artist.localeCompare(b.artist, "sr"));
    case "factor-desc":
      return copy.sort(
        (a, b) => dobijKoeficijentStanja(b.condition) - dobijKoeficijentStanja(a.condition)
      );
    default:
      return copy;
  }
}

/* ========================
   Renderovanje interfejsa
   ======================== */

function renderGenreFilters() {
  const genreCounts = records.reduce((acc, record) => {
    acc[record.genre] = (acc[record.genre] || 0) + 1;
    return acc;
  }, {});

  const genres = Object.keys(genreCounts).sort((a, b) => a.localeCompare(b, "sr"));

  // Ako je obrisan poslednji album iz aktivnog žanra, vrati na Svi
  if (activeGenre !== "ALL" && !genreCounts[activeGenre]) {
    activeGenre = "ALL";
  }

  const buttons = [
    `<button type="button" class="filter-pill ${activeGenre === "ALL" ? "active" : ""}" data-genre="ALL">
      Svi žanrovi <span class="pill-count">${records.length}</span>
    </button>`,
    ...genres.map(
      (genre) => `
      <button type="button" class="filter-pill ${activeGenre === genre ? "active" : ""}" data-genre="${escapeHtml(genre)}">
        ${escapeHtml(genre)} <span class="pill-count">${genreCounts[genre]}</span>
      </button>`
    )
  ];

  dom.genreFilters.innerHTML = buttons.join("");
}

function buildConditionOptions(selectedCode) {
  return CONDITION_ORDER.map((code) => {
    const g = CONDITION_GRADES[code];
    const selected = code === selectedCode ? "selected" : "";
    return `<option value="${code}" ${selected}>${g.shortLabel} — ${g.percent}%</option>`;
  }).join("");
}

function renderTableAndTotals(flashId = null) {
  const filtered = getFilteredRecords();
  const visibleTotals = izracunajUkupnuVrednostKolekcije(filtered);
  const allTotals = izracunajUkupnuVrednostKolekcije(records);

  // KPI kartice
  dom.kpiCount.textContent = `${filtered.length} / ${records.length}`;
  dom.kpiGenreNote.textContent =
    activeGenre === "ALL" ? "Svi žanrovi" : `Filter: ${activeGenre}`;
  dom.kpiBaseValue.textContent = formatEUR(visibleTotals.baseSum);
  dom.kpiCurrentValue.textContent = formatEUR(visibleTotals.currentSum);
  dom.kpiDiffText.textContent = `Umanjenje zbog stanja: ${formatEUR(visibleTotals.diff)}`;
  dom.kpiAvgFactor.textContent = `${visibleTotals.avgPercent}%`;
  dom.kpiAllTotal.textContent = `Cela kolekcija: ${formatEUR(allTotals.currentSum)}`;

  // Prazno stanje
  if (filtered.length === 0) {
    dom.vinylTableBody.innerHTML = "";
    dom.emptyState.classList.remove("hidden");
  } else {
    dom.emptyState.classList.add("hidden");

    const rowsHtml = filtered
      .map((record) => {
        const grade = CONDITION_GRADES[record.condition] || CONDITION_GRADES.VG;
        const currentValue = izracunajVrednostPloce(record.basePrice, record.condition);
        const [colorA, colorB] = record.palette || GENRE_PALETTES[record.genre] || ["#292524", "#d98a3c"];
        const flashClass = flashId === record.id ? "price-flash" : "";

        return `
          <tr data-id="${record.id}">
            <td>
              <div class="album-cell">
                <div class="mini-sleeve" style="background: linear-gradient(135deg, ${escapeHtml(colorA)}, ${escapeHtml(colorB)});" aria-hidden="true">
                  ${escapeHtml(getInitials(record.artist))}
                </div>
                <div class="album-info">
                  <span class="album-title">${escapeHtml(record.title)}</span>
                  <span class="album-artist">${escapeHtml(record.artist)}</span>
                  <span class="album-meta">${escapeHtml(record.label || "Nezavisno izdanje")}${record.note ? ` &bull; ${escapeHtml(record.note)}` : ""}</span>
                </div>
              </div>
            </td>
            <td><span class="genre-badge">${escapeHtml(record.genre)}</span></td>
            <td class="num-col">${escapeHtml(record.year)}</td>
            <td class="num-col">${formatEUR(record.basePrice)}</td>
            <td>
              <select class="condition-select" data-action="change-condition" data-id="${record.id}" aria-label="Stanje očuvanosti za ${escapeHtml(record.title)}">
                ${buildConditionOptions(record.condition)}
              </select>
            </td>
            <td class="num-col">
              <span class="factor-badge factor-${grade.tier}">${grade.percent}%</span>
            </td>
            <td class="num-col current-price ${flashClass}">${formatEUR(currentValue)}</td>
            <td class="action-col">
              <button type="button" class="btn-delete" data-action="delete-record" data-id="${record.id}" title="Obriši ploču" aria-label="Obriši ${escapeHtml(record.title)}">
                &times;
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    dom.vinylTableBody.innerHTML = rowsHtml;
  }

  // Zbirni red u dnu tabele
  const labelWord = filtered.length === 1 ? "ploča" : filtered.length >= 2 && filtered.length <= 4 ? "ploče" : "ploča";
  dom.footerSummaryLabel.textContent = `Ukupno (prikazano: ${filtered.length} ${labelWord})`;
  dom.footerBaseSum.textContent = formatEUR(visibleTotals.baseSum);
  dom.footerAvgPct.textContent = `Prosek: ${visibleTotals.avgPercent}%`;
  dom.footerCurrentSum.textContent = formatEUR(visibleTotals.currentSum);
}

function renderGradingGuide() {
  const cardsHtml = CONDITION_ORDER.map((code) => {
    const grade = CONDITION_GRADES[code];
    return `
      <article class="grade-card">
        <div class="grade-card-top">
          <span class="grade-code">${grade.code}</span>
          <span class="factor-badge factor-${grade.tier}">${grade.percent}%</span>
        </div>
        <h3 class="grade-name">${grade.title}</h3>
        <p class="grade-desc">${grade.description}</p>
      </article>
    `;
  }).join("");

  dom.gradingGuide.innerHTML = cardsHtml;
}

function updateFormPreview() {
  const baseValue = Number(dom.inputBasePrice.value) || 0;
  const conditionCode = dom.inputCondition.value;
  const grade = CONDITION_GRADES[conditionCode] || CONDITION_GRADES.VG;
  const result = izracunajVrednostPloce(baseValue, conditionCode);

  dom.formPreviewFormula.textContent = `${formatEUR(baseValue)} × ${grade.percent}% = ${formatEUR(result)}`;
}

/* ============================
   Događaji (Event Listeners)
   ============================*/

function bindEvents() {
  // Kontrola rotacije vinil ploče u zaglavlju
  dom.toggleSpinBtn.addEventListener("click", () => {
    const isPlaying = dom.heroVinyl.classList.toggle("is-spinning");
    dom.heroTonearm.classList.toggle("is-playing", isPlaying);
    dom.toggleSpinBtn.setAttribute("aria-pressed", String(isPlaying));
    dom.toggleSpinBtn.innerHTML = `<span class="btn-indicator" aria-hidden="true"></span> ${isPlaying ? "Pauziraj ploču" : "Pokreni ploču"}`;
  });

  // Klik na filter žanrova
  dom.genreFilters.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-pill");
    if (!btn) return;
    activeGenre = btn.dataset.genre || "ALL";
    renderGenreFilters();
    renderTableAndTotals();
  });

  // Pretraga i sortiranje
  dom.searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    renderTableAndTotals();
  });

  dom.sortSelect.addEventListener("change", (event) => {
    sortBy = event.target.value;
    renderTableAndTotals();
  });

  // Promena stanja u pojedinačnom redu tabele
  dom.vinylTableBody.addEventListener("change", (event) => {
    const select = event.target.closest('select[data-action="change-condition"]');
    if (!select) return;

    const recordId = Number(select.dataset.id);
    const newCondition = select.value;
    const record = records.find((r) => r.id === recordId);
    if (!record || !CONDITION_GRADES[newCondition]) return;

    record.condition = newCondition;
    saveRecords();
    renderTableAndTotals(recordId);

    const newVal = izracunajVrednostPloce(record.basePrice, newCondition);
    showToast(`${record.title}: ${CONDITION_GRADES[newCondition].shortLabel} → ${formatEUR(newVal)}`);
  });

  // Brisanje reda iz tabele
  dom.vinylTableBody.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest('button[data-action="delete-record"]');
    if (!deleteBtn) return;

    const recordId = Number(deleteBtn.dataset.id);
    const record = records.find((r) => r.id === recordId);
    if (!record) return;

    records = records.filter((r) => r.id !== recordId);
    saveRecords();
    renderGenreFilters();
    renderTableAndTotals();
    showToast(`Obrisana ploča: ${record.title}`);
  });

  // Brza primena izabranog stanja na sve trenutno prikazane ploče
  dom.applyBulkBtn.addEventListener("click", () => {
    const targetCondition = dom.bulkConditionSelect.value;
    const filtered = getFilteredRecords();
    if (filtered.length === 0) return;

    const visibleIds = new Set(filtered.map((r) => r.id));
    records.forEach((record) => {
      if (visibleIds.has(record.id)) {
        record.condition = targetCondition;
      }
    });

    saveRecords();
    renderTableAndTotals();
    const g = CONDITION_GRADES[targetCondition];
    showToast(`Primenjeno ${g.shortLabel} (${g.percent}%) na ${filtered.length} prikazanih ploča.`);
  });

  // Poništavanje filtera
  const resetFilters = () => {
    activeGenre = "ALL";
    searchQuery = "";
    sortBy = "default";
    dom.searchInput.value = "";
    dom.sortSelect.value = "default";
    renderGenreFilters();
    renderTableAndTotals();
  };

  dom.resetFiltersBtn.addEventListener("click", resetFilters);
  dom.emptyResetBtn.addEventListener("click", resetFilters);

  // Vraćanje početnog demo kataloga
  dom.resetCatalogBtn.addEventListener("click", () => {
    records = DEFAULT_RECORDS.map((r) => ({ ...r }));
    saveRecords();
    resetFilters();
    showToast("Vraćen je početni katalog sa 13 gramofonskih ploča.");
  });

  // Živi preračun unutar forme za dodavanje
  dom.inputBasePrice.addEventListener("input", updateFormPreview);
  dom.inputCondition.addEventListener("change", updateFormPreview);

  // Dodavanje nove ploče
  dom.addRecordForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = dom.inputTitle.value.trim();
    const artist = dom.inputArtist.value.trim();
    const year = Number(dom.inputYear.value);
    const genre = dom.inputGenre.value;
    const label = dom.inputLabel.value.trim();
    const basePrice = Number(dom.inputBasePrice.value);
    const condition = dom.inputCondition.value;
    const note = dom.inputNote.value.trim();

    if (!title || !artist || Number.isNaN(basePrice) || basePrice <= 0) {
      showToast("Proverite obavezna polja: album, izvođač i osnovnu vrednost.");
      return;
    }

    const nextId = records.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
    const newRecord = {
      id: nextId,
      title,
      artist,
      year: year >= 1887 && year <= 2026 ? year : 2026,
      genre,
      label: label || "Privatna kolekcija",
      basePrice: Math.round(basePrice * 100) / 100,
      condition,
      note,
      palette: GENRE_PALETTES[genre] || ["#292524", "#d98a3c"]
    };

    records.unshift(newRecord);
    saveRecords();
    activeGenre = "ALL";
    searchQuery = "";
    dom.searchInput.value = "";

    renderGenreFilters();
    renderTableAndTotals(newRecord.id);

    dom.addRecordForm.reset();
    dom.inputYear.value = "1975";
    dom.inputBasePrice.value = "40";
    dom.inputCondition.value = "VG+";
    updateFormPreview();

    showToast(`Dodata ploča: ${artist} — ${title}`);
    document.getElementById("katalog").scrollIntoView({ behavior: "smooth" });
  });
}

/* Pokretanje aplikacije */
function init() {
  renderGradingGuide();
  renderGenreFilters();
  renderTableAndTotals();
  updateFormPreview();
  bindEvents();
}

document.addEventListener("DOMContentLoaded", init);
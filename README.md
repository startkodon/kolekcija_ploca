# Kolekcija i istorijat gramofonskih ploča
## Projekat iz predmeta KWT na PMF-u u Kragujevcu

Digitalni katalog lične kolekcije vinila izrađen pomoću **HTML5**, **CSS3** i **JavaScript-a** (`index.html`, `style.css`, `script.js`), sa filtriranjem po žanrovima, ocenom očuvanosti i automatskim preračunom vrednosti kolekcije uživo.

---

## Funkcionalnosti

- **Animirani prikaz gramofonske ploče** — hero sekcija sa rotirajućim vinilom, ručicom gramofona i dugmetom za pokretanje/pauziranje reprodukcije.
- **KPI kartice uživo** — prikaz broja ploča (prikazano / ukupno), osnovne vrednosti, procenjene trenutne vrednosti, umanjenja zbog stanja, prosečnog koeficijenta očuvanosti i vrednosti cele kolekcije.
- **Filteri po žanrovima** — dinamički generisani filteri sa brojačem ploča za 6 početnih žanrova (`Rock`, `Ex-Yu Rock`, `Jazz`, `Soul / Funk`, `Blues`, `Elektronika`) i opciju `Svi žanrovi`.
- **Pretraga i sortiranje** — pretraga po izvođaču, albumu, žanru, izdavaču, godini ili napomeni, kao i sortiranje po trenutnoj/osnovnoj vrednosti, godini izdanja, izvođaču (A–Ž) i koeficijentu očuvanosti.
- **Interaktivna tabela sa preračunom uživo** — promena stanja očuvanosti u bilo kom redu odmah množi osnovnu vrednost koeficijentom stanja i osvežava zbir u `<tfoot>` redu i KPI karticama.
- **Brza simulacija stanja** — primena izabrane ocene očuvanosti na sve trenutno prikazane ploče jednim klikom, poništavanje filtera i vraćanje početnog demo kataloga.
- **Dodavanje i brisanje ploča** — forma sa validacijom polja (godina `1887–2026`, osnovna vrednost `1–50000 €`), živim pregledom formule (podrazumevano `40,00 € × 85% = 34,00 €`) i `toast` obaveštenjima.
- **Lokalno čuvanje podataka** — sve izmene stanja i dodate ploče čuvaju se u pregledaču pomoću `localStorage` (ključ `vinil_arhiv_28_kolekcija_v1`).
- **Vodič kroz skalu očuvanosti i istorijat** — pregled ocena očuvanosti i hronološka vremenska osa razvoja gramofonskih ploča (1877–2022).
- **Responzivan dizajn** — topla tamna *audiophile / retro-modern vinyl lounge* tema prilagođena za desktop, tablet (`≤ 980px`) i mobilne ekrane (`≤ 640px`).

---

## Struktura projekta

```text
28-kolekcija-ploca/
├── index.html   # Struktura stranice, KPI kartice, tabela, forma, vodič i vremenska osa
├── style.css    # Stilovi, CSS promenljive, animacija gramofona i responzivnost
├── script.js    # Logika kataloga, filteri, preračun uživo i rad sa localStorage
└── README.md    # Dokumentacija projekta
```

---

## Skala očuvanosti i koeficijenti

Oznake prate Goldmine standard koji koristi i Discogs, dok procenti predstavljaju **projektni model obračuna** za ovaj kalkulator (primer iz zadatka: `Mint = 100%`, `VG = 70%`).

| Oznaka | Pun naziv | Koeficijent | Procenat |
| :--- | :--- | :---: | :---: |
| `M` | Mint (M) | `1.0` | **100%** |
| `NM` | Near Mint (NM) | `0.95` | **95%** |
| `VG+` | Very Good Plus (VG+) | `0.85` | **85%** |
| `VG` | Very Good (VG) | `0.7` | **70%** |
| `G+` | Good Plus (G+) | `0.5` | **50%** |
| `G` | Good (G) | `0.35` | **35%** |
| `F/P` (`FP`) | Fair / Poor (F/P) | `0.15` | **15%** |

> **Napomena:** Na realnom tržištu polovnih ploča (npr. prema Discogs / Goldmine vodiču), ocena VG+ okvirno vredi oko 50%, VG oko 25%, a G/G+ oko 10–15% vrednosti Near Mint primerka.

---

## Ključne JavaScript funkcije

Sva logika obračuna nalazi se u `script.js`:

- `dobijKoeficijentStanja(conditionCode)` — vraća numerički koeficijent izabranog stanja (podrazumevano `0.7` ako oznaka nije pronađena).
- `izracunajVrednostPloce(osnovnaVrednost, conditionCode)` — množi osnovnu vrednost koeficijentom i zaokružuje rezultat na dve decimale.
- `izracunajUkupnuVrednostKolekcije(listaPloca)` — vraća ukupnu osnovnu vrednost (`baseSum`), trenutnu procenjenu vrednost (`currentSum`), razliku (`diff`) i prosečan procenat (`avgPercent`).

### Početni demo katalog

Katalog sadrži **13 ploča** (izvođači kao što su Pink Floyd, Fleetwood Mac, David Bowie, Miles Davis, John Coltrane, Ekatarina Velika, Idoli, Smak, Marvin Gaye, Aretha Franklin, B.B. King, Kraftwerk i Daft Punk) sa stvarnim nazivima, godinama, izdavačima i kataloškim brojevima i **ilustrativnim osnovnim cenama** u evrima:

- **Osnovna vrednost:** `976,00 €`
- **Procenjena vrednost sa početnim stanjima:** `772,85 €` (`-203,15 €`)
- **Prosečan koeficijent očuvanosti:** `79%`

---

## Istorijat gramofonskih ploča (pregled vremenske ose)

- **1877** — Edisonov fonograf (rotirajući valjak sa vertikalnim zapisom brazde)
- **1887** — Berlinerov gramofon i ravna ploča (američki patent br. 372,786 od 8. novembra 1887)
- **1948** — Columbia LP (`33⅓ o/min`, mikrobrazda, 12" i 10")
- **1949** — RCA Victor singl (`45 o/min`, 7")
- **1958** — RIAA stereo standard (25. mart 1958, Westrex 45/45 sistem)
- **1982–1983** — Dolazak kompakt-diska (CD — Sony i Philips)
- **2007–2008** — Record Store Day (osmišljen 2007, prvi put održan 19. aprila 2008)
- **2022** — Vinil ponovo prestiže CD po broju prodatih primeraka u SAD (41 milion vinil albuma naspram 33 miliona CD-ova prema RIAA izveštaju za 2022)

---

## Tehnologije

- **HTML5** — semantička struktura i pristupačnost (`aria-*` atributi, `role="status"`, `scope="col"`).
- **CSS3** — CSS custom properties, Flexbox, CSS Grid, `@keyframes` animacija ploče i `@media` upiti.
- **JavaScript (ES6+, `"use strict"`)** — DOM manipulacija, filtriranje/sortiranje, `Intl.NumberFormat("sr-RS")`, `localStorage` i `escapeHtml` zaštita prilikom renderovanja unosa korisnika.
- **Google Fonts** — `Playfair Display`, `Inter` i `JetBrains Mono` (sa sistemskim zamenama ako nema interneta).

---

## Pokretanje lokalno

Projekat ne zahteva server, build korak ni dodatne pakete:

1. Kloniraj repozitorijum ili preuzmi fajlove:
   ```bash
   git clone [https://github.com/](https://github.com/)<startkodon>/28-kolekcija-ploca.git
   ```
2. Proveri da su `index.html`, `style.css` i `script.js` u istom folderu.
3. Dvoklikom otvori **`index.html`** u pregledaču (Chrome, Edge, Firefox).

---

## Objava preko GitHub Pages

1. U repozitorijumu otvori **Settings > Pages**.
2. Pod **Build and deployment > Source** izaberi **Deploy from a branch**, granu `main` i osnovni folder (`/`), pa klikni **Save**.
3. Nakon objave sajt će biti dostupan na adresi oblika `https://<startkodon>.github.io/28-kolekcija-ploca/`.

---

## Izvori i napomena

- Izvori korišćeni za podatke o izdanjima, ocenjivanju i istorijatu: **Discogs** (izdanja i Goldmine vodič), **Library of Congress**, **DPMA** i **RIAA (2022)**.
- Početne osnovne vrednosti u katalogu su ilustrativni demo podaci namenjeni prikazu funkcionalnosti kalkulatora.

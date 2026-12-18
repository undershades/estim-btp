# STATUS.md — ARTMARD BTP Estimator

> **RÈGLE :** Ce fichier doit être mis à jour à chaque changement significatif, en même temps que la documentation technique.
> **ZASADA:** Ten plik należy aktualizować przy każdej większej zmianie, razem z dokumentacją techniczną.

---

## ✅ Zaimplementowane (Implémenté)

### Baza cenowa (Base de prix)
- [x] Tabela artykułów z kategoriami, jednostkami, cenami HT
- [x] Dodawanie / edycja / usuwanie artykułów
- [x] 10 kategorii: Plomberie, Électricité, Peinture, Carrelage, Menuiserie, Maçonnerie, Isolation, Chauffage, Toiture, Main-d'œuvre
- [x] ~140 artykułów z cenami rynkowymi 2025/2026
- [x] Eksport CSV bazy cenowej
- [x] Import CSV (dodaje nowe artykuły)
- [x] Kolorowe odznaki (badge) dla każdej kategorii

### Projekty (Historique des projets)
- [x] Lista wszystkich projektów (karty)
- [x] Tworzenie / otwieranie / duplikowanie / usuwanie projektów
- [x] Aktywny projekt widoczny w nawigacji
- [x] Migracja automatyczna ze starego formatu (pojedynczy projekt)

### Klienci (Gestion clients)
- [x] Lista klientów z pełnymi danymi (nazwa, tel, email, adres, CP, miasto)
- [x] Dodawanie / edycja / usuwanie klientów
- [x] Wybór klienta w formularzu projektu (dropdown jeśli są klienci)

### Kosztorys (Estimation)
- [x] Ręczne dodawanie linii (artykuł + ilość + pomieszczenie + notatka)
- [x] Wyszukiwanie artykułów (combobox z filtrowaniem)
- [x] Domyślna ilość = 1
- [x] Kolumna "Pièce" (pomieszczenie) per linia
- [x] Eksport CSV linii kosztorysu

### Kalkulatka pokojowa (Calculatrice par pièce)
- [x] Obliczanie powierzchni (podłoga, ściany, sufit, obwód)
- [x] 4 typy pomieszczeń: SDB, Cuisine, Chambre, Séjour
- [x] Uwzględnianie drzwi i okien
- [x] Podgląd materiałów + robocizny z cenami
- [x] Dodawanie wyliczonych linii do kosztorysu
- [x] **Zapis stanu per projekt** w `localStorage['pc-{projetId}']`
- [x] Wczytywanie przy zmianie projektu (useEffect + useRef)

### Notatki projektu (Notes projet)
- [x] Panel "NOTES" w Estimation — toggle (▲/▼), stan per projekt (bez useEffect), licznik znaków
- [x] Blok "REMARQUES" w Devis — widoczny gdy `projet.notes` niepuste, kursywa, label DM Mono small-caps
- [x] PDF: blok remarques przed podpisem, `pdfStr()` + `splitTextToSize()` dla długich tekstów
- [x] Tłumaczenia: FR / EN / PL (`est_notes_label`, `est_notes_placeholder`, `devis_remarques`)

### Szablony (Templates de chantier)
- [x] 10 gotowych szablonów: SDB, Chambre, Peinture, Carrelage, Isolation, Électricité, Chauffage, Toiture, Cuisine, Rénovation
- [x] Przycisk "Appliquer" dodaje artykuły do aktywnego zestawu linii

### Warianty (Variantes)
- [x] Pasek zakładek: Principal + dowolna liczba wariantów
- [x] Każdy wariant ma własny niezależny zestaw linii
- [x] Dodawanie / usuwanie wariantów
- [x] Wybór wariantu do wyświetlenia w devis

### Marże (Coefficients / marges)
- [x] Pole "Marge (%)" w informacjach projektu
- [x] Obliczenia: HT → HT z marżą → TVA → TTC
- [x] Marża widoczna jako osobna pozycja w podsumowaniu

### Devis (Oferta)
- [x] Podgląd oferty pogrupowany wg kategorii lub pomieszczenia
- [x] Podsumy per grupa
- [x] Przełącznik: par catégorie / par pièce
- [x] Selektor wariantu do wyświetlenia
- [x] Eksport PDF (jsPDF + autotable)
- [x] Druk (window.print)
- [x] Eksport CSV z podsumowaniem
- [x] Pełne dane klienta (nazwa, adres, tel, email) w nagłówku

### Podpis elektroniczny (Signature électronique)
- [x] Blok podpisów (klient + profesjonalista) z polami na nazwisko i datę
- [x] Strefa graficzna podpisu
- [x] Zapis na projekcie (`projet.signature`)
- [x] Uwzględniony w eksporcie PDF

### Internacjonalizacja (i18n)
- [x] 3 języki: FR / EN / PL
- [x] Wszystkie nowe klucze przetłumaczone (projekty, klienci, szablony, marża, warianty, podpisy)

### Design / CSS (impeccable polish + harden)
- [x] CSS custom properties (`:root`) z tokenami kolorów i focus-ring
- [x] Usunięty banned side-stripe na `.devis-cat-header` (był `border-left: 4px`) → full border + bg tint
- [x] Usunięty dekoracyjny gradient na `.devis-cat-header` (`linear-gradient`)
- [x] Focus rings: `box-shadow: 0 0 0 3px rgba(16,185,129,0.2)` na wszystkich `:focus` (nie tylko border-color)
- [x] Kontrast tekstu: `#888` → `#666` na jasnych powierzchniach (labels, meta, subtitle — WCAG AA ≥4.5:1)
- [x] Kontrast stopki: `.devis-footer` `#ccc` → `#888` (było 1.6:1, krytyczny fail)
- [x] PieceCalculator: paleta indigo (`#818cf8`, `#4f46e5`) → emerald (`#10b981`, `#059669`)
- [x] PieceCalculator: tła zimne niebieskie (`#0f1623`, `#161f35`) → ciepłe ciemne (`#141412`, `#222220`)

### Papier & Encre — redesign globalny (impeccable design)
- [x] Nav shell: ciemny (`#1a1a18`) → krem (`#faf8f4`), separator 1px `#e8e4de`
- [x] Brand w nav: `#10b981` (zielony na ciemnym) → `#1a1a18` (ciemny na kremowym)
- [x] Nav-btn: font-weight 600 → 400, kolor `#888` → `#6b6963`, aktywny `#047857`
- [x] Token `--clr-brand`: `#10b981` → `#059669` (WCAG AA 4.55:1 na białym), `--clr-brand-dk` → `#047857`
- [x] Przycisk główny `.btn`: `#10b981` → `#059669` (WCAG AA fix: było 2.74:1, teraz 4.55:1)
- [x] Nagłówki tabel `.tbl th`: ciemne (`#1a1a18`) → jasne (`#f5f3ee`), border emerald → szary
- [x] Lista projektów: karty (`.proj-grid` / `.proj-card`) → wiersze listy (`.proj-list` / `.proj-row`)
- [x] `sec-title` font-weight 700 → 600
- [x] Wszystkie pozostałe `#10b981` na jasnych powierzchniach → `#059669` (poza PieceCalculator dark panel)

### Koloryzacja (colorize)
- [x] Pastylka marży na kartach projektów: emerald ≥20%, pomarańczowy 10-19%, neutralny <10%
- [x] Aktywna zakładka nav: delikatny zielony tint tła (`rgba(16,185,129,0.09)`)
- [x] Marge w sumarce Estimation: kolor emerald (zysk widoczny na tle kosztów)
- [x] Marge w devis totals box: `devis-total-row--marge` → emerald amount

### Ekstrakcja design system (extract)
- [x] Token `--font-mono: 'DM Mono', monospace` dodany do `:root`
- [x] Klasy utility: `.text-sec`, `.text-brand`, `.tbl-meta`, `.tbl-idx`
- [x] Migracja 16 obiektów inline style do klas CSS (BasePrix ×2, Estimation ×3, Devis ×8, ProjectsList ×2, PieceCalculator ×1)
- [x] **Poprawka buga:** `#818cf8` (indigo) usunięty z sekcji MO PieceCalculator → `#059669` (brand-dk)
- [x] `.mono` zaktualizowane do `var(--font-mono)`

### Optymalizacja (optimize)
- [x] jsPDF lazy-loaded: statyczne importy usunięte → `async exportPDF()` z dynamicznymi importami (osobny chunk Vite)
- [x] `useMemo` na łańcuchu `variantes → rawLignes → lignes → groups` w Devis.jsx
- [x] Preconnect hinty dla Google Fonts w `index.html` (oszczędność 100-200ms TLS na cold start)

### Polish (finalna jakość)
- [x] `aria-label` na wszystkich przyciskach ikonowych (✕, ✏, ✓) w BasePrix, Estimation, ProjectsList
- [x] `.text-brand` utility class — wszystkie `color:'#10b981'` inline zastąpione klasą
- [x] `color:'#444'` na HT+marge label usunięty → dziedziczy `--clr-text`

### Techniczne (harden)
- [x] Wszystkie pola liczbowe: `type="text" inputMode="decimal"` (fix: kropka nie resetuje do 0, można wyczyścić pole z zerem)
- [x] Akceptowanie przecinka jako separatora dziesiętnego
- [x] **Poprawka buga:** totale w Estimation używały `projet.lignes` zamiast `currentLignes` (złe sumy na wariancie)
- [x] **Poprawka buga:** `parseFloat(pu)` bez zamiany przecinka w BasePrix → teraz `String(x).replace(',','.')`
- [x] **Poprawka buga:** wiersz edycji w BasePrix miał tło `#1e1e1c` (ciemne na ciemnym) → `#f0fdf9`
- [x] `@media (prefers-reduced-motion: reduce)` — dezaktywuje animacje dla użytkowników z preferencjami
- [x] Formatowanie liczb: `Intl.NumberFormat('fr-FR')` — separatory tysięcy (12 345,67 €)
- [x] Overflow protection: długie nazwy projektów i devis nie psują layoutu
- [x] Potwierdzenie przy usuwaniu klienta
- [x] Naprawione kolory w tabeli devis (`#aaa` → `#666`) i w totals (`#888` → `#666`)

---

## 🔲 Do zaimplementowania (À implémenter)

### Priorytet wysoki
- [ ] **Suivi chantier** — (celowo pominięte na życzenie użytkownika)
- [ ] Usuwanie linii jednym kliknięciem bezpośrednio w tabeli devis (teraz tylko w estimation)
- [ ] Edycja linii w tabeli estimation (inline edit)
- [ ] Zmiana kolejności linii (drag & drop lub przyciski ↑↓)

### Priorytet średni
- [x] Notatki projektu — panel w Estimation (toggle, textarea, licznik znaków) + blok REMARQUES w Devis + PDF
- [ ] Wyszukiwanie/filtrowanie projektów na liście
- [ ] Archiwizacja projektów (ukryj bez usuwania)
- [ ] Podgląd devis przed wydrukiem w osobnym oknie
- [ ] Drugi typ devis: uproszczony (bez podziału na kategorie)
- [ ] Eksport/import całego projektu jako JSON

### Priorytet niski
- [ ] Własne logo firmy w devis (upload obrazka)
- [ ] Własne dane firmy (nazwa, adres, SIRET) w nagłówku devis
- [ ] Numery stron w PDF
- [ ] Konfigurowalny tekst stopki devis
- [ ] Ciemny motyw (dark mode)
- [ ] Kalkulatka pokojowa: więcej typów pomieszczeń (salon, WC, couloir)
- [ ] Stawki TVA konfigurowalne (nie tylko 5.5 / 10 / 20 %)
- [ ] Historia zmian cen artykułów

---

## 📁 Struktura plików (Structure des fichiers clés)

```
src/
  App.jsx                  ← 4 zakładki, zarządzanie projektami/klientami
  index.css                ← wszystkie style
  components/
    BasePrix.jsx           ← baza cenowa CRUD + CSV
    Estimation.jsx         ← kosztorys + warianty + szablony
    PieceCalculator.jsx    ← kalkulatka pokojowa (zapis per projekt)
    Devis.jsx              ← podgląd oferty + PDF/CSV + podpis
    ProjectsList.jsx       ← lista projektów + zarządzanie klientami
  data/
    basePrix.js            ← katalog artykułów (CATALOG_VERSION = 3)
    templates.js           ← 10 szablonów gotowych
    translations.js        ← FR / EN / PL
    utils.js               ← translatePrix, translateLigne, getCatKey
  hooks/
    useLocalStorage.js     ← hook z obsługą wersji
  context/
    useLang.js             ← kontekst języka
```

---

### Catalogue de matériaux (2026-05-19)
- [x] **9 noms universalisés** : `p_carrelage_sol`, `p_carrelage_mur`, `p_peinture`, `p_peinture_plafond`, `p_baignoire`, `p_receveur_douche`, `p_porte`, `p_fenetre_pvc`, `p_fenetre_triple` — couleurs et dimensions arbitraires supprimées
- [x] **+35 nouveaux matériaux** : Carrelage ×5, Peinture ×3, Menuiserie ×7, Plomberie ×5, Maçonnerie ×4, Isolation ×2, Chauffage ×3, MO ×6
- [x] `CATALOG_VERSION` 3 → 4 (reset automatique du catalogue en cache)
- [x] Traductions FR / EN / PL pour tous les nouveaux articles

---

### Fusion Templates → Calculatrice (2026-05-19)
- [x] **Templates de chantier supprimés** de Estimation.jsx
- [x] **PieceCalculator étendu** : 4 types pièce + 7 types travaux (Peinture, Carrelage, Isolation, Électricité, Chauffage, Toiture, Rénovation) = 11 modes
- [x] **Quantités calculées depuis dimensions réelles** pour tous les 11 modes — plus de quantités génériques fixes
- [x] Traductions FR/EN/PL `piece_group_piece` / `piece_group_travaux`

---

*Ostatnia aktualizacja: 2026-05-19 — universalisation noms + +35 articles + fusion templates↔calculatrice*

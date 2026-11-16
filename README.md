# Sport Management USV – Frontend

Interfața web a aplicației **Sport Management USV** (rezervarea facilităților
sportive ale Universității „Ștefan cel Mare” din Suceava).

Stack: Vite, React 18, TypeScript (strict), React Router, Material UI, Axios,
TanStack Query, ESLint și Prettier.

## Cerințe

- Node.js 20.19+ sau 22.12+ și npm
- Backend-ul [Sport-USV_backend](https://github.com/TeamZet67/Sport-USV_backend)
  pornit pe portul **8000** (`http://localhost:8000`)

## Instalare și pornire

```bash
npm install
cp .env.example .env
npm run dev
```

Aplicația pornește la <http://localhost:5173>.

Variabila `VITE_API_BASE_URL` din `.env` indică adresa API-ului (implicit
`http://localhost:8000/api/v1`).

## Autentificare și rute

| Rută                | Acces        | Conținut                                                 |
| ------------------- | ------------ | -------------------------------------------------------- |
| `/login`            | public       | autentificare cu email și parolă                         |
| `/register`         | public       | creare cont (doar email `@usv.ro` / `@student.usv.ro`)   |
| `/facilities`       | autentificat | catalogul facilităților (doar citire)                    |
| `/admin/facilities` | doar `ADMIN` | gestionarea facilităților (adăugare, editare, ștergere)  |
| `/facilities/:id`   | autentificat | detalii, program și calendarul cu intervale libere       |
| `/bookings`         | autentificat | „Rezervările mele”: status, motivul respingerii, anulare |
| `/admin/bookings`   | doar `ADMIN` | cereri de rezervare: acceptare, respingere, modificare   |

## Funcționalități MVP

- **Calendar:** pe pagina facilității se alege ziua, iar intervalele apar
  verde (liber) sau gri (ocupat / trecut). Dacă ziua nu are locuri, se
  afișează „Nu există intervale libere” și butoane cu următoarele zile
  libere.
- **Rezervare:** la alegerea unui interval apare sumarul (facilitate, dată,
  interval, observații); cererea se trimite cu statusul „În așteptare”.
  Dacă intervalul a fost ocupat între timp, se afișează mesajul din
  backend și intervalele se reîncarcă.
- **Rezervările mele:** lista cu badge de status; rezervările viitoare în
  așteptare sau acceptate se pot anula după confirmare.
- **Administrator:** dashboard cu filtrare după status (implicit „În
  așteptare”), butoane „Acceptă” / „Respinge” (motiv obligatoriu) și
  „Modifică” pentru mutarea rezervării în alt interval liber. Programul
  săptămânal se editează din pagina facilității („Editează programul”).
- **Notificări:** iconița din bara de sus arată numărul de notificări
  necitite (reîmprospătare la 30 de secunde); la click notificarea este
  marcată ca citită.

Token-ul JWT primit la login este păstrat în `localStorage` și trimis la
fiecare cerere în antetul `Authorization: Bearer`. Rutele protejate folosesc
componenta `AuthGuard`: utilizatorii neautentificați sunt trimiși la
`/login` (și readuși pe pagina cerută după autentificare), iar cei fără
rolul necesar la pagina lor principală. La expirarea token-ului sau la un
răspuns **401** utilizatorul este deconectat automat.

Conturi de test: vezi README-ul backend-ului (parola `Parola123!`).

## Scripturi

| Comandă                | Descriere                                     |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | server de dezvoltare cu reîncărcare automată  |
| `npm run build`        | verificare TypeScript și build de producție   |
| `npm run preview`      | servește build-ul de producție local          |
| `npm run lint`         | verificare ESLint                             |
| `npm run format`       | formatare cu Prettier                         |
| `npm run format:check` | verifică formatarea fără a modifica fișierele |

## Stil de cod

Codul urmează Google TypeScript Style Guide, aplicat cu ESLint (flat config,
`typescript-eslint`, `eslint-plugin-react-hooks`) și Prettier:

- doar exporturi cu nume (fără `export default`, cu excepția fișierelor de
  configurare);
- fără `any`, `var` sau `==`;
- camelCase pentru variabile și funcții, PascalCase pentru componente și
  tipuri, UPPER_CASE pentru constante globale;
- JSDoc pentru funcțiile exportate.

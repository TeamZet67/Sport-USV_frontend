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

| Rută                | Acces        | Conținut                                                |
| ------------------- | ------------ | ------------------------------------------------------- |
| `/login`            | public       | autentificare cu email și parolă                        |
| `/register`         | public       | creare cont (doar email `@usv.ro` / `@student.usv.ro`)  |
| `/facilities`       | autentificat | catalogul facilităților (doar citire)                   |
| `/admin/facilities` | doar `ADMIN` | gestionarea facilităților (adăugare, editare, ștergere) |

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

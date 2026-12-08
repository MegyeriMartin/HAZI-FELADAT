# HOMEPROJECT felhasználókezelés

## Indítás

1. Másold a `.env.example` fájlt `.env` néven, és állítsd be az adatbázis- és titkos kulcsokat.
2. Új adatbázishoz futtasd a `sql/auth-schema.sql` fájlt. Meglévő webshop-adatbázis esetén előbb importáld a mentést a `homeproject` adatbázisba, majd egyszer futtasd a `sql/auth-migration.sql` migrációt. A migráció a korábbi sima szöveges jelszavakat érvényteleníti; az érintett felhasználóknak új jelszó szükséges.
3. A backend mappában futtasd: `npm install`, majd `npm start`.
4. A frontend a `VITE_API_URL` értékével választható backend URL-t; alapértelmezésben `http://localhost:3000`.

## Végpontok

- `POST /api/auth/reg` – regisztráció (`name` opcionális, `email`, `password`)
- `POST /api/auth/login` – access tokent és felhasználói adatokat ad vissza; refresh token HttpOnly cookie-ba kerül
- `POST /api/auth/refresh-token` – frissíti a tokeneket
- `POST /api/auth/logout` – visszavonja a refresh tokent és törli a cookie-t
- `GET /api/users/profil` – bejelentkezést igénylő profil

A védett kérések az access tokent `Authorization: Bearer ...` fejlécben küldik. A hibaválaszok formátuma `{ "message": "..." }`.

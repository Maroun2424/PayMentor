# PayMentor

Plateforme de mise en relation freelances et entreprises (inspiree de Malte).

## Prerequis

- Node.js 18+
- MongoDB local (ex: mongodb://127.0.0.1:27017/paymentor)

## Configuration backend

Creer `backend/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/paymentor
JWT_SECRET=dev_secret_change_later
PORT=3000
```

## Installation

Depuis la racine:

```
npm install
cd backend
npm install
cd ../frontend
npm install
```

## Lancement

Depuis la racine (frontend + backend):

```
npm run dev
```

Le frontend utilise un proxy Vite vers l'API (base URL `/api`).

Ou separement:

```
cd backend
npm run dev
```

```
cd frontend
npm run dev
```

## Parcours de test

1. Register COMPANY
2. Login
3. Create mission
4. List missions
5. Appel API externe:
   - GET http://localhost:3000/external/rates?base=EUR

## Seed demo

```
cd backend
npm run seed
```

Comptes de demo (mot de passe: `demo123`)
- company1 / company2
- freelance1 / freelance2 / freelance3

## Temps reel (Socket.io)

- Les entreprises reçoivent un event `application:new` quand un freelance postule.
- La room est `company:<companyId>`.

## Docker

```
docker build -t paymentor .
docker run -p 3000:3000 --env-file backend/.env paymentor
```

## CI (GitLab)

Pipeline minimal: install + build/lint frontend.

## HTTPS

En production, utiliser un reverse proxy (Nginx/Traefik) avec certificats
(Let's Encrypt) pour terminer TLS. Garder le backend en HTTP en interne.

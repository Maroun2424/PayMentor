# API – PayMentor

Ce fichier décrit toutes les routes que le backend fournit
Le frontend doit utiliser uniquement ces routes

Base URL: http://localhost:3000

## Authentification

### POST /auth/register
Créer un utilisateur.

Body :
{
  "username": "neo",
  "password": "password",
  "role": "COMPANY"
}

Réponse :
{
  "message": "registered"
}


### POST /auth/login
Se connecter.

Body :
{
  "username": "neo",
  "password": "password"
}

Réponse :
{
  "token": "JWT_TOKEN"
}


### GET /me
Récupérer l’utilisateur connecté.

Headers :
Authorization: Bearer JWT_TOKEN

Réponse :
{
  "id": "userId",
  "username": "neo",
  "role": "COMPANY"
}


## Missions

### GET /missions
Voir toutes les missions (public).

Réponse :
[
  {
    "_id": "missionId",
    "title": "Site vitrine",
    "budget": 500,
    "status": "OPEN"
  }
]


### POST /missions
Créer une mission (COMPANY seulement).

Headers :
Authorization: Bearer JWT_TOKEN

Body :
{
  "title": "Site vitrine",
  "description": "Créer un site simple",
  "budget": 500
}

Réponse :
{
  "_id": "missionId",
  "title": "Site vitrine",
  "budget": 500,
  "status": "OPEN"
}


### GET /missions/:id
Voir le détail d’une mission.

Réponse :
{
  "_id": "missionId",
  "title": "Site vitrine",
  "description": "Créer un site simple",
  "budget": 500,
  "status": "OPEN"
}


## Candidatures

### POST /missions/:id/apply
Postuler à une mission (FREELANCE seulement).

Headers :
Authorization: Bearer JWT_TOKEN

Body :
{
  "coverLetter": "Je suis motivé"
}

Réponse :
{
  "message": "applied"
}


### GET /missions/:id/applications
Voir les candidatures d’une mission (COMPANY seulement).

Headers :
Authorization: Bearer JWT_TOKEN

Réponse :
[
  {
    "_id": "applicationId",
    "freelanceId": "userId",
    "status": "PENDING"
  }
]

### PATCH /applications/:id/accept
Accepter une candidature (COMPANY seulement).

Headers :
Authorization: Bearer JWT_TOKEN

Réponse :
{
  "message": "accepted"
}


## Paiement

### POST /payments/create-intent
Créer un paiement pour une mission.

Headers :
Authorization: Bearer JWT_TOKEN

Body :
{
  "missionId": "missionId",
  "amount": 500
}

Réponse :
{
  "clientSecret": "stripe_secret",
  "paymentId": "paymentId"
}

## Règles

- Les routes protégées nécessitent un token
- Le token est envoyé dans le header Authorization
- Rôles possibles : COMPANY, FREELANCE

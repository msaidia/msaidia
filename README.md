# SecureDrop (type Wormhole) — transfert de fichiers chiffré E2E

Application web complète de transfert temporaire de fichiers avec **architecture zero-knowledge** :

- chiffrement local dans le navigateur (Web Crypto API)
- clé générée côté client
- clé **jamais** envoyée au serveur
- clé transportée dans le fragment URL (`#...`)
- serveur stocke uniquement des chunks chiffrés

## Fonctionnalités

- Drag & drop multi-fichiers
- Lien de partage généré immédiatement après création du transfert
- Upload par chunks
- Download par chunks possible pendant l'upload
- Barre de progression upload/download
- Copie du lien en un clic
- QR code de partage
- Rétention 24h + purge automatique
- Suppression manuelle d'un transfert
- Limitation de taille fichier
- Rate limiting API + logs HTTP
- Mode sombre

## Stack

- **Frontend**: Vanilla JS, Web Crypto API, Fetch, Streams-like chunk workflow
- **Backend**: Node.js + Express
- **DB**: SQLite (metadata uniquement)
- **Stockage**: fichiers chiffrés sur disque (`data/uploads`)

## Architecture sécurité

1. Le client génère une clé AES-256 (Web Crypto).
2. Chaque chunk est chiffré localement en AES-GCM.
3. Le payload uploadé contient `IV + ciphertext`.
4. Le serveur ne voit jamais la clé.
5. Le lien partagé est de la forme:
   - `https://example.com/download/<transferId>#<key>`
6. Au téléchargement, le navigateur lit la clé depuis `location.hash`, récupère les chunks chiffrés, puis déchiffre localement.

## Installation

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

## Variables d'environnement

- `PORT` (défaut: `3000`)
- `RETENTION_HOURS` (défaut: `24`)
- `MAX_FILE_SIZE` en octets (défaut: `2147483648`, soit 2GB)

## API REST

- `POST /api/transfers` : crée un transfert
- `PUT /api/transfers/:id/chunks?fileIndex=&chunkIndex=` : upload d'un chunk chiffré
- `POST /api/transfers/:id/complete` : marque upload terminé
- `GET /api/transfers/:id/manifest` : metadata de transfert
- `GET /api/transfers/:id/chunks?fileIndex=&chunkIndex=` : récupère chunk (attente courte si pas encore uploadé)
- `DELETE /api/transfers/:id` : suppression manuelle
- `GET /api/transfers/:id/qr?url=...` : QR code PNG du lien

## Tests

```bash
npm test
```

## Déploiement

- Fonctionne en local ou serveur Linux standard.
- Prévoir un volume persistant pour `data/metadata.sqlite` et `data/uploads`.
- Placer un reverse proxy (Nginx/Caddy) devant Node pour TLS.

## Notes production

- Le schéma actuel est prêt pour un usage réel basique.
- Pour forte charge: ajouter stockage objet, quotas, nettoyage distribué, observabilité et protection anti-abus plus avancée.

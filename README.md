# File sharing app (style Wormhole)

Application web complète pour partager des fichiers via un lien unique et un QR code.

## Fonctionnalités

- Upload de fichier (drag and drop peut être ajouté facilement)
- Génération d'un lien de téléchargement
- Génération instantanée d'un QR code
- Interface web moderne et responsive

## Installation

```bash
npm install
npm start
```

Puis ouvrir:

- http://localhost:3000

## Variables d'environnement

- `PORT` (optionnel): port du serveur (par défaut `3000`)
- `BASE_URL` (optionnel): URL publique utilisée dans le lien et le QR code (ex: `https://votre-domaine.com`)
- `MAX_FILE_SIZE_BYTES` (optionnel): limite max des uploads en octets (par défaut 1 GB)

## API

### `POST /api/upload`

- FormData avec champ `file`
- Réponse: `downloadUrl`, `qrCodeDataUrl`, métadonnées

### `GET /api/file/:id/download`

- Télécharge le fichier lié à l'identifiant

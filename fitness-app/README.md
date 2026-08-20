# FitTrack

Application de suivi fitness et nutrition multi-comptes : chaque utilisateur crée son profil, reçoit
un programme nutrition + sport généré automatiquement, puis garde un suivi privé (séances, pesées,
photos, alimentation). Voir [ARCHITECTURE.md](./ARCHITECTURE.md) pour le schéma de données et les
choix de conception.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma 7 · Recharts

## Prérequis

- Node.js 22+
- PostgreSQL 14+ en local (ou accessible via une URL de connexion)

## Installation

```bash
npm install
cp .env.example .env
```

Édite `.env` :

- `DATABASE_URL` : connexion vers ta base Postgres.
- `UPLOADS_DIR` : dossier où sont stockées les photos de progression (créé automatiquement).
- `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` (optionnel) : active le scan photo de repas
  (Fonctionnalité 6, bonus). Sans clé, le reste de l'app fonctionne normalement et
  `/nutrition/scan` affiche un message "non configuré" au lieu de planter.

Puis crée le schéma et les données de départ (catalogue d'exercices) :

```bash
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000). Le **premier compte créé** via `/signup`
devient automatiquement administrateur (voir "Multi-comptes" dans ARCHITECTURE.md) ; tous les
comptes suivants sont des utilisateurs normaux.

## Déploiement (Vercel)

Pour un lien accessible depuis n'importe quel téléphone (pas seulement en local) :

1. Sur [vercel.com](https://vercel.com), importer le repo GitHub. **Root Directory : `fitness-app`**
   (l'app n'est pas à la racine du repo).
2. Onglet **Storage** du projet → créer une base **Postgres** (ex. intégration Neon) : ça configure
   automatiquement une variable de connexion. Vérifie qu'une variable nommée exactement `DATABASE_URL`
   existe dans Settings → Environment Variables (renomme-la si l'intégration en a créé une autre).
3. Onglet **Storage** → créer un store **Blob** : ça ajoute automatiquement `BLOB_READ_WRITE_TOKEN`,
   nécessaire car le stockage local sur disque ne fonctionne pas sur une plateforme serverless (voir
   ARCHITECTURE.md § "Photo storage").
4. (Optionnel) ajouter `ANTHROPIC_API_KEY` pour activer le scan photo de repas.
5. Une fois `DATABASE_URL` connu, lancer une fois depuis ta machine (pas besoin de le refaire à
   chaque déploiement) :
   ```bash
   DATABASE_URL="<valeur copiée depuis Vercel>" npx prisma migrate deploy
   DATABASE_URL="<valeur copiée depuis Vercel>" npx prisma db seed
   ```
6. Redéployer si besoin (Vercel redéploie automatiquement à chaque push sur la branche configurée).

## Scripts

- `npm run dev` — serveur de développement
- `npm run build` / `npm run start` — build et démarrage en production
- `npm run lint` — ESLint
- `npx prisma studio` — explorateur de base de données
- `npx prisma migrate dev --name <nom>` — nouvelle migration (nécessite un terminal interactif ;
  en environnement non-interactif, utilise `npx prisma migrate diff --from-config-datasource
  --to-schema ./prisma/schema.prisma --script` pour générer le SQL puis `npx prisma migrate deploy`)

## État des fonctionnalités

Toutes les fonctionnalités du brief sont implémentées, dans l'ordre de priorité demandé :

1. Comptes + profil (onboarding) + génération de programme nutrition/sport — `/onboarding`, `/programs`
2. Suivi des séances (avec graphique de progression de charge) + pesées — `/workouts`, `/progress/weight`
3. Mur de photos de progression (privé, comparateur avant/après) — `/progress/photos`
4. Suivi alimentaire manuel — `/nutrition`
5. Scan photo de repas via l'API Claude (bonus) — `/nutrition/scan`

Le compte admin dispose d'une vue `/admin` listant les programmes générés de chaque compte (jamais
les données de suivi privées) avec possibilité d'ajuster les objectifs nutrition ou de régénérer un
programme.

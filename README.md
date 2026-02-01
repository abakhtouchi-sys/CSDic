# Multilingual Dictionary

A full-stack multilingual dictionary application supporting English, French, and Arabic terminology.

## Features

- 🌍 **Trilingual Support**: English, French, and Arabic
- 🔍 **Advanced Search**: Full-text search across all languages
- 📚 **Browse by Letter**: Alphabet navigation for each language
- 📁 **Appendixes**: Organize terms into categories
- 🔗 **Term Relations**: See also, compare to, synonyms, topics
- 📱 **Responsive Design**: Works on desktop and mobile
- ⚡ **Fast**: SQLite with FTS5 for instant search

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide Icons
- Axios

### Backend
- Node.js + Express
- SQLite with better-sqlite3
- Full-text search (FTS5)

## Architecture Overview

A short, high-level view of the project and how the pieces interact:

```
Frontend (Vite + React TS)
	- src/ (components, pages, services/api.ts)
				|
				| HTTP (/api)
				v
Backend (server/) - Express (server/index.js)
	- server/database/db.js  -> SQLite (server/database/dictionary.sqlite)

Optional/API service (api/) - Express + mysql2
	- api/src/server.js and api/src/routes/* (alternative MySQL-backed API)
```

- **Frontend**: `src/` — React + TypeScript app built with Vite. API client is `src/services/api.ts` (base `/api`).
- **Primary backend**: `server/` — lightweight Express server using `better-sqlite3` (local DB file at `server/database/dictionary.sqlite`).
- **Alternate API**: `api/` — separate Express service intended for MySQL usage (see `api/src/server.js`).
- **Uploads & Data**: `uploads/` and `public/` contain static assets, import/export JSON and SQL schema.

Quick dev commands

```bash
# Install root deps
npm install

# Install server deps and init DB
cd server
npm install
npm run db:init
npm run db:seed   # optional
cd ..

# Run frontend + backend concurrently
npm run dev:all
```

If you want, I can also add a small `ARCHITECTURE.md` or generate a simple SVG diagram.

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..

# Initialize database
npm run db:init

# Seed with sample data (optional)
npm run db:seed
```

### Development

```bash
# Run both frontend and backend
npm run dev:all

# Or run separately:
npm run server:dev  # Backend on http://localhost:3000
npm run dev         # Frontend on http://localhost:5173
```

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
multilingual-dictionary/
├── src/                    # Frontend source
│   ├── components/         # React components
│   │   ├── common/        # Reusable UI components
│   │   ├── search/        # Search components
│   │   ├── browse/        # Browse components
│   │   ├── term/          # Term display components
│   │   └── layout/        # Layout components
│   ├── context/           # React context providers
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   ├── services/          # API services
│   ├── types/             # TypeScript types
│   └── utils/             # Utility functions
├── server/                 # Backend source
│   ├── database/          # SQLite database
│   ├── routes/            # API routes
│   ├── scripts/           # Database scripts
│   └── index.js           # Server entry point
├── public/                 # Static assets
└── dist/                   # Production build
```

## API Endpoints

### Terms
- `GET /api/terms` - List terms with pagination/filtering
- `GET /api/terms/search/advanced` - Advanced multi-criteria search
- `GET /api/terms/:id` - Get single term with relations
- `POST /api/terms` - Create term
- `PUT /api/terms/:id` - Update term
- `DELETE /api/terms/:id` - Delete term
- `GET /api/terms/autocomplete` - Search suggestions

### Browse
- `GET /api/terms/browse` - Letter counts for browsing

### Appendixes
- `GET /api/appendixes` - List all appendixes
- `GET /api/appendixes/:id` - Get appendix with terms
- `GET /api/appendixes/:id/browse` - Letter counts for a specific appendix

### Attachments
- `GET /api/attachments?termId=X` - List attachments for a term
- `POST /api/attachments` - Create attachment
- `DELETE /api/attachments/:id` - Delete attachment

### Relationships
- `GET /api/relationships/seealso?termId=X` - Get 'see also' for a term
- `POST /api/relationships/seealso` - Add 'see also'
- `GET /api/relationships/compareto?termId=X` - Get 'compare to' for a term
- `GET /api/relationships/supertopicof?termId=X&asSuper=true` - Get topics relation

### Import/Export
- `POST /api/import/json` - Import from JSON
- `GET /api/import/stats` - Database statistics

## Configuration

Environment variables (create `.env` file):

```env
# Frontend
VITE_API_URL=http://localhost:3000/api

# Backend
PORT=3000
NODE_ENV=development
DB_PATH=./server/database/dictionary.db
```

## Database Schema

### TERM
Main terms table with trilingual support.

### APPENDIX
Category/section organization.

### TERMREL
Relationships between terms (see also, compare, topics).

### ATTACHED
File attachments for terms.

## License

MIT

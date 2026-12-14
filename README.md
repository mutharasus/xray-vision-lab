# X-Ray Vision Lab

An interactive, kid-friendly web app where young explorers turn raw, invisible NASA Chandra X-ray Observatory telescope data into full-color space images right in the browser.

Adapted from the Science Buddies project [*"X-Ray Vision: Seeing Into Space"*](https://www.sciencebuddies.org/science-fair-projects/project-ideas/Astro_p036/astronomy/x-ray-vision-seeing-into-space) by Ben Finio, PhD, using real 3-band FITS data from [NASA's Chandra OpenFITS archive](https://chandra.harvard.edu/photo/openFITS/).

## Features

- **Raw-Start Guided Missions**: Every cosmic target begins as dark, raw grayscale X-ray data. Kids step through turning on energy bands, adjusting Levels (Black Point, Gamma, White Point) with live histograms, smoothing photon noise, applying False Color, and taking a short discovery quiz to unlock the target on the Mission Hub.
- **Free Play Workbench**: Real-time HTML5 Canvas processing for Low, Medium, and High energy X-ray bands with custom color palettes, opacity, blend modes, smoothing, scientific hotspots, and PNG export.
- **Compare with NASA**: Interactive split-slider and side-by-side comparison against the official NASA/Chandra release image.
- **Cosmic Gallery & Remixing**: Save creations with a title, hypothesis, and observations to PostgreSQL, like other explorers' work, and remix any saved creation's exact band settings.
- **EM Spectrum Explorer**: Interactive walkthrough of the electromagnetic spectrum showing why X-rays reveal superheated gas, supernova shockwaves, and black hole jets invisible to human eyes.
- **Animated Promo Video** (`artifacts/xray-vision-video`): A 30-second 16:9 animated showcase built with React, Framer Motion, and GSAP.

## Cosmic Targets Included

All cosmic targets use real NASA Chandra X-ray Observatory observations (3-band X-ray FITS or multiwavelength Infrared + Optical + X-ray layers) converted to 512x512 grayscale PNGs alongside the official NASA reference images:

| Target | Category | Distance | Official Credit |
| --- | --- | --- | --- |
| **Cassiopeia A** | Supernova Remnant | 11,000 light-years | `NASA/CXC/SAO/D.Patnaude et al.` |
| **Orion Nebula** | Star-Forming Nebula | 1,350 light-years | `NASA/CXC/PSU/E.Feigelson & K.Getman et al.` |
| **Centaurus A** | Active Galaxy | 12 million light-years | `NASA/CXC/CfA/R.Kraft et al.` |
| **Tarantula Nebula** | Giant Star Nursery | 160,000 light-years | `NASA/CXC/PSU/L.Townsley et al.` |
| **Cosmic Hand (MSH 15-52)** | Pulsar Wind Nebula | 17,000 light-years | `NASA/CXC/SAO/P.Slane et al.` |
| **Christmas Tree Cluster (NGC 2264)** | Star Cluster | 2,500 light-years | `X-ray: NASA/CXC/SAO; Optical: T.A. Rector & B.A. Wolpa (NOIRLab/NSF/AURA); Infrared: 2MASS/IPAC/CalTech/UMass` |

## Running Locally

### Prerequisites

- **Node.js** 20+ (Node 24 recommended)
- **pnpm** 10+ (`corepack enable && corepack prepare pnpm@latest --activate` or `npm install -g pnpm`)
- **PostgreSQL** 15+ (installed locally or via Docker)

### 1. Clone and install dependencies

```bash
git clone https://github.com/mutharasus/xray-vision-lab.git
cd xray-vision-lab
pnpm install
```

### 2. Start PostgreSQL

**Option A — Using Docker (fastest):**

```bash
docker run --name xray-vision-pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=xray_vision_lab \
  -p 5432:5432 \
  -d postgres:16
```

**Option B — Using a local PostgreSQL installation:**

```bash
createdb xray_vision_lab
```

### 3. Configure `DATABASE_URL` and push the database schema

Copy `.env.example` or export `DATABASE_URL` in your shell:

```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/xray_vision_lab"
pnpm --filter @workspace/db run push
```

This creates the `creations` and `mission_progress` tables in PostgreSQL.

### 4. Start the API server

In **Terminal 1**:

```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/xray_vision_lab"
pnpm --filter @workspace/api-server run dev
```

The Express API server builds and listens on `http://localhost:8080` by default (override with `PORT=...`).

### 5. Start the web app

In **Terminal 2**:

```bash
pnpm --filter @workspace/xray-vision run dev
```

Vite starts on `http://localhost:5173` and automatically proxies `/api/*` requests to `http://localhost:8080` (override with `PORT=...`, `BASE_PATH=...`, or `API_PROXY_TARGET=...`).

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### Optional: Preview the animated promo video

```bash
PORT=5174 BASE_PATH=/ pnpm --filter @workspace/xray-vision-video run dev
```

Open `http://localhost:5174` in your browser.

## Project Structure

```text
.
├── artifacts/
│   ├── api-server/          # Express 5 + Drizzle REST API (/api/targets, /api/creations, /api/stats)
│   ├── xray-vision/         # React + Vite + Tailwind + HTML5 Canvas X-Ray Vision Lab app
│   │   └── public/data/     # Real NASA Chandra 3-band PNGs & official reference JPEGs
│   └── xray-vision-video/   # 30-second animated promo film (React + Framer Motion + GSAP)
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 contract + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks & typed fetch client
│   ├── api-zod/             # Generated Zod schemas for request/response validation
│   └── db/                  # PostgreSQL connection & Drizzle ORM schema
├── package.json
└── pnpm-workspace.yaml
```

## Useful Commands

```bash
# Typecheck the entire monorepo (libs + API + web app)
pnpm run typecheck

# Push Drizzle schema changes to PostgreSQL
DATABASE_URL=... pnpm --filter @workspace/db run push

# Regenerate typed React Query hooks & Zod schemas after editing lib/api-spec/openapi.yaml
pnpm --filter @workspace/api-spec run codegen

# Production build of the API server and web app
pnpm --filter @workspace/api-server run build
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/xray-vision run build
```

## Attribution & Credits

- **X-Ray Telescope Data & Official Imagery**: Courtesy of [NASA's Chandra X-ray Observatory OpenFITS Archive](https://chandra.harvard.edu/photo/openFITS/) (`NASA/CXC/SAO`) and used in accordance with the [Chandra Image Use Policy](https://chandra.harvard.edu/photo/image_use.html).
- **Educational Project Inspiration**: Adapted from [Science Buddies — *"X-Ray Vision: Seeing Into Space"*](https://www.sciencebuddies.org/science-fair-projects/project-ideas/Astro_p036/astronomy/x-ray-vision-seeing-into-space) by Ben Finio, PhD.
- **Non-Endorsement Notice**: This project is an independent open-source educational app and is not affiliated with or endorsed by NASA, the Chandra X-ray Center (CXC), the Smithsonian Astrophysical Observatory (SAO), or Science Buddies.

## License

Source code is licensed under the [MIT License](LICENSE). NASA/CXC/SAO X-ray data and reference images remain under the [Chandra Image Use Policy](https://chandra.harvard.edu/photo/image_use.html).

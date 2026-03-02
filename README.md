# PawConnect

A web platform connecting stray dogs with an NGO for rescue, adoption, donations, and surrender.

Built by: **Nandana P.R., Shankar Unnikrishnan, Karan Reju, Visaldev Anilkumar**
Guide: Saniya P M, Dept of CSE, Toc H Institute of Science & Technology

---

## Tech Stack

| Layer       | Technology                                  |
| ----------- | ------------------------------------------- |
| Frontend    | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend     | Express.js, TypeScript                      |
| Database    | PostgreSQL (local or Neon)                  |
| ORM         | Prisma                                      |
| Auth        | JWT + bcrypt (roles: USER / ADMIN)          |
| Uploads     | Cloudinary (client-side unsigned upload)    |
| Payments    | Razorpay (test mode)                        |
| Email       | Nodemailer + Gmail SMTP                     |
| Rich Text   | TipTap-style editor                         |
| Validation  | Zod                                         |

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** (local) OR a **Neon** account (free serverless PostgreSQL)
- **Cloudinary** account (free) — for image uploads
- (Optional) **Razorpay** test account — for donations
- (Optional) **Gmail App Password** — for email notifications
- (Optional) **Mapbox** access token — for map-based location picker

---

## Quick Start (Automated)

```bash
git clone <repo-url> pawconnect
cd pawconnect
bash setup.sh
```

The interactive setup script will:
1. Ask for your database connection (local PostgreSQL / Neon / custom)
2. Set up Cloudinary (creates unsigned upload preset automatically)
3. Ask for optional Razorpay, SMTP, and Mapbox credentials
4. Write all `.env` files
5. Install dependencies
6. Run database migrations and seed sample data

After setup, start the app:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:3000)
cd client
npm run dev
```

---

## Manual Setup (Step by Step)

### 1. Clone and install dependencies

```bash
git clone <repo-url> pawconnect
cd pawconnect

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment variables

#### Server (`server/.env`)

Create `server/.env`:

```env
# Database (pick one)
# Local PostgreSQL:
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/pawconnect"
# Neon (add ?sslmode=require):
# DATABASE_URL="postgresql://user:pass@ep-xxx.region.aws.neon.tech/pawconnect?sslmode=require"

# Auth
JWT_SECRET="any-long-random-string-here"
PORT=5000

# Razorpay (optional — get from https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""

# Email (optional — Gmail SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER=""
SMTP_PASS=""
EMAIL_FROM="PawConnect <noreply@pawconnect.org>"

# Cloudinary (optional — only needed for server-side image deletion)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

#### Client (`client/.env.local`)

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=pawconnect_unsigned
NEXT_PUBLIC_MAPBOX_TOKEN=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

### 3. Set up Cloudinary upload preset

You need an **unsigned upload preset** for client-side uploads:

**Option A — Via API (one command):**
```bash
curl -X POST "https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/upload_presets" \
  -u "YOUR_API_KEY:YOUR_API_SECRET" \
  -d "name=pawconnect_unsigned&unsigned=true&folder=pawconnect"
```

**Option B — Via Cloudinary Dashboard:**
1. Go to **Settings → Upload → Upload presets**
2. Click **Add upload preset**
3. Name: `pawconnect_unsigned`
4. Signing Mode: **Unsigned**
5. Folder: `pawconnect`
6. Save

### 4. Set up the database

```bash
cd server

# Create database (local PostgreSQL only)
createdb pawconnect

# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed sample data (admin user, test user, sample animals, sample story)
npm run seed
```

### 5. Start the app

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Default Login Credentials

| Role  | Email                  | Password  |
| ----- | ---------------------- | --------- |
| Admin | admin@pawconnect.org   | admin123  |
| User  | user@example.com       | user123   |

---

## Project Structure

```
pawconnect/
├── client/                  # Next.js frontend
│   ├── src/
│   │   ├── app/             # Pages (App Router)
│   │   ├── components/      # UI, layout, cards, forms
│   │   ├── context/         # AuthContext
│   │   ├── lib/             # Axios API instance
│   │   └── types/           # TypeScript interfaces
│   └── .env.local           # Frontend env vars
│
├── server/                  # Express backend
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema (7 tables)
│   │   └── seed.ts          # Sample data
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # auth, validate, errorHandler
│   │   ├── routes/          # API routes
│   │   ├── validators/      # Zod schemas
│   │   ├── utils/           # Token, caseId generator
│   │   └── config/          # env, email config
│   └── .env                 # Server env vars
│
├── setup.sh                 # Automated setup script
└── README.md
```

---

## Available Scripts

### Server (`cd server`)

| Command              | Description                    |
| -------------------- | ------------------------------ |
| `npm run dev`        | Start dev server (port 5000)   |
| `npm run build`      | Compile TypeScript             |
| `npm run seed`       | Seed database with sample data |
| `npx prisma studio`  | Open database GUI              |
| `npx prisma migrate dev --name <name>` | Create new migration |

### Client (`cd client`)

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start dev server (port 3000)   |
| `npm run build`   | Production build               |
| `npm run start`   | Start production server        |
| `npm run lint`    | Run ESLint                     |

---

## Using Neon (Serverless PostgreSQL)

1. Create a free account at [neon.tech](https://neon.tech)
2. Create a new project and database
3. Copy the connection string from the dashboard
4. Add `?sslmode=require` to the end if not already present
5. Use it as `DATABASE_URL` in `server/.env`

```env
DATABASE_URL="postgresql://user:pass@ep-cool-name-123.us-east-2.aws.neon.tech/pawconnect?sslmode=require"
```

Then run migrations as normal:
```bash
cd server
npx prisma migrate dev --name init
npm run seed
```

---

## Features

**Public Users:**
- Report stray dogs (with photo upload and location)
- Track report status by case ID (PAW-YYYY-NNNNN)
- Browse and adopt available animals
- Surrender a dog with owner details
- Donate via Razorpay
- Read rescue stories

**Admin Dashboard:**
- View statistics (reports, animals, adoptions, donations)
- Manage stray reports (update status, link to rescued animal)
- Manage animals (add, edit, update adoption status)
- Review adoption applications (approve/reject)
- Handle surrender requests
- View donation records
- Create and publish stories (rich text editor)

#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────
#  PawConnect - One-time Setup Script
#  Sets up: Database (local PG / Neon), Cloudinary, env files
# ──────────────────────────────────────────────────────────────
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
SERVER_DIR="$PROJECT_ROOT/server"
CLIENT_DIR="$PROJECT_ROOT/client"

echo -e "${CYAN}${BOLD}"
echo "  ____                ____                            _   "
echo " |  _ \ __ ___      _/ ___|___  _ __  _ __   ___  ___| |_ "
echo " | |_) / _\` \ \ /\ / / |   / _ \| '_ \| '_ \ / _ \/ __| __|"
echo " |  __/ (_| |\ V  V /| |__| (_) | | | | | | |  __/ (__| |_ "
echo " |_|   \__,_| \_/\_/  \____\___/|_| |_|_| |_|\___|\___|\__|"
echo -e "${NC}"
echo -e "${BOLD}Project Setup Script${NC}"
echo "────────────────────────────────────────────────────────"
echo ""

# ─── Helper functions ─────────────────────────────────────────

prompt() {
  local var_name="$1" prompt_text="$2" default="$3"
  if [ -n "$default" ]; then
    read -rp "$(echo -e "${YELLOW}$prompt_text${NC} [${default}]: ")" input
    eval "$var_name=\"${input:-$default}\""
  else
    read -rp "$(echo -e "${YELLOW}$prompt_text${NC}: ")" input
    eval "$var_name=\"$input\""
  fi
}

prompt_secret() {
  local var_name="$1" prompt_text="$2"
  read -srp "$(echo -e "${YELLOW}$prompt_text${NC}: ")" input
  echo ""
  eval "$var_name=\"$input\""
}

success() { echo -e "  ${GREEN}✓${NC} $1"; }
info()    { echo -e "  ${CYAN}→${NC} $1"; }
warn()    { echo -e "  ${YELLOW}!${NC} $1"; }
fail()    { echo -e "  ${RED}✗${NC} $1"; }

# ─── 1. Database Setup ────────────────────────────────────────

echo -e "${BOLD}[1/4] Database Configuration${NC}"
echo ""

echo "  Choose your PostgreSQL provider:"
echo "    1) Local PostgreSQL (localhost)"
echo "    2) Neon (serverless cloud PostgreSQL)"
echo "    3) Custom connection string"
echo ""
prompt DB_CHOICE "  Enter choice (1/2/3)" "1"

case "$DB_CHOICE" in
  1)
    prompt DB_HOST     "  Database host"     "localhost"
    prompt DB_PORT     "  Database port"     "5432"
    prompt DB_NAME     "  Database name"     "pawconnect"
    prompt DB_USER     "  Database user"     "postgres"
    prompt_secret DB_PASS "  Database password"
    DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
    ;;
  2)
    echo ""
    info "Get your connection string from: https://console.neon.tech"
    info "Format: postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname"
    echo ""
    prompt NEON_URL "  Neon connection string" ""
    # Ensure sslmode=require for Neon
    if [[ "$NEON_URL" != *"sslmode="* ]]; then
      if [[ "$NEON_URL" == *"?"* ]]; then
        NEON_URL="${NEON_URL}&sslmode=require"
      else
        NEON_URL="${NEON_URL}?sslmode=require"
      fi
    fi
    DATABASE_URL="$NEON_URL"
    ;;
  3)
    prompt DATABASE_URL "  Full PostgreSQL connection string" ""
    ;;
  *)
    fail "Invalid choice. Exiting."
    exit 1
    ;;
esac

success "Database URL configured"
echo ""

# ─── 2. Cloudinary Setup ──────────────────────────────────────

echo -e "${BOLD}[2/4] Cloudinary Configuration${NC}"
echo ""
info "Get credentials from: https://console.cloudinary.com/settings"
echo ""

prompt CLOUD_NAME   "  Cloudinary cloud name" ""
prompt CLOUD_API_KEY "  Cloudinary API key" ""
prompt_secret CLOUD_API_SECRET "  Cloudinary API secret"

UPLOAD_PRESET="pawconnect_unsigned"

if [ -n "$CLOUD_NAME" ] && [ -n "$CLOUD_API_KEY" ] && [ -n "$CLOUD_API_SECRET" ]; then
  info "Creating unsigned upload preset '${UPLOAD_PRESET}'..."

  PRESET_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
    "https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload_presets" \
    -u "${CLOUD_API_KEY}:${CLOUD_API_SECRET}" \
    -d "name=${UPLOAD_PRESET}&unsigned=true&folder=pawconnect" 2>&1)

  HTTP_CODE=$(echo "$PRESET_RESPONSE" | tail -n1)
  BODY=$(echo "$PRESET_RESPONSE" | sed '$d')

  if [[ "$HTTP_CODE" == "200" ]] || [[ "$HTTP_CODE" == "201" ]]; then
    success "Upload preset '${UPLOAD_PRESET}' created"
  elif echo "$BODY" | grep -q "already exists"; then
    warn "Upload preset '${UPLOAD_PRESET}' already exists — using it"
  else
    warn "Could not create preset (HTTP $HTTP_CODE). Create it manually in Cloudinary Settings > Upload."
    info "Name: ${UPLOAD_PRESET}, Signing Mode: Unsigned, Folder: pawconnect"
  fi
else
  warn "Cloudinary credentials incomplete — skipping preset creation"
  warn "Image upload will fall back to URL paste mode"
fi

echo ""

# ─── 3. Optional: Razorpay, SMTP, Mapbox ─────────────────────

echo -e "${BOLD}[3/4] Optional Integrations (press Enter to skip)${NC}"
echo ""

# Razorpay
prompt RAZORPAY_KEY_ID     "  Razorpay Key ID (test mode)" ""
prompt_secret RAZORPAY_KEY_SECRET "  Razorpay Key Secret"

# SMTP / Email
prompt SMTP_USER "  Gmail address for sending emails" ""
prompt_secret SMTP_PASS "  Gmail App Password (16-char)"

# Mapbox
prompt MAPBOX_TOKEN "  Mapbox access token" ""

# JWT Secret
JWT_SECRET="pawconnect-$(openssl rand -hex 16 2>/dev/null || date +%s%N)"

echo ""

# ─── 4. Write env files & run DB setup ────────────────────────

echo -e "${BOLD}[4/4] Writing configuration & setting up database${NC}"
echo ""

# Server .env
cat > "$SERVER_DIR/.env" <<EOF
# ── Database ──
DATABASE_URL="${DATABASE_URL}"

# ── Auth ──
JWT_SECRET="${JWT_SECRET}"
PORT=5000

# ── Razorpay ──
RAZORPAY_KEY_ID="${RAZORPAY_KEY_ID:-}"
RAZORPAY_KEY_SECRET="${RAZORPAY_KEY_SECRET:-}"

# ── Email (Gmail SMTP) ──
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="${SMTP_USER:-}"
SMTP_PASS="${SMTP_PASS:-}"
EMAIL_FROM="PawConnect <${SMTP_USER:-noreply@pawconnect.org}>"

# ── Cloudinary (server-side, for deletion) ──
CLOUDINARY_CLOUD_NAME="${CLOUD_NAME:-}"
CLOUDINARY_API_KEY="${CLOUD_API_KEY:-}"
CLOUDINARY_API_SECRET="${CLOUD_API_SECRET:-}"
EOF

success "Created server/.env"

# Client .env.local
cat > "$CLIENT_DIR/.env.local" <<EOF
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=${CLOUD_NAME:-}
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=${UPLOAD_PRESET}
NEXT_PUBLIC_MAPBOX_TOKEN=${MAPBOX_TOKEN:-}
NEXT_PUBLIC_RAZORPAY_KEY_ID=${RAZORPAY_KEY_ID:-}
EOF

success "Created client/.env.local"

# Install dependencies
info "Installing server dependencies..."
cd "$SERVER_DIR"
npm install --silent 2>&1 | tail -1
success "Server dependencies installed"

info "Installing client dependencies..."
cd "$CLIENT_DIR"
npm install --silent 2>&1 | tail -1
success "Client dependencies installed"

# Run Prisma migrate + seed
cd "$SERVER_DIR"
info "Running database migrations..."
npx prisma migrate deploy 2>&1 | grep -E "(applied|already)" || npx prisma migrate dev --name init 2>&1 | tail -5
success "Database migrations applied"

info "Generating Prisma client..."
npx prisma generate 2>&1 | tail -1
success "Prisma client generated"

info "Seeding database with sample data..."
npm run seed 2>&1 | grep -E "(created|Created|Seed|login)" || true
success "Database seeded"

echo ""
echo -e "${GREEN}${BOLD}════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}${BOLD}  Setup Complete!${NC}"
echo -e "${GREEN}${BOLD}════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "  ${BOLD}To start the app:${NC}"
echo ""
echo -e "    ${CYAN}# Terminal 1 — Backend${NC}"
echo -e "    cd server && npm run dev"
echo ""
echo -e "    ${CYAN}# Terminal 2 — Frontend${NC}"
echo -e "    cd client && npm run dev"
echo ""
echo -e "  ${BOLD}Default logins:${NC}"
echo -e "    Admin:  admin@pawconnect.org / admin123"
echo -e "    User:   user@example.com / user123"
echo ""
echo -e "  ${BOLD}Configured integrations:${NC}"
[ -n "$CLOUD_NAME" ]        && echo -e "    ${GREEN}✓${NC} Cloudinary (${CLOUD_NAME})" || echo -e "    ${YELLOW}–${NC} Cloudinary (not configured)"
[ -n "$RAZORPAY_KEY_ID" ]   && echo -e "    ${GREEN}✓${NC} Razorpay"                   || echo -e "    ${YELLOW}–${NC} Razorpay (not configured)"
[ -n "$SMTP_USER" ]         && echo -e "    ${GREEN}✓${NC} Email (${SMTP_USER})"        || echo -e "    ${YELLOW}–${NC} Email (not configured)"
[ -n "$MAPBOX_TOKEN" ]      && echo -e "    ${GREEN}✓${NC} Mapbox"                      || echo -e "    ${YELLOW}–${NC} Mapbox (not configured)"
echo ""

if [[ "$DB_CHOICE" == "2" ]]; then
  echo -e "  ${BOLD}Database:${NC} Neon (serverless PostgreSQL)"
  echo -e "  ${CYAN}→${NC} View data: https://console.neon.tech"
else
  echo -e "  ${BOLD}Database:${NC} PostgreSQL"
  echo -e "  ${CYAN}→${NC} View data: cd server && npx prisma studio"
fi
echo ""

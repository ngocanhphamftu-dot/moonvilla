#!/usr/bin/env bash
# =============================================================
# Moon Villa C27 — Deploy script (web + Cloudflare Worker)
# =============================================================
# Usage:
#   ./deploy.sh             → deploy CẢ worker (chat AI) + web
#   ./deploy.sh web         → CHỈ deploy web (HTML/CSS/JS)
#   ./deploy.sh worker      → CHỈ deploy worker (chat AI)
#
# Worker được deploy TRƯỚC web vì nếu worker hỏng thì chat trên
# web cũng hỏng — fail fast, không deploy web nếu worker fail.
# =============================================================

set -euo pipefail

# --- CONFIG -------------------------------------------------
SSH_KEY="$HOME/.ssh/moonvilla_deploy"
SERVER_USER="moonv2787"
SERVER_HOST="162.216.113.6"
SERVER_PATH="/home/moonvillatamdao.com/public_html/"
SITE_URL="https://moonvillatamdao.com/"
WORKER_URL="https://moon-villa-chat.moonvilla.workers.dev/chat"

# Files & folders to deploy lên web server (KHÔNG bao gồm dev files)
PAYLOAD=(
  index.html
  styles.css
  script.js
  chat.js
  robots.txt
  sitemap.xml
  images
  blog
)

# --- COLORS -------------------------------------------------
RED='\033[0;31m'; GRN='\033[0;32m'; YLW='\033[1;33m'; BLU='\033[0;34m'; CYA='\033[0;36m'; NC='\033[0m'

# --- ARGS ---------------------------------------------------
TARGET="${1:-all}"
case "$TARGET" in
  all|web|worker) ;;
  *)
    echo -e "${RED}✗ Usage: ./deploy.sh [all|web|worker]${NC}"
    exit 1
    ;;
esac

cd "$(dirname "$0")"

# =============================================================
# PHASE 1: WORKER (Cloudflare)
# =============================================================
deploy_worker() {
  echo
  echo -e "${CYA}┌────────────────────────────────────┐${NC}"
  echo -e "${CYA}│  PHASE 1: Cloudflare Worker        │${NC}"
  echo -e "${CYA}└────────────────────────────────────┘${NC}"

  if [ ! -d "worker" ]; then
    echo -e "${RED}✗ Folder worker/ không tồn tại${NC}"; exit 10
  fi

  if [ ! -f "worker/wrangler.toml" ]; then
    echo -e "${RED}✗ worker/wrangler.toml không tìm thấy${NC}"; exit 11
  fi

  echo -e "${BLU}==> Deploying Cloudflare Worker${NC}"
  ( cd worker && npx wrangler deploy ) || {
    echo -e "${RED}✗ Worker deploy failed — abort${NC}"
    exit 12
  }

  # Verify worker bằng POST thật (endpoint trả JSON)
  echo -e "${BLU}==> Verifying Worker $WORKER_URL${NC}"
  WORKER_RESP=$(curl -s -X POST "$WORKER_URL" \
    -H "Content-Type: application/json" \
    -H "Origin: https://moonvillatamdao.com" \
    -d '{"messages":[{"role":"user","content":"ping"}]}' \
    --max-time 60 \
    -w "\nHTTP_CODE:%{http_code}")

  WORKER_CODE=$(echo "$WORKER_RESP" | grep -o 'HTTP_CODE:[0-9]*' | cut -d: -f2)

  if [ "$WORKER_CODE" = "200" ]; then
    echo -e "${GRN}✓ Worker live: HTTP 200${NC}"
    # In preview reply (40 ký tự đầu)
    REPLY_PREVIEW=$(echo "$WORKER_RESP" | head -1 | grep -o '"reply":"[^"]*"' | cut -c10-60)
    [ -n "$REPLY_PREVIEW" ] && echo -e "  ${BLU}preview:${NC} ${REPLY_PREVIEW}..."
  else
    echo -e "${RED}✗ Worker FAILED: HTTP $WORKER_CODE${NC}"
    echo -e "${YLW}  Có thể: OpenAI key sai, secret chưa set, hoặc CORS/quota${NC}"
    echo -e "${YLW}  Check log: cd worker && npx wrangler tail${NC}"
    exit 13
  fi
}

# =============================================================
# PHASE 2: WEB (CyberPanel via rsync)
# =============================================================
deploy_web() {
  echo
  echo -e "${CYA}┌────────────────────────────────────┐${NC}"
  echo -e "${CYA}│  PHASE 2: Web (CyberPanel)         │${NC}"
  echo -e "${CYA}└────────────────────────────────────┘${NC}"

  echo -e "${BLU}==> Pre-flight checks${NC}"
  if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}✗ SSH key not found: $SSH_KEY${NC}"; exit 20
  fi
  for f in "${PAYLOAD[@]}"; do
    if [ ! -e "$f" ]; then
      echo -e "${RED}✗ Missing: $f${NC}"; exit 21
    fi
  done
  echo -e "${GRN}✓ All payload files exist${NC}"

  echo -e "${BLU}==> Normalizing local file permissions${NC}"
  find "${PAYLOAD[@]}" -type f ! -name '.DS_Store' -exec chmod 644 {} \; 2>/dev/null || true
  find "${PAYLOAD[@]}" -type d -exec chmod 755 {} \; 2>/dev/null || true
  echo -e "${GRN}✓ Local perms normalized${NC}"

  echo -e "${BLU}==> Uploading to $SERVER_HOST${NC}"
  rsync -avz \
    --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
    --exclude='.DS_Store' \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='*.log' \
    -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=accept-new" \
    "${PAYLOAD[@]}" \
    "$SERVER_USER@$SERVER_HOST:$SERVER_PATH"

  echo -e "${BLU}==> Verifying $SITE_URL${NC}"
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$SITE_URL")
  if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GRN}✓ Live: HTTP $HTTP_CODE${NC}"
  else
    echo -e "${RED}✗ FAILED: HTTP $HTTP_CODE${NC}"
    echo -e "${YLW}  Server reachable but returned non-200 — check perms or LiteSpeed config${NC}"
    exit 22
  fi

  echo -e "${BLU}==> Verifying critical assets${NC}"
  ASSETS=(styles.css script.js chat.js images/banner1.jpg)
  FAIL=0
  for a in "${ASSETS[@]}"; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "${SITE_URL}${a}")
    if [ "$CODE" = "200" ]; then
      printf "  ${GRN}✓${NC} %3s  %s\n" "$CODE" "$a"
    else
      printf "  ${RED}✗${NC} %3s  %s\n" "$CODE" "$a"
      FAIL=$((FAIL+1))
    fi
  done
  if [ "$FAIL" -gt 0 ]; then
    echo -e "${RED}✗ $FAIL asset(s) failed${NC}"
    exit 23
  fi
}

# =============================================================
# RUN
# =============================================================
case "$TARGET" in
  all)
    deploy_worker
    deploy_web
    ;;
  worker)
    deploy_worker
    ;;
  web)
    deploy_web
    ;;
esac

# --- Final summary -------------------------------------------
echo
echo -e "${GRN}╔════════════════════════════════════════╗${NC}"
echo -e "${GRN}║  ✓ Deploy thành công                  ║${NC}"
echo -e "${GRN}╚════════════════════════════════════════╝${NC}"
case "$TARGET" in
  all)
    echo -e "  ${BLU}Web:${NC}    $SITE_URL"
    echo -e "  ${BLU}Worker:${NC} $WORKER_URL"
    ;;
  web)    echo -e "  ${BLU}Web:${NC}    $SITE_URL" ;;
  worker) echo -e "  ${BLU}Worker:${NC} $WORKER_URL" ;;
esac
echo -e "  ${YLW}Tip: clear browser cache hoặc mở tab ẩn danh để thấy thay đổi mới${NC}"

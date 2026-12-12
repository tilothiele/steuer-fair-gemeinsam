#!/bin/bash

echo "🚀 Steuer-Fair Entwicklungsserver starten"
echo "=========================================="

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "🔄 Verwende Node.js 20..."
nvm use 20

echo "✅ Node.js Version: $(node --version)"
echo "✅ npm Version: $(npm --version)"

echo "🌐 Starte Web App..."
cd apps/web && npm run dev

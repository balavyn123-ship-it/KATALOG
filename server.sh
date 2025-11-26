#!/bin/bash

# Simple HTTP server script for VclouD
echo "🚀 VclouD сервер запускається..."
echo "📍 Відкрийте у браузері: http://localhost:8000"
echo "💾 Дані зберігаються локально в браузері"
echo "📱 Контакти: https://t.me/v_clothes"
echo ""
echo "Натисніть Ctrl+C щоб зупинити сервер"
echo ""

# Try Python 3
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
# Try npm http-server
elif command -v npx &> /dev/null; then
    npx http-server -p 8000 -c-1
# Try php
elif command -v php &> /dev/null; then
    php -S localhost:8000
else
    echo "❌ Помилка: Немає доступного сервера"
    echo "Установіть: Python, Node.js або PHP"
    exit 1
fi

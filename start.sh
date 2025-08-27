#!/bin/bash

# Professional Web System Startup Script
# =======================================

echo "🚀 Starting Professional Web System..."
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install backend dependencies if needed
echo "📦 Checking backend dependencies..."
cd backend
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

# Install frontend dependencies if needed
echo "📦 Checking frontend dependencies..."
cd ..
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

# Create .env files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend .env file..."
    cat > backend/.env << EOF
# Backend Environment Variables
NODE_ENV=development
PORT=8787

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wil2_db
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Email (for newsletter)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Stripe (for payments)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# AI API (OpenAI or similar)
AI_API_KEY=your-ai-api-key

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# CORS
CORS_ORIGIN=http://localhost:5173
EOF
    echo "✅ Backend .env file created. Please update with your actual credentials."
fi

if [ ! -f ".env" ]; then
    echo "📝 Creating frontend .env file..."
    cat > .env << EOF
# Frontend Environment Variables
VITE_API_URL=http://localhost:8787/api
VITE_APP_NAME=Professional Web System
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
EOF
    echo "✅ Frontend .env file created."
fi

# Start the backend server
echo ""
echo "🖥️  Starting backend server on port 8787..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start the frontend development server
echo "🎨 Starting frontend server on port 5173..."
npm run dev &
FRONTEND_PID=$!

# Function to handle cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Set up trap to call cleanup on script exit
trap cleanup INT TERM

# Print success message
echo ""
echo "✨ ======================================="
echo "✨ Professional Web System is running!"
echo "✨ ======================================="
echo ""
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend API: http://localhost:8787"
echo "📍 API Docs: http://localhost:8787/api-docs"
echo ""
echo "🔑 Default Admin Credentials:"
echo "   Email: admin@example.com"
echo "   Password: admin123"
echo ""
echo "📖 Press Ctrl+C to stop all servers"
echo ""

# Wait for both processes
wait $BACKEND_PID
wait $FRONTEND_PID

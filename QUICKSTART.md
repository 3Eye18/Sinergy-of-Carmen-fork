# 🌀 Sinergy of Carmen - Quick Start Guide

## 📋 Prerequisites

- [Rust](https://rustup.rs/) (stable)
- [Node.js >= 20](https://nodejs.org/)
- [Cargo Watch](https://crates.io/crates/cargo-watch)

```bash
cargo install cargo-watch
```

## 🏃‍♂️ Quick Start

### 1️⃣ Start Development Servers (Auto-install dependencies)

#### **Option A: One Command (Recommended)**

```bash
# Mac - Auto-installs dependencies if needed
npm run dev:mac

# Linux/Windows - Auto-installs dependencies if needed (Chạy bằng bash)
npm run dev
```

## 🌐 Access URLs

- **Frontend**: http://localhost:5173 (configurable via `FRONTEND_PORT`)
- **Backend API**: http://localhost:8000 (configurable via `BACKEND_PORT`)
- **API Test**: http://localhost:8000/api/gift/synergy

## ⚙️ Configuration

### Environment Variables (Optional)

Copy `env.example` to `.env` and customize ports/hosts:

```bash
cp env.example .env
```

### Simple Configuration

```bash
# Only configure what you need
BACKEND_HOST=127.0.0.0  # Backend host (default: 0.0.0.0)
BACKEND_PORT=8000       # Backend port (default: 8000)
FRONTEND_PORT=5173      # Frontend port (default: 5173)
FRONTEND_HOST=127.0.0.0 # Frontend host (default: localhost)
```

### Custom Ports Example

````bash
# Change ports in .env
BACKEND_PORT=9000
FRONTEND_PORT=3000
### 📦 **Build & Deploy**
| Command | Description |
|---------|-------------|
| `npm run build` | Build frontend for production |



## 🐛 Troubleshooting

### Backend not starting?
```bash
cd backend
cargo check
cargo watch -x run
````

### Frontend not starting?

```bash
cd frontend
npm install
npm run dev
```

Happy coding! 🎉

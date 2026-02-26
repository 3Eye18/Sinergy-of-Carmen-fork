# 🌀 Limbus Company

Fullstack app with **Rust backend (Axum)** + **TypeScript frontend (Vite + React + Material-UI)**,  
using **Docker Compose** to build & dev the entire project in 1 repo.

## 🧱 Project Structure

```
/limbus_
│
├── backend/ # Rust backend (Axum)
│ ├── src/
│ │ ├── main.rs
│ │ ├── routes/
│ │ ├── services/
│ │ ├── models/
│ │ └── infra/
│ ├── Cargo.toml
│ └── Dockerfile
│
├── frontend/ # React + TypeScript frontend (Vite + Material-UI)
│ ├── src/
│ │ ├── components/          # Reusable UI components
│ │ │ ├── Sidebar/          # Sidebar related components
│ │ │ ├── Header.tsx        # App header
│ │ │ ├── Layout.tsx        # Main layout wrapper
│ │ │ ├── SitemarkIcon.tsx
│ │ │ └── ThemeSwitcher.tsx
│ │ ├── pages/              # Page components
│ │ │ ├── Home.tsx          # Home page
│ │ │ ├── SiteSupport.tsx   # Site support page
│ │ │ ├── Tournament.tsx    # Tournament page
│ │ │ ├── MdBuilder.tsx     # MD Builder page
│ │ │ ├── Identities.tsx    # Identities page
│ │ │ ├── Ego.tsx           # E.G.O page
│ │ │ ├── GuidesSupports.tsx # Guides & Supports page
│ │ │ ├── MirrorDungeon.tsx # Mirror Dungeon page
│ │ │ ├── Statuses.tsx      # Statuses page
│ │ │ ├── AboutTheGame.tsx  # About The Game page
│ │ │ ├── SiteTeam.tsx      # Site Team page
│ │ │ └── NotFound.tsx      # 404 page
│ │ ├── router/             # Router configuration
│ │ │ ├── index.tsx         # Main router setup
│ │ │ ├── constants.ts      # Router constants
│ │ │ └── types.ts          # Router types
│ │ ├── contexts/           # React contexts
│ │ │ └── SidebarContext.ts
│ │ ├── hooks/              # Custom hooks
│ │ │ ├── index.ts          # Hooks barrel export
│ │ │ └── useLocalStorage.ts
│ │ ├── services/           # API services
│ │ │ └── api.ts            # API service class
│ │ ├── theme/              # Theme configuration
│ │ │ ├── index.ts          # Main theme setup
│ │ │ ├── constants.ts      # Theme constants
│ │ │ └── mixins.ts         # Theme mixins
│ │ ├── types/              # TypeScript types
│ │ │ └── index.ts          # Common types
│ │ ├── utils/              # Utility functions
│ │ │ └── index.ts          # Utility functions
│ │ ├── assets/             # Static assets
│ │ │ ├── icon-ico.ico
│ │ │ └── logo.png
│ │ ├── App.tsx             # Main App component
│ │ ├── main.tsx            # Application entry point
│ │ └── index.css           # Global styles
│ ├── package.json
│ ├── tsconfig.json
│ ├── vite.config.ts
│ └── Dockerfile
│
├── docker-compose.yml # Dev/Build setup
├── docker-compose.prod.yml # Production setup
├── env.example # Environment variables template
└── README.md
```

### Backend Code Structure

```
backend/src/
├── main.rs
├── routes/
│   ├── mod.rs
│   └── gift.rs
├── services/
│   └── mod.rs
├── models/
│   └── mod.rs
└── infra/
    └── mod.rs
```

### API Endpoints

- `GET /api/gift/synergy` - Get gift synergy information

## 💻 Frontend (Vite + React + TypeScript + Material-UI)

### Frontend Code Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── Sidebar/        # Sidebar related components
│   ├── Header.tsx      # App header
│   ├── Layout.tsx      # Main layout wrapper
│   ├── SitemarkIcon.tsx
│   └── ThemeSwitcher.tsx
├── pages/              # Page components
│   ├── Home.tsx        # Home page
│   ├── SiteSupport.tsx # Site support page
│   ├── Tournament.tsx  # Tournament page
│   ├── MdBuilder.tsx   # MD Builder page
│   ├── Identities.tsx  # Identities page
│   ├── Ego.tsx         # E.G.O page
│   ├── GuidesSupports.tsx # Guides & Supports page
│   ├── MirrorDungeon.tsx # Mirror Dungeon page
│   ├── Statuses.tsx    # Statuses page
│   ├── AboutTheGame.tsx # About The Game page
│   ├── SiteTeam.tsx    # Site Team page
│   └── NotFound.tsx    # 404 page
├── router/             # Router configuration
│   ├── index.tsx       # Main router setup
│   ├── constants.ts    # Router constants
│   └── types.ts        # Router types
├── contexts/           # React contexts
│   └── SidebarContext.ts
├── hooks/              # Custom hooks
│   ├── index.ts        # Hooks barrel export
│   └── useLocalStorage.ts
├── services/           # API services
│   └── api.ts          # API service class
├── theme/              # Theme configuration
│   ├── index.ts        # Main theme setup
│   ├── constants.ts    # Theme constants
│   └── mixins.ts       # Theme mixins
├── types/              # TypeScript types
│   └── index.ts        # Common types
├── utils/              # Utility functions
│   └── index.ts        # Utility functions
├── assets/             # Static assets
│   ├── icon-ico.ico
│   └── logo.png
├── App.tsx             # Main App component
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

### Dependencies

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Material-UI (MUI)** - Component library
- **React Router** - Client-side routing
- **Emotion** - CSS-in-JS (MUI dependency)
- **@mui/icons-material** - Material Design icons

## 🎯 Key Features

- **Material-UI (MUI)** - Modern UI component library
- **React Router** - Client-side routing with hash router
- **TypeScript** - Full type safety
- **Vite** - Fast build tool and dev server
- **Dark/Light Theme** - Theme switching with MUI
- **Responsive Design** - Mobile-first approach
- **Alias Imports** - Clean import paths with `@/`
- **Clean Architecture** - Separation of concerns

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Rust 1.70+
- Docker & Docker Compose

## 🧠 Development Tips

🌀 **Hot reload:**

- Backend: cargo-watch
- Frontend: Vite HMR

🔒 **Environment variables:**

- Copy `env.example` to `.env` and modify as needed

🧩 **CORS & Proxy:**

- Use tower_http::cors in backend or proxy in vite config

⚙️ **Caching:**

- Add Redis container and cache.rs module if needed

🧰 **Tooling:**

- Format Rust (cargo fmt) and TypeScript (prettier, eslint)

## 🎨 Theme Customization

Edit theme configuration in `frontend/src/theme/index.ts`:

- Colors and color schemes
- Typography settings
- Component styles
- Dark/Light mode settings

## 📝 Code Standards

- Use TypeScript for all components
- Follow Material-UI design patterns
- Use alias imports (`@/`) instead of relative paths
- Keep components small and focused
- Use custom hooks for reusable logic
- Follow React best practices

# Mapa del repositorio · App-Movil-CLUB-BE

## 1. Stack y scripts

- **Framework:** React 19 + TypeScript + Vite 8
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`), tipografías Google Fonts (`Barlow` y `Barlow Condensed`) en `index.html`, tokens de marca en `src/index.css`
- **Iconografía:** `lucide-react` (sin emojis)
- **Persistencia:** Estado en memoria dentro de React Context con respaldo en `localStorage` (`be_club_energia_state_v1`)
- **Scripts (`package.json`):**
  - `npm run dev`: servidor Vite en puerto 3000 (`0.0.0.0`)
  - `npm run build`: compilación de producción (`vite build`)
  - `npm run preview`: vista previa de producción (`vite preview`)
  - `npm run lint`: verificación de tipos TypeScript (`tsc --noEmit`)
  - `npm test`: ejecutor de pruebas unitarias (`vitest run`, agregado en Fase 0)

## 2. Estructura de carpetas

```text
App-Movil-CLUB-BE/
├── AGENTS.md
├── CHANGELOG.md
├── docs/
│   ├── CAMBIOS.md
│   ├── MAPA.md
│   ├── PROGRESO.md
│   └── SUPUESTOS.md
├── public/
│   └── assets/aistudio/          # Logos oficiales y spec inicial
├── src/
│   ├── App.tsx                   # Shell principal y switch de pantallas
│   ├── main.tsx                  # Entrada React
│   ├── index.css                 # Tokens de marca y estilos base
│   ├── types.ts                  # Contratos TypeScript de toda la app
│   ├── context/
│   │   └── AppContext.tsx        # Estado global, acciones y persistencia
│   ├── data/
│   │   ├── brandLogos.ts         # Rutas oficiales de logos
│   │   ├── catalogService.ts     # Catálogo simulado de premios y filtros
│   │   ├── permissions.ts        # Matriz de perfiles, rutas y barra inferior
│   │   └── seedData.ts           # Datos iniciales, baterías, categorías, negocio
│   └── components/
│       ├── AccessFlow.tsx        # Login, primer ingreso, registro subdist.
│       ├── AccountView.tsx       # Perfil, direcciones, legales, FAQ, eliminar cuenta
│       ├── BottomNav.tsx         # Barra inferior móvil (<1024px)
│       ├── BrandLogo.tsx         # Renderizado controlado de logos
│       ├── BusinessView.tsx      # Resumen, tablero, garantías RO, club, beneficios, equipo, clientes, viajes, comunicaciones
│       ├── CatalogView.tsx       # Catálogo, detalle, carrito, checkout, encuesta y mis canjes
│       ├── DemoTour.tsx          # Recorrido guiado por perfil
│       ├── HomePoints.tsx        # Inicio de perfiles con puntos
│       ├── PointsExtrasView.tsx  # Mis puntos, aceleradores y capacitaciones
│       ├── Sidebar.tsx           # Sidebar desplegable en escritorio y drawer en móvil
│       ├── ToastStack.tsx        # Notificaciones tipo toast
│       ├── TopHeader.tsx         # Cabecera superior, recorrido demo y menú móvil
│       ├── WarrantiesView.tsx    # Lector QR, activación, detalle, mantenimiento y reconocimiento
│       └── WhatsAppFab.tsx       # Botón flotante de soporte WhatsApp
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 3. Dónde está cada responsabilidad

- **Rutas y navegación en pantalla:** `src/App.tsx` (estado `route` en `AppContext`, sin router URL todavía; se ajustará en Fase 1 A4 y Fase 3 N8).
- **Perfiles y matriz de módulos:** `src/data/permissions.ts` (`ROLE_META`, `NAV_ITEMS`, `getNavForRole`, `canAccessRoute`, `getBottomNavRoutes`).
- **Navegación visual:** `src/components/Sidebar.tsx`, `src/components/BottomNav.tsx` y `src/components/TopHeader.tsx`.
- **Login y primer ingreso:** `src/components/AccessFlow.tsx` y acciones `loginAsRole`, `acceptConsents`, `completeProfile`, `registerSubdistributor` en `src/context/AppContext.tsx`.
- **Datos simulados:** `src/data/seedData.ts` (baterías, categorías, niveles de negocio, aceleradores, perfiles preset, vehículos por placa, muestras QR, garantías, movimientos, órdenes, capacitaciones, snapshot de negocio) y `src/data/catalogService.ts` (16 productos de catálogo).
- **Reglas de puntos y niveles:** `src/data/seedData.ts` (`BATTERY_SPECS`, `LOYALTY_CATEGORIES`, `BUSINESS_LEVELS`, `getCategoryForPoints`, `calculateBusinessLevel`) y cálculo de `pointsSummary` / `activateWarranty` en `src/context/AppContext.tsx`.
- **Registro de garantías, mantenimiento y reconocimiento:** `src/components/WarrantiesView.tsx` + `activateWarranty`, `addMaintenance`, `saveRecognition` en `src/context/AppContext.tsx`.
- **Catálogo y canjes:** `src/components/CatalogView.tsx` + `src/data/catalogService.ts` + acciones de carrito/órdenes en `src/context/AppContext.tsx`.
- **Módulos de negocio:** `src/components/BusinessView.tsx` (9 vistas exportadas).
- **Recorrido demo:** `src/components/DemoTour.tsx`.
- **Botón WhatsApp:** `src/components/WhatsAppFab.tsx` (actualmente montado globalmente en `src/App.tsx`).

## 4. Estado actual de pruebas y calidad

- **Antes de Fase 0:** Solo existía `npm run lint` (`tsc --noEmit`) y `npm run build` (`vite build`). No había ejecutor de pruebas unitarias ni hooks de Git (Husky / commitlint).
- **A partir de Fase 0:** Se incorpora `vitest` (`npm test`) con una prueba base de verificación de reglas existentes y hooks de Git con Husky + commitlint.

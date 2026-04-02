# Go Peru Now

Sitio web frontend estático (Webpack) para Go Peru Now. No requiere backend ni API: todo el contenido y funcionalidad es 100% del lado del cliente.

## Stack

- HTML, Tailwind CSS, JavaScript, Webpack

## Estructura

- `src/`: código fuente del frontend
- `dist/`: build de frontend para producción

## Requisitos

- Node.js 18+
- npm 9+

## Instalación

1. Instalar dependencias:

```bash
npm install
```

## Desarrollo

Para desarrollo local con recarga automática:

```bash
npm run dev
```

## Producción

Para generar el build de producción:

```bash
npm run build
```

## Scripts útiles

- `npm run dev` — desarrollo local
- `npm run build` — build de producción
- `npm run preview` — previsualizar build
- `npm run serve` — servir build estático

## Notas

Este proyecto es completamente frontend. No hay dependencias, endpoints ni requisitos de backend. Puedes desplegar el contenido de `dist/` en cualquier hosting estático (Netlify, Vercel, GitHub Pages, etc).

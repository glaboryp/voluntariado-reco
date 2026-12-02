# Vídeo de voluntariados Recoletos (HyperFrames)

Vídeo vertical (1080×1920, 16,4 s, 30 fps) hecho con [HyperFrames](https://hyperframes.heygen.com): HTML + GSAP renderizado fotograma a fotograma.

## Estructura

- `index.html`: composición raíz, fondo, música y las 4 escenas con sus tiempos.
- `compositions/s1.html` a `s4.html`: una escena cada una (gancho, planes, pasos, llamada a la acción con la URL).
- `assets/`: logo y música.

## Requisitos

Node.js 22 o superior y Chrome/Chromium.

## Previsualizar y renderizar

Ejecuta los comandos desde esta carpeta.

```bash
npx hyperframes preview
npx hyperframes check
npx hyperframes render -o voluntariados-recoletos.mp4
```

El MP4 y `.hyperframes/` (capturas y caché) se ignoran con Git; para compartir el vídeo, adjúntalo por otro canal.

## Cambiar textos y tiempos

Los textos están en cada escena. La duración de cada escena está en `data-duration` de su host en `index.html`; si la cambias, ajusta también `data-start` de las siguientes y la duración total del root.

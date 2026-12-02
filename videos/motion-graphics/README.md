# Vídeo de voluntariados Recoletos

Fuentes y comandos para regenerar el vídeo vertical de motion graphics. Ejecuta los comandos desde la raíz del repositorio.

## Requisitos

- Node.js 22 o superior (usa `WebSocket` global de Node).
- Python 3.
- Chrome/Chromium disponible como `/usr/bin/google-chrome-stable`.
- FFmpeg con soporte para H.264 (`libx264`) y AAC.

## Renderizar

```bash
node videos/motion-graphics/render.mjs
python3 videos/motion-graphics/music.py
ffmpeg -y \
  -framerate 24 -i videos/motion-graphics/render/%04d.png \
  -i videos/motion-graphics/music.wav \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart \
  videos/motion-graphics/voluntariados-recoletos.mp4
```

El render produce 384 fotogramas PNG a 1080×1920, a 24 fps. `music.py` sintetiza la base musical de 90 BPM y escribe un WAV intermedio. El MP4 y los intermediarios se ignoran con Git; para compartir el vídeo, quita esa regla o adjunta el archivo por otro canal.

Para generar una hoja de contactos después del render:

```bash
ffmpeg -y -i videos/motion-graphics/voluntariados-recoletos.mp4 \
  -vf 'fps=1/2,scale=180:-1,tile=4x2' -frames:v 1 -update 1 \
  videos/motion-graphics/contact-sheet.jpg
```

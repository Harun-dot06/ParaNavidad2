# ParaNavidad2

Carta interactiva para PC y móvil hecha con HTML, CSS y JavaScript. Haz clic o toca el sobre para abrirlo: responde al pasar el ratón y al presionarlo, una onda confirma la apertura, el corazón se dispersa y una rosa dibujada con caracteres se abre desde el centro mientras caen pétalos y nieva. Al abrirla suenan unas campanillas y, al final, aparece «Feliz Navidad». Si el sistema pide reducir el movimiento, se omiten la nieve, el paralaje, los pétalos y la estrella fugaz. Cuando termina, toca la rosa para que estalle en corazones, o toca fuera de ella para cerrar la carta y volver a verla desde el sobre.

![Sobre cerrado sobre un fondo de estrellas](media/sobre.png)

## Abrir la carta

Descarga el repositorio, extrae el ZIP y abre [index.html](index.html) en tu navegador. También puedes copiar solo ese archivo. Funciona sin conexión y no muestra botones, instrucciones ni atajos.

## Publicarla con Docker o Dokploy

El [Dockerfile](Dockerfile) sirve `index.html` con nginx en el puerto 80, junto con `media/sobre.png`, que es la imagen de la vista previa al compartir el enlace. [nginx.conf](nginx.conf) completa la URL de esa imagen con el dominio de cada petición, así que no hay que configurarlo. Para probarlo en local ejecuta

```sh
docker compose up --build
```

En [docker-compose.yml](docker-compose.yml) el servicio se llama `carta` y no publica puertos en el host, porque en Dokploy el tráfico entra por su proxy. Para probarlo en local añade temporalmente `ports: ["8080:80"]` al servicio y abre http://localhost:8080.

En Dokploy, en una aplicación de tipo **Compose**, elige el repositorio y la rama `main` y deja la ruta `./docker-compose.yml`. Despliega y, en **Domains**, añade tu dominio con el servicio `carta` y el puerto 80. Activa HTTPS si lo necesitas.

## Personalizarla

Todo el código de la carta está en [index.html](index.html). Cambia «Para ti» en la siguiente línea y conserva las comillas.

```html
<script id="msg" type="application/json">"Para ti"</script>
```

La función `rose()` define los pétalos. La función `draw(t, u)` dibuja el fondo, el sobre, el corazón, la rosa y la dedicatoria. Los tiempos se expresan en segundos desde la carga y desde el clic, respectivamente. La sección de interacción ajusta el lienzo a la ventana y comprueba si el clic cae dentro del sobre.

## Vídeo y capturas

[Vídeo MP4](media/ParaNavidad2.mp4) · [Apertura](media/apertura.png) · [Rosa](media/rosa.png)

El vídeo horizontal dura 17 segundos a 30 fotogramas por segundo en 1920 × 1080, sin audio. El clic se simula en el segundo 4.

## Probar y exportar

Para ejecutar las herramientas de desarrollo necesitas Node.js con npm y FFmpeg con el codificador libx264 disponible en el PATH. Desde la carpeta del proyecto ejecuta

```sh
npm ci
npm test
npm run render
```

- [card.cjs](tools/card.cjs) carga el código de la carta con un reloj simulado y dibuja con @napi-rs/canvas.
- [test.cjs](tools/test.cjs) verifica la interacción y la ausencia de controles en tres resoluciones.
- [render.cjs](tools/render.cjs) regenera el MP4 y las tres capturas en `media/`, reemplazando los archivos anteriores.

Las fuentes van incrustadas en `index.html`, recortadas a los caracteres que usa la carta, para que se vea igual en cualquier dispositivo y en el render: JetBrains Mono para el dibujo, Cormorant Garamond Italic para la dedicatoria y Noto Sans Symbols 2 para ♥, ♡ y ❄. Las tres tienen licencia SIL OFL. Una dedicatoria con caracteres fuera del alfabeto latino se dibuja con una fuente serif del sistema.

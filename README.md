# ParaNavidad2

Abre el sobre con un clic o un toque. Los símbolos se ordenan hasta formar las primeras líneas. Cuando aparezca el cursor, toca cualquier parte de la pantalla para revelar el siguiente fragmento. Las líneas anteriores se desplazan cuando hace falta espacio. Después del saludo final, otro toque vuelve al sobre.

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

Abre [index.html](index.html) en un editor y busca `id="msg"`. Cambia el saludo en `title`, los fragmentos en `body` y la despedida en `end`. Conserva las comillas y el objeto JSON en una sola línea. Cada elemento de la lista aparece con un clic. Las líneas más antiguas se desplazan para mantener el tamaño de la letra. Usa fragmentos breves para que se lean bien en móvil. El texto del repositorio es público.

La función `decode()` convierte símbolos en letras. `codeLetter()` distribuye y numera las líneas visibles. La función `draw(t, u)` anima el sobre y el fondo.

## Vídeo y capturas

[Vídeo MP4](media/ParaNavidad2.mp4) · [Apertura](media/apertura.png) · [Carta](media/carta.png)

El vídeo horizontal se exporta a 24 fotogramas por segundo en 1920 × 1080, sin audio. La grabación simula la apertura en el segundo 3 y ajusta las pausas a la cantidad de palabras de cada fragmento.

## Probar y exportar

Para ejecutar las herramientas de desarrollo necesitas Node.js con npm y FFmpeg con el codificador libx264 disponible en el PATH. Desde la carpeta del proyecto ejecuta

```sh
npm ci
npm test
npm run render
```

- [card.cjs](tools/card.cjs) carga el código de la carta con un reloj simulado y dibuja con @napi-rs/canvas.
- [test.cjs](tools/test.cjs) verifica la interacción y la ausencia de controles en cuatro resoluciones.
- [render.cjs](tools/render.cjs) regenera el MP4 y las tres capturas en `media/`, reemplazando los archivos anteriores.

Las fuentes van incrustadas en `index.html`, recortadas a los caracteres que usa la carta, para que se vea igual en cualquier dispositivo y en el render: JetBrains Mono para el dibujo, Cormorant Garamond Italic para la dedicatoria y Noto Sans Symbols 2 para ♥, ♡ y ❄. Las tres tienen licencia SIL OFL. Una dedicatoria con caracteres fuera del alfabeto latino se dibuja con una fuente serif del sistema.

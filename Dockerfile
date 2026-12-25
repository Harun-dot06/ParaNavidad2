FROM nginx:1.27-alpine
# La carta es un único HTML estático; sobre.png es la imagen de la vista previa al compartir
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
COPY media/sobre.png /usr/share/nginx/html/sobre.png
EXPOSE 80

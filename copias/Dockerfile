# Copia nocturna de la base a un bucket. Railway la arranca con un cron y se apaga al terminar.
# La versión de pg_dump debe ser igual o mayor que la del servidor.
FROM postgres:18-alpine

RUN apk add --no-cache aws-cli
COPY copiar.sh /copiar.sh

USER postgres
ENTRYPOINT ["sh", "/copiar.sh"]

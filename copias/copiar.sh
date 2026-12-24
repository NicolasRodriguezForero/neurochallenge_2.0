#!/bin/sh
# Variables: DATABASE_URL, BUCKET y las AWS_* de acceso al bucket.
set -eu

fecha=$(date -u +%Y-%m-%dT%H%M)
archivo=/tmp/copia.dump
trap 'rm -f "$archivo"' EXIT

pg_dump -Fc --no-owner "$DATABASE_URL" > "$archivo"
# Una copia que no se puede leer es peor que no tenerla: aquí se nota
pg_restore --list "$archivo" | grep -q "TABLE DATA public users"

guardar() {
    aws s3 cp --only-show-errors "$archivo" "s3://$BUCKET/$1/neurochallenge-$fecha.dump"
    subido=$(aws s3api head-object --bucket "$BUCKET" --key "$1/neurochallenge-$fecha.dump" --query ContentLength --output text)
    [ "$subido" = "$(wc -c < "$archivo" | tr -d ' ')" ]
    echo "Copia guardada: $1/neurochallenge-$fecha.dump ($subido bytes)"
}

guardar diaria
[ "$(date -u +%u)" != 7 ] || guardar semanal

# El bucket borra solo lo viejo. La página de privacidad promete 60 días como máximo.
aws s3api put-bucket-lifecycle-configuration --bucket "$BUCKET" --lifecycle-configuration '{
  "Rules": [
    {"ID": "diaria", "Status": "Enabled", "Filter": {"Prefix": "diaria/"}, "Expiration": {"Days": 14}},
    {"ID": "semanal", "Status": "Enabled", "Filter": {"Prefix": "semanal/"}, "Expiration": {"Days": 59}}
  ]
}'
echo "Listo"

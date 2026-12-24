---
estado: aceptado
fecha: 2026-12-24
toca: backend, frontend
---

# Marca y stack: seguir con NeuroChallenge o rehacer como MindRush

## Contexto

Un plan previo, MindRush, describe otro producto con la misma idea: marca nueva, Next.js 15, Go con Gin y Redis. El código actual es React con Vite y FastAPI, está publicado con dominio propio y sus 5 retos funcionan.

## Opciones

| | A. Evolucionar NeuroChallenge | B. Rehacer como MindRush |
| --- | --- | --- |
| Código útil | Retos, API, contenedores y CI | Solo la lógica de los retos |
| Costo | Corregir y ampliar | Empezar backend y frontend de cero |
| Gana | Mejoras visibles pronto | SSR para SEO, práctica con Go |
| Pierde | SSR (se puede prerenderizar la landing) | Meses sin mejoras visibles |

## Decisión

Opción A. Ningún problema actual lo causa el stack: faltan conexiones, guardado de puntajes y diseño. Del documento de MindRush se conservan las ideas de producto: insights, perfil privado, español e inglés.

## Consecuencias

El plan de MindRush queda archivado fuera del repositorio. El rediseño y la plataforma de juegos se construyen sobre este repo.

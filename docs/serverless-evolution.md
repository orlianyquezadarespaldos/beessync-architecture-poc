# Evolución Serverless

Autora: Orliany Quezada

## Propósito

Este documento explica qué partes del prototipo podrían evolucionar a funciones serverless y por qué no se implementan como Lambdas en la versión académica inicial.

## Decisión Actual

La versión inicial usa servicios HTTP con Express porque:

- se ejecutan localmente con `docker compose up --build`;
- son fáciles de probar con Postman;
- exponen logs y endpoints de consulta simples;
- reducen dependencias de AWS;
- mantienen el alcance centrado en microservicios, JWT, MongoDB y eventos simulados.

## Candidatos a Lambda

| Componente | Candidato a Lambda | Justificación |
| --- | --- | --- |
| `bk-beessync-subs` | No en la versión inicial | Servicio de autenticación con endpoints usados frecuentemente por el cliente. |
| `bk-beefood` | No en la versión inicial | API GraphQL principal del dominio enterprise y menús. |
| `get-url-apps` | Sí | Ejecuta una acción puntual de despliegue simulado. |
| `notifications` | Sí | Reacciona ante eventos de despliegue y registra resultados. |

## Arquitectura Objetivo Opcional

```text
Cliente
  |
  v
bk-beessync-subs          bk-beefood
  |                           |
  | JWT                       | GraphQL enterprise/menús
  v                           v
MongoDB                   MongoDB

get-url-apps Lambda
  |
  | evento
  v
notifications Lambda
  |
  v
MongoDB
```

## Justificación Para la Tesis

La implementación local no contradice el enfoque de microservicios. El prototipo busca demostrar la separación de responsabilidades, la comunicación entre componentes y el desacoplamiento parcial. La adopción de Lambdas se plantea como evolución de infraestructura, no como requisito para validar la arquitectura conceptual.

## Contrato Al Migrar A Serverless

Si `get-url-apps` o `notifications` evolucionan a funciones Lambda, el contrato funcional debe conservarse:

- entrada equivalente al body REST actual o al evento HTTP/API Gateway;
- validación del payload antes de persistir;
- salida JSON con el recurso creado o error controlado;
- persistencia del resultado en MongoDB;
- trazabilidad del estado de notificación, incluyendo fallos del proveedor externo.

La documentación JSDoc de los controladores y servicios actuales sirve como base para mapear cada función Express a un handler serverless futuro.

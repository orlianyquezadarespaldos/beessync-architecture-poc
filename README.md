# Beessync Architecture POC

Autora: Orliany Quezada

Prototipo académico de arquitectura backend basada en microservicios para gestión de menús digitales.

## Propósito

Este repositorio demuestra una arquitectura backend distribuida para un ecosistema de menús digitales. El alcance se centra en evidenciar separación de responsabilidades, autenticación con JWT, API GraphQL para el dominio principal, persistencia con MongoDB y comunicación entre servicios mediante eventos HTTP simulados.

No es una implementación productiva. Es una prueba de concepto pensada para ejecución local, revisión académica, pruebas manuales con Postman para `bk-beessync-subs`, pruebas GraphQL con Apollo para `bk-beefood` y validación estructural de la arquitectura.

## Servicios

| Servicio | Puerto | Responsabilidad |
| --- | ---: | --- |
| `bk-beessync-subs` | 3001 | API REST para registro, login, JWT y subscriptions |
| `bk-beefood` | 3002 | GraphQL para enterprise, mesas, QR, categorías, platos, ingredientes, menús y usuarios; ruta pública HTML para el menú del QR |
| `get-url-apps` | 3003 | Simulación de despliegues |
| `notifications` | 3004 | Recepción de eventos y envío opcional de SMS con Twilio |
| `mongo` | 27017 | Persistencia |

## Flujo De Datos

```text
Cliente
  |
  | registro/login REST
  v
bk-beessync-subs
  |
  | JWT
  v
bk-beefood
  |
  | datos de empresa, menú y catálogo mediante GraphQL
  v
MongoDB

Cliente
  |
  | solicitud REST de despliegue
  v
get-url-apps
  |
  | evento HTTP DEPLOYMENT_STATUS_CHANGED
  v
notifications
  |
  | registro de evento y SMS opcional
  v
memoria del proceso / Twilio
```

Bases de datos MongoDB del POC:

- `bk_beessync_subs`: autenticación, usuarios y subscriptions.
- `bk_beefood`: dominio Beefood. `get-url-apps` y `notifications` no crean tablas/colecciones; conservan datos temporales en memoria durante la ejecución del proceso.

## Ejecución

Para una demostración limpia ante jurado:

```bash
npm run demo:up
npm run demo:data
```

`demo:up` construye y levanta los contenedores en segundo plano, espera los health checks y muestra un resumen corto de servicios disponibles. `demo:data` usa REST y GraphQL para crear datos dinamicos de demostracion: usuario padre, usuario hijo, subscription, empresa, direccion, dominio, ingredientes, platos venezolanos, menu, mesa y QR. Los catalogos estaticos se consultan desde los seeders y no se modifican.

Para desarrollo, si se quieren ver todos los logs internos de Docker, Node y MongoDB:

```bash
docker compose up --build
```

Después de levantar el entorno, los health checks básicos son:

```http
GET http://localhost:3001/health
GET http://localhost:3002/health
GET http://localhost:3003/health
GET http://localhost:3004/health
```

## Documentación De Pruebas

- Casos de uso completos por microservicio y del sistema: `docs/use-cases.md`.
- Plan de pruebas, unitarias, integración, resiliencia y carga: `docs/test-plan.md`.

Comandos principales:

```bash
npm test
npm run test:integration
npm run test:resilience:notifications-down
```

## Flujo Manual Principal

1. Registrar usuario en `POST http://localhost:3001/auth/register`; este flujo crea también una suscripción inicial `TRIAL`.
2. Iniciar sesión en `POST http://localhost:3001/auth/login`; este flujo solo autentica y no crea suscripciones.
3. Usar el JWT como `Authorization: Bearer <token>`.
4. Abrir Apollo Sandbox en `http://localhost:3002/graphql`.
5. Ejecutar seeders de Beefood con `npm --prefix bk-beefood run seed` para cargar `documentTypes`, `templates`, `departments` y `municipalities`.
6. Consultar catálogos estáticos en Apollo: `documentTypes`, `templates`, `departments` y `municipalities`.
7. Crear `address` y `user` desde Apollo.
8. Crear `enterprise` con `createEnterprise`, usando `addressId`, `templateId` y `userId`.
9. Crear `domain`, `category`, `subcategory`, `ingredient`, `dish` con `ingredients`, `menuType`, `menu` con `dishes` y `table`.
10. Consultar `tableQr(input: { tableId })`.
11. Abrir el `menuUrl` o escanear el `qrCode` de la mesa para renderizar el menú público de la empresa.
12. Consultar `enterprise(id)` con sus relaciones.
13. Consultar y administrar `subscriptions` en `bk-beessync-subs` desde Postman.
14. Solicitar despliegue en `POST http://localhost:3003/deployments`.
15. Consultar evento en `GET http://localhost:3004/events`.

## Contratos REST Principales

### Auth: `bk-beessync-subs`

`POST /auth/register`

- Entrada esperada: `name`, `email`, `password`.
- Acción: valida los datos, verifica que el correo no exista, hashea la contraseña, crea el usuario y crea una suscripción inicial `TRIAL`.
- Salida esperada: objeto `user` público, `token` JWT y objeto `subscription`.

`POST /auth/login`

- Entrada esperada: `email`, `password`.
- Acción: valida credenciales contra el hash almacenado; no crea suscripciones.
- Salida esperada: objeto `user` público y `token` JWT.

`GET /auth/me`

- Entrada esperada: header `Authorization: Bearer <token>`.
- Acción: valida el JWT y consulta el usuario autenticado.
- Salida esperada: objeto `user`.

`POST /subscriptions`

- Entrada esperada: `userId`; opcionalmente `startDate`, `endDate`, `status`, `trialPeriodStart` y `trialPeriodEnd`.
- Acción: valida el usuario autenticado, verifica el usuario dueño de la suscripción y crea la suscripción si el usuario no tiene una suscripción activa.
- Salida esperada: objeto `subscription`.

`GET /subscriptions`

- Entrada esperada: header `Authorization`; opcionalmente query `userId`.
- Acción: lista suscripciones activas, con filtro opcional por usuario.
- Salida esperada: arreglo `subscriptions`.

`GET /subscriptions/:id`

- Entrada esperada: parámetro `id` y header `Authorization`.
- Acción: consulta una suscripción activa por identificador.
- Salida esperada: objeto `subscription`.

`PATCH /subscriptions/:id`

- Entrada esperada: parámetro `id`, header `Authorization` y campos modificables de la suscripción.
- Acción: actualiza una suscripción activa.
- Salida esperada: objeto `subscription`.

`DELETE /subscriptions/:id`

- Entrada esperada: parámetro `id` y header `Authorization`.
- Acción: aplica borrado lógico con `deletedAt`.
- Salida esperada: objeto `subscription`.

### Deployments: `get-url-apps`

`POST /deployments`

- Entrada esperada: `restaurantId`, `domain`, `template`.
- Acción: crea un despliegue simulado, lo marca como completado y envía un evento a `notifications`.
- Salida esperada: objeto `deployment` con `status` y `notificationStatus`.

`GET /deployments`

- Entrada esperada: sin body.
- Acción: lista despliegues registrados.
- Salida esperada: arreglo `deployments`.

`GET /deployments/:id`

- Entrada esperada: parámetro `id`.
- Acción: busca un despliegue por identificador.
- Salida esperada: objeto `deployment`.

### Events: `notifications`

`POST /events/deployment`

- Entrada esperada: `eventType`, `deploymentId`, `restaurantId`, `domain`, `status`, `occurredAt`; opcionalmente `enterpriseId` y `phone`.
- Acción: guarda el evento y procesa SMS si la configuración lo permite.
- Salida esperada: objeto `event` con `smsStatus`, `smsProvider`, `smsMessage` y posible `smsError`.

`GET /events`

- Entrada esperada: sin body.
- Acción: lista eventos recibidos.
- Salida esperada: arreglo `events`.

`GET /events/:id`

- Entrada esperada: parámetro `id`.
- Acción: busca un evento por identificador.
- Salida esperada: objeto `event`.

## SMS Con Twilio

`notifications` puede enviar SMS reales cuando recibe eventos de deployment.

Variables:

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_PHONE=
NOTIFICATIONS_SMS_ENABLED=true
NOTIFICATIONS_SMS_PROVIDER=twilio
NOTIFICATIONS_TEST_PHONE=+584247024839
```

El teléfono destino puede venir en el evento como `phone`. Si no viene, el servicio usa `NOTIFICATIONS_TEST_PHONE` para pruebas.

## Interfaces Principales

### bk-beessync-subs

API REST:

```http
POST /auth/register
POST /auth/login
GET /auth/me
POST /subscriptions
GET /subscriptions
GET /subscriptions/:id
PATCH /subscriptions/:id
DELETE /subscriptions/:id
```

Estructura interna:

```text
src/modules/auth
src/modules/user
src/modules/subscription
```

Cada módulo usa `service.ts` para la lógica de negocio, `interface.ts` para validaciones y `model.ts` como modelo Mongoose cuando el módulo persiste datos. `bk-beessync-subs` no expone GraphQL.

### bk-beefood

GraphQL:

```http
POST http://localhost:3002/graphql
```

La consulta manual de este servicio debe hacerse desde Apollo Sandbox/Studio, no desde Postman. Postman queda reservado para la API REST de `bk-beessync-subs`.

Operaciones:

- `createEnterprise(input)`
- `updateEnterprise(id, input)`
- `deleteEnterprise(id)`
- `createDomain(input)`
- `createCategory(input)`
- `createSubcategory(input)`
- `createDish(input)`
- `createIngredient(input)`
- `createMenu(input)`
- `createMenuType(input)`
- `createTable(input)`
- `createAddress(input)`
- `createUser(input)`
- `tableQr(input)`
- `users`
- `enterprise(id)`
- `enterprises`
- `domains(enterpriseId)`
- `ingredients(enterpriseId)`
- `menus(enterpriseId, menuTypeId, subcategoryId, categoryId)`
- `tables(enterpriseId)`
- `categories`
- `subcategories(categoryId)`
- `dishes(enterpriseId)`
- `documentTypes`
- `templates`
- `departments`
- `department(id)`
- `municipalities(input)`
- `municipality(id)`

Estructura interna GraphQL:

```text
src/modules/enterprise
src/modules/domain
src/modules/category
src/modules/subcategory
src/modules/dish
src/modules/dishIngredient
src/modules/dishMenu
src/modules/ingredient
src/modules/menu
src/modules/menuType
src/modules/table
src/modules/template
src/modules/documentType
src/modules/department
src/modules/municipality
src/modules/address
src/modules/user
src/modules/shared
```

Cada carpeta de dominio contiene:

- `model.ts`: entrada del modelo usado por el módulo.
- `typeDefs.ts`: tipos, inputs, queries y mutations GraphQL del módulo.
- `interface.ts`: interfaces, argumentos agrupados y validaciones de entrada con Zod.
- `service.ts`: reglas de negocio, validación de relaciones, borrado lógico y coordinación de servicios internos.
- `resolver.ts`: capa GraphQL delgada con queries y mutations.

Los typeDefs y resolvers raíz de GraphQL solo componen módulos. Las relaciones anidadas se resuelven dentro del resolver del módulo dueño de la entidad. `dishIngredientService` y `dishMenuService` existen como servicios internos, pero no se exponen como CRUD público; los usa `dishService` y `menuService` para mantener ordenado el manejo de ingredientes de platos y platos de menús.

## Criterio De Documentación Del Código

Las funciones públicas del proyecto se documentan con JSDoc indicando:

- parámetros de entrada;
- responsabilidad de la función;
- salida esperada o efecto sobre la respuesta HTTP/GraphQL;
- errores esperados cuando validaciones o autenticación fallan.

En los resolvers GraphQL, la documentación se agrupa por módulo porque todos siguen el mismo contrato: reciben `_parent`, `args` y `context`, validan autenticación con `requireAuthenticated` y delegan la lógica al servicio del módulo.

## Decisiones del Prototipo

- Se construye desde cero para evitar dependencia de código productivo.
- `bk-beessync-subs` expone API REST; no monta GraphQL.
- `bk-beefood` expone GraphQL en `/graphql`, `/health` y una ruta pública de menú para QR en `/public/enterprises/:enterpriseId/menu`.
- `bk-beefood`, como microservicio GraphQL, está organizado por módulos para separar validaciones, lógica de negocio, modelos, typeDefs y resolvers.
- `bk-beefood` conserva Zod como decisión técnica para validar entradas GraphQL de forma estricta y consistente.
- La comunicación basada en eventos se simula mediante HTTP.
- La validación JWT se realiza localmente usando `JWT_SECRET`.
- `notifications` y `get-url-apps` podrían evolucionar a Lambdas, pero se mantienen como Express para facilitar ejecución local y evidencias académicas.
- El objetivo es demostrar factibilidad técnica, no operación productiva.
# beessync-architecture-poc

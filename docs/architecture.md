# Diseño Arquitectónico del Prototipo

Autora: Orliany Quezada

## Estilo Arquitectónico

El prototipo usa microservicios con responsabilidades separadas. Cada servicio expone su propia API y puede ejecutarse de manera independiente. A nivel de persistencia MongoDB, el POC solo reconoce dos bases de datos: `bk_beessync_subs` y `bk_beefood`.

```text
Cliente
  |
  | REST
  v
bk-beessync-subs :3001 /auth /subscriptions
  |
  | JWT
  v
bk-beefood :3002 /graphql
  |-- enterprise
  |-- domains
  |-- categories / subcategories
  |-- dishes con ingredientes internos
  |-- ingredients
  |-- menus con platos internos / menuTypes
  |-- tables / QR menuUrl
  |-- templates / documentTypes / departments / municipalities / addresses
  |-- users

Cliente
  |
  | REST
  v
get-url-apps :3003
  |
  | Evento HTTP simulado
  v
notifications :3004
  |-- registra evento
  |-- envia SMS opcional con Twilio
```

## Responsabilidades Por Capa

Cada microservicio mantiene una estructura simple y repetible:

| Capa | Responsabilidad | Entrada | Salida |
| --- | --- | --- | --- |
| `server.ts` | Inicializa Express, middlewares globales, health check, rutas y conexión a MongoDB. | Variables de entorno y configuración del contenedor. | Servicio escuchando en su puerto o finalización con error. |
| `routes` | Define rutas REST y middlewares asociados. | Request HTTP. | Invocación del controlador correcto. |
| `controllers` | Orquesta validación superficial de request/response. | `Request`, `Response`, parámetros, body y headers. | Respuesta JSON con código HTTP. |
| `services` | Contiene reglas de negocio y llamadas a modelos externos/internos. | Datos ya recibidos desde controlador o resolver. | Documento persistido, consulta, token o error de dominio. |
| `models` | Define persistencia con Mongoose. | Datos validados por capas superiores. | Documento MongoDB. |
| `interface.ts` | Define interfaces, argumentos agrupados y validaciones de entrada con esquemas. | Payload desconocido. | Datos normalizados o error de validación. |

## Comunicación

`bk-beessync-subs` emite JWT mediante API REST y administra subscriptions. El registro crea una suscripción inicial `TRIAL`; el login solo autentica. `bk-beefood` usa GraphQL para el dominio principal autenticado, valida el JWT con `JWT_SECRET`, usa Zod para validar entradas GraphQL y expone una ruta pública HTML para que el QR de una mesa renderice el menú de la empresa.

`get-url-apps` y `notifications` se mantienen como REST para simular despliegue y eventos de notificación. No crean tablas ni colecciones en MongoDB; conservan datos temporales en memoria durante la ejecución del proceso. Si `NOTIFICATIONS_SMS_ENABLED=true`, `notifications` envía un SMS con Twilio.

## API REST de Auth

`bk-beessync-subs` expone una API REST en `/auth`. No monta GraphQL.

La implementación está separada en módulos:

```text
src/modules/auth
  interface.ts  -> validaciones de register y login
  service.ts    -> hashing, búsqueda de usuario y emisión de JWT

src/modules/user
  interface.ts  -> validaciones del identificador de usuario
  model.ts      -> entrada del modelo User
  service.ts    -> consultas de usuarios

src/modules/subscription
  interface.ts  -> validaciones de create/update subscription
  model.ts      -> entrada del modelo Subscription
  service.ts    -> CRUD con borrado lógico y validación de usuario
```

Endpoints:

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

Contrato esperado:

- Entrada: JSON en `register` y `login`; header `Authorization` en endpoints protegidos.
- Proceso: validación de entrada, emisión/verificación JWT, hashing con bcrypt, creación de suscripción inicial durante el registro y persistencia MongoDB.
- Salida: JSON con `user`, `token`, `subscription` o errores normalizados `{ error: { code, message, details } }`.

## API GraphQL de Beefood

`bk-beefood` expone GraphQL en `POST /graphql`; fuera de GraphQL conserva `GET /health` y `GET /public/enterprises/:enterpriseId/menu` para renderizar el menú abierto desde el QR de una mesa.

El contexto GraphQL lee `Authorization: Bearer <token>` y valida el JWT con `JWT_SECRET`.

La implementación GraphQL está separada por módulos de dominio:

```text
src/modules/<modulo>/model.ts
src/modules/<modulo>/typeDefs.ts
src/modules/<modulo>/interface.ts
src/modules/<modulo>/service.ts
src/modules/<modulo>/resolver.ts
```

Responsabilidades:

- `model.ts`: entrada del modelo Mongoose usado por el módulo.
- `typeDefs.ts`: contrato GraphQL del módulo.
- `interface.ts`: interfaces, argumentos agrupados y validaciones de entradas GraphQL con Zod.
- `service.ts`: lógica de negocio, validación de relaciones obligatorias, borrado lógico y coordinación con servicios internos.
- `resolver.ts`: capa GraphQL delgada; define `Query`, `Mutation` y relaciones del tipo dueño.

Módulos del dominio:

```text
enterprise
domain
category
subcategory
dish
dishIngredient
dishMenu
ingredient
menu
menuType
table
template
documentType
department
municipality
address
user
shared
```

`src/modules/shared/schema.ts` compone contratos GraphQL y `src/graphql/resolvers.ts` compone resolvers. Las relaciones anidadas se resuelven dentro del módulo correspondiente, por ejemplo `Address.department`, `Address.municipality`, `Enterprise.tables`, `Menu.dishes`, `Dish.ingredients` y `User.parent`.

Queries principales:

```graphql
enterprise(id: ID!)
enterprises
domain(id: ID!)
domains(enterpriseId: ID)
category(id: ID!)
categories
subcategory(id: ID!)
subcategories(categoryId: ID)
dish(id: ID!)
dishes(enterpriseId: ID)
ingredient(id: ID!)
ingredients(enterpriseId: ID)
menu(id: ID!)
menus(enterpriseId: ID, menuTypeId: ID, subcategoryId: ID, categoryId: ID)
menuType(id: ID!)
menuTypes(enterpriseId: ID)
table(id: ID!)
tables(enterpriseId: ID)
template(id: ID!)
templates
documentType(id: ID!)
documentTypes
department(id: ID!)
departments
municipality(id: ID!)
municipalities(input: MunicipalityFilterInput)
address(id: ID!)
addresses(enterpriseId: ID)
tableQr(input: TableQrInput!)
user(id: ID!)
users
```

Mutations principales:

```graphql
createEnterprise
updateEnterprise
deleteEnterprise
createDomain
createCategory
createSubcategory
createDish
createIngredient
createMenu
createMenuType
createTable
createAddress
createUser
```

Contrato esperado de resolvers:

- Entrada: argumentos GraphQL declarados en `typeDefs.ts` y contexto con JWT opcional.
- Proceso: `requireAuthenticated` bloquea operaciones sin usuario; los servicios validan relaciones obligatorias antes de crear o actualizar.
- Salida: documento GraphQL solicitado, lista de documentos o error GraphQL con códigos como `UNAUTHENTICATED`, `BAD_USER_INPUT` o `NOT_FOUND`.

## Dominio Enterprise

`Enterprise` es la entidad central del dominio. Se relaciona directamente con dirección, plantilla y usuario propietario. Otras entidades, como platos, ingredientes, menús, tipos de menú y mesas, se consultan por su `enterpriseId`. `dish_menu` materializa la relación interna entre platos y menús, `dish_ingredient` materializa la relación interna entre platos e ingredientes, y `tables` genera `menuUrl` y `qrCode` derivados para abrir el menú público de la empresa. Los tipos de documento, plantillas, departamentos y municipios son catálogos estáticos cargados por seeders.

Las entidades dinámicas usan borrado lógico y las queries de lista excluyen documentos con `deletedAt`. Las tablas puente `dish_ingredient` y `dish_menu`, junto con los catálogos estáticos `document_types`, `templates`, `departments` y `municipalities`, no usan borrado lógico.

## Decisión Sobre Lambdas

El prototipo implementa los componentes como servicios HTTP con Express para mantener una ejecución local simple, observable y reproducible con Docker Compose. `notifications` y `get-url-apps` son candidatos naturales a serverless en una evolución productiva.

## SMS

El envío de SMS se realiza en `notifications` usando Twilio. El evento puede incluir `phone`; si no lo incluye, el servicio usa `NOTIFICATIONS_TEST_PHONE` para pruebas controladas.

El registro operativo conservado por `notifications` incluye:

- `smsStatus`
- `smsProvider`
- `smsMessage`
- `smsError`

Esto permite evidenciar si el SMS fue enviado, omitido, deshabilitado o fallido.

## Documentación De Funciones

Las funciones del código se documentan con JSDoc. Para mantener uniformidad, cada bloque describe:

- `@param`: objeto o valor de entrada, incluyendo request/response cuando aplica.
- descripción funcional: validaciones, acciones de negocio y delegaciones relevantes.
- `@returns`: resultado esperado. En controladores REST normalmente es `Promise<void>` porque la salida se escribe en `Response`; en servicios se devuelve el documento, consulta o token correspondiente.
- errores esperados: autenticación faltante, entrada inválida, documento no encontrado o proveedor externo fallido.

## Limitaciones

- No representa un sistema productivo.
- No implementa alta disponibilidad ni autoescalado.
- No usa datos reales.
- No incluye broker de eventos real.
- No despliega funciones Lambda reales; documenta qué componentes serían candidatos a serverless.

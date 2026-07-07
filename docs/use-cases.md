# Casos De Uso Del Proyecto

Autora: Orliany Quezada

## Propósito

Este documento define los casos de uso que deben probarse para validar el prototipo Beessync Architecture POC. La cobertura se organiza por nivel de arquitectura y por microservicio, contemplando flujos exitosos, errores de validación, autenticación, persistencia, comunicación entre servicios y resiliencia cuando un componente falla.

## Alcance De Pruebas

| Nivel | Qué valida | Tipo de prueba sugerida |
| --- | --- | --- |
| Unidad | Funciones, validaciones por esquema, helpers, controladores y resolvers sin procesos reales. | `npm test` |
| Contrato | Formato de entrada/salida REST y GraphQL, campos esperados y errores. | Unitarias + Postman para `bk-beessync-subs` + Apollo para `bk-beefood` |
| Integración | Servicios reales comunicándose con MongoDB y entre sí. | `npm run test:integration` |
| Resiliencia | Comportamiento cuando un microservicio no está disponible. | `npm run test:resilience:notifications-down` |
| Carga | Respuesta bajo concurrencia básica. | `k6 run load-tests/smoke.k6.js` |

## Actores

| Actor | Descripción |
| --- | --- |
| Cliente/API consumer | Consume REST de `bk-beessync-subs` desde Postman y GraphQL de `bk-beefood` desde Apollo, frontend o pruebas automatizadas. |
| Usuario autenticado | Usuario con JWT emitido por `bk-beessync-subs`. |
| Administrador académico | Revisa evidencias, logs, endpoints y documentación. |
| Servicio de despliegue | `get-url-apps`, emite eventos hacia `notifications`. |
| Servicio de notificaciones | `notifications`, recibe eventos y procesa SMS opcional. |
| Proveedor externo SMS | Twilio, usado solo si está configurado y habilitado. |

## Casos De Uso Generales Del Sistema

| Código | Caso de uso | Precondición | Pasos principales | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- | --- |
| SYS-01 | Levantar arquitectura completa | Docker disponible | Ejecutar `docker compose up --build` | Mongo y los 4 servicios quedan disponibles | Integración |
| SYS-02 | Verificar salud de todos los servicios | Servicios levantados | Consultar `/health` en puertos 3001, 3002, 3003 y 3004 | Cada servicio responde `{ status: "ok" }` | Integración |
| SYS-03 | Compilar todos los servicios | Dependencias instaladas | Ejecutar `npm run build` en cada servicio | TypeScript compila sin errores | Unidad/estructural |
| SYS-04 | Ejecutar pruebas unitarias globales | Dependencias instaladas | Ejecutar `npm test` desde la raíz | Todas las suites unitarias pasan | Unidad |
| SYS-05 | Ejecutar flujo completo E2E | Servicios levantados | Registrar/login en Postman, crear datos Beefood en Apollo, deployment, consultar evento | El flujo termina sin errores y el evento queda registrado | Integración/Apollo/Postman |
| SYS-06 | Validar aislamiento básico | Un servicio secundario apagado | Apagar `notifications`; consultar Auth, Beefood y Deployments | Servicios restantes responden; deployment queda con notificación fallida | Resiliencia |
| SYS-07 | Validar persistencia | Mongo levantado | Crear recursos y consultarlos | Los documentos creados se recuperan por query/listado | Integración |
| SYS-08 | Validar rechazo de payloads extra | API disponible | Enviar campos fuera de contrato | La validación rechaza el payload o GraphQL no acepta el campo | Unidad/contrato |
| SYS-09 | Validar logs/errores controlados | Provocar error de entrada o comunicación | Enviar payload inválido o apagar servicio destino | El sistema responde con error controlado, no crash | Unidad/integración |
| SYS-10 | Validar carga básica | Servicios levantados | Ejecutar K6 | Endpoints responden bajo usuarios concurrentes definidos | Carga |

## Casos De Uso De `bk-beessync-subs`

Responsabilidad: autenticación REST, emisión de JWT y gestión de subscriptions.

| Código | Caso de uso | Entrada | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| AUTH-01 | Registrar usuario válido | `name`, `email`, `password` válido | HTTP 201, `user` público, `token` y suscripción `TRIAL` inicial | Unidad/integración |
| AUTH-02 | Rechazar registro con email inválido | Email malformado | HTTP 400 o error de validación | Unidad/contrato |
| AUTH-03 | Rechazar password débil | Password menor a 8 caracteres | Error de validación | Unidad |
| AUTH-04 | Rechazar campos extra en registro | Campo no definido, por ejemplo `role` | Error de validación estricta | Unidad |
| AUTH-05 | Rechazar email duplicado | Email ya registrado | HTTP 409 | Unidad/integración |
| AUTH-06 | Login válido | `email`, `password` correctos | HTTP 200, `user` y JWT, sin crear nueva suscripción | Unidad/integración |
| AUTH-07 | Login con email inexistente | Email no registrado | HTTP 401 | Unidad/integración |
| AUTH-08 | Login con password incorrecto | Password no coincide | HTTP 401 | Unidad/integración |
| AUTH-09 | Consultar usuario actual | Header `Authorization: Bearer <token>` | HTTP 200, `user` público | Unidad/integración |
| AUTH-10 | Consultar usuario sin token | Sin header Authorization | HTTP 401 | Unidad/integración |
| AUTH-11 | Consultar usuario con token inválido | JWT corrupto | HTTP 401 | Unidad |
| AUTH-12 | Verificar claims JWT | Usuario registrado | JWT contiene `sub`, `email`, `role`, `exp` | Unidad |
| AUTH-13 | Proteger rutas privadas | Cualquier ruta con `requireAuth` | Solo pasa con token válido | Unidad |
| AUTH-14 | Mantener independencia si Beefood cae | Beefood apagado | Auth sigue registrando/login/health | Integración/resiliencia |
| AUTH-15 | Mantener independencia si Notifications cae | Notifications apagado | Auth sigue funcionando al 100% | Integración/resiliencia |
| AUTH-16 | Crear subscription | JWT válido y `userId` existente | HTTP 201, objeto `subscription` con `status` | Unidad/integración |
| AUTH-17 | Listar subscriptions | JWT válido; opcional `userId` | HTTP 200, arreglo `subscriptions` sin borrados lógicos | Unidad/integración |
| AUTH-18 | Consultar subscription por id | JWT válido e id existente | HTTP 200, objeto `subscription` | Unidad/integración |
| AUTH-19 | Actualizar subscription | JWT válido y campos modificables | HTTP 200, subscription actualizada | Unidad/integración |
| AUTH-20 | Borrar subscription | JWT válido e id existente | HTTP 200, `deletedAt` asignado | Unidad/integración |
| AUTH-21 | Rechazar subscription con usuario inexistente | `userId` no encontrado | HTTP 404 controlado | Unidad/integración |

## Casos De Uso De `bk-beefood`

Responsabilidad: dominio principal mediante GraphQL. Todas las operaciones reales deben requerir JWT válido.

### Seguridad GraphQL

| Código | Caso de uso | Entrada | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| FOOD-SEC-01 | Rechazar query sin token | Query protegida sin Authorization | Error `UNAUTHENTICATED` | Unidad/integración |
| FOOD-SEC-02 | Rechazar token inválido | Header con JWT inválido | Error de autenticación | Integración |
| FOOD-SEC-03 | Rechazar token expirado | JWT expirado | Error de autenticación | Integración |
| FOOD-SEC-04 | Permitir query con token válido | JWT emitido por Auth | Query o mutation ejecuta | Integración |

### CRUD Y Contratos GraphQL

| Código | Entidad | Casos a probar | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| FOOD-01 | `DocumentType` | Cargar por seeder, consultar por id y listar | Documento listado sin mutations públicas | Unidad/integración |
| FOOD-02 | `Template` | Cargar por seeder, consultar por id y listar | Plantilla listada sin mutations públicas | Unidad/integración |
| FOOD-03 | `Address` | Crear, consultar, listar por `departmentId`/`municipalityId` | Dirección creada/listada con `department` y `municipality` completos | Unidad/integración |
| FOOD-04 | `User` | Crear, consultar, listar, validar `parentId` y `documentTypeId` | Usuario creado o error de relación | Unidad/integración |
| FOOD-05 | `Enterprise` | Crear, actualizar, soft delete, consultar, listar | Empresa creada/actualizada; `deletedAt` al borrar | Unidad/integración |
| FOOD-06 | `Domain` | Crear, consultar, listar por enterprise | Dominio creado y asociado por `enterpriseId` | Unidad/integración |
| FOOD-07 | `Category` | Crear, consultar, listar | Categoría creada solo con campos DER | Unidad/integración |
| FOOD-08 | `Subcategory` | Crear, consultar, listar por `categoryId` | Subcategoría creada o error si categoría no existe | Unidad/integración |
| FOOD-09 | `Ingredient` | Crear, consultar, listar por enterprise | Ingrediente creado o error si enterprise no existe | Unidad/integración |
| FOOD-10 | `Dish` | Crear con `ingredients`, consultar, listar por enterprise | Plato creado con ingredientes manejados por `dishIngredientService` interno | Unidad/integración |
| FOOD-11 | `DishIngredient` interno | Reemplazar ingredientes al actualizar un plato | Relaciones físicas recreadas sin mutation pública ni borrado lógico | Unidad/integración |
| FOOD-12 | `MenuType` | Crear, consultar, listar por enterprise | Tipo de menú creado con `status` | Unidad/integración |
| FOOD-13 | `Menu` | Crear con `dishes`, consultar, listar por enterprise/menuType/category/subcategory | Menú creado con platos manejados por `dishMenuService` interno | Unidad/integración |
| FOOD-14 | `DishMenu` interno | Reemplazar platos al actualizar un menú | Relaciones físicas recreadas sin mutation pública ni borrado lógico | Unidad/integración |
| FOOD-15 | `Table` | Crear, consultar, listar por enterprise y consultar `tableQr` | Mesa creada con `menuUrl` y `qrCode` derivados | Unidad/integración |
| FOOD-16 | Menú público QR | Abrir `GET /public/enterprises/:enterpriseId/menu?tableId=:tableId` desde el navegador usando el `menuUrl` generado por GraphQL | HTML renderiza menús y platos de la empresa | Integración/Apollo/navegador |
| FOOD-17 | `Department` y `Municipality` | Cargar por seeder y consultar datos de Colombia | Catálogos solo lectura, sin mutations públicas ni borrado lógico | Unidad/integración |

### Casos Negativos Beefood

| Código | Caso de uso | Entrada | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| FOOD-NEG-01 | Rechazar campos fuera del DER | Ej. `dns` en enterprise, `quantity` en dishIngredient | Error de validación/GraphQL | Unidad |
| FOOD-NEG-02 | Rechazar relación inexistente | IDs de enterprise/template/user no existentes | Error `BAD_USER_INPUT` | Unidad/integración |
| FOOD-NEG-03 | Consultar documento inexistente | ID válido pero no existe | `null` o error según operación | Integración |
| FOOD-NEG-04 | Actualizar enterprise inexistente | ID inexistente | Error `NOT_FOUND` | Unidad/integración |
| FOOD-NEG-05 | Borrado lógico repetido | Enterprise ya borrada | No debe aparecer en listas activas | Integración |
| FOOD-NEG-06 | Listas con filtros vacíos | Sin filtros opcionales | Devuelve colección activa completa | Unidad/integración |
| FOOD-NEG-07 | Listas con filtros combinados | `enterpriseId`, `menuTypeId`, etc. | Devuelve solo coincidencias | Unidad/integración |
| FOOD-NEG-08 | Token inválido en GraphQL | JWT malformado o expirado | Contexto queda anónimo y operación falla | Integración |
| FOOD-NEG-09 | Evitar duplicados en relaciones internas | Mismo plato repetido en `Menu.dishes` o mismo ingrediente repetido en `Dish.ingredients` | Error de validación controlada o relación única | Integración |
| FOOD-NEG-10 | Menú público de empresa inexistente | `enterpriseId` no encontrado | HTTP 404, sin romper GraphQL | Integración/navegador |

## Casos De Uso De `get-url-apps`

Responsabilidad: simular despliegues y emitir eventos HTTP hacia `notifications`.

| Código | Caso de uso | Entrada | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| DEP-01 | Crear deployment válido | `restaurantId`, `domain`, `template` | HTTP 201, `status=COMPLETED` | Unidad/integración |
| DEP-02 | Normalizar dominio | Dominio válido en minúsculas | Se guarda dominio en minúsculas | Unidad |
| DEP-03 | Rechazar dominio inválido | Espacios, mayúsculas o caracteres inválidos | HTTP 400 | Unidad |
| DEP-04 | Rechazar template inválido | Template fuera de `basic`, `modern`, `premium` | HTTP 400 | Unidad |
| DEP-05 | Rechazar campos extra | Campo no definido | HTTP 400 | Unidad |
| DEP-06 | Rechazar dominio duplicado | Dominio ya existe | HTTP 409 | Unidad/integración |
| DEP-07 | Transicionar estados internos | PENDING -> IN_PROGRESS -> COMPLETED | Deployment final queda `COMPLETED` | Unidad |
| DEP-08 | Emitir evento exitoso | Notifications disponible | `notificationStatus=SENT` | Unidad/integración |
| DEP-09 | Tolerar caída de notifications | Notifications apagado | Deployment sigue `COMPLETED`, `notificationStatus=FAILED` | Unidad/resiliencia |
| DEP-10 | Guardar error de entrega | Fallo HTTP/evento | `eventDeliveryError` contiene mensaje | Unidad/resiliencia |
| DEP-11 | Listar deployments | `GET /deployments` | Arreglo ordenado por fecha | Unidad/integración |
| DEP-12 | Consultar deployment existente | `GET /deployments/:id` | Objeto deployment | Unidad/integración |
| DEP-13 | Consultar deployment inexistente | ID inexistente | HTTP 404 | Unidad/integración |
| DEP-14 | Independencia si Auth cae | Auth apagado | Deployments sigue respondiendo health/list/create | Resiliencia |
| DEP-15 | Independencia si Beefood cae | Beefood apagado | Deployments sigue simulando despliegue | Resiliencia |

## Casos De Uso De `notifications`

Responsabilidad: recibir eventos de deployment, registrar evidencia y enviar SMS opcional.

| Código | Caso de uso | Entrada | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| NOT-01 | Recibir evento válido | Evento `DEPLOYMENT_STATUS_CHANGED` | HTTP 201, evento guardado | Unidad/integración |
| NOT-02 | Rechazar tipo de evento inválido | `eventType` diferente | HTTP 400 | Unidad |
| NOT-03 | Rechazar status inválido | Status fuera de enum | HTTP 400 | Unidad |
| NOT-04 | Rechazar fecha inválida | `occurredAt` no ISO | HTTP 400 | Unidad |
| NOT-05 | Rechazar campos extra | Campo no definido | HTTP 400 | Unidad |
| NOT-06 | Construir SMS para COMPLETED | Dominio + `COMPLETED` | Mensaje de éxito | Unidad |
| NOT-07 | Construir SMS para FAILED | Dominio + `FAILED` | Mensaje de fallo | Unidad |
| NOT-08 | Construir SMS para estado intermedio | Dominio + `PENDING`/`IN_PROGRESS` | Mensaje de cambio de estado | Unidad |
| NOT-09 | SMS deshabilitado | `NOTIFICATIONS_SMS_ENABLED=false` | `smsStatus=DISABLED` | Unidad/integración |
| NOT-10 | SMS sin teléfono | SMS habilitado sin `phone` ni test phone | `smsStatus=SKIPPED` | Unidad |
| NOT-11 | SMS con configuración Twilio incompleta | Faltan credenciales | `smsStatus=FAILED` | Unidad |
| NOT-12 | SMS enviado por Twilio | Credenciales válidas y teléfono permitido | `smsStatus=SENT` o error proveedor real | Integración manual |
| NOT-13 | Listar eventos | `GET /events` | Arreglo ordenado por `receivedAt` | Unidad/integración |
| NOT-14 | Consultar evento existente | `GET /events/:id` | Objeto evento | Unidad/integración |
| NOT-15 | Consultar evento inexistente | ID inexistente | HTTP 404 | Unidad/integración |
| NOT-16 | Independencia si Auth cae | Auth apagado | Notifications sigue recibiendo/listando eventos | Resiliencia |
| NOT-17 | Independencia si Beefood cae | Beefood apagado | Notifications sigue funcionando | Resiliencia |
| NOT-18 | Independencia si Deployments cae | Deployments apagado | Notifications sigue aceptando eventos directos | Resiliencia |

## Casos De Comunicación Entre Microservicios

| Código | Comunicación | Caso | Resultado esperado | Prueba sugerida |
| --- | --- | --- | --- | --- |
| COM-01 | Cliente -> Auth | Registro/login REST | JWT emitido | Integración |
| COM-02 | Cliente -> Beefood | GraphQL con JWT | Operación autorizada | Integración |
| COM-03 | Cliente -> Beefood | GraphQL sin JWT | Error `UNAUTHENTICATED` | Unidad/integración |
| COM-04 | Cliente -> Beefood público | URL del QR | HTML del menú renderizado sin JWT | Integración/navegador |
| COM-05 | Cliente -> Deployments | Solicitud deployment | Deployment completado | Integración |
| COM-06 | Deployments -> Notifications | Evento HTTP exitoso | Evento guardado y `notificationStatus=SENT` | Integración |
| COM-07 | Deployments -> Notifications | Notifications caído | Deployment no se cae; registra fallo | Resiliencia |
| COM-08 | Notifications -> Twilio | SMS habilitado | SMS enviado o error proveedor registrado | Integración manual |
| COM-09 | Services -> Mongo | Persistencia disponible en `bk_beessync_subs` y `bk_beefood` | Operaciones guardan/consultan datos | Integración |
| COM-10 | Services -> Mongo | Mongo caído | Servicio falla al iniciar o no puede persistir | Resiliencia/manual |

## Matriz De Resiliencia

| Servicio caído | Auth | Beefood | Deployments | Notifications | Resultado esperado |
| --- | --- | --- | --- | --- | --- |
| `bk-beessync-subs` | No disponible | Puede responder health, pero operaciones protegidas requieren JWT existente | Sigue funcionando | Sigue funcionando | Fallan flujos que necesitan login nuevo |
| `bk-beefood` | Sigue funcionando | No disponible | Sigue funcionando | Sigue funcionando | Auth, deployments y notifications no dependen de Beefood |
| `get-url-apps` | Sigue funcionando | Sigue funcionando | No disponible | Sigue funcionando | Eventos directos a notifications siguen funcionando |
| `notifications` | Sigue funcionando | Sigue funcionando | Sigue funcionando con `notificationStatus=FAILED` | No disponible | El deployment no debe fallar por ausencia de notifications |
| `mongo` | No puede persistir en `bk_beessync_subs` | No puede persistir en `bk_beefood` | Sigue sin crear tablas; pierde memoria al reiniciar | Sigue sin crear tablas; pierde memoria al reiniciar | Solo existen las bases `bk_beessync_subs` y `bk_beefood` |
| Twilio | Sigue funcionando | Sigue funcionando | Sigue funcionando | Evento se guarda con `smsStatus=FAILED` | El proveedor externo no debe impedir guardar el evento |

## Criterios De Aceptación Global

- Cada microservicio compila y pasa sus pruebas unitarias.
- Cada endpoint o resolver rechaza entradas inválidas.
- Cada operación protegida exige autenticación.
- Los campos aceptados por Beefood coinciden con el DER aplicado al proyecto.
- `dish_menu`, `dish_ingredient`, `tables` y `subscriptions` existen porque están en el DER y forman parte del contrato implementado.
- `dish_menu` y `dish_ingredient` se manejan desde `Menu` y `Dish`; no son CRUD GraphQL públicos.
- `document_types`, `templates`, `departments` y `municipalities` son catálogos estáticos con seeders idempotentes y sin mutations públicas.
- El QR de una mesa abre una URL pública que renderiza el menú de la empresa.
- Los listados excluyen documentos con borrado lógico cuando aplica.
- `get-url-apps` no falla completamente si `notifications` está caído.
- `notifications` no pierde el evento por fallo o deshabilitación de SMS.
- Los errores se devuelven de forma controlada y consistente.
- Las pruebas de integración demuestran comunicación real entre servicios.
- Las pruebas de resiliencia demuestran independencia razonable entre microservicios.

## Comandos De Validación

Unitarias:

```bash
npm test
```

Integración con servicios arriba:

```bash
docker compose up --build
npm run test:integration
```

Resiliencia con `notifications` apagado:

```bash
docker compose up --build mongo bk-beessync-subs bk-beefood get-url-apps
npm run test:resilience:notifications-down
```

Carga:

```bash
k6 run load-tests/smoke.k6.js
```

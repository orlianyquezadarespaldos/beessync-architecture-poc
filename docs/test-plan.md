# Plan de Pruebas

Autora: Orliany Quezada

## Documento De Casos De Uso

La matriz completa de casos de uso del sistema, microservicios, comunicación y resiliencia está en `docs/use-cases.md`. Este plan resume los escenarios verificables y los comandos para ejecutarlos.

## Casos Funcionales

| Código | Caso | Resultado esperado |
| --- | --- | --- |
| CP-01 | Registro REST exitoso en auth | Usuario creado y JWT emitido |
| CP-02 | Login REST exitoso | JWT válido |
| CP-03 | Query protegida en `bk-beefood` sin token | Error de autenticación |
| CP-04 | Seeders de catálogos | Tipos de documento, plantillas, departamentos y municipios cargados sin duplicados |
| CP-05 | Consultas de catálogos | `documentTypes`, `templates`, `departments` y `municipalities` responden solo lectura |
| CP-06 | `createAddress` | Dirección creada |
| CP-07 | `createEnterprise` con relaciones válidas | Empresa creada con `addressId`, `templateId` y `userId` válidos |
| CP-08 | `createEnterprise` con relación inválida | Error de entrada |
| CP-09 | `createDomain` | Dominio creado con `enterpriseId` válido |
| CP-10 | `createCategory` y `createSubcategory` | Categoría y subcategoría relacionadas |
| CP-11 | `createIngredient`, `createDish` con `ingredients` | Plato e ingredientes relacionados mediante servicio interno |
| CP-12 | `createMenuType` y `createMenu` | Menú creado con empresa, tipo, categoría y subcategoría válidos |
| CP-13 | `createMenu` con `dishes` | Platos asociados al menú mediante servicio interno |
| CP-14 | `createTable` y `tableQr` | Mesa creada y QR consultado con `menuUrl` y `qrCode` derivados |
| CP-15 | Menú público del QR | `menuUrl` obtenido desde Apollo abre `GET /public/enterprises/:enterpriseId/menu?tableId=:tableId` y renderiza HTML |
| CP-16 | CRUD de `subscriptions` | Crear, listar, consultar, actualizar y borrar suscripciones con JWT |
| CP-17 | `enterprise(id)` con relaciones | Empresa devuelve relaciones anidadas |
| CP-18 | `deleteEnterprise` | Marca `deletedAt` |
| CP-19 | Listas después de borrado lógico | No devuelven documentos con `deletedAt` |
| CP-20 | Solicitar deployment | Deployment completado |
| CP-21 | Recibir evento | Evento guardado en notifications |
| CP-22 | SMS habilitado con Twilio | Evento guarda `smsStatus=SENT` o error de proveedor |

## Pruebas Unitarias Automatizadas

Ejecutar toda la suite:

```bash
npm test
```

Ejecutar por microservicio:

```bash
npm --prefix bk-beessync-subs test
npm --prefix bk-beefood test
npm --prefix get-url-apps test
npm --prefix notifications test
```

| Código | Microservicio | Casos cubiertos |
| --- | --- | --- |
| UT-01 | `bk-beessync-subs` | Registro, login, payloads estrictos, JWT válido/inválido, subscriptions, DTO público y errores REST normalizados. |
| UT-02 | `bk-beefood` | Campos exactos de modelos según el DER, validaciones con Zod, catálogos estáticos de Colombia, `dish_menu`, `dish_ingredient`, `tables`, QR, autenticación GraphQL y filtros de borrado lógico. |
| UT-03 | `get-url-apps` | Payload de despliegue válido/inválido, dominio/template inválidos, rechazo de campos extra, evento HTTP enviado a `notifications` y errores REST. |
| UT-04 | `notifications` | Evento de despliegue válido/inválido, estados permitidos, fechas ISO, rechazo de campos extra, mensajes SMS y resultados `DISABLED`, `SKIPPED`, `FAILED`. |

Estas pruebas son unitarias: no levantan Docker, MongoDB, Apollo ni Express. Validan contratos, reglas de entrada/salida y comunicación simulada mediante mocks.

Para pruebas manuales, Postman queda limitado a `bk-beessync-subs`. Las operaciones GraphQL de `bk-beefood` se ejecutan desde Apollo Sandbox en `http://localhost:3002/graphql`.

## Pruebas De Integración Y Resiliencia

Estas pruebas sí requieren servicios reales levantados con Docker Compose o procesos locales:

```bash
docker compose up --build
npm run test:integration
```

Escenario con `notifications` apagado:

```bash
docker compose up --build mongo bk-beessync-subs bk-beefood get-url-apps
npm run test:resilience:notifications-down
```

| Código | Escenario | Resultado esperado |
| --- | --- | --- |
| IT-01 | Health checks de servicios esperados arriba | Cada servicio responde `status=ok` de forma independiente. |
| IT-02 | Flujo REST auth real | Registro, login y `me` con JWT válido. |
| IT-03 | GraphQL protegido sin token | Beefood responde error `UNAUTHENTICATED`. |
| IT-04 | Deployment con notifications arriba | Deployment termina `COMPLETED` y `notificationStatus=SENT`. |
| IT-05 | Deployment con notifications caído | Deployment termina `COMPLETED` y `notificationStatus=FAILED`; los demás servicios siguen disponibles. |
| IT-06 | Evento directo a notifications | Evento se persiste y registra estado SMS cuando notifications está arriba. |

## Validaciones Estructurales

| Código | Validación | Resultado esperado |
| --- | --- | --- |
| VE-01 | Compilar `bk-beessync-subs` | `npm run build` finaliza sin errores |
| VE-02 | Compilar `bk-beefood` | `npm run build` finaliza sin errores |
| VE-03 | Revisar `bk-beefood/src/server.ts` | Monta `/health`, `/graphql` y solo la ruta pública `/public/enterprises/:enterpriseId/menu` para QR |
| VE-04 | Revisar módulos GraphQL | Cada módulo tiene `typeDefs.ts`, `model.ts`, `interface.ts`, `service.ts` y `resolver.ts` cuando aplica |
| VE-05 | Revisar `bk-beessync-subs` | No existe carpeta `src/graphql`; el servicio expone REST |
| VE-06 | Revisar autoría | Todos los `.ts` incluyen `@author Orliany Quezada` |
| VE-07 | Revisar documentación JSDoc | Funciones públicas, controladores, servicios, middlewares y helpers documentan entrada, acción y salida esperada |
| VE-08 | Revisar README y docs | La documentación describe servicios, contratos, flujos y limitaciones del POC |

Comandos usados para evidencias locales:

```bash
npm run build
node -e "const fs=require('fs'),path=require('path'); const roots=['bk-beefood/src','bk-beessync-subs/src']; const out=[]; function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(p.endsWith('.ts')&&!fs.readFileSync(p,'utf8').includes('@author Orliany Quezada')) out.push(p)}} roots.forEach(walk); if(out.length){console.log(out.join('\n')); process.exit(1)} console.log('OK')"
```

Validación manual de documentación:

```bash
rg "@param|@returns" bk-beefood/src bk-beessync-subs/src get-url-apps/src notifications/src
```

Resultado esperado: las funciones públicas y helpers principales cuentan con documentación de parámetros y salida esperada.

## Prueba de Resiliencia

1. Levantar MongoDB, `bk-beessync-subs`, `bk-beefood` y `get-url-apps`.
2. Mantener `notifications` apagado.
3. Ejecutar login.
4. Crear datos base del dominio Beefood mediante GraphQL.
5. Solicitar deployment.

Resultado esperado: el deployment termina en `COMPLETED`, pero `notificationStatus` queda en `FAILED`.

## Prueba De SMS

1. Configurar Twilio en `notifications/.env`.
2. Definir `NOTIFICATIONS_SMS_ENABLED=true`.
3. Definir `NOTIFICATIONS_TEST_PHONE` con un teléfono verificado en Twilio.
4. Enviar un evento de deployment a `POST http://localhost:3004/events/deployment`.
5. Consultar `GET http://localhost:3004/events`.

Resultado esperado: el evento incluye `smsStatus`, `smsProvider`, `smsMessage` y, si falla, `smsError`.

## Prueba de Carga

Ejecutar:

```bash
k6 run load-tests/smoke.k6.js
```

Escenario:

- 50 usuarios virtuales.
- 30 segundos.
- Endpoints de login y eventos.

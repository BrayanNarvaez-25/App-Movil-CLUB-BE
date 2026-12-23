# Progreso de implementación · App-Movil-CLUB-BE

| Fase | Nombre | Rama | Tag | Estado |
|---|---|---|---|---|
| 0 | Reconocimiento y línea base | `chore/fase-00-reconocimiento` | `v0.1.0` | Completada |
| 1 | Acceso | `fix/fase-01-acceso` | `v0.2.0` | Completada |
| 2 | Registro de garantía y puntos | `fix/fase-02-garantias` | `v0.3.0` | Completada |
| 3 | Navegación y módulos por perfil | `fix/fase-03-navegacion` | `v0.4.0` | Completada |
| 4 | Verificación de lo pendiente | `fix/fase-04-verificacion` | `v0.5.0` | Completada |
| 5 | Cierre y regresión | `chore/fase-05-cierre` | `v0.6.0` | Completada |

## Detalle por fase

### Fase 0 · Reconocimiento y línea base
- [x] Línea base en `main` con `package-lock.json` y tag `baseline-prototipo`.
- [x] `AGENTS.md` y `docs/CAMBIOS.md` creados.
- [x] `docs/MAPA.md`, `docs/PROGRESO.md`, `docs/SUPUESTOS.md` y `CHANGELOG.md` creados.
- [x] Ejecutor de pruebas (`vitest`) y prueba base en verde.
- [x] Hooks de Git (Husky + commitlint) configurados.
- [x] Scripts de calidad en verde (`npm run lint`, `npm test`, `npm run build`).

### Fase 1 · Acceso
- [x] A1: Eliminado auto-registro de subdistribuidores y estado `cuenta-pendiente`.
- [x] A2: Agregada nueva clave opcional y tres casillas obligatorias en primer ingreso (paso 2).
- [x] A3: Login y recuperación aceptan cédula de 10 dígitos o RUC de 13 con error genérico.
- [x] A4: Guarda de módulos por URL (`hash` y `pathname`) con redirección y aviso por perfil.
- [x] Pruebas unitarias en `accessValidation.test.ts` y `routeGuard.test.ts` en verde.

### Fase 2 · Registro de garantía y puntos
- [x] G1: Rechazo de serie ya activada con `"Esta batería ya fue activada el dd/mm/aaaa"` y estado único `"Registrada"`.
- [x] G2: Distribuidor y Mayorista registran garantía sin sumar puntos ni generar movimientos.
- [x] G3: Formulario manual de vehículo y cliente final cuando la placa no existe en el directorio.
- [x] G4: Correo electrónico obligatorio del cliente final con validación de formato.
- [x] G5: Validación de kilometraje entero positivo y mayor o igual al último registro del vehículo.
- [x] G6: Protección contra doble envío con botón deshabilitado y clave de idempotencia por serie.
- [x] Pruebas unitarias de G1–G5 en `warrantyRules.test.ts` en verde.

### Fase 3 · Navegación y módulos por perfil
- [x] N1 y N8: Matriz exacta de 19 módulos centralizada en `src/config/modulesConfig.ts` y consumida por Sidebar, BottomNav y guarda de rutas.
- [x] N2: Barra inferior móvil ajustada por perfil con botón Más abriendo el panel lateral.
- [x] N3: Mantenimiento y reconocimiento habilitado como módulo propio (`mantenimiento`) accesible en un toque.
- [x] N4: Panel lateral completo con `canjes`, `terminos` y accesos operativos en Resumen para Distribuidor y Mayorista.
- [x] N5: Botón de WhatsApp visible únicamente en Inicio, con número centralizado en `src/config/appConfig.ts`.
- [x] N6: Cabecera `"Segmento · Tipo · Nivel"` siempre visible tras el login para los 5 perfiles.
- [x] N7: Dashboard de subdistribuidores en Mis clientes (Distribuidor) con KPIs, ranking, alerta >30 días, detalle y descarga CSV.
- [x] Pruebas unitarias en `modulesConfig.test.ts` y `routeGuard.test.ts` en verde.

### Fase 4 · Verificación de lo pendiente
- [x] Beneficios de negocio: porcentaje de catálogo por nivel (40/60/80/100 %), beneficios asignados y estados (`Enviada`, `En evaluación`, `Aprobada`, `Entregada`, `Rechazada`).
- [x] Viajes: requisitos (meta anual y 80 % registro), avance, estados de postulación (`Postulada`, `En revisión`, `Confirmada`) y alcance de red para Distribuidor.
- [x] Mi equipo: traslado de sucursal y baja de dependientes sin exponer/alterar puntos y conservando registros.
- [x] Tablero y Garantías: filtro de fechas y descarga CSV y Excel (`.xls`) del propio negocio.
- [x] Eliminar cuenta: confirmación explícita (`ELIMINAR`), anonimización de garantías y textos legales versionados (Reglamento v2.1 y LOPDP v1.4).
- [x] Mis canjes y Catálogo: línea de tiempo, número de guía y rastreo, error de catálogo con `Reintentar`, idempotencia en canje, devolución de puntos por error y búsqueda tolerante a errores de tipeo.
- [x] Centro de notificaciones (bienvenida, acreditación de puntos, estado de pedidos) en la cabecera.
- [x] Bloqueo tras 3 intentos fallidos y recuperación de clave únicamente por correo electrónico.
- [x] Áreas táctiles de 44 px y control de desbordamiento horizontal verificados.

### Fase 5 · Cierre y regresión
- [x] Recorrido demo (`DemoTour.tsx`) actualizado con Mantenimiento, Mis canjes, CSV/Excel y botón Más.
- [x] Regresión automatizada de los 5 perfiles en `src/regression/allRolesRegression.test.ts` en verde.
- [x] Auditoría final: 0 emojis y 0 `console.log` en `src/` y `docs/`.
- [x] Todos los criterios de aceptación de la Sección 4 cumplidos y `CHANGELOG.md` cerrado (`v0.6.0`).

### Spec 3 · Beneficios (App de usuarios)
- [x] Fase B0 (`v0.7.0`): `docs/CAMBIOS-BENEFICIOS.md`, `docs/MAPA-BENEFICIOS.md`, `AGENTS.md` y alcances de `commitlint`.
- [x] Fase B5 (`v0.8.0`): Contrato de datos, semilla alineada y reglas de cálculo con pruebas.
- [x] Fase B6 (`v0.9.0`): Pantalla de Beneficios (U1–U7) y conservación de solicitudes.
- [x] Fase B7 (`v0.10.0`): Recorrido demo, responsive y regresión final.

### Beneficios elegibles
- [x] Recuperada la lista para elegir y solicitar, integrada con el plan y las metas de la pantalla vigente.
- [ ] Reemplazar las ilustraciones de `public/assets/beneficios/` por fotos reales cuando el cliente las entregue.

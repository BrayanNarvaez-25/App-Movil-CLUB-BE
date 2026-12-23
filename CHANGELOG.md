# Changelog

Todos los cambios notables de este proyecto se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto sigue [Semantic Versioning](https://semver.org/lang/es/).

## [0.11.0] - 2026-12-23

### Agregado
- Catálogo de 29 beneficios con imagen, categoría, contenido del paquete y estado, siempre visible completo.
- Solicitud por paquetes completos, con local de entrega y descuento de lo ya solicitado en el bimestre.
- Avance de las dos metas del bimestre (100 % comercial y 80 % de activación) que habilitan los beneficios.

### Cambiado
- Beneficios se organiza en Elegir, Mi plan y Solicitudes; el plan, las metas de nivel y la ejecución se conservan en Mi plan.
- Los pasos de Beneficios del recorrido demo describen la nueva pantalla.

### Eliminado
- `BusinessBenefitsView` y `BENEFIT_ITEMS`, sin uso y reemplazados por el nuevo catálogo.

## [0.10.0] - 2026-12-22

### Cambiado
- Recorrido demo (`DemoTour.tsx`) actualizado con los 2 nuevos pasos de Beneficios para Distribuidor, Mayorista y Detallista: Mi plan de beneficios (monto y saldo) y Visualizador de metas + ejecución por local (Fase B7).

### Verificado
- Suite completa (28/28 pruebas), compilación, tipos, 0 emojis, 0 `console.log` y 100 % de los archivos nuevos <= 150 líneas.

## [0.9.0] - 2026-12-22

### Agregado
- Nueva pantalla modular de Beneficios (`BenefitsPortalView`, `BenefitsPlanCard`, `BenefitsGoalsVisualizer`, `BenefitsExecutionList`) con monto mensual, saldo, modo `monto`/`categoria`, visualizador de metas por nivel, ejecuciones por local con vista previa de evidencia, historial de periodos y estados vacíos/error con `Reintentar` (U1–U7, Fase B6).

## [0.8.0] - 2026-12-22

### Agregado
- Contrato de datos de Beneficios en `src/types/benefitsContract.ts` alineado a la sección 4 del Spec 3 (Fase B5).
- Semilla simulada (`src/data/benefitsSeed.ts`) con montos por nivel, planes en modo `monto` y `categoria`, locales, periodos y ejecuciones.
- Reglas puras de cálculo en `src/utils/benefitsCalculations.ts` y pruebas unitarias en `src/utils/benefitsCalculations.test.ts`.

## [0.7.0] - 2026-12-22

### Agregado
- Documentación de reconocimiento de Beneficios (`docs/CAMBIOS-BENEFICIOS.md`, `docs/MAPA-BENEFICIOS.md`), reglas en `AGENTS.md` y alcances `ejecucion`, `periodos` y `reportes` en `commitlint.config.cjs` (Fase B0).

## [0.6.0] - 2026-12-22

### Cambiado
- Recorrido demo (`DemoTour.tsx`) actualizado para incluir el módulo propio de Mantenimiento y reconocimiento, Mis canjes, reportes CSV/Excel y menú Más.

### Verificado
- Suite de regresión integral de los 5 perfiles (`src/regression/allRolesRegression.test.ts`) en verde junto a todas las pruebas unitarias.
- Auditoría limpia sin emojis ni `console.log` de depuración; compilación y verificación de tipos aprobadas.

## [0.5.0] - 2026-12-22

### Agregado
- Centro de notificaciones en la cabecera con alertas de bienvenida, acreditación de puntos y cambios de estado de pedidos.
- Exportación Excel (`.xls`) además de CSV en Tablero y Garantías de solo lectura.
- Acciones en Mi equipo para trasladar de sucursal y dar de baja conservando registros históricos.
- Sección de beneficios asignados, estado `Rechazada` en solicitudes y estados `Postulada`, `En revisión` y `Confirmada` en Viajes.
- Número de guía y enlace de rastreo en Mis canjes, estado de error con `Reintentar`, idempotencia en checkout y devolución de puntos ante error.
- Búsqueda tolerante a errores de tipeo en el catálogo (`src/utils/fuzzySearch.ts`).
- Bloqueo temporal tras 3 intentos fallidos de login, recuperación de clave únicamente por correo electrónico, textos legales versionados y confirmación explícita con anonimización al eliminar cuenta.

## [0.4.0] - 2026-12-22

### Agregado
- Configuración centralizada de los 19 módulos fijos en `src/config/modulesConfig.ts` y parámetros de soporte/segmentos en `src/config/appConfig.ts` (N1, N5, N8).
- Módulo propio de Mantenimiento y reconocimiento (`mantenimiento`) y accesos directos en barra inferior y Resumen del negocio (N3, N4).
- Cabecera permanente `"Segmento · Tipo · Nivel"` visible en todos los perfiles tras el login (N6).
- Dashboard de subdistribuidores en Mis clientes (solo Distribuidor) con habilitados, activos, garantías del mes, ranking, alertas mayores a 30 días, detalle y exportación CSV (N7).

### Cambiado
- Barra inferior móvil ajustada por perfil con 4 módulos directos y botón Más (N2).
- Botón flotante de WhatsApp visible únicamente en Inicio (N5).
- Mayorista incorpora Mi equipo, Viajes y Comunicaciones; Detallista incorpora Comunicaciones (N1).

## [0.3.0] - 2026-12-22

### Agregado
- Formulario manual de vehículo (marca, modelo, año) y cliente final (nombre y celular) cuando la placa no existe en el directorio (G3).
- Campo obligatorio de correo electrónico del cliente final en la activación de garantías (G4).
- Protección contra doble envío mediante bloqueo del botón Guardar e idempotencia por serie (G6).
- Pruebas unitarias para reglas de garantías y puntos en `src/utils/warrantyRules.test.ts`.

### Corregido
- Rechazo de series ya activadas con mensaje `"Esta batería ya fue activada el dd/mm/aaaa"` y estado único `"Registrada"` (G1).
- Distribuidor y Mayorista registran garantías sin acreditar puntos ni alterar historial de puntos (G2).
- Validación de kilometraje entero positivo y nunca menor al último registro del vehículo (G5).

## [0.2.0] - 2026-12-22

### Cambiado
- Login y recuperación de clave aceptan cédula de 10 dígitos o RUC de 13 dígitos con error genérico ante formatos inválidos (A3).
- Primer ingreso paso 2 incluye campo de nueva clave opcional (mínimo 8 caracteres, letras y números) y tres casillas obligatorias (términos, comunicaciones y tratamiento de datos) (A2).
- Validación de acceso por módulo desde la URL (`pathname` y `hash`) con redirección y aviso cuando el perfil no tiene permiso (A4).

### Eliminado
- Enlace, pantalla y estado de auto-registro de subdistribuidores (A1).

## [0.1.0] - 2026-12-22

### Agregado
- Línea base del prototipo etiquetada como `baseline-prototipo`.
- Documentación de control del proyecto: `AGENTS.md`, `docs/CAMBIOS.md`, `docs/MAPA.md`, `docs/PROGRESO.md` y `docs/SUPUESTOS.md`.
- Ejecutor de pruebas unitarias (`vitest`) y prueba inicial de reglas del dominio.
- Hooks de Git con Husky (`pre-commit` con `npm run lint` y `commit-msg` con `commitlint`).

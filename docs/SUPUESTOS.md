# Supuestos registrados · App-Movil-CLUB-BE

## Supuestos heredados de la especificación (a confirmar con el cliente)

1. **Separación de "Mis canjes":** El RFP habla de 19 módulos y su matriz lista 18; se separa `canjes` ("Mis canjes") de `catalogo` ("Catálogo y canjes") para completar los 19 identificadores fijos.
2. **Enfoque de "Mis clientes" para Distribuidor:** Se seguirá el RFP (dashboard de subdistribuidores: habilitados, activos, garantías del mes, ranking, alerta >30 días sin registros, detalle y descarga) en lugar de la maqueta inicial de placas y alertas de mantenimiento.
3. **Casillas de consentimiento en primer ingreso:** Se mantienen las dos casillas obligatorias en el paso 1 (Reglamento y LOPDP) y se incorporan las tres casillas obligatorias más clave opcional en el paso 2 de actualización de datos.

## Supuestos técnicos de Fase 0

4. **Línea base Git:** Se incluyó `package-lock.json` en `main` antes de crear el tag `baseline-prototipo` por confirmación del usuario, y se mantiene la rama `develop` sincronizada con `main` al cierre de cada fase, eliminando la rama temporal de la fase.
5. **Ejecutor de pruebas:** Se adopta `vitest` por compatibilidad nativa con Vite 8 y TypeScript sin configuración pesada.

## Supuestos de Beneficios elegibles

6. **Metas de ejemplo:** el cumplimiento comercial es simulado por perfil (Distribuidor y Detallista 100 %, Mayorista 92 %) para mostrar el estado habilitado y el bloqueado.
7. **Branding local:** se muestra en la lista pero no se solicita desde la app; lo coordina Baterías Ecuador.
8. **Paquetes por bimestre:** se usa el plan de ejemplo de la maqueta según el nivel de cada perfil demo (Oro, Plata y Bronce).

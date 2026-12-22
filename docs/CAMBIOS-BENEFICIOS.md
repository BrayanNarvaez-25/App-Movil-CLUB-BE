# Spec de cambios 3 · Beneficios de clientes (app de usuarios + backoffice)

Este documento cambia la lógica de Beneficios de los clientes comerciales (Distribuidor, Mayorista y Detallista) en `App-Movil-CLUB-BE` (fases B0, B5, B6 y B7). Alcance: solo frontend con datos simulados, sin backend.

## Contrato de datos (Sección 4)

- `ModoPlan`: `'monto' | 'categoria'`
- `Categoria`: `'branding' | 'pauta_digital' | 'material_pop' | 'soporte_capacitacion' | 'experiencias_viajes'`
- `EstadoEjecucion`: `'registrada' | 'validada' | 'anulada'`
- `TipoPeriodo`: `'mes' | 'subperiodo' | 'evento'`
- Interfaces: `PlanBeneficios`, `MontoPorNivel`, `Local`, `Periodo`, `Campana`, `Ejecucion`.

## Cambios en la app de usuarios (U1–U7)

- **U1 · Tarjeta "Mi plan de beneficios":** monto mensual, periodo vigente, barra ejecutado vs asignado y saldo; categorías visibles solo en modo `categoria`.
- **U2 · Visualizador "Lo que ganas al llegar a tus metas":** escalera de niveles con monto mensual, nivel actual resaltado, siguiente nivel con `+USD X al mes`, 3 metas con avance y texto fijo `"Baterías Ecuador evalúa tu nivel según estas metas"`. En Diamante: `"Estás en el nivel más alto"`.
- **U3 · Lo ejecutado en tu negocio:** lista de ejecuciones del periodo agrupada por local, filtros por local y categoría, vista previa de evidencia (imagen/PDF), solo lectura, excluyendo anuladas.
- **U4 · Retiro de tablas por unidades/bimestres.**
- **U5 · Historial de periodos:** selector de periodo (vigente y cerrados) con resumen final y saldo trasladado.
- **U6 · Responsive:** 1 columna en 360/390 px, 2 columnas en >= 1024 px para Plan y Visualizador, sin scroll horizontal ni emojis.
- **U7 · Estados vacíos y error:** sin ejecuciones, sin plan asignado y error de carga con `"Reintentar"`.

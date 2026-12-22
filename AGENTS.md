# AGENTS.md

Este es un proyecto EXISTENTE. Lee `docs/CAMBIOS.md` antes de actuar.
- No reescribas ni regeneres pantallas, estilos o datos que ya funcionan. Haz el cambio mínimo en el archivo donde ya vive la lógica.
- Antes de crear algo nuevo, busca si ya existe un componente, servicio o dato reutilizable.
- No cambies el stack, la estructura de carpetas ni las librerías. Adáptate a lo que hay.
- Solo frontend. Sin backend ni llamadas de red reales.
- Sin emojis. Iconos como los que ya usa el proyecto (`lucide-react`). Tipografías, colores y logos actuales intactos.
- Trabaja una sola fase por orden. Al terminar corre los scripts de calidad del proyecto, actualiza `docs/PROGRESO.md` y detente.
- Git: sigue la sección 2 de `docs/CAMBIOS.md` (Conventional Commits, una rama por fase, merge `--no-ff` y tag). Nunca uses `--force` ni `--no-verify`.
- Si algo no está claro, elige el supuesto más simple y regístralo en `docs/SUPUESTOS.md`.
- Respeta `CLEANCODE.md`: archivos nuevos o extraídos <= 100 líneas (máximo absoluto 150), sin comentarios redundantes, sin `console.log` de depuración y sin commits directos a `main`.

## Reglas para Beneficios (Spec 3)
- Lee `docs/CAMBIOS-BENEFICIOS.md` antes de modificar Beneficios.
- Reemplaza solo la pantalla y la lógica de Beneficios; no reescribas lo que ya funciona.
- Usa los tipos y nombres de campo de la sección 4 tal cual (`PlanBeneficios`, `MontoPorNivel`, `Local`, `Periodo`, `Campana`, `Ejecucion`).
- Solo frontend con datos simulados; sin emojis; iconos `lucide-react`.

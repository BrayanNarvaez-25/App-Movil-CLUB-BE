# Changelog

Todos los cambios notables de este proyecto se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto sigue [Semantic Versioning](https://semver.org/lang/es/).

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

# Spec de cambios 1 · App de usuarios Club de la Energía (Baterías Ecuador)

Este documento **no pide construir la app de nuevo**. La app ya existe como prototipo funcional. Aquí solo se listan los **cambios** para cumplir el RFP v2.0 (19/11/2026), por fases y con Git. Alcance: solo frontend, sin backend.

## 0. Cómo usar este documento con Antigravity

1. Abrir en Antigravity el repositorio **existente** de la app. Copiar este archivo a `docs/CAMBIOS.md`.
2. Crear (o completar) `AGENTS.md` con el bloque 0.1.
3. Ejecutar **una fase por vez** con el prompt 0.2. Al terminar, el agente se detiene; revisas en el navegador y recién lanzas la siguiente.
4. Si tu versión ofrece modo de planificación, úsalo y revisa el plan antes de aprobar.

### 0.1 Bloque para AGENTS.md

```
Este es un proyecto EXISTENTE. Lee docs/CAMBIOS.md antes de actuar.
- No reescribas ni regeneres pantallas, estilos o datos que ya funcionan. Haz el cambio mínimo en el archivo donde ya vive la lógica.
- Antes de crear algo nuevo, busca si ya existe un componente, servicio o dato reutilizable.
- No cambies el stack, la estructura de carpetas ni las librerías. Adáptate a lo que hay.
- Solo frontend. Sin backend ni llamadas de red reales.
- Sin emojis. Iconos como los que ya usa el proyecto. Tipografías, colores y logos actuales intactos.
- Trabaja una sola fase por orden. Al terminar corre los scripts de calidad del proyecto, actualiza docs/PROGRESO.md y detente.
- Git: sigue la sección 2 (Conventional Commits, una rama por fase, merge --no-ff y tag). Nunca uses --force ni --no-verify.
- Si algo no está claro, elige el supuesto más simple y regístralo en docs/SUPUESTOS.md.
```

### 0.2 Prompt para cada fase

```
Ejecuta la FASE N de docs/CAMBIOS.md.
1. Crea la rama indicada desde main actualizado.
2. Aplica solo los cambios de esa fase, con commits pequeños según la sección 2.
3. Verifica los criterios de aceptación de cada cambio, corre los scripts de calidad y las pruebas.
4. Actualiza docs/PROGRESO.md y CHANGELOG.md.
5. Haz merge --no-ff a main, crea el tag indicado y detente. Resume qué cambió y qué quedó pendiente.
```

## 1. Lo que ya cumple y no se toca

No modificar, salvo para integrar un cambio de abajo:
- Estética actual: modo oscuro, tipografías Barlow y Barlow Condensed, colores y logos de marca, sidebar que abre con el mouse y cierra al quitarlo, recorrido demo, responsive sin desplazamiento horizontal.
- Login con cédula y clave, error de acceso, primer ingreso con dos casillas (Reglamento y LOPDP) y paso de datos, selector de perfil demo.
- Inicio: tarjeta de puntos, categoría y puntos para la siguiente, vencimiento, KPI, acelerador del mes, tabla de puntos por batería.
- Puntos: tabla por tipo de batería, categorías y escala, acelerador AGM x2, historial.
- Capacitaciones sin puntos, examen y certificado.
- Catálogo, carrito, Mis canjes, Eliminar cuenta, preguntas frecuentes.
- Registro de garantía con QR simulado, autocompletado por placa y mensaje "Garantía activada".
- Mantenimiento y reconocimiento con las 14 causas y los resultados Aceptada, Rechazada y Garantía comercial.
- Resumen, Tablero, Garantías, Club, Beneficios, Viajes y Comunicaciones de los perfiles de negocio.

## 2. Estándares de Git

- **Línea base:** si no hay repositorio, `git init -b main` y un commit `chore(repo): línea base del prototipo existente`. Con `git status` limpio, crear el tag `baseline-prototipo`. Si hay cambios sin guardar, preguntar antes de seguir.
- **Ramas:** `main` siempre compila. Una rama por fase: `feat/…` o `fix/…` según corresponda (nombres en la tabla de fases). Cambios menores: `chore/…`, `docs/…`, `test/…`, `refactor/…`.
- **Commits (Conventional Commits 1.0):** `tipo(alcance): descripción`. Tipos: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`, `build`, `ci`, `perf`. Descripción en español, imperativo, minúscula, sin punto final, máximo 72 caracteres. Alcances: `acceso`, `garantias`, `puntos`, `navegacion`, `perfiles`, `negocio`, `viajes`, `beneficios`, `demo`, `dominio`, `repo`. Pie opcional `Refs: RFP F5`.
- **Atómicos:** un cambio lógico por commit, cada uno compila. Prohibidos `wip`, `varios` y `fix` sin alcance.
- **Ejemplos:** `fix(garantias): rechazar serie ya activada` · `fix(puntos): no sumar puntos a distribuidor ni mayorista` · `feat(garantias): ingreso manual de vehículo con placa inexistente` · `refactor(navegacion): leer módulos por perfil desde la configuración`.
- **Hooks:** si el proyecto aún no tiene Husky y commitlint, agregarlos en la Fase 0 en un commit `chore(repo)` aparte (pre-commit con lint, commit-msg con commitlint). Si ya existen, no tocarlos.
- **Cierre de fase:** calidad en verde, `git merge --no-ff <rama>`, tag anotado de la tabla, borrar la rama local. Con remoto, abrir Pull Request en lugar del merge local.
- **Tags:** si ya hay tags de versión, seguir su numeración subiendo el minor por fase. Si no, la base es `v0.1.0` y cada fase sube el minor (`v0.2.0`, `v0.3.0`…). La tabla usa esa segunda numeración.
- **CHANGELOG.md:** formato Keep a Changelog, una entrada por fase.
- **Prohibido:** `git push --force`, `--no-verify`, reescribir historia de `main`, `git add .` sin revisar `git status`, subir `.env` ni `node_modules`.

## 3. Cambios por fase

| Fase | Contenido | Rama | Tag |
|---|---|---|---|
| 0 | Reconocimiento y línea base | `chore/fase-00-reconocimiento` | `v0.1.0` |
| 1 | Acceso | `fix/fase-01-acceso` | `v0.2.0` |
| 2 | Registro de garantía y puntos | `fix/fase-02-garantias` | `v0.3.0` |
| 3 | Navegación y módulos por perfil | `fix/fase-03-navegacion` | `v0.4.0` |
| 4 | Verificación de lo pendiente | `fix/fase-04-verificacion` | `v0.5.0` |
| 5 | Cierre y regresión | `chore/fase-05-cierre` | `v0.6.0` |

### Fase 0 · Reconocimiento y línea base
**Sin cambiar funcionalidad.** Leer el repositorio y escribir `docs/MAPA.md` con: stack y scripts, estructura de carpetas, dónde está cada cosa (rutas, perfiles y módulos, navegación, datos simulados, reglas de puntos, registro de garantías, login, recorrido demo) y qué pruebas existen. Dejar listos los scripts de calidad y, si no hay, agregar un ejecutor de pruebas mínimo en un commit `chore(repo)` aparte. Crear `docs/PROGRESO.md`, `docs/SUPUESTOS.md` y `CHANGELOG.md`. Aplicar la línea base de la sección 2.
*Criterio de salida:* `MAPA.md` completo, tag `baseline-prototipo` creado, nada de funcionalidad modificada.

### Fase 1 · Acceso
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| A1 | **Quitar el auto-registro.** Eliminar el enlace "¿Eres subdistribuidor nuevo? Regístrate aquí" y su pantalla, y cualquier código de registro. Nadie se registra solo; las cuentas las precarga Baterías Ecuador | F1, RF-ACC-07 | El login no ofrece registro y la ruta antigua no existe |
| A2 | **Primer ingreso, paso 2.** Agregar la **nueva clave opcional** (mínimo 8 caracteres, letras y números) y **tres casillas obligatorias**: términos, autorización de comunicaciones y tratamiento de datos. Sin las tres marcadas no se puede confirmar | F3, RF-DAT-03, RF-DAT-04 | No se confirma con una casilla sin marcar; la clave, si se llena, valida el formato |
| A3 | **Aceptar RUC.** El campo de usuario acepta cédula de 10 dígitos o RUC de 13 (solo validar formato) | F1, aclaración al DFU | Ambos formatos entran; otros dan el error genérico |
| A4 | **Acceso por módulo en la URL.** Un módulo ajeno al perfil no se abre ni escribiendo la URL: redirige con aviso | F2, RF-NAV-03 | Entrar como Dependiente y abrir la ruta del Tablero redirige |

### Fase 2 · Registro de garantía y puntos
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| G1 | **Una serie se activa una sola vez.** Si la serie ya está registrada, rechazar con "Esta batería ya fue activada el dd/mm/aaaa", sin puntos y sin crear el registro. Estado único "Registrada". Hoy la misma serie se puede activar varias veces | F5, RF-GAR-02, RF-GAR-10 | Escanear dos veces la misma serie: la segunda se rechaza y el saldo no cambia |
| G2 | **Distribuidor y Mayorista no ganan puntos.** Registran la garantía y ven "Garantía registrada" sin cifra de puntos. Dependiente, Subdistribuidor y Detallista siguen ganando. Hoy Distribuidor y Mayorista reciben +120 | F5, F13 | El saldo y el historial de puntos del Distribuidor y del Mayorista no cambian al registrar |
| G3 | **Placa inexistente: ingreso manual.** Hoy solo dice "Placa no encontrada". Mostrar el formulario manual de vehículo (marca, modelo, año) y cliente final (nombre y celular) | F5, RF-GAR-04 | Una placa desconocida permite completar y guardar |
| G4 | **Correo del cliente final obligatorio**, con placa encontrada o no. Validar formato | F5, RF-GAR-05 | No guarda sin correo válido |
| G5 | **Kilometraje.** Entero positivo; si el vehículo ya tiene registros, no puede ser menor al último. Hoy acepta 100 km cuando el último era 42.300 | F5 | Un valor menor al último muestra error y no guarda |
| G6 | **Doble envío.** El botón Guardar queda deshabilitado mientras se procesa; reintentar no duplica el registro (clave de idempotencia por serie) | F5, RF-GAR-10 | Dos toques seguidos crean un solo registro |

Agregar pruebas para G1, G2, G4 y G5 en la lógica de puntos y de garantías.

### Fase 3 · Navegación y módulos por perfil
| ID | Cambio | RFP | Aceptación |
|---|---|---|---|
| N1 | **Matriz de módulos.** Hoy el Mayorista no ve Mi equipo, Viajes ni Comunicaciones, y el Detallista no ve Comunicaciones. Corregir según la matriz de abajo | F2 | Cada perfil ve exactamente su columna |
| N2 | **Barra inferior.** Dependiente, Subdistribuidor y Detallista: **Inicio, Activar, Mantenimiento, Catálogo y Más**. Distribuidor: **Resumen, Clientes, Tablero, Garantías y Más**. Mayorista: **Resumen, Equipo, Tablero, Garantías y Más**. Hoy es Inicio, Catálogo, Registrar, Puntos y Perfil | F4, RF-NAV-01, F13 | La barra coincide por perfil en 390 px |
| N3 | **Mantenimiento y reconocimiento como módulo propio** con acceso directo desde la barra inferior y el sidebar, no solo desde la lista de garantías | F6 | Se llega a Mantenimiento en un toque |
| N4 | **Menú Más / panel lateral** con Mis puntos, Aceleradores, Capacitaciones, Mis canjes, Mi perfil, Términos y LOPDP, Preguntas frecuentes y Cerrar sesión; el Detallista suma su grupo Mi negocio. Distribuidor y Mayorista registran desde accesos en el Resumen y en Más | F4, RF-NAV-02 | Todo módulo del perfil es alcanzable |
| N5 | **Botón de WhatsApp solo en el Inicio** y con el número en la configuración. Hoy aparece en todas las pantallas | F4, RF-HOM-06, RF-PER-06 | Solo se ve en Inicio |
| N6 | **Cabecera "Segmento · Tipo · Nivel"** siempre visible tras el login (por ejemplo "Clientes · Distribuidor · Oro") | F1, RF-ACC-08 | Se ve en los cinco perfiles |
| N7 | **Mis clientes (solo Distribuidor):** debe ser el dashboard de **subdistribuidores**: habilitados y activos, garantías del mes, ranking, alerta de más de 30 días sin registros, detalle por subdistribuidor y descarga. Verificar qué muestra hoy y ajustar solo lo que falte | F14, RF-DCL-01 a 07 | Contenido igual al descrito |
| N8 | **Módulos como configuración.** Si la lista de módulos por perfil está escrita dentro de las pantallas, moverla a un único archivo de configuración con los ids de abajo y que el menú, la barra inferior y la guarda de rutas la lean de ahí (refactor sin cambiar la apariencia) | F2 | Cambiar un módulo en la configuración cambia menú y rutas |

**Matriz de módulos por perfil** (ids fijos: serán los mismos que use el backoffice):

| id | Módulo | Dep. | Subdist. | Distrib. | Mayor. | Detall. |
|---|---|:-:|:-:|:-:|:-:|:-:|
| `inicio` | Inicio | Sí | Sí | - | - | Sí |
| `activar` | Registrar garantía | Sí | Sí | Sí | Sí | Sí |
| `mantenimiento` | Mantenimiento y reconocimiento | Sí | Sí | Sí | Sí | Sí |
| `catalogo` | Catálogo y canjes | Sí | Sí | - | - | Sí |
| `canjes` | Mis canjes | Sí | Sí | - | - | Sí |
| `puntos` | Mis puntos y categorías | Sí | Sí | - | - | Sí |
| `aceleradores` | Aceleradores | Sí | Sí | - | - | Sí |
| `capacitaciones` | Capacitaciones | Sí | Sí | - | - | Sí |
| `resumen` | Resumen del negocio | - | - | Sí | Sí | Sí |
| `equipo` | Mi equipo | - | - | Sí | Sí | - |
| `tablero` | Tablero de registro | - | - | Sí | Sí | Sí |
| `garantias` | Garantías (solo lectura) | - | - | Sí | Sí | Sí |
| `club` | Club de la Energía | - | - | Sí | Sí | Sí |
| `beneficios` | Beneficios | - | - | Sí | Sí | Sí |
| `viajes` | Viajes | - | - | Sí | Sí | Sí |
| `clientes` | Mis clientes | - | - | Sí | - | - |
| `comunicaciones` | Comunicaciones | - | - | Sí | Sí | Sí |
| `perfil` | Mi perfil y actualización de datos | Sí | Sí | Sí | Sí | Sí |
| `terminos` | Términos, LOPDP y preguntas frecuentes | Sí | Sí | Sí | Sí | Sí |

### Fase 4 · Verificación de lo pendiente
Estas funciones **no se probaron a fondo** al revisar el prototipo. El agente las prueba una por una en el navegador; si algo falla o falta, lo corrige con un commit propio, y si cumple, lo anota en `docs/PROGRESO.md` sin tocar nada.

- Beneficios de negocio: porcentaje del catálogo por nivel (Bronce 40, Plata 60, Oro 80, Diamante 100); **solicitar** un beneficio, "Mis solicitudes" y sus estados (Enviada, En evaluación, Aprobada, Entregada, Rechazada); beneficios asignados al usuario.
- Viajes: requisitos (meta anual y 80 % de registro), avance, **postulación** con estados Postulada, En revisión y Confirmada; el distribuidor ve solo sus subdistribuidores.
- Mi equipo: mover de sucursal y dar de baja sin ver ni modificar puntos y conservando registros.
- Tablero y Garantías: filtro de fechas y **descarga CSV y Excel solo de su propio negocio**.
- Eliminar cuenta: pide confirmación explícita y deja las garantías anonimizadas; textos legales versionados y consultables.
- Mis canjes: línea de tiempo, guía y enlace de rastreo; estado de error del catálogo con "Reintentar"; un canje repetido no se duplica; un canje por error devuelve los puntos.
- Catálogo: filtro "Solo con mis puntos disponibles" y búsqueda tolerante a errores de tipeo.
- Centro de notificaciones (bienvenida, acreditación de puntos, estado del pedido).
- Bloqueo de cuenta tras intentos fallidos y recuperación de clave solo por correo.
- Sin desplazamiento horizontal en 360 px y áreas táctiles de 44 px en las pantallas modificadas.

### Fase 5 · Cierre y regresión
Recorrer los cinco perfiles de punta a punta (login, primer ingreso, registrar garantía, ganar o no ganar puntos, canjear si aplica, módulos). Correr todas las pruebas. Actualizar el recorrido demo si algún paso apunta a algo que cambió (barra inferior, Mantenimiento). Completar `CHANGELOG.md`. *Salida:* criterios de la sección 4 cumplidos.

## 4. Criterios de aceptación finales

- [ ] No existe pantalla ni enlace de registro.
- [ ] Una serie no se activa dos veces; Distribuidor y Mayorista no ganan puntos.
- [ ] Placa inexistente permite ingreso manual; correo del cliente final obligatorio; kilometraje validado.
- [ ] Primer ingreso con clave opcional y tres casillas obligatorias.
- [ ] Cada perfil ve exactamente su columna de la matriz, también por URL.
- [ ] Barra inferior por perfil y Mantenimiento como módulo propio.
- [ ] WhatsApp solo en el Inicio.
- [ ] Mis clientes del Distribuidor es el dashboard de subdistribuidores.
- [ ] Lo de la Fase 4 verificado o corregido y anotado.
- [ ] Nada de lo de la sección 1 cambió de aspecto o comportamiento; sin emojis nuevos.
- [ ] Historial con Conventional Commits y un tag por fase.

## 5. Supuestos a confirmar con el cliente

- El RFP habla de 19 módulos y su matriz lista 18; "Mis canjes" se separa de "Catálogo y canjes" para llegar a 19.
- "Mis clientes" sigue el RFP (subdistribuidores); la maqueta original lo mostraba con placas y alertas de mantenimiento.
- El RFP pide dos casillas en el primer paso y tres en la actualización de datos; se mantienen ambas.

# Spec 1 · App móvil Club de la Energía (Baterías Ecuador)

## 0. Instrucción para Google AI Studio

Construye un prototipo navegable en **React + TypeScript + Tailwind**, con `lucide-react` para iconos. Es una app móvil (mobile first) totalmente responsive, sin backend: datos simulados en memoria y guardado opcional en `localStorage` dentro de `try/catch`. Construye por etapas en el orden de la sección 10 y no omitas pantallas.

## 1. Producto

Programa de fidelización: quienes venden baterías registran garantías escaneando un QR, acumulan puntos y los canjean. Los negocios ven sus metas, niveles, beneficios y viajes. Es **una sola app**: los módulos visibles cambian según el perfil.

## 2. Reglas obligatorias

- Idioma de la interfaz: español (Ecuador).
- **Prohibido usar emojis** en cualquier texto, botón, dato de ejemplo o mensaje. Todos los iconos son de `lucide-react`, con trazo de 1.75 px.
- Usar únicamente los logos adjuntos. No redibujarlos, recolorearlos, deformarlos, rotarlos ni escribir el nombre de la marca con una fuente para imitarlos.
- Si falta un logo, mostrar un recuadro vacío con su nombre de archivo, nunca uno inventado.
- Datos 100 % ficticios. No usar cédulas, teléfonos ni empresas reales.
- Todo botón visible debe hacer algo: navegar, abrir un modal, cambiar un estado o mostrar un aviso.

## 3. Sistema visual (Manual de Marca Baterías Ecuador)

### Colores (tokens CSS)

| Token | Valor | Uso |
|---|---|---|
| `--be-rojo` | #EE3124 | Acción principal, elemento activo, alertas de marca |
| `--be-rojo-hover` | #C9251A | Hover y presionado (derivado del rojo) |
| `--be-amarillo` | #FDB71A | Destacados, puntos, progreso. Texto encima siempre en negro |
| `--be-negro` | #000000 | Fondos oscuros y texto |
| `--be-gris-7` | #878A8F | Texto secundario sobre oscuro, iconos inactivos |
| `--be-gris-3` | #C7C9C8 | Bordes y separadores en claro |
| `--blanco` | #FFFFFF | Superficies claras y texto sobre oscuro |
| `--sup-1` | #121214 | Tarjetas en modo oscuro (neutro de interfaz) |
| `--sup-2` | #1C1C20 | Tarjetas elevadas y campos en oscuro |
| `--linea-osc` | #2A2A2F | Bordes en oscuro |
| `--fondo-claro` | #F4F5F7 | Fondo de áreas de trabajo claras |

Estados (solo para semántica, no como color de marca): éxito #15803D, advertencia #B45309, error #B91C1C, información #1D4ED8.

Contraste: sobre amarillo, texto negro, nunca blanco. Sobre rojo, texto blanco en 16 px semibold o mayor. No usar `--be-gris-7` para texto pequeño sobre blanco: usar #55585E.

### Tipografía (Google Fonts, obligatoria)

- **Barlow** (400, 500, 600, 700) para interfaz y cuerpo.
- **Barlow Condensed** (700, 800) para títulos, cifras grandes e indicadores.
- No usar ninguna otra familia.
- Escala: 12 / 14 / 16 / 20 / 24 / 32 / 44 px. Campos de formulario a 16 px mínimo en móvil.

### Logos (adjuntos)

| Archivo | Dónde usarlo |
|---|---|
| `logo-horizontal-color.png` | Principal: login, cabecera, sidebar expandido |
| `simbolo-color.png` | Sidebar contraído, favicon, icono de app |
| `logo-vertical-color.png` | Splash y espacios angostos |
| `logo-horizontal-blanco.png` | Versión monocroma sobre fondo oscuro |
| `logo-horizontal-negro.png`, `logo-vertical-negro.png` | Versión monocroma con fondo negro |
| `logo-vertical-blanco.png` | Vertical monocromo sobre fondo oscuro |
| `logo-cuadrado.png` | Portada del login en escritorio |

Reglas: ancho mínimo del logo horizontal 60 px; dejar alrededor un área libre igual al ancho de la letra "E" de ECUADOR; alinear a la izquierda o derecha en cabeceras.

### Recursos gráficos

- Líneas inclinadas del símbolo como patrón sutil (SVG/CSS, opacidad baja) en cabeceras, login y estados vacíos.
- Eslogan "La potencia del Ecuador": solo en login y splash, como texto en Barlow ExtraBold.
- Radios: 8 px en campos y botones, 14 px en tarjetas. Sombras suaves solo en claro.

## 4. Sidebar desplegable

- **Contraído:** 72 px, solo iconos y `simbolo-color.png`.
- **Al pasar el mouse:** se expande a 264 px con etiquetas y `logo-horizontal-color.png`.
- **Al quitar el mouse:** se cierra solo.
- Transición de 220 ms ease-out; abrir con retardo de 80 ms y cerrar con 200 ms para evitar parpadeos.
- Expandido se superpone al contenido, sin moverlo.
- Fondo negro. Activo: fondo rojo, texto blanco y barra amarilla de 3 px a la izquierda.
- Grupos con título; el grupo del elemento activo queda abierto.
- En contraído, los contadores pendientes se ven como punto amarillo sobre el icono.
- Accesible: se expande también con foco de teclado y se cierra con Escape.
- Botón "Fijar navegación" al pie (apagado por defecto).
- **Táctil o menos de 1024 px:** no hay hover. Se convierte en panel lateral que abre con botón de menú y cierra al tocar fuera o al elegir una opción.

## 5. Diseño responsive

Probar en 360, 390, 768, 1024, 1440 y 1920 px. Sin desplazamiento horizontal de página. Áreas táctiles de 44 px como mínimo.

### Estilo de la app

Modo oscuro, como la maqueta actual: fondo negro, tarjetas `--sup-1`, tarjeta principal de puntos en amarillo sólido con texto negro, cifras grandes en Barlow Condensed, botón principal rojo o amarillo a todo el ancho.

Navegación:
- **Menos de 1024 px:** barra inferior con 5 accesos según el perfil (el central, "Registrar", destacado) y botón de menú que abre el panel lateral con todo.
- **1024 px o más:** sidebar de la sección 4, sin barra inferior, contenido en rejilla de 2 a 4 columnas con ancho máximo de 1200 px. No dibujar un marco de teléfono.

## 6. Perfiles y módulos

| Módulo | Dependiente | Subdistribuidor | Distribuidor | Mayorista | Detallista |
|---|:-:|:-:|:-:|:-:|:-:|
| Inicio con puntos | Sí | Sí | - | - | Sí |
| Registrar garantía (QR) | Sí | Sí | Sí | Sí | Sí |
| Mantenimiento y reconocimiento | Sí | Sí | Sí | Sí | Sí |
| Catálogo y canjes | Sí | Sí | - | - | Sí |
| Mis puntos y categorías | Sí | Sí | - | - | Sí |
| Capacitaciones | Sí | Sí | - | - | Sí |
| Aceleradores | Sí | Sí | - | - | Sí |
| Resumen del negocio | - | - | Sí | Sí | Sí |
| Tablero y garantías (solo lectura) | - | - | Sí | Sí | Sí |
| Club: metas, niveles y beneficios | - | - | Sí | Sí | Sí |
| Mi equipo, Mis clientes | - | - | Sí | - | - |
| Viajes | - | - | Sí | - | Sí |
| Comunicaciones | - | - | Sí | - | Sí |
| Mi perfil y legales | Sí | Sí | Sí | Sí | Sí |

## 7. Pantallas

### Acceso
1. **Login:** cédula y clave, mostrar/ocultar, "Olvidé mi clave". En el prototipo, selector "Entrar como" con los 5 perfiles.
2. **Primer ingreso:** aceptar reglamento del programa y protección de datos (LOPDP), ambos obligatorios.
3. **Completar datos:** precargados (cédula, nombres, distribuidor, tienda); editar celular (10 dígitos, inicia en 09), correo y fecha de nacimiento.
4. **Registro de subdistribuidor:** código de registro, datos, distribuidor, clave (8 caracteres mínimo, letras y números), estado "Cuenta pendiente" de aprobación.
5. **Cuenta eliminada:** confirmación.

Los demás perfiles no se registran solos: Baterías Ecuador carga su base.

### Inicio (dependiente, subdistribuidor, detallista)
- Saludo y avatar con iniciales.
- Tarjeta de puntos: acumulados, disponibles, canjeados, categoría, barra hacia la siguiente, ganados este mes y fecha de vencimiento (31/12).
- Contadores de activaciones y mantenimientos.
- Banner "Acelerador del mes".
- Tabla de puntos por tipo de batería.
- Accesos: "Registrar garantía" y "Mantenimiento".

### Garantías
1. **Lector QR:** visor de cámara simulado, botón "Simular lectura", Cancelar.
2. **Activación:** modelo y serie autocompletados; el usuario solo ingresa placa (botón Buscar) y kilometraje. Vehículo y cliente final se completan solos. No guardar sin placa encontrada y kilometraje. Éxito: "+N puntos".
3. **Detalle y mantenimiento:** fecha y km de activación, historial, registrar nuevo mantenimiento.
4. **Reconocimiento de garantía:** estado de mantenimientos, garantía restante en km y meses, kilometraje actual y lista de verificación física (fuga por desfogue, carga baja, fuga en sellado, vaso circuitado, vástago vacío, bornes en mal estado, caja o tapa rota, contador de km dañado, electrolito contaminado, instalación inapropiada, electrolito bajo, placas sulfatadas, recalentamiento, sobrecarga).
5. **Resultado:** "Aceptada" (cuánto cubre la garantía y cuánto asume el cliente) o "Rechazada" con opción de "Garantía comercial".

### Catálogo y canjes
El catálogo real vendrá por API de un proveedor de loyalty; simular esos datos en un archivo aparte (`catalogService.ts`).
1. Inicio del catálogo: banner, categorías (Hogar, Cocina, Tecnología, Cuidado personal, Tarjetas), carruseles Novedades y Más canjeados.
2. Listado con búsqueda, categorías, subcategorías y filtro "Solo con mis puntos disponibles".
3. Detalle de producto: fotos, marca, características, cantidad, stock, agregar o canjear ahora.
4. Carrito: total, disponibles, saldo restante, dirección (agregar, o marcar que recibe un tercero). Bloquear si faltan puntos o dirección.
5. Confirmación con número de orden y plazo de 20 días hábiles.
6. Encuesta breve (dos calificaciones de 1 a 5 y comentario).
7. Mis canjes: en curso y anteriores, estado Recibido, En preparación, En camino, Entregado.

### Puntos, capacitaciones y aceleradores
- **Mis puntos:** disponibles = acumulados - canjeados; la categoría depende de los acumulados y no baja al canjear; historial.
- **Aceleradores:** lista con condición, multiplicador y vigencia.
- **Capacitaciones:** una por mes (video simulado), examen de 10 preguntas, 1 reintento, aprobación y certificado descargable. No otorgan puntos.

### Negocio (distribuidor, mayorista, detallista)
- **Resumen:** porcentaje de baterías registradas frente a compradas (anillo), registros del mes, dependientes activos, nivel y avance al siguiente, ranking por local, garantías recientes.
- **Mi equipo:** dependientes por sucursal y código de invitación; los puntos y la membresía los administra Baterías Ecuador.
- **Tablero:** registros por sucursal y dependiente, evolución mensual, compradas frente a registradas, filtros, descarga CSV.
- **Garantías:** listado con filtro por fechas, solo lectura.
- **Club de la Energía:** nivel actual, metas de unidades y de registro, beneficios por nivel.
- **Beneficios:** categorías (por ejemplo, branding local, pauta digital, material POP), solicitar y ver estado (Enviada, En evaluación, Aprobada, Entregada).
- **Viajes:** destinos, unidades por encima de la meta anual, avance, requisitos, postulación.
- **Mis clientes:** placas con alertas (mantenimiento vencido, reposición sugerida, al día).
- **Comunicaciones:** avisos con estado leído o no leído.
- El detallista suma esto a lo del dependiente.

### Cuenta
Perfil (datos, foto, direcciones), reglamento, preguntas frecuentes, cerrar sesión, eliminar cuenta con confirmación. Botón flotante de soporte por WhatsApp (icono `MessageCircle`), sin tapar la barra inferior.

## 8. Reglas y datos de ejemplo

- **Puntos por batería:** FE 10, HP 20, HD 30, SHD 40, MP 60, MHD 60, EFB 60, AGM 60.
- **Categorías:** Rayo FE (0-5.000), Full Equipo (5.001-6.500), High Power (6.501-8.000), Mega Power (8.001-10.000), Heavy Duty (10.001-13.000), Legend AGM (13.001 en adelante).
- **Acelerador:** doble de puntos en AGM durante el mes; debe aplicarse al cálculo.
- **Niveles de negocio (unidades al año / % mínimo de registro):** Bronce 2.000 / 75, Plata 2.200 / 80, Oro 2.420 / 85, Diamante 2.662 / 90. El nivel es el menor de ambos criterios.
- **Catálogo de beneficios por nivel:** Bronce 40 %, Plata 60 %, Oro 80 %, Diamante 100 %. Solicitar requiere 80 % de registro.
- **Viajes:** Galápagos (+300 unidades sobre la meta, 15 cupos), Punta Cana (+500, 10 cupos).
- Los puntos, el saldo y el historial deben actualizarse en todas las pantallas tras registrar o canjear.

## 9. Recorrido demo

### Comportamiento común

- Se ofrece al primer ingreso ("Iniciar recorrido" / "Ahora no") y se puede repetir desde el botón "Recorrido demo" (icono `PlayCircle`) en la cabecera.
- Resalta el elemento con un foco (fondo atenuado) y un globo con título, texto de máximo dos líneas y "Paso X de Y".
- Controles: Anterior, Siguiente, Saltar. Teclado: flechas y Escape.
- Navega solo entre pantallas y abre el sidebar cuando un paso apunta a él (y lo deja fijo mientras dura ese paso).
- Si el elemento no está visible en el tamaño actual, el globo se muestra como hoja inferior.
- "Reiniciar demo" restaura los datos de ejemplo.

- **Dependiente (9 pasos):** tarjeta de puntos, categoría, acelerador, Registrar, lector QR, activación con puntos ganados, catálogo, mis canjes, menú lateral.
- **Distribuidor (7 pasos):** anillo de registro, nivel, ranking, tablero, beneficios, viajes, menú lateral.
- Para los demás perfiles, reutilizar los pasos de los módulos que tengan.

## 10. Orden de construcción
1. Tokens, tipografías, logos, navegación y sidebar.
2. Acceso y perfiles.
3. Inicio y garantías.
4. Catálogo, canjes, puntos, capacitaciones.
5. Módulos de negocio.
6. Recorrido demo y revisión responsive.

## 11. Criterios de aceptación
- [ ] Ningún emoji en toda la app.
- [ ] Solo Barlow y Barlow Condensed; solo los colores de la sección 3.
- [ ] Sidebar abre al pasar el mouse y cierra al quitarlo; en táctil abre con botón.
- [ ] Cada perfil ve únicamente sus módulos.
- [ ] Flujo completo registrar garantía, ganar puntos y canjear.
- [ ] Recorrido demo funciona en móvil y escritorio.
- [ ] Sin desplazamiento horizontal en 360 px.

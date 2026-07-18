# Guía de uso — Acopio Amigo

Esta guía está pensada para cualquier persona que use la herramienta, **sin necesidad de
conocer Teoría de Colas**. Explica qué significa cada campo y cómo interpretar los resultados.

## 1. ¿Qué problema resuelve?

En un centro de acopio post-desastre, las familias y camiones llegan a buscar suministros
(agua, comida, kits) y son atendidos en **puestos de entrega**. Si llegan más rápido de lo que
se puede atender, se forman colas largas y tiempos de espera excesivos. Esta herramienta calcula,
a partir de datos simples, **cuánto tendrán que esperar las familias** y **cuántos puestos de
entrega hacen falta** para evitar el colapso del sistema.

## 2. Datos del centro de acopio

En la primera tarjeta ("Datos del centro de acopio") se ingresan:

- **λ (lambda) — Llegadas por hora**: cuántas familias o camiones llegan al centro en promedio
  cada hora. Es la "demanda".
- **μ (mu) — Familias atendidas por hora, por puesto**: qué tan rápido un puesto de entrega
  atiende a una familia. Es la "capacidad" de cada puesto.
- **c — Puestos de entrega activos**: cuántos puestos están funcionando en simultáneo (por
  ejemplo, voluntarios o ventanillas de entrega).

### Escenarios de demanda (presets editables)

En vez de adivinar el valor de λ, puedes usar un botón de preset. Por defecto vienen tres,
guardados en la base de datos SQLite:

- **Flujo normal**: operación estable, sin picos (multiplicador ×1).
- **Réplica sísmica**: la demanda sube 1.5 veces (por ejemplo, tras una réplica que genera
  nuevas necesidades).
- **Pico crítico**: la demanda sube 2.5 veces, representando las primeras 48 horas tras el
  evento, cuando la afluencia es máxima.

Estos presets son completamente **editables**: puedes agregar tus propios escenarios de demanda
(nombre + multiplicador de λ) con el formulario debajo de los botones, y eliminar cualquiera
pasando el cursor sobre él y haciendo clic en la "×" que aparece. Como se guardan en la misma
base de datos SQLite que los escenarios, tus presets personalizados persisten entre sesiones.

## 3. Prueba rápida paso a paso

Si quieres probar la aplicación por primera vez, sigue este orden recomendado:

1. **Abre la aplicación** en el navegador y deja los valores predeterminados de entrada.
2. **Observa el panel de resultados**: verás el estado del sistema, la utilización ρ y los tiempos de espera.
3. **Prueba un preset** como "Réplica sísmica" o "Pico crítico" para ver cómo cambian las colas y el tiempo de espera.
4. **Cambia el número de puestos de entrega** con el slider para comparar si el sistema se estabiliza al aumentar la capacidad.
5. **Revisa el simulador de sensibilidad** para ver cómo crece el tiempo de espera cuando la demanda sube.
6. **Guarda un escenario** con un nombre y una nota breve si quieres compararlo luego con otros casos.
7. **Abre la pestaña "Reporte"** y usa la opción de imprimir o exportar a PDF para preparar una entrega o una defensa.

Este flujo permite comprobar de forma sencilla la lógica del modelo, la relación entre demanda y capacidad y la utilidad de la recomendación operativa.

## 4. Cómo leer los resultados

La tarjeta "Resultados del sistema" muestra:

| Indicador | Qué significa en términos simples |
|---|---|
| **Familias en el sistema (Ls)** | Cuántas familias hay en total, contando las que esperan y las que están siendo atendidas, en un momento dado. |
| **Familias esperando en cola (Lq)** | Cuántas familias están solo esperando su turno (sin contar las que ya están siendo atendidas). |
| **Tiempo total en el sistema (Ws)** | Cuánto tiempo pasa, en promedio, una familia desde que llega hasta que termina de ser atendida. |
| **Tiempo de espera en cola (Wq)** | Cuánto tiempo espera, en promedio, una familia antes de que la empiecen a atender. |
| **Utilización (ρ)** | Qué tan "ocupados" están los puestos de entrega, en porcentaje. Cerca de 100% significa que el sistema está al límite. |

Si la utilización es muy alta (barra roja / mensaje de colapso), la aplicación te dirá cuántos
puestos adicionales necesitas para estabilizar el sistema.

## 5. Simulador de sensibilidad

La sección "Sensibilidad ante la demanda" muestra, en un gráfico de barras, cómo aumentaría el
tiempo de espera si la cantidad de llegadas por hora sigue subiendo, manteniendo la misma
cantidad de puestos. Esto ayuda a **anticipar** qué pasaría si la situación empeora (por ejemplo,
una réplica sísmica que duplica la afluencia), sin tener que esperar a que ocurra.

## 6. Optimizador de recursos (costos)

Esta sección responde la pregunta: *"¿Cuántos puestos de entrega es lo más conveniente tener
activos?"*. Se ingresan dos costos (ilustrativos, ajustables):

- **C1**: cuánto cuesta operar cada puesto de entrega por hora (personal, logística).
- **C2**: cuánto "cuesta" que una familia esté esperando (impacto social/operativo) por hora.

La tabla muestra, para cada cantidad de puestos, el costo total esperado. La fila resaltada en
verde es la cantidad de puestos que minimiza ese costo total — ni muy pocos (colas largas) ni
demasiados (desperdicio de recursos).

## 7. Escenarios guardados (base de datos SQLite)

La sección "Escenarios guardados" te permite:

- **Guardar** la configuración actual (λ, μ, c, C1, C2) con un nombre y una nota opcional.
- **Cargar** cualquier escenario guardado para volver a esa configuración con un clic.
- **Comparar** hasta 3 escenarios a la vez marcando sus casillas: aparece una tabla con ρ, Ls y
  Wq de cada uno, lado a lado.
- **Eliminar** escenarios que ya no necesites.

Estos datos se guardan en una base de datos **SQLite real, compilada a WebAssembly**, que corre
enteramente en tu navegador (no hay servidor ni internet involucrado). La base persiste
automáticamente en el almacenamiento local del navegador, así que tus escenarios siguen ahí
la próxima vez que abras la aplicación en el mismo navegador y computador.

## 8. Reporte imprimible

En la pestaña **"Reporte"** (arriba a la derecha) se genera una vista limpia, en blanco y negro,
con el resumen del escenario actual: parámetros, resultados (Ls, Lq, Ws, Wq, ρ), la tabla de
optimización de costos y una recomendación operativa en una sola oración. Usa el botón
**"Imprimir / Exportar PDF"** (o `Ctrl+P` / `Cmd+P`) para imprimirlo o guardarlo como PDF —
útil para anexar a la entrega escrita o mostrar en la defensa.

## 9. Funcionalidades "Próximamente"

Al final de la página verás una tarjeta marcada como **Próximamente**: modelar la capacidad
física máxima del centro de acopio (modelo M/M/c/K). Es una funcionalidad que el equipo
identificó como valiosa pero que queda fuera del alcance de esta primera versión del MVP.

## 10. Sobre los datos

Todos los valores por defecto son **datos simulados (dummy)**, construidos para ser
técnicamente coherentes con un centro de acopio mediano en un escenario post-sísmico. No
provienen de un centro de acopio real. Los detalles y justificación de estos valores están en
[`INFORME_TEORIA_COLAS.md`](INFORME_TEORIA_COLAS.md).

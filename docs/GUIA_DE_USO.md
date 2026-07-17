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

### Escenarios de demanda (presets)

En vez de adivinar el valor de λ, puedes usar un botón:

- **Flujo normal**: operación estable, sin picos.
- **Réplica sísmica**: la demanda sube 1.5 veces (por ejemplo, tras una réplica que genera
  nuevas necesidades).
- **Pico crítico**: la demanda sube 2.5 veces, representando las primeras 48 horas tras el
  evento, cuando la afluencia es máxima.

## 3. Cómo leer los resultados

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

## 4. Simulador de sensibilidad

La sección "Sensibilidad ante la demanda" muestra, en un gráfico de barras, cómo aumentaría el
tiempo de espera si la cantidad de llegadas por hora sigue subiendo, manteniendo la misma
cantidad de puestos. Esto ayuda a **anticipar** qué pasaría si la situación empeora (por ejemplo,
una réplica sísmica que duplica la afluencia), sin tener que esperar a que ocurra.

## 5. Optimizador de recursos (costos)

Esta sección responde la pregunta: *"¿Cuántos puestos de entrega es lo más conveniente tener
activos?"*. Se ingresan dos costos (ilustrativos, ajustables):

- **C1**: cuánto cuesta operar cada puesto de entrega por hora (personal, logística).
- **C2**: cuánto "cuesta" que una familia esté esperando (impacto social/operativo) por hora.

La tabla muestra, para cada cantidad de puestos, el costo total esperado. La fila resaltada en
verde es la cantidad de puestos que minimiza ese costo total — ni muy pocos (colas largas) ni
demasiados (desperdicio de recursos).

## 6. Funcionalidades "Próximamente"

Al final de la página verás dos tarjetas marcadas como **Próximamente**. Son funcionalidades que
el equipo identificó como valiosas pero que quedan fuera del alcance de este MVP inicial:

- Modelar la capacidad física máxima del centro de acopio.
- Guardar y comparar varios escenarios lado a lado.

## 7. Sobre los datos

Todos los valores por defecto son **datos simulados (dummy)**, construidos para ser
técnicamente coherentes con un centro de acopio mediano en un escenario post-sísmico. No
provienen de un centro de acopio real. Los detalles y justificación de estos valores están en
[`INFORME_TEORIA_COLAS.md`](INFORME_TEORIA_COLAS.md).

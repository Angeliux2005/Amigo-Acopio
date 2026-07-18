# Informe técnico — Teoría de Colas aplicada a un centro de acopio post-desastre

**Proyecto:** Acopio Amigo
**Asignatura:** Investigación de Operaciones II (042571T) — UNET
**Unidad II:** Teoría de Colas

## 1. Descripción del problema

Tras un evento sísmico (referencia: doblete sísmico en Venezuela), se establecen centros de
acopio donde familias afectadas y camiones de ayuda humanitaria llegan a recibir suministros
básicos (agua, alimentos, kits de higiene). El cuello de botella logístico identificado es la
**entrega de suministros en el centro de acopio**: si la tasa de llegada de familias supera la
capacidad de los puestos de entrega, se generan colas largas, tiempos de espera excesivos y
riesgo de colapso del sistema en las horas críticas post-evento.

**Propósito del MVP:**

1. Diseñar la estructura del sistema de atención del centro de acopio.
2. Optimizar los recursos existentes (número de puestos de entrega) para minimizar los tiempos
   de espera, balanceando costo operativo vs. costo social de espera.
3. Evaluar la sensibilidad del sistema ante fluctuaciones drásticas de la demanda (réplicas,
   picos post-desastre).
4. Recomendar escalabilidad (cuántos puestos adicionales activar) cuando el servicio esté cerca
   de colapsar.

## 2. Justificación: ¿por qué es susceptible de modelarse con colas?

El escenario cumple los elementos clásicos de un sistema de colas:

- **Fuente de entrada**: población de familias/camiones afectados por el desastre, considerada
  de tamaño **infinito** (no se ve afectada de forma significativa por el número de familias ya
  en el sistema).
- **Patrón de llegadas**: se asume un **proceso Poisson** con tasa λ (llegadas por hora), lo
  cual es la suposición estándar para llegadas de clientes/usuarios cuando no hay coordinación
  previa entre ellos — consistente con cómo llegan familias de forma espontánea a un centro de
  acopio.
- **Cola**: capacidad **infinita** en este MVP (no se rechazan familias por falta de espacio en
  la fila; la limitación física del centro queda como funcionalidad "Próximamente").
- **Disciplina de la cola**: **FIFO** (orden de llegada), la más justa y esperable en un contexto
  humanitario sin categorización de prioridad en esta primera versión.
- **Mecanismo de servicio**: uno o más **puestos de entrega en paralelo** (voluntarios o
  ventanillas), cada uno con tiempo de servicio exponencial de tasa μ.

## 3. Notación de Kendall

El modelo implementado es:

```
M / M / c : FIFO / ∞ / ∞
```

- **M** (llegadas): proceso de Poisson / distribución exponencial entre llegadas.
- **M** (servicio): distribución exponencial del tiempo de servicio.
- **c**: número de puestos de entrega en paralelo (servidores), configurable por el usuario.
- **FIFO**: disciplina de la cola.
- **∞**: capacidad de la cola (sin límite en este MVP).
- **∞**: tamaño de la fuente de entrada (población infinita).

Cuando c = 1, el modelo se reduce naturalmente al caso **M/M/1**.

## 4. Diagrama de tasas (nacimiento-muerte)

Sistema de colas con tasa de llegada constante λ y tasa de servicio dependiente del número de
servidores ocupados (hasta c):

```
        λ         λ         λ              λ                λ
   0 ───────► 1 ───────► 2 ───────► ... ─────────► c ─────────────► c+1 ──► ...
     ◄───────   ◄───────   ◄───────      ◄─────────       ◄─────────
        μ         2μ        3μ              cμ                cμ
```

- Para n < c estados: tasa de salida = n·μ (solo n servidores ocupados).
- Para n ≥ c estados: tasa de salida = c·μ (los c servidores están saturados y el resto espera).

## 5. Formulación del modelo

Sea ρ = λ / (c·μ) el factor de utilización (debe cumplirse ρ < 1 para que el sistema sea
estable; en caso contrario, la cola crece indefinidamente).

**Probabilidad de sistema vacío:**

```
P0 = [ Σ(n=0 a c-1) (λ/μ)ⁿ / n!  +  (λ/μ)^c / (c! · (1-ρ)) ]⁻¹
```

**Número esperado de clientes en cola:**

```
Lq = [ P0 · (λ/μ)^c · ρ ] / [ c! · (1-ρ)² ]
```

**Número esperado de clientes en el sistema:**

```
Ls = Lq + λ/μ
```

**Tiempos de espera (Ley de Little):**

```
Wq = Lq / λ        Ws = Wq + 1/μ
```

Estas fórmulas están implementadas en [`src/lib/queueing.ts`](../src/lib/queueing.ts) y
validadas en [`src/lib/queueing.test.ts`](../src/lib/queueing.test.ts) contra el Ejemplo 18.9-2
del material de clase (λ=17.5, μ=10 → c óptimo=4, con Ls≈1.842).

## 6. Interpretación práctica de los resultados

La herramienta no solo calcula métricas; también permite tomar decisiones operativas. En la práctica, los indicadores clave son:

- **ρ cerca de 1**: el sistema está al límite. La cola crece rápidamente y cualquier aumento de demanda puede provocar un colapso.
- **Lq y Wq altos**: indican que muchas familias esperan demasiado tiempo antes de ser atendidas.
- **Ls alto**: significa que el centro está cargado de personas en espera y en proceso de atención simultáneamente.

Por eso, la aplicación resalta cuando la situación está cerca de colapsar y recomienda cuántos puestos adicionales conviene habilitar. Esta lógica es especialmente útil en los primeros días post-desastre, cuando la demanda puede subir de forma abrupta.

## 7. Modelo de costos (optimización de recursos)

Para responder "¿cuántos puestos de entrega conviene tener activos?", se usa el modelo de
costos:

```
ETC(c) = EOC(c) + EWC(c) = C1·c + C2·Ls(c)
```

Donde:

- **C1**: costo marginal de operar un puesto de entrega por unidad de tiempo (personal,
  logística).
- **C2**: costo de espera por unidad de tiempo por cada familia en el sistema (costo social /
  operativo de la demora).

El motor evalúa ETC(c) para c = ⌈λ/μ⌉ hasta un máximo configurable, y selecciona el c que
minimiza el costo total esperado. Esto se implementa en `calculateCostTable` y `findOptimalC`
(`src/lib/queueing.ts`).

## 8. Sensibilidad y escalabilidad

Además del modelo puntual, la aplicación:

- Permite simular **presets de demanda** (flujo normal, réplica sísmica, pico crítico) que
  multiplican λ, mostrando cómo se degrada Wq/Lq ante escenarios más severos.
- Calcula el **número mínimo de servidores recomendado** (`recommendServers`) para mantener
  ρ por debajo de un umbral de seguridad (85% por defecto), anticipando el punto en que el
  sistema debe escalar antes de colapsar.

## 9. Datos utilizados (data dummy)

Los valores por defecto son simulados pero técnicamente coherentes:

| Parámetro | Valor base | Justificación |
|---|---|---|
| λ (llegadas) | 15 familias/hora | Flujo moderado típico de un centro de acopio mediano en operación normal. |
| μ (servicio) | 8 familias/hora por puesto | Un puesto de entrega tarda en promedio ~7.5 minutos por familia (revisión de necesidades + entrega de kit). |
| c (puestos iniciales) | 2 | Configuración mínima típica de un centro con recursos limitados. |
| C1 (costo por puesto) | $80/hora | Costo ilustrativo de personal + logística por puesto activo. |
| C2 (costo de espera) | $15/hora por familia | Costo ilustrativo del impacto social/operativo de la espera. |
| Preset "Réplica sísmica" | λ × 1.5 | Aumento moderado de demanda tras un evento secundario. |
| Preset "Pico crítico" | λ × 2.5 | Afluencia máxima esperada en las primeras 48 horas post-desastre. |

Estos valores no provienen de un centro de acopio real; son datos de prueba definidos para
representar de forma razonable el comportamiento del sistema, tal como permite el enunciado del
caso de estudio.

## 10. Persistencia de escenarios (SQLite en el navegador)

Para permitir guardar, comparar y exportar escenarios sin backend, la aplicación embebe
**SQLite compilado a WebAssembly** (paquete `sql.js`) directamente en el navegador:

- La base de datos vive en memoria durante la sesión y se serializa (bytes → Base64) a
  `localStorage` tras cada operación de escritura (`src/lib/db.ts`).
- El esquema es una única tabla `scenarios` con las columnas `name`, `notes`, `lambda`, `mu`,
  `c`, `c1`, `c2` y `created_at`.
- No requiere servidor, conexión a internet, ni instalación adicional: es SQLite real, no un
  simulacro, ejecutándose vía WebAssembly.

## 11. Limitaciones conocidas (alcance del MVP)

- No se modela capacidad física finita del centro (M/M/c/K) — queda marcado como
  "Próximamente".
- No se modela prioridad en la cola (por ejemplo, triaje de casos urgentes) — el modelo asume
  FIFO puro.
- La base de datos SQLite es local al navegador: no se sincroniza automáticamente entre
  dispositivos (se usa exportar/importar JSON como mecanismo manual de traspaso).
- Los tiempos de servicio y llegada se asumen exponenciales/Poisson; en un despliegue real se
  recomendaría contrastar con datos observados en campo.

## 12. Conclusión

El modelo de colas implementado ofrece una forma simple, visual y operativa de comprender cómo se
comporta un centro de acopio ante cambios en la demanda y en la capacidad de atención. Aunque se
trata de un MVP con supuestos simplificados, permite apoyar decisiones rápidas de asignación de
recursos, anticipar colapsos y comunicar de forma clara la necesidad de escalar el servicio en
momentos críticos.

# Acopio Amigo

MVP (Producto Mínimo Viable) de una aplicación web que aplica **Teoría de Colas** para
apoyar la gestión de un **centro de acopio** en un escenario post-desastre (referencia: doblete
sísmico en Venezuela), donde familias y camiones llegan a recibir suministros (agua, comida,
kits) a través de uno o varios puestos de entrega.

Proyecto académico para la asignatura **Investigación de Operaciones II (042571T)** — UNET,
Unidad II: Teoría de Colas.

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Vitest (pruebas del motor de cálculo)

Sin backend: todo el motor de cálculo corre en el navegador (cliente).

## Cómo correr el proyecto

```bash
pnpm install
pnpm dev
```

Abre la URL que indique la terminal (por defecto `http://localhost:5173`).

Otros comandos:

```bash
pnpm test    # corre las pruebas del motor de cálculo (vitest)
pnpm build   # build de producción
```

## Qué incluye el MVP

- Motor de cálculo de colas **M/M/c** (caso general, incluye M/M/1 cuando c=1), validado contra
  el ejemplo de referencia del material de clase (ver `src/lib/queueing.test.ts`).
- Formulario de escenario con presets de demanda (flujo normal / réplica sísmica / pico crítico).
- Panel de resultados con interpretación en lenguaje simple (no requiere ser experto en colas).
- Simulador de sensibilidad ante fluctuaciones de demanda.
- Optimizador de costos (número óptimo de puestos de entrega según costo de operación vs.
  costo de espera).
- Dos funcionalidades marcadas como "Próximamente" (capacidad finita del centro y comparador de
  escenarios guardados) — se dejan visibles pero deshabilitadas, de forma transparente, para
  reflejar el alcance real de un MVP.

## Documentación

- [`docs/GUIA_DE_USO.md`](docs/GUIA_DE_USO.md) — cómo usar la aplicación e interpretar los resultados.
- [`docs/INFORME_TEORIA_COLAS.md`](docs/INFORME_TEORIA_COLAS.md) — documentación técnica: notación de
  Kendall, diagrama de tasas, formulación del modelo y supuestos de los datos.
- [`docs/CREDITOS.md`](docs/CREDITOS.md) — integrantes del equipo y aporte de cada uno.

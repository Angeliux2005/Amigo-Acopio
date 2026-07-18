# Contexto de la actividad y análisis de cumplimiento

Este documento resume el enunciado entregado por la cátedra, mapea los requisitos al
código del repositorio y contiene comprobaciones y recomendaciones para asegurar que el
MVP cumple con lo solicitado en la evaluación de la Unidad II — Teoría de Colas.

Fecha: 2026-07-17

---

## 1) Resumen del enunciado

Diseñar un MVP web que aplique un modelo de Teoría de Colas para mitigar cuellos de botella
en un centro de acopio post-desastre. Requisitos principales:

- Implementar al menos un modelo de Teoría de Colas (notación Kendall).
- Permitir datos simulados coherentes (tasas de llegada y servicio).
- Motor de cálculo que procese las ecuaciones analíticamente y entregue resultados
  interpretables para usuarios no expertos.
- Presets / escenarios y sensibilidad ante fluctuaciones de demanda.
- Optimizador de recursos (costos) para recomendar número de puestos.
- Reporte imprimible / exportable a PDF (vista preparada para impresión).
- Persistencia de escenarios (guardar, cargar, comparar) sin backend.
- Documentación técnica y guía de uso.

---

## 2) Implementación en el repositorio (mapeo)

- `src/lib/queueing.ts` — Implementación del modelo M/M/c y funciones: `calculateMetrics`,
  `calculateCostTable`, `recommendServers`.
- `src/lib/queueing.test.ts` — Pruebas que validan ejemplos de referencia con Vitest.
- `src/lib/db.ts` — Persistencia en el navegador usando `sql.js` (serialización a `localStorage`).
- `src/App.tsx` y componentes relevantes:
  - `ScenarioForm.tsx` — entrada de `λ`, `μ`, `c` y presets.
  - `ResultsPanel.tsx` — muestra `Ls`, `Lq`, `Ws`, `Wq`, `ρ` y alertas de colapso.
  - `SensitivitySimulator.tsx` — simulador gráfico de sensibilidad ante cambios en λ.
  - `CostOptimizer.tsx` — tabla de costos y selección de `c` óptimo usando `findOptimalC`.
  - `ReportView.tsx` — vista optimizada para impresión (usar `Ctrl/Cmd+P` para exportar PDF).
- Documentación en `docs/`: `INFORME_TEORIA_COLAS.md`, `GUIA_DE_USO.md`, `CREDITOS.md`.

---

## 3) Estado de cumplimiento (rápido)

- Modelo M/M/c implementado y probado: ✅
- Presets y sensibilidad: ✅
- Optimizador de costos: ✅
- Persistencia en SQLite (cliente): ✅
- Reporte imprimible (vista): ✅ (exportación via navegador)
- M/M/c/K (capacidad finita): ⚠️ No implementado (marcado como "Próximamente")

---

## 4) Observaciones y recomendaciones

- `calculateMetrics` devuelve `Infinity` cuando ρ≥1; esto está gestionado por la UI mostrando
  advertencias y recomendando aumentar `c`.
- La persistencia en `localStorage` es adecuada para un MVP, pero no sincroniza entre dispositivos.
- Si necesitas un PDF fijo en el repositorio, puedo generarlo localmente y añadirlo, pero requiere
  acordar si deseas incluir binarios o dependencias adicionales. Alternativa: exportar desde
  la vista `Report` en el navegador con `Ctrl/Cmd+P`.
- Si la evaluación exige modelar capacidad finita (M/M/c/K), puedo proponer una implementación
  incremental en `src/lib/queueing.ts` y la UI correspondiente.

---

## 5) Próximos pasos sugeridos (elige uno)

- Generar y añadir al repositorio un PDF derivado de este documento (necesita instalar deps
  locales o usar una herramienta externa).  
- Implementar M/M/c/K (capacidad finita) y añadir pruebas.  
- Revisar la interfaz y las interpretaciones del `ReportView` para asegurar que cumplen la
  redacción requerida por la defensa.

---

Si quieres que haga alguno de los pasos anteriores, dime cuál y lo ejecuto.

---

## 6) Mapeo detallado de archivos y responsabilidades

  - `src/lib/queueing.ts` — implementa `calculateMetrics`, `computeP0`, `calculateCostTable`, `recommendServers`, `findOptimalC`. (Motor M/M/c y coste).
  - `src/lib/queueing.test.ts` — pruebas de referencia (Vitest) que validan ejemplos del material de clase.

  - `src/lib/db.ts` — inicializa SQLite en WASM, serializa a `localStorage`, tablas `scenarios` y `presets`, funciones: `listScenarios`, `saveScenario`, `deleteScenario`, `listPresets`, `savePreset`, `deletePreset`, `scenarioToQueueInputs`.

  - `src/components/ScenarioForm.tsx` — formulario principal para `λ`, `μ`, `c`, selector de presets y creación/eliminación de presets.
  - `src/hooks/usePresets.ts` — hook que usa `src/lib/db.ts` para exponer presets a la UI.

  - `src/components/ResultsPanel.tsx` — muestra `Ls`, `Lq`, `Ws`, `Wq`, `ρ` y mensajes cuando `stable=false`.

  - `src/components/SensitivitySimulator.tsx` — genera puntos cambiando `λ` hasta ~130% de `c·μ`, llama a `calculateMetrics` y pinta barras con indicadores de colapso.

  - `src/components/CostOptimizer.tsx` — interfaz para `C1` y `C2`, muestra tabla de `calculateCostTable` y resalta `findOptimalC`.

  - `src/components/ScenarioManager.tsx` — lista, guarda y compara escenarios usando las funciones de `src/lib/db.ts`.

  - `src/components/ReportView.tsx` — vista optimizada para impresión y exportación mediante el diálogo de impresión del navegador.

  - `src/components/NumberField.tsx` — campo numérico reutilizable con validación y formato.

  - `src/App.tsx` — orquesta estado, hooks (`useScenarios`, `usePresets`), y componentes; establece valores por defecto y conecta el flujo completo.


Si quieres que agregue referencias de líneas concretas dentro de los archivos (por ejemplo para la defensa), lo hago y actualizo este documento con links a líneas precisas.

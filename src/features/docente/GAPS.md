# GAPS — Feature Docente vs Contrato API SIA (Swagger)

> **Última revisión:** sesión actual  
> **Archivo Swagger:** `docs/CONTRATO_APIS.yaml`  
> **Feature afectada:** `src/features/docente/`

Este documento registra las **discrepancias** entre los datos que la interfaz visual del Rol Docente necesita y lo que el contrato de APIs SIA documenta formalmente. Debe revisarse con el equipo de Backend antes de considerar la feature lista para producción.

---

## Resumen de Gaps

| # | Campo / Dato | UI lo usa | Swagger lo documenta | Severidad |
|---|---|---|---|---|
| G-01 | `riesgo: number (0–5)` | Sí | ❌ No | **Alta** |
| G-02 | `ac012: boolean` en `EstudianteSia` | Sí | ❌ No | **Alta** |
| G-03 | Clasificación semáforo (Crítico/Moderado/Leve) | Sí | ❌ No | **Alta** |
| G-04 | `semestre` cursado actual del estudiante | No (pendiente) | ❌ No | Media |
| G-05 | `telefono`, `direccion`, `fechaIngreso` | Parcial (placeholder) | ❌ No | Media |
| G-06 | `asistencia_porcentaje` puede ser `null` | Sí (muestra "N/D") | ⚠️ Nullable, no especificado | Media |
| G-07 | Endpoint POST para postulaciones SAT | Sí (Zustand local) | ❌ No | **Alta** |
| G-08 | `periodo`, `notaFinal`, `estado` en `HistorialAcademico` | Sí | ❌ No | Media |
| G-09 | `departamento`, `titulo`, `categoriaDocente` en `DocenteSia` | No (pendiente) | ❌ No | Baja |
| G-10 | `horario` en `CursoSia` puede ser `null` o vacío | Sí | ⚠️ Definido pero nullable | Baja |

---

## Detalle de cada Gap

### G-01 · `riesgo: number` — Puntuación de riesgo numérico

| Atributo | Valor |
|---|---|
| **Endpoint** | `GET /api/v1/sia/students/{codigo}` |
| **Schema Swagger** | `EstudianteSia` — **no incluye** campo `riesgo` |
| **Uso en UI** | `DocenteEstudianteDetallePage` > pestaña Riesgo — gauge 0/5 |
| **Impacto** | Si el backend no expone el campo, el semáforo siempre muestra "sin riesgo" |
| **Acción sugerida** | Backend: agregar `riesgo: integer (0–5)` al schema `EstudianteSia` y al response del endpoint |

---

### G-02 · `ac012: boolean` — Indicador de matrícula en Introducción a la Vida Universitaria

| Atributo | Valor |
|---|---|
| **Endpoint afectado** | `GET /api/v1/sia/students/{codigo}` |
| **Schema Swagger** | `EstudianteSia` — **no incluye** `ac012`; sí lo tiene `EstudianteEnCurso` como `string ('S'/'N')` |
| **Uso en UI** | Perfil de estudiante, semáforo, tabla de grupo |
| **Impacto** | Inconsistencia de tipo: la tabla usa `'S'|'N'`, el perfil usa `boolean` |
| **Acción sugerida** | Estandarizar: agregar `ac012: boolean` a `EstudianteSia`; unificar tipo en ambos endpoints |

---

### G-03 · Clasificación semáforo de riesgo (Crítico / Moderado / Leve / Sin Riesgo)

| Atributo | Valor |
|---|---|
| **Fuente** | Calculado en frontend (`calcularNivelRiesgoDocente`) |
| **Regla actual** | `riesgo >= 4 → Crítico`, `riesgo >= 2 → Moderado`, `riesgo >= 1 → Leve`, `ac012 → AC012` |
| **Swagger** | ❌ No define estas categorías ni el campo `riesgo` |
| **Impacto** | Criterios de clasificación definidos unilateralmente en frontend sin validación pedagógica/institucional |
| **Acción sugerida** | Backend: exponer `clasificacionRiesgo: 'Crítico' | 'Moderado' | 'Leve' | 'Sin Riesgo'` o acordar umbral con equipo pedagógico |

---

### G-04 · `semestre` cursado actual del estudiante

| Atributo | Valor |
|---|---|
| **Swagger** | No existe ningún campo de semestre actual en `EstudianteSia` ni en `EstudianteEnCurso` |
| **Uso en UI** | Pendiente — sería útil en la tabla de grupo y en el perfil |
| **Impacto** | La UI no puede mostrar en qué semestre está el estudiante |
| **Acción sugerida** | Backend: agregar `semestreActual: integer` al schema `EstudianteSia` |

---

### G-05 · Datos de contacto extendidos (`telefono`, `direccion`, `fechaIngreso`)

| Atributo | Valor |
|---|---|
| **Swagger** | Ninguno de estos campos aparece en `EstudianteSia` |
| **Uso en UI** | `DocenteEstudianteDetallePage` > pestaña Información — mostrados como "No disponible en API" |
| **Impacto** | La ficha del estudiante queda incompleta para el docente |
| **Acción sugerida** | Backend: evaluar si el SIA Oracle expone estos datos y agregarlos al schema `EstudianteSia` |

---

### G-06 · `asistencia_porcentaje` nullable en `EstudianteEnCurso`

| Atributo | Valor |
|---|---|
| **Endpoint** | `GET /api/v1/sia/teachers/{codigo}/courses/{carrera}/{materia}/{grupo}/students` |
| **Schema Swagger** | `EstudianteEnCurso.asistencia_porcentaje` — definido como `number` pero en la práctica puede ser `null` |
| **Uso en UI** | Tabla de estudiantes muestra "N/D" cuando es `null` |
| **Impacto** | Menor — ya manejado en UI, pero el schema debería marcarlo como `nullable: true` |
| **Acción sugerida** | Backend: actualizar el schema para indicar `nullable: true` y aclarar cuándo es null |

---

### G-07 · Endpoint POST para postulaciones SAT

| Atributo | Valor |
|---|---|
| **Swagger** | ❌ No existe ningún endpoint `POST /api/v1/sat/postulaciones` o similar |
| **Estado actual** | Las postulaciones se almacenan en `localStorage` mediante Zustand (`postulacionesStore`) |
| **Impacto** | **Crítico para producción** — los datos de postulación no persisten en el servidor y se pierden al limpiar el browser |
| **Acción sugerida** | Backend: crear `POST /api/v1/sat/postulaciones` con body `{estudianteId, materiaId, categoria, justificacion}` y respuesta con `id, estado, timestamp` |

---

### G-08 · Campos de `HistorialAcademico`: `periodo`, `notaFinal`, `estado`

| Atributo | Valor |
|---|---|
| **Endpoint** | `GET /api/v1/sia/students/{codigo}/academic-history` |
| **Schema Swagger** | `HistorialAcademico` solo documenta `codigoMateria`, `nombre`, `creditos` |
| **Uso en UI** | La tabla de historial muestra `periodo`, `notaFinal`, `estado` — marcados con "GAP" cuando faltan |
| **Impacto** | La vista de historial académico del estudiante es incompleta |
| **Acción sugerida** | Backend: agregar `periodo: string`, `notaFinal: number (nullable)`, `estado: string` al schema `HistorialAcademico` |

---

### G-09 · Datos extendidos del docente (`departamento`, `titulo`, `categoriaDocente`)

| Atributo | Valor |
|---|---|
| **Swagger** | `DocenteSia` solo expone `codigo`, `documento`, `nombre`, `apellido`, `correo`, `esActivo` |
| **Uso en UI** | No usado actualmente, pero necesario para una ficha docente completa |
| **Impacto** | Bajo (no bloqueante) |
| **Acción sugerida** | Backend: agregar campos de información institucional del docente al schema `DocenteSia` |

---

### G-10 · `horario` en `CursoSia` puede ser null o vacío

| Atributo | Valor |
|---|---|
| **Endpoint** | `GET /api/v1/sia/teachers/{codigo}/courses` |
| **Schema Swagger** | `CursoSia.horario` — definido pero puede llegar como `null`, `""` o array vacío |
| **Uso en UI** | Tarjeta de materia en `DocenteMateriasPage` — se omite si no hay horario |
| **Impacto** | Menor — UI ya lo maneja, pero el schema no lo declara explícitamente nullable |
| **Acción sugerida** | Backend: aclarar tipo exacto de `horario` y marcarlo `nullable: true` si aplica |

---

## Próximos pasos recomendados

1. **Alta prioridad** (bloqueantes para producción):
   - Definir y documentar `riesgo: integer` en `EstudianteSia` [G-01]
   - Estandarizar `ac012: boolean` en `EstudianteSia` [G-02]
   - Crear endpoint `POST /api/v1/sat/postulaciones` [G-07]

2. **Media prioridad** (mejora de UX):
   - Acordar criterios institucionales del semáforo de riesgo [G-03]
   - Agregar `periodo`, `notaFinal` a `HistorialAcademico` [G-08]
   - Exponer datos de contacto del estudiante [G-05]

3. **Baja prioridad** (backlog):
   - Datos extendidos del docente [G-09]
   - Marcar campos nullable en Swagger [G-06, G-10]

# Petto Engines (Web)

Carpeta dedicada a los motores propios de Petto en el dashboard y páginas web:

- **`nx/`** — **Motor Nexus 3** (`NX3`, *motor central general*): metadatos y utilidades 1:1 con el núcleo Rust WASM del bot (`petto-bot-beta/src/engines/nx`) para contadores, plantillas y comandos custom.
- **`ne/`** — **Motor Nexus Economy 1** (`NE1`, *economía dedicada*): metadatos y utilidades 1:1 con el núcleo Rust WASM del bot (`petto-bot-beta/src/engines/ne`) para moneda, impuestos, descuentos y conversión a Ceramos.
- **`fd/`** — **Motor FD1** (*Formularios Dinámicos*): código completo de normalización y evaluación de subpreguntas condicionales (usado por el constructor y `/form/<id>`).
- **`ag/`** — **Motor AG1** (*Automoderación Garantizada*): metadatos y perfiles compartidos con el núcleo Rust WASM del bot (`petto-bot-beta/src/engines/ag`).
- **`gp/`** — **Motor GP1** (*Geometry Petto*): listo para conectar la interfaz/visualización web del sistema de Geometry Dash en Rust WASM.

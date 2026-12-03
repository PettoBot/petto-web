// Petto Motor AG1 — Automoderación Garantizada (definiciones y metadatos para el dashboard).
// El escaneo en tiempo real de mensajes corre en el bot con Rust -> WebAssembly (`petto-bot-beta/rust/ag-core` -> `src/engines/wasm/ag_core.wasm`).

export const ENGINE_ID = 'AG1' as const;
export const ENGINE_VERSION = 1 as const;
export const ENGINE_RUNTIME = 'rust-wasm' as const;

export interface AgProfilePreset {
  id: 'balanced' | 'strict' | 'relaxed';
  label: string;
  capsThresholdPct: number;
  repeatThreshold: number;
  maxMentions: number;
  strikeLimit: number;
}

export const AG1_PRESETS: Record<AgProfilePreset['id'], AgProfilePreset> = {
  balanced: { id: 'balanced', label: 'Balanced community', capsThresholdPct: 70, repeatThreshold: 3, maxMentions: 5, strikeLimit: 3 },
  strict: { id: 'strict', label: 'Strict shield', capsThresholdPct: 60, repeatThreshold: 2, maxMentions: 3, strikeLimit: 2 },
  relaxed: { id: 'relaxed', label: 'Light cleanup', capsThresholdPct: 85, repeatThreshold: 4, maxMentions: 8, strikeLimit: 5 },
};

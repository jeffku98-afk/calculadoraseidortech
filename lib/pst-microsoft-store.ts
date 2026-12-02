import { create } from "zustand";

/**
 * Escenarios de importación de archivos PST.
 * - escenario1: los .pst ya están descargados en el servidor desde donde se
 *   importan a los buzones destino.
 * - escenario2: los .pst deben importarse primero desde el tenant de origen.
 */
export type EscenarioPST = "escenario1" | "escenario2";

/** A partir de esta cantidad de cuentas aplica la tarifa por volumen. */
export const UMBRAL_CUENTAS_PST = 30;

export interface PSTMicrosoftState {
  // Panel
  panel: "crear" | "existente";

  // Usuarios
  cantidadUsuarios: number;

  // Tamaño máximo (referencial)
  tamanoMaximoGB: number;

  // Escenario de importación de PST
  escenarioPST: EscenarioPST;
  cuentasPST: number;

  // Informe de Migración y Presentación
  informeMigracion: boolean;
  frecuenciaInforme: "semanal" | "mensual";
  cantidadInformes: number;
}

interface PSTMicrosoftActions {
  setPanel: (panel: "crear" | "existente") => void;
  setCantidadUsuarios: (cantidad: number) => void;
  setTamanoMaximoGB: (tamano: number) => void;
  setEscenarioPST: (escenario: EscenarioPST) => void;
  setCuentasPST: (cantidad: number) => void;
  setInformeMigracion: (activo: boolean) => void;
  setFrecuenciaInforme: (frecuencia: "semanal" | "mensual") => void;
  setCantidadInformes: (cantidad: number) => void;
  reset: () => void;
}

const initialState: PSTMicrosoftState = {
  panel: "crear",
  cantidadUsuarios: 0,
  tamanoMaximoGB: 0,
  escenarioPST: "escenario1",
  cuentasPST: 0,
  informeMigracion: false,
  frecuenciaInforme: "semanal",
  cantidadInformes: 0,
};

export const usePSTMicrosoftStore = create<
  PSTMicrosoftState & PSTMicrosoftActions
>((set) => ({
  ...initialState,

  setPanel: (panel) => set({ panel }),
  setCantidadUsuarios: (cantidadUsuarios) => set({ cantidadUsuarios }),
  setTamanoMaximoGB: (tamanoMaximoGB) => set({ tamanoMaximoGB }),
  setEscenarioPST: (escenarioPST) => set({ escenarioPST }),
  setCuentasPST: (cuentasPST) => set({ cuentasPST }),
  setInformeMigracion: (informeMigracion) => set({ informeMigracion }),
  setFrecuenciaInforme: (frecuenciaInforme) => set({ frecuenciaInforme }),
  setCantidadInformes: (cantidadInformes) => set({ cantidadInformes }),
  reset: () => set(initialState),
}));
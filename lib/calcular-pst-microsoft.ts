import { PSTMicrosoftState, UMBRAL_CUENTAS_PST } from "./pst-microsoft-store";

/** Formatea minutos a "X horas Y min". */
function formatMin(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h > 0 && m > 0) return `${h} ${h === 1 ? "hora" : "horas"} ${m} min`;
  if (h > 0) return `${h} ${h === 1 ? "hora" : "horas"}`;
  return `${m} min`;
}

export interface TiempoCalculado {
  horas: number;
  minutos: number;
  total: number; // en minutos
  desglose: {
    concepto: string;
    tiempo: string;
    detalle?: string;
  }[];
}

export function calcularTiempoPSTMicrosoft(
  state: PSTMicrosoftState
): TiempoCalculado {
  const desglose: TiempoCalculado["desglose"] = [];
  let totalMinutos = 0;

  // 1. PANEL - MODIFICADO: Crear ahora es 2 horas
  if (state.panel === "crear") {
    totalMinutos += 120; // 2 horas (antes 3)
    desglose.push({
      concepto: "Creación de panel",
      tiempo: "2 horas",
    });
  } else {
    totalMinutos += 60; // 1 hora
    desglose.push({
      concepto: "Panel existente",
      tiempo: "1 hora",
    });
  }

  // 2. USUARIOS - 1 minuto por usuario - RENOMBRADO
  if (state.cantidadUsuarios > 0) {
    const minutosUsuarios = state.cantidadUsuarios * 1;
    totalMinutos += minutosUsuarios;
    const horas = Math.floor(minutosUsuarios / 60);
    const minutos = minutosUsuarios % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Crear usuarios y asignar licencias",
      tiempo: tiempoTexto,
      detalle: `${state.cantidadUsuarios} usuarios (1 min c/u)`,
    });
  }

  // NOTA: El tamaño máximo es solo referencial, no se suma al tiempo

  // 3. ESCENARIO DE IMPORTACIÓN DE PST
  const cuentas = state.cuentasPST;

  if (state.escenarioPST === "escenario1" && cuentas > 0) {
    // Escenario 01: los .pst ya están descargados en el servidor destino.
    // Tarifa por tramos acumulativos: las primeras UMBRAL_CUENTAS_PST cuentas
    // se cotizan a la tarifa inicial y el excedente a la tarifa por volumen,
    // de modo que el total siempre crece con la cantidad de cuentas.
    const enTramoInicial = Math.min(cuentas, UMBRAL_CUENTAS_PST);
    const enTramoVolumen = Math.max(0, cuentas - UMBRAL_CUENTAS_PST);

    const detalleTramos = (minInicial: number, minVolumen: number) =>
      enTramoVolumen > 0
        ? `${enTramoInicial} cuentas a ${minInicial} min + ${enTramoVolumen} cuentas a ${minVolumen} min`
        : `${enTramoInicial} cuentas (${minInicial} min c/u)`;

    // Orden: creación, ejecución, monitoreo y generación del reporte
    const minProyecto = enTramoInicial * 10 + enTramoVolumen * 5;
    totalMinutos += minProyecto;
    desglose.push({
      concepto: "Creación del proyecto de exportación",
      tiempo: formatMin(minProyecto),
      detalle: detalleTramos(10, 5),
    });

    totalMinutos += 60;
    desglose.push({
      concepto: "Ejecución de la exportación",
      tiempo: "1 hora",
    });

    const minMonitoreo = enTramoInicial * 10 + enTramoVolumen * 2;
    totalMinutos += minMonitoreo;
    desglose.push({
      concepto: "Monitoreo de la exportación",
      tiempo: formatMin(minMonitoreo),
      detalle: detalleTramos(10, 2),
    });

    totalMinutos += 60;
    desglose.push({
      concepto: "Generación del reporte de exportación de .pst",
      tiempo: "1 hora",
    });
  }

  if (state.escenarioPST === "escenario2" && cuentas > 0) {
    // Escenario 02: hay que importar los .pst desde el tenant de origen.
    const minImportacion = cuentas * 20;
    totalMinutos += minImportacion;
    desglose.push({
      concepto: "Importación de los .pst desde el tenant de origen",
      tiempo: formatMin(minImportacion),
      detalle: `${cuentas} cuentas (20 min c/u)`,
    });

    const minProyectoE2 = cuentas * 10;
    totalMinutos += minProyectoE2;
    desglose.push({
      concepto: "Creación del proyecto de exportación",
      tiempo: formatMin(minProyectoE2),
      detalle: `${cuentas} cuentas (10 min c/u)`,
    });

    totalMinutos += 60;
    desglose.push({
      concepto: "Ejecución de la exportación",
      tiempo: "1 hora",
    });

    const minMonitoreo = cuentas * 5;
    totalMinutos += minMonitoreo;
    desglose.push({
      concepto: "Monitoreo de la exportación",
      tiempo: formatMin(minMonitoreo),
      detalle: `${cuentas} cuentas (5 min c/u)`,
    });

    totalMinutos += 60;
    desglose.push({
      concepto: "Generación del reporte de exportación de .pst",
      tiempo: "1 hora",
    });
  }

  // 3. INFORME DE MIGRACIÓN Y PRESENTACIÓN
  if (state.informeMigracion && state.cantidadInformes > 0) {
    const minutosInformes = state.cantidadInformes * 120; // 2 horas por informe
    totalMinutos += minutosInformes;
    const h = Math.floor(minutosInformes / 60);
    desglose.push({
      concepto: "Informe de migración y presentación",
      tiempo: `${h} ${h === 1 ? "hora" : "horas"}`,
      detalle: `${state.cantidadInformes} ${
        state.cantidadInformes === 1 ? "informe" : "informes"
      } ${state.frecuenciaInforme === "semanal" ? "semanales" : "mensuales"} (2 h c/u)`,
    });
  }

  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;

  return {
    horas,
    minutos,
    total: totalMinutos,
    desglose,
  };
}

export function formatearTiempo(horas: number, minutos: number): string {
  if (horas === 0 && minutos === 0) return "0 minutos";
  if (horas === 0) return `${minutos} minutos`;
  if (minutos === 0) return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  return `${horas} ${horas === 1 ? "hora" : "horas"} y ${minutos} minutos`;
}
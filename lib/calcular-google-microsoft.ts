import { GoogleMicrosoftState } from "./google-microsoft-store";

export interface TiempoCalculado {
  horas: number;
  minutos: number;
  total: number; // en minutos
  desglose: {
    concepto: string;
    tiempo: string;
    detalle?: string;
  }[];
  consideraciones: {
    concepto: string;
    detalle: string;
  }[];
}

export function calcularTiempoGoogleMicrosoft(
  state: GoogleMicrosoftState
): TiempoCalculado {
  const desglose: TiempoCalculado["desglose"] = [];
  const consideraciones: TiempoCalculado["consideraciones"] = [];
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

  // 2. DOMINIOS - 1 hora por dominio
  if (state.cantidadDominios > 0) {
    const minutosDominios = state.cantidadDominios * 60;
    totalMinutos += minutosDominios;
    desglose.push({
      concepto: "Configuración de dominios",
      tiempo: `${state.cantidadDominios} ${
        state.cantidadDominios === 1 ? "hora" : "horas"
      }`,
      detalle: `${state.cantidadDominios} ${
        state.cantidadDominios === 1 ? "dominio" : "dominios"
      } (1h c/u)`,
    });
  }

  // 3. USUARIOS - 1 minuto por usuario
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

  // 4. CONFIGURACIÓN DE TENANT
  if (state.configuracionTenant === "bittitan") {
    totalMinutos += 780; // 13 horas (3h Google + 10h Microsoft)
    desglose.push({
      concepto: "Configuración de Tenant (BitTitan)",
      tiempo: "13 horas",
      detalle: "Configurar Google: 3 horas - Configurar Microsoft: 10 horas",
    });
  } else {
    // Nativa - 20 horas
    totalMinutos += 1200;
    desglose.push({
      concepto: "Configuración de Tenant (Nativa)",
      tiempo: "20 horas",
      detalle: "Sujeto a limitaciones de la herramienta nativa",
    });

    // 4a. Creación de políticas de retención (Nativa) - 1 hora
    if (state.nativaCrearPoliticasRetencion) {
      totalMinutos += 60;
      desglose.push({
        concepto: "Creación de políticas de retención (Nativa)",
        tiempo: "1 hora",
      });
    }

    // 4b. Asignación de licencia por usuario (Nativa) - 5 min por usuario
    if (state.nativaUsuariosLicencia > 0) {
      const minutosLicencias = state.nativaUsuariosLicencia * 5;
      totalMinutos += minutosLicencias;
      const h = Math.floor(minutosLicencias / 60);
      const m = minutosLicencias % 60;
      const tiempoTexto =
        h > 0
          ? `${h} ${h === 1 ? "hora" : "horas"}${m > 0 ? ` ${m} min` : ""}`
          : `${m} min`;
      desglose.push({
        concepto: "Asignación de licencia por usuario (Nativa)",
        tiempo: tiempoTexto,
        detalle: `${state.nativaUsuariosLicencia} usuarios (5 min c/u)`,
      });
    }
  }

  // CONFIGURACIONES ADICIONALES

  // 5. SEGURIDAD - Listas Blanca/Negra - MODIFICADO: 1 min por dominio
  if (state.listasBlancaNegra && state.cantidadDominiosListas > 0) {
    const minutosListas = state.cantidadDominiosListas * 1;
    totalMinutos += minutosListas;
    const horas = Math.floor(minutosListas / 60);
    const minutos = minutosListas % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Listas blanca/negra (cuentas, dominios e IPs)",
      tiempo: tiempoTexto,
      detalle: `${state.cantidadDominiosListas} ${
        state.cantidadDominiosListas === 1 ? "dominio" : "dominios"
      } (1 min c/u)`,
    });
  }

  // 6. SEGURIDAD - Listas de Distribución - NUEVO
  if (state.listasDistribucion && state.cantidadListasDistribucion > 0) {
    const minutosDistribucion = state.cantidadListasDistribucion * 15;
    totalMinutos += minutosDistribucion;
    const horas = Math.floor(minutosDistribucion / 60);
    const minutos = minutosDistribucion % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Listas de distribución",
      tiempo: tiempoTexto,
      detalle: `${state.cantidadListasDistribucion} ${
        state.cantidadListasDistribucion === 1 ? "lista" : "listas"
      } (15 min c/u)`,
    });
  }

  // 7. CREACIÓN DE REGLAS
  if (state.crearReglas && state.cantidadReglas > 0) {
    const minutosReglas = state.cantidadReglas * 15;
    totalMinutos += minutosReglas;
    const horas = Math.floor(minutosReglas / 60);
    const minutos = minutosReglas % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Creación de reglas",
      tiempo: tiempoTexto,
      detalle: `${state.cantidadReglas} reglas (15 min c/u)`,
    });
  }

  // ALMACENAMIENTO

  // 8. CREAR POLÍTICAS DE RETENCIÓN
  if (state.crearPoliticasRetencion) {
    totalMinutos += 60; // 1 hora
    desglose.push({
      concepto: "Crear políticas de retención",
      tiempo: "1 hora",
    });
  }

  // 9. POLÍTICAS DE RETENCIÓN (usuarios) - RENOMBRADO
  if (state.politicasRetencion && state.usuariosPoliticasRetencion > 0) {
    const minutosPolRet = state.usuariosPoliticasRetencion * 5;
    totalMinutos += minutosPolRet;
    const horas = Math.floor(minutosPolRet / 60);
    const minutos = minutosPolRet % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Asignar políticas de retención",
      tiempo: tiempoTexto,
      detalle: `${state.usuariosPoliticasRetencion} usuarios (5 min c/u)`,
    });
  }

  // 10. HABILITAR ARCHIVADO
  if (state.habilitarArchivado && state.usuariosArchivado > 0) {
    const minutosArch = state.usuariosArchivado * 5;
    totalMinutos += minutosArch;
    const horas = Math.floor(minutosArch / 60);
    const minutos = minutosArch % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Habilitar archivado",
      tiempo: tiempoTexto,
      detalle: `${state.usuariosArchivado} usuarios (5 min c/u)`,
    });
  }

  // 11. AUTO-EXPANDING ARCHIVADO - MODIFICADO: 2 minutos por usuario (antes 5)
  if (state.autoExpandingArchivado && state.usuariosAutoExpanding > 0) {
    const minutosAutoExp = state.usuariosAutoExpanding * 2; // Cambiado de 5 a 2
    totalMinutos += minutosAutoExp;
    const horas = Math.floor(minutosAutoExp / 60);
    const minutos = minutosAutoExp % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Auto-expanding archivado",
      tiempo: tiempoTexto,
      detalle: `${state.usuariosAutoExpanding} usuarios (2 min c/u)`, // Actualizado el texto
    });
  }

  // 12. FORZAR ARCHIVADO - NUEVO
  if (state.forzarArchivado && state.usuariosForzarArchivado > 0) {
    const minutosForzar = state.usuariosForzarArchivado * 1;
    totalMinutos += minutosForzar;
    const horas = Math.floor(minutosForzar / 60);
    const minutos = minutosForzar % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Forzar archivado",
      tiempo: tiempoTexto,
      detalle: `${state.usuariosForzarArchivado} usuarios (1 min c/u)`,
    });
  }

  // 13. MONITOREO DE USUARIOS
  if (state.monitoreoUsuarios > 0) {
    const minutosMonitoreo = state.monitoreoUsuarios * 10;
    totalMinutos += minutosMonitoreo;
    const horas = Math.floor(minutosMonitoreo / 60);
    const minutos = minutosMonitoreo % 60;
    let tiempoTexto = "";
    if (horas > 0) {
      tiempoTexto = `${horas} ${horas === 1 ? "hora" : "horas"}`;
      if (minutos > 0) tiempoTexto += ` ${minutos} min`;
    } else {
      tiempoTexto = `${minutos} min`;
    }
    desglose.push({
      concepto: "Monitoreo de usuarios",
      tiempo: tiempoTexto,
      detalle: `${state.monitoreoUsuarios} usuarios (10 min c/u)`,
    });
  }

  // 14. INFORME DE MIGRACIÓN - NUEVO
  if (state.informeMigracion) {
    totalMinutos += 60; // 1 hora por informe
    desglose.push({
      concepto: "Informe de migración",
      tiempo: "1 hora",
      detalle: `Frecuencia: ${state.frecuenciaInforme}`,
    });
  }

  // 15. UNIDADES COMPARTIDAS - MIGRACIÓN
  if (state.unidadesCompartidasMigracion) {
    // 15a. Configuraciones, Validaciones y Ejecución: fijo 18 horas
    totalMinutos += 1080;
    desglose.push({
      concepto: "Unidades Compartidas - Configuraciones, Validaciones y Ejecución",
      tiempo: "18 horas",
      detalle: "Configuración, validación y ejecución de migración de unidades compartidas",
    });

    // 15b. Monitoreo: 15 min por sitio
    if (state.sitiosUnidadesCompartidas > 0) {
      const minutosMonitoreoUC = state.sitiosUnidadesCompartidas * 15;
      totalMinutos += minutosMonitoreoUC;
      const h = Math.floor(minutosMonitoreoUC / 60);
      const m = minutosMonitoreoUC % 60;
      const tiempoTexto = h > 0
        ? `${h} ${h === 1 ? "hora" : "horas"}${m > 0 ? ` ${m} min` : ""}`
        : `${m} min`;
      desglose.push({
        concepto: "Unidades Compartidas - Monitoreo",
        tiempo: tiempoTexto,
        detalle: `${state.sitiosUnidadesCompartidas} ${state.sitiosUnidadesCompartidas === 1 ? "sitio" : "sitios"} (15 min c/u)`,
      });
    }

    // 15c. Validación post-migración: fijo 2 horas
    totalMinutos += 120;
    desglose.push({
      concepto: "Unidades Compartidas - Validación post-migración",
      tiempo: "2 horas",
      detalle: "Validación de integridad y acceso de unidades compartidas migradas",
    });
  }

  // CONSIDERACIONES ADICIONALES (NO SUMAN TIEMPO)
  
  // DRIVE
  if (state.tamañoDrives > 0) {
    consideraciones.push({
      concepto: "Tamaño total a migrar",
      detalle: `${state.tamañoDrives} GB`
    });
  }
  if (state.drivesExceden1000GB > 0) {
    consideraciones.push({
      concepto: "Drives que exceden 1000GB",
      detalle: `${state.drivesExceden1000GB} cuentas`
    });
  }

  // UNIDADES COMPARTIDAS
  if (state.tamañoUnidadesCompartidas > 0) {
    consideraciones.push({
      concepto: "Tamaño total a migrar",
      detalle: `${state.tamañoUnidadesCompartidas} GB`
    });
  }
  if (state.cantidadUnidadesCompartidas > 0) {
    consideraciones.push({
      concepto: "Cantidad a migrar",
      detalle: `${state.cantidadUnidadesCompartidas} unidades`
    });
  }

  // CORREO ELECTRÓNICO
  if (state.tamañoBuzones > 0) {
    consideraciones.push({
      concepto: "Tamaño total de buzones",
      detalle: `${state.tamañoBuzones} GB`
    });
  }
  if (state.buzonesExceden50GB > 0) {
    consideraciones.push({
      concepto: "Buzones que exceden 50GB",
      detalle: `${state.buzonesExceden50GB} cuentas`
    });
  }
  if (state.listasGruposMigrar > 0) {
    consideraciones.push({
      concepto: "Listas y grupos a migrar",
      detalle: `${state.listasGruposMigrar} listas/grupos`
    });
  }

  // TIEMPO DE MIGRACIÓN BITTITAN (si está habilitado para incluir)
  if (state.configuracionTenant === "bittitan" && state.incluirTiempoMigracion && state.pesoTotalMigracion > 0 && state.cantidadUsuariosMigracion > 0) {
    // Convertir peso a GB
    const pesoTotalEnGB = state.unidadPesoMigracion === "TB" 
      ? state.pesoTotalMigracion * 1024 
      : state.pesoTotalMigracion;
    
    // Velocidad BitTitan: 3 TB/mes (sin dividir por usuarios)
    const velocidadGBPorMes = 3 * 1024; // 3 TB = 3072 GB por mes
    
    // Calcular tiempo de migración (peso total directo)
    const mesesEstimados = pesoTotalEnGB / velocidadGBPorMes;
    const diasEstimados = mesesEstimados * 30;
    const horasEstimadas = diasEstimados * 24;
    const minutosEstimados = Math.round(horasEstimadas * 60);
    
    totalMinutos += minutosEstimados;
    
    // Formatear tiempo para mostrar
    const horasMigracionFormato = Math.floor(horasEstimadas);
    const minutosMigracionFormato = Math.round((horasEstimadas - horasMigracionFormato) * 60);
    
    let tiempoTexto = "";
    if (horasMigracionFormato > 0) {
      tiempoTexto = `${horasMigracionFormato} ${horasMigracionFormato === 1 ? "hora" : "horas"}`;
      if (minutosMigracionFormato > 0) tiempoTexto += ` ${minutosMigracionFormato} min`;
    } else {
      tiempoTexto = `${minutosMigracionFormato} min`;
    }
    
    // Formatear detalle con días/semanas/meses
    let detalleFormato = "";
    if (mesesEstimados >= 1) {
      const meses = Math.floor(mesesEstimados);
      const diasRestantes = Math.round((mesesEstimados - meses) * 30);
      detalleFormato = `${meses} ${meses === 1 ? 'mes' : 'meses'}${diasRestantes > 0 ? ` y ${diasRestantes} ${diasRestantes === 1 ? 'día' : 'días'}` : ''}`;
    } else if (diasEstimados >= 7) {
      const semanas = Math.floor(diasEstimados / 7);
      const diasRestantes = Math.round(diasEstimados - (semanas * 7));
      detalleFormato = `${semanas} ${semanas === 1 ? 'semana' : 'semanas'}${diasRestantes > 0 ? ` y ${diasRestantes} ${diasRestantes === 1 ? 'día' : 'días'}` : ''}`;
    } else {
      detalleFormato = `${diasEstimados.toFixed(1)} ${diasEstimados < 2 ? 'día' : 'días'}`;
    }
    
    desglose.push({
      concepto: "Tiempo de migración BitTitan",
      tiempo: tiempoTexto,
      detalle: `${state.pesoTotalMigracion} ${state.unidadPesoMigracion} a 3 TB/mes (aprox. ${detalleFormato})`
    });
  }

  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;

  return {
    horas,
    minutos,
    total: totalMinutos,
    desglose,
    consideraciones,
  };
}

export function formatearTiempo(horas: number, minutos: number): string {
  if (horas === 0 && minutos === 0) return "0 minutos";
  if (horas === 0) return `${minutos} minutos`;
  if (minutos === 0) return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  return `${horas} ${horas === 1 ? "hora" : "horas"} y ${minutos} minutos`;
}
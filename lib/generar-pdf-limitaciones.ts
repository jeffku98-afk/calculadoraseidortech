import jsPDF from "jspdf";
import {
  FECHA_REVISION,
  FUENTES,
  GrupoMigracion,
  Herramienta,
  ItemLimitacion,
  NOMBRE_GRUPO,
  NOMBRE_HERRAMIENTA,
  escenariosPorGrupo,
  itemsDeHerramienta,
} from "./limitaciones-data";

const COLOR_PRIMARIO: [number, number, number] = [52, 71, 176]; // #3447B0
const COLOR_TEXTO: [number, number, number] = [60, 60, 60];
const COLOR_GRIS: [number, number, number] = [132, 144, 180]; // #8490B4
const COLOR_ADV_FONDO: [number, number, number] = [253, 240, 230];
const COLOR_ADV_BORDE: [number, number, number] = [180, 83, 15];
const COLOR_ADV_TEXTO: [number, number, number] = [138, 59, 5];

const MARGEN_X = 15;
const MARGEN_INFERIOR = 32;

/**
 * Las fuentes base de jsPDF (Helvetica) usan WinAnsiEncoding: cualquier
 * carácter fuera de ese set se imprime como basura Y rompe el espaciado de
 * toda la línea. Los acentos del español sí están incluidos; la flecha, los
 * guiones largos y las comillas tipográficas no.
 */
const REEMPLAZOS_PDF: Array<[RegExp, string]> = [
  [/→/g, "a"], // → (flecha derecha)
  [/←/g, "de"], // ←
  [/↔/g, "y"], // ↔
  [/≈/g, "aprox. "], // ≈
  [/[–—]/g, "-"], // – —
  [/[‘’]/g, "'"], // ' '
  [/[“”]/g, '"'], // " "
  [/…/g, "..."], // …
  [/ /g, " "], // espacio duro
  [/[•●]/g, "-"], // • ●
];

function txt(valor: string): string {
  return REEMPLAZOS_PDF.reduce(
    (acc, [patron, reemplazo]) => acc.replace(patron, reemplazo),
    valor
  );
}

async function cargarLogoBase64(): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } else {
        reject(new Error("No se pudo obtener el contexto del canvas"));
      }
    };

    img.onerror = () => reject(new Error("Error al cargar el logo"));
    img.src = "/logo.png";
  });
}

async function dibujarCabecera(doc: jsPDF, pageWidth: number) {
  doc.setFillColor(...COLOR_PRIMARIO);
  doc.rect(0, 0, pageWidth, 45, "F");

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(15, 12, 45, 20, 3, 3, "F");
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, 12, 45, 20, 3, 3, "S");

  try {
    const logoBase64 = await cargarLogoBase64();
    doc.addImage(logoBase64, "PNG", 18, 15, 38, 14);
  } catch {
    doc.setTextColor(...COLOR_PRIMARIO);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("SEIDOR", 22, 24);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Calculadora de Horas", 68, 24);
}

/**
 * Dibuja la sección de limitaciones sobre un documento ya existente.
 * Siempre arranca en página nueva. Devuelve la posición Y final.
 */
export function dibujarSeccionLimitaciones(
  doc: jsPDF,
  herramienta: Herramienta,
  grupo: GrupoMigracion,
  opciones: { paginaNueva?: boolean; yInicial?: number } = {}
): number {
  const { paginaNueva = true, yInicial } = opciones;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const anchoUtil = pageWidth - MARGEN_X * 2;

  if (paginaNueva) doc.addPage();
  let y = paginaNueva ? 20 : yInicial ?? 20;

  const saltarSiNoCabe = (alto: number) => {
    if (y + alto > pageHeight - MARGEN_INFERIOR) {
      doc.addPage();
      y = 20;
    }
  };

  // ── Título de la sección ────────────────────────────────
  doc.setTextColor(...COLOR_PRIMARIO);
  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  doc.text("LIMITACIONES DE LA HERRAMIENTA", MARGEN_X, y);
  y += 7;

  doc.setFontSize(11);
  doc.text(txt(NOMBRE_HERRAMIENTA[herramienta]), MARGEN_X, y);
  y += 6;

  doc.setTextColor(...COLOR_GRIS);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    txt(
      `${NOMBRE_GRUPO[grupo]}  -  Solo usuarios cloud  -  Fuentes revisadas el ${FECHA_REVISION}`
    ),
    MARGEN_X,
    y
  );
  y += 4;

  doc.setDrawColor(...COLOR_PRIMARIO);
  doc.setLineWidth(0.5);
  doc.line(MARGEN_X, y, pageWidth - MARGEN_X, y);
  y += 8;

  // ── Escenarios ──────────────────────────────────────────
  const escenarios = escenariosPorGrupo(grupo);

  escenarios.forEach((escenario) => {
    const items = itemsDeHerramienta(escenario, herramienta);
    if (items.length === 0) return;

    saltarSiNoCabe(20);

    // Título del escenario
    doc.setTextColor(...COLOR_PRIMARIO);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(txt(escenario.titulo), MARGEN_X, y);
    y += 5;

    const subtitulo =
      herramienta === "nativa"
        ? escenario.subtituloNativa
        : escenario.subtituloBitTitan;
    doc.setTextColor(...COLOR_GRIS);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "italic");
    doc.text(txt(subtitulo), MARGEN_X, y);
    y += 6;

    items.forEach((item: ItemLimitacion) => {
      if (item.tipo === "subtitulo") {
        saltarSiNoCabe(10);
        doc.setTextColor(...COLOR_TEXTO);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.text(txt(item.texto), MARGEN_X + 2, y);
        y += 5;
        return;
      }

      if (item.tipo === "advertencia") {
        doc.setFontSize(8.5);
        doc.setFont("helvetica", "normal");
        const lineas = doc.splitTextToSize(txt(item.texto), anchoUtil - 14);
        const alto = lineas.length * 4 + 5;

        saltarSiNoCabe(alto + 2);

        doc.setFillColor(...COLOR_ADV_FONDO);
        doc.roundedRect(MARGEN_X + 2, y - 3.5, anchoUtil - 2, alto, 1.5, 1.5, "F");
        doc.setDrawColor(...COLOR_ADV_BORDE);
        doc.setLineWidth(1.2);
        doc.line(MARGEN_X + 2, y - 3.5, MARGEN_X + 2, y - 3.5 + alto);

        doc.setTextColor(...COLOR_ADV_TEXTO);
        doc.text(lineas, MARGEN_X + 7, y);
        y += alto + 1.5;
        return;
      }

      // Item normal con viñeta
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      const lineas = doc.splitTextToSize(txt(item.texto), anchoUtil - 8);
      const alto = lineas.length * 4;

      saltarSiNoCabe(alto + 2);

      doc.setTextColor(...COLOR_PRIMARIO);
      doc.text("-", MARGEN_X + 3, y);
      doc.setTextColor(...COLOR_TEXTO);
      doc.text(lineas, MARGEN_X + 7, y);
      y += alto + 1.5;
    });

    y += 5;
  });

  // ── Nota de cierre ──────────────────────────────────────
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  const nota =
    "Las limitaciones marcadas con fondo naranja corresponden a puntos no documentados o contradictorios entre fuentes oficiales: deben validarse en un piloto antes de comprometer alcance.";
  const lineasNota = doc.splitTextToSize(txt(nota), anchoUtil);
  saltarSiNoCabe(lineasNota.length * 4 + 4);
  doc.setTextColor(...COLOR_GRIS);
  doc.text(lineasNota, MARGEN_X, y);
  y += lineasNota.length * 4 + 2;

  return y;
}

/** Dibuja la lista de fuentes consultadas. */
function dibujarFuentes(doc: jsPDF, yInicial: number): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const anchoUtil = pageWidth - MARGEN_X * 2;
  let y = yInicial + 4;

  if (y + 30 > pageHeight - MARGEN_INFERIOR) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...COLOR_PRIMARIO);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`Fuentes consultadas (revisadas el ${FECHA_REVISION})`, MARGEN_X, y);
  y += 6;

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");

  FUENTES.forEach((fuente) => {
    const lineas = doc.splitTextToSize(txt(`${fuente.titulo} - ${fuente.url}`), anchoUtil - 6);
    const alto = lineas.length * 3.5;

    if (y + alto > pageHeight - MARGEN_INFERIOR) {
      doc.addPage();
      y = 20;
    }

    doc.setTextColor(...COLOR_GRIS);
    doc.text(lineas, MARGEN_X + 3, y);
    y += alto + 1;
  });

  return y;
}

function dibujarPiePaginas(
  doc: jsPDF,
  userName?: string,
  userEmail?: string
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const total = doc.getNumberOfPages();

  const ahora = new Date();
  const fecha = ahora.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hora = ahora.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });

  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    const footerY = pageHeight - 25;

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(MARGEN_X, footerY, pageWidth - MARGEN_X, footerY);

    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(120, 120, 120);

    if (userName) {
      doc.text(
        `Documento generado por: ${userName}${userEmail ? ` (${userEmail})` : ""}`,
        pageWidth / 2,
        footerY + 5,
        { align: "center" }
      );
    }

    doc.text(
      `Fecha de generación: ${fecha} a las ${hora}`,
      pageWidth / 2,
      footerY + (userName ? 10 : 5),
      { align: "center" }
    );

    doc.setFontSize(7);
    doc.setTextColor(...COLOR_GRIS);
    doc.text(
      `Calculadora de Horas de SEIDOR  -  Página ${i} de ${total}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }
}

export interface DatosPDFLimitaciones {
  herramienta: Herramienta;
  /** Si se omite, el PDF incluye los dos grupos de migración. */
  grupo?: GrupoMigracion;
  userName?: string;
  userEmail?: string;
}

/** Genera y descarga un PDF solo con las limitaciones de una herramienta. */
export async function generarPDFLimitaciones(datos: DatosPDFLimitaciones) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  await dibujarCabecera(doc, pageWidth);

  const grupos: GrupoMigracion[] = datos.grupo
    ? [datos.grupo]
    : ["google-microsoft", "tenant-tenant"];

  let y = 55;

  // La primera sección continúa bajo la cabecera ya dibujada (y=55);
  // las siguientes abren página propia.
  grupos.forEach((grupo, index) => {
    y = dibujarSeccionLimitaciones(doc, datos.herramienta, grupo, {
      paginaNueva: index > 0,
      yInicial: y,
    });
  });

  y = dibujarFuentes(doc, y);

  dibujarPiePaginas(doc, datos.userName, datos.userEmail);

  const sufijoGrupo = datos.grupo
    ? datos.grupo === "google-microsoft"
      ? "Google_a_Microsoft"
      : "Tenant_a_Tenant"
    : "Todas";
  const sufijoHerramienta =
    datos.herramienta === "nativa" ? "Nativa" : "BitTitan";

  doc.save(
    `SEIDOR_Limitaciones_${sufijoHerramienta}_${sufijoGrupo}_${
      new Date().toISOString().split("T")[0]
    }.pdf`
  );
}
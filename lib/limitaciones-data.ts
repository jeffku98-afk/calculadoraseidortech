/**
 * Limitaciones de las herramientas de migración (Nativa de Microsoft y BitTitan).
 * Fuente: Microsoft Learn y Help Center de BitTitan, revisado el 26/11/2026.
 * Solo usuarios cloud.
 *
 * Los items marcados con tipo "advertencia" corresponden a puntos no documentados
 * o contradictorios entre fuentes: requieren validación en un piloto.
 */

export type Herramienta = "nativa" | "bittitan";

export type GrupoMigracion =
  | "google-microsoft"
  | "tenant-tenant"
  | "microsoft-google";

export interface ItemLimitacion {
  texto: string;
  tipo?: "subtitulo" | "advertencia";
}

export interface EscenarioLimitaciones {
  id: string;
  titulo: string;
  grupo: GrupoMigracion;
  subtituloNativa: string;
  subtituloBitTitan: string;
  nativa: ItemLimitacion[];
  bittitan: ItemLimitacion[];
}

export const FECHA_REVISION = "26/11/2026";

export const NOMBRE_HERRAMIENTA: Record<Herramienta, string> = {
  nativa: "Herramienta nativa de Microsoft",
  bittitan: "BitTitan (MigrationWiz)",
};

export const NOMBRE_GRUPO: Record<GrupoMigracion, string> = {
  "google-microsoft": "Google → Microsoft",
  "tenant-tenant": "Microsoft → Microsoft (tenant a tenant)",
  "microsoft-google": "Microsoft → Google",
};

/**
 * Grupos cuyo contenido proviene del documento de limitaciones revisado.
 * "microsoft-google" aún no está cubierto: ver nota en sus escenarios.
 */
export const GRUPOS_DOCUMENTADOS: GrupoMigracion[] = [
  "google-microsoft",
  "tenant-tenant",
];

export function grupoEstaDocumentado(grupo: GrupoMigracion): boolean {
  return GRUPOS_DOCUMENTADOS.includes(grupo);
}

const AVISO_NO_CUBIERTO =
  "El documento de limitaciones vigente cubre únicamente las direcciones Google a Microsoft y Microsoft a Microsoft (tenant a tenant). La dirección Microsoft a Google no ha sido relevada: no asumir que aplican las limitaciones de la dirección inversa, porque los productos de destino y sus límites son distintos. Validar contra la documentación oficial antes de comprometer alcance.";

export const ESCENARIOS: EscenarioLimitaciones[] = [
  // ───────────────────────────────────────────────────────────
  // GOOGLE → MICROSOFT
  // ───────────────────────────────────────────────────────────
  {
    id: "gmail",
    titulo: "Gmail → Exchange Online (Outlook)",
    grupo: "google-microsoft",
    subtituloNativa: "Lote en EAC o PowerShell",
    subtituloBitTitan: "Endpoint Gmail API",
    nativa: [
      { texto: "Alcance", tipo: "subtitulo" },
      {
        texto:
          "Migra correo y reglas, calendario y contactos. Con PowerShell también tareas (-MigrateTasks), delegados y send as (se omiten con -SkipDelegates) y salas/recursos (-GoogleResource).",
      },
      {
        texto:
          "Requiere usuarios mail-enabled creados antes y un subdominio de ruteo.",
      },
      { texto: "No migra", tipo: "subtitulo" },
      { texto: "Vacation y respuestas automáticas." },
      { texto: "Calendarios compartidos y colores de eventos." },
      {
        texto:
          "Contactos: máximo 3 correos por contacto; no pasan tags de Gmail, URLs ni tags personalizados.",
      },
      { texto: "Google Vault." },
      {
        texto:
          "Reservas de salas: la tabla de Learn dice que no migran, pero la guía de salas (-GoogleResource) sí copia sus calendarios. Validar.",
        tipo: "advertencia",
      },
      { texto: "Limitaciones", tipo: "subtitulo" },
      {
        texto: "Reglas migradas quedan deshabilitadas; validarlas antes de activar.",
      },
      {
        texto:
          "Tareas: una sola pasada, sin recurrentes, sin adjuntos, sin jerarquía padre-hijo, sin tareas eliminadas u ocultas.",
      },
      {
        texto:
          "Delegados: solo estado aceptado; si falta un delegado en destino no se copia ninguno; todos necesitan licencia.",
      },
      {
        texto:
          "Permisos y delegados de calendario: desactivados globalmente desde junio 2024.",
      },
      { texto: "Salas y recursos: sin coexistencia." },
      { texto: "Mensaje máximo 35 MB por defecto (transporte)." },
      {
        texto:
          'MRM o archivado activos generan falsos "missing"; Microsoft recomienda desactivarlos.',
      },
      {
        texto:
          "Throughput de contactos y calendarios depende de la cuota del service account de Google.",
      },
      { texto: "No disponible en GCC High ni DoD." },
      {
        texto:
          "Papelera (Trash), Spam y Drafts: Learn no documenta cómo se tratan. Validar en piloto.",
        tipo: "advertencia",
      },
    ],
    bittitan: [
      { texto: "Se migra", tipo: "subtitulo" },
      {
        texto:
          "Inbox, carpetas y labels, contactos, calendarios, notificaciones de calendario, categorías de Google, correo silenciado (como normal). Con API también snoozed y programados (sin sus propiedades).",
      },
      { texto: "No migra (con Google de origen)", tipo: "subtitulo" },
      {
        texto:
          "Adjuntos de calendario, recordatorios, tareas, chats e historial, Google Groups for Business, adjuntos que son enlaces a Drive, algunos colores.",
      },
      {
        texto:
          "En ninguna instancia: Booking, Google Spaces y sus chats, adjuntos de chat, calendarios ocultos.",
      },
      {
        texto:
          "Genéricos de MigrationWiz: permisos de carpeta, BCC, listas de remitentes seguros/bloqueados, ítems en la raíz del buzón.",
      },
      { texto: "Cuentas Gmail gratuitas no soportadas." },
      { texto: "Labels", tipo: "subtitulo" },
      {
        texto:
          'Labels a carpetas (por defecto): una copia por label; el buzón crece. Un "/" crea subcarpetas.',
      },
      {
        texto:
          "Labels a categorías: solo All Mail (una copia); Trash y Deleted Items no se migran; no hay filtrado por carpeta.",
      },
      { texto: "All Mail se filtra hasta el último delta (indexarla es lenta)." },
      { texto: "Calendario y contactos", tipo: "subtitulo" },
      {
        texto:
          "Solo calendarios propios por defecto (MigrateGmailAllCalendar=1 para todos).",
      },
      {
        texto:
          "No migra el estado de asistencia del organizador; cambiar ubicación durante la migración duplica eventos.",
      },
      {
        texto:
          "Salas: requieren procedimiento con RecipientMapping y cuenta auxiliar.",
      },
      {
        texto:
          "Contactos: grupos van a la raíz; tope de campos de Exchange (3 correos); campos personalizados no se migran; suggested contacts omitidos.",
      },
      { texto: "Operación", tipo: "subtitulo" },
      { texto: "Importante pasa a alta importancia; Starred a flag rojo." },
      {
        texto:
          "Throttling de Google: bloqueo de 24 h; problemas con carpetas de más de 100 000 ítems.",
      },
      {
        texto:
          "Máximo 60 GB por ítem (límite real: Exchange Online). Migra, no sincroniza.",
      },
      {
        texto: "Trash y Spam en modo labels a carpetas: no documentado. Validar.",
        tipo: "advertencia",
      },
    ],
  },
  {
    id: "drive",
    titulo: "Google Drive → OneDrive",
    grupo: "google-microsoft",
    subtituloNativa: "Migration Manager",
    subtituloBitTitan: "Google Drive own service account",
    nativa: [
      { texto: "No migra", tipo: "subtitulo" },
      { texto: "Google Sites y Google Maps." },
      {
        texto:
          "Archivos restringidos, shortcuts, rutas destino de más de 400 caracteres.",
      },
      { texto: "Archivos huérfanos (no se escanean ni aparecen en reportes)." },
      {
        texto:
          "Enlaces de uso compartido externo (recrear a mano) y colaboradores externos.",
      },
      { texto: "Conversión", tipo: "subtitulo" },
      {
        texto:
          "Docs a .docx, Sheets a .xlsx, Slides a .pptx; Drawings a PNG; Forms se migran con destino de Forms definido.",
      },
      { texto: "Limitaciones", tipo: "subtitulo" },
      { texto: "Máximo 250 GB por archivo." },
      {
        texto:
          "Permisos a nivel de archivo apagados por defecto; sin mapeo de identidades los archivos heredan la carpeta destino.",
      },
      {
        texto:
          "Solo la última versión por defecto; las anteriores se configuran antes de migrar.",
      },
      {
        texto:
          "Delta: un cambio solo de permisos puede no transferir el archivo; renombrar o reorganizar carpetas duplica.",
      },
      { texto: "Duplicados en la misma carpeta reciben sufijo (1), (2)." },
      {
        texto:
          "Archivos de un usuario dentro del Drive de otro solo migran en la tarea del dueño de la carpeta.",
      },
      {
        texto:
          "Archivos anteriores al 2 de mayo de 2022 se reportan con tamaño de 1 byte.",
      },
      {
        texto:
          'Errores por ítem no cambian el estado: una tarea puede quedar "Completed" con fallos. Revisar el reporte detallado.',
      },
    ],
    bittitan: [
      { texto: "No migra", tipo: "subtitulo" },
      {
        texto:
          '"Shared with Me": hay que agregarlo a My Drive y usar FullCopy.',
      },
      {
        texto:
          "Shortcuts (solo Drive a Drive), Google Photos, comentarios, scripts y macros, plantillas como tales.",
      },
      { texto: "Sites, Maps y Apps Script. Enlaces de acceso (link sharing)." },
      { texto: "Versiones nombradas y revisiones menores de archivos de Google." },
      { texto: "Conversión", tipo: "subtitulo" },
      {
        texto:
          "Docs a .docx, Sheets a .xlsx, Slides a .pptx; Drawings a .jpg y Jamboard a PDF (no editables); Forms a .zip con HTML y CSV.",
      },
      {
        texto:
          "Videos o hipervínculos incrustados pueden no convertirse con exactitud.",
      },
      { texto: "Limitaciones", tipo: "subtitulo" },
      {
        texto: "Máximo 60 GB por archivo; fecha de creación pasa a la de migración.",
      },
      {
        texto:
          'Permisos: "can comment" se descarta; deben migrar junto con documentos en el primer pase; se necesita MapPermissionEmailByPairsInProject=1 si los correos no coinciden.',
      },
      {
        texto:
          "FullCopy migra todo My Drive pero el propietario pasa al usuario destino.",
      },
      {
        texto:
          "OneDrive debe estar aprovisionado (no lo crea); cuentas origen Active; sin MFA, SSO ni ADFS en cuentas de servicio.",
      },
      {
        texto:
          "Ruta máxima 400 caracteres (ShrinkFoldersMaxLength); nombres duplicados no soportados en OneDrive.",
      },
      {
        texto:
          "Cambiar el dominio después no actualiza archivos ya migrados; el almacenamiento crece al migrar con permisos.",
      },
      {
        texto:
          "Versiones: el FAQ dice que no se migran; una guía del escenario habla de versiones y metadatos. Validar con soporte o piloto.",
        tipo: "advertencia",
      },
    ],
  },
  {
    id: "shared",
    titulo: "Unidades compartidas de Google → SharePoint",
    grupo: "google-microsoft",
    subtituloNativa: "Migration Manager",
    subtituloBitTitan: "MigrationWiz",
    nativa: [
      {
        texto:
          "Permisos de la unidad compartida: recrear antes un grupo M365 con las mismas membresías (o editar el del sitio Team destino) y mapear el grupo de Google en Map identities.",
      },
      {
        texto:
          "Permisos a nivel de archivo desactivados por defecto; verificar el acceso resultante.",
      },
      {
        texto: "Dos unidades con el mismo nombre: solo migra la primera descubierta.",
      },
      {
        texto:
          'Un "/" en el nombre de la unidad no está soportado, aunque se configure reemplazo de caracteres.',
      },
      {
        texto:
          "Se aplican las mismas exclusiones de Drive: shortcuts, restringidos, Sites, Maps, huérfanos, rutas de más de 400 caracteres.",
      },
      { texto: "Máximo 250 GB por archivo; enlaces externos no se recrean." },
      {
        texto:
          "Al asignar destinos, un admin SharePoint solo ve sitios donde es miembro; usar CSV si no aparece el sitio. Sitios recién creados tardan unas horas en verse.",
      },
    ],
    bittitan: [
      {
        texto:
          "Las unidades compartidas (Team Drives) solo migran si el destino es SharePoint Online, no OneDrive.",
      },
      {
        texto:
          "Shortcuts: se migran como .URL solo si el destino existe dentro de la misma unidad, y como paso posterior a documentos y permisos.",
      },
      {
        texto:
          "Aplican las limitaciones de conversión, 60 GB por archivo, ruta de 400 caracteres y nombres duplicados del escenario Drive a OneDrive.",
      },
      {
        texto:
          "No se revisó la guía específica de unidades compartidas a SharePoint; confirmar los puntos propios en el Help Center antes de comprometer alcance.",
        tipo: "advertencia",
      },
    ],
  },

  // ───────────────────────────────────────────────────────────
  // MICROSOFT → MICROSOFT (TENANT A TENANT)
  // ───────────────────────────────────────────────────────────
  {
    id: "exo",
    titulo: "Buzones Exchange Online → Exchange Online",
    grupo: "tenant-tenant",
    subtituloNativa: "Cross-tenant mailbox migration",
    subtituloBitTitan: "Exchange Online a Exchange Online",
    nativa: [
      { texto: "Alcance y requisitos", tipo: "subtitulo" },
      {
        texto:
          "Migra solo contenido visible: correo, contactos, calendario, tareas, notas y Recoverable Items (Deletions, Versions, Purges).",
      },
      {
        texto:
          "Licencia Cross Tenant User Data Migration por usuario, sin excepciones; cubre también OneDrive.",
      },
      {
        texto:
          "El destino necesita MailUser con ExchangeGUID, ArchiveGUID y x500 del origen.",
      },
      { texto: "Origen y destino no pueden compartir dominio." },
      { texto: "No migra o cambia", tipo: "subtitulo" },
      { texto: "Buzones con hold: bloqueados." },
      { texto: "Contenido de la carpeta de chats de Teams, Outbox, firmas." },
      { texto: "Grupos M365 y public folders." },
      { texto: "Etiquetas de sensibilidad (recrearlas en destino)." },
      {
        texto: "URL de reuniones de Teams: queda inválida, recrear reuniones.",
      },
      {
        texto: "Send on Behalf: restampar con Set-Mailbox -GrantSendOnBehalfTo.",
      },
      {
        texto:
          "Permisos de buzón y calendario: solo se conservan si principal y delegado migran en el mismo lote.",
      },
      { texto: "Operación", tipo: "subtitulo" },
      {
        texto:
          "Al terminar el buzón origen se elimina (queda MailUser); no hay eDiscovery sobre él en el origen.",
      },
      {
        texto:
          "Día 1: los usuarios deben recrear el perfil de Outlook con su nuevo UPN y SMTP.",
      },
      {
        texto:
          "Hasta 12 archivos auxiliares; si el archive crece durante la migración, falla y hay que reenviar al usuario.",
      },
      {
        texto:
          "Máximo 2000 buzones por lote. Sin migración entre nubes (Worldwide a Government).",
      },
      { texto: "Customer Key: el buzón se descifra antes de moverse." },
    ],
    bittitan: [
      {
        texto:
          "No migra: permisos de carpeta, Post, respuestas automáticas (migrarlas en el último pase), mensajes de estado de aceptación de calendario, listas de remitentes seguros/bloqueados, imágenes en línea en tareas.",
      },
      { texto: "Sin límite de tamaño de buzón documentado." },
      {
        texto:
          "Obligatorio habilitar acceso EWS y acotarlo con EWSAllowedAppIDs por el retiro de EWS.",
      },
      { texto: "Recoverable Items y archivos personales tienen guías separadas." },
      {
        texto:
          "Coexistencia (dominio distinto) requiere configuración específica con Entra Connect.",
      },
      {
        texto:
          "Migra, no sincroniza: cambios posteriores en origen no se reflejan.",
      },
      {
        texto:
          "Reglas de servidor: fuentes de BitTitan se contradicen (aparecen como migradas y como no migradas). Validar en piloto.",
        tipo: "advertencia",
      },
    ],
  },
  {
    id: "od",
    titulo: "OneDrive → OneDrive",
    grupo: "tenant-tenant",
    subtituloNativa: "Cross-tenant OneDrive",
    subtituloBitTitan: "MigrationWiz",
    nativa: [
      {
        texto:
          "Una sola pasada: el contenido se mueve y deja redirección en origen; no hay delta ni incrementales.",
      },
      {
        texto:
          "Hasta 4000 cuentas programadas a la vez; no soporta Government Cloud ni Consumer.",
      },
      {
        texto:
          "Cuentas origen en lectura/escritura; si el origen tiene Customer Key, falla.",
      },
      {
        texto:
          "El OneDrive destino no debe existir antes ni durante la migración; no se sobrescribe. Precrear usuarios y grupos, y mapear identidades.",
      },
      {
        texto:
          "Ruta máxima 400 caracteres (URL destino incluida). Un apóstrofe en el nombre de usuario o URL falla.",
      },
      {
        texto:
          "Máximo 5 TB o 1 millón de ítems por cuenta (versiones y entradas de lista cuentan).",
      },
      { texto: "Cuentas con hold: bloqueadas hasta quitarlo." },
      {
        texto:
          "Permisos: solo se mantienen para usuarios y grupos incluidos en el mapeo.",
      },
      {
        texto:
          "Licencia Cross Tenant User Data Migration obligatoria. Se gestiona por PowerShell de SharePoint Online.",
      },
    ],
    bittitan: [
      {
        texto:
          "Dos guías: v1/v2 sin versiones ni metadatos, y otra con versiones y metadatos (solo OneDrive a OneDrive).",
      },
      {
        texto:
          "OneDrive destino debe estar aprovisionado; no soporta OneDrive on-prem ni GoDaddy.",
      },
      {
        texto:
          "Con OneDrive como origen solo migran permisos de acceso directo; los enlaces generados (cualquiera u organización) no se migran.",
      },
      {
        texto: "Fecha de creación pasa a la de migración (presentación de BitTitan).",
      },
      {
        texto:
          "Máximo 60 GB por archivo y ruta de 400 caracteres (ShrinkFoldersMaxLength).",
      },
      { texto: "Migra, no sincroniza." },
    ],
  },
  {
    id: "sp",
    titulo: "SharePoint y Teams entre tenants",
    grupo: "tenant-tenant",
    subtituloNativa: "Cross-tenant SharePoint",
    subtituloBitTitan: "MigrationWiz",
    nativa: [
      { texto: "Cross-tenant SharePoint", tipo: "subtitulo" },
      {
        texto:
          "Una sola pasada con redirección; sin delta. Disponible solo para clientes Enterprise Agreement, con licencias por cada 100 GB movidos.",
      },
      {
        texto:
          "El sitio destino no debe existir; los grupos M365 destino se precrean de una forma específica y no se vinculan a sitios existentes.",
      },
      {
        texto:
          "Máximo 5 TB o 1 millón de ítems por sitio; ruta de 400 caracteres; hasta 4000 migraciones en cola.",
      },
      {
        texto:
          "No migra el contenido, canales ni estructura de Teams: de un sitio conectado a Teams solo pasa el contenido SharePoint.",
      },
      {
        texto:
          "Workflows 2010/2013, apps, Power Apps y Power Automate se recrean; web parts con referencias externas pueden requerir cambios.",
      },
      {
        texto:
          "Etiquetas de sensibilidad: pierden protección y política; las que permiten permisos definidos por el usuario bloquean la migración del sitio.",
      },
      { texto: "Teams", tipo: "subtitulo" },
      {
        texto:
          "El historial de chats de Teams no lo migran las herramientas nativas generalmente disponibles.",
      },
      {
        texto:
          "El orchestrator de Microsoft (en preview) cubre Exchange, Teams y OneDrive. Al ser preview, validar su alcance y no asumirlo en producción.",
        tipo: "advertencia",
      },
    ],
    bittitan: [
      {
        texto:
          "No se verificaron en esta revisión las guías de SharePoint a SharePoint ni de Teams a Teams de BitTitan. Aplican como mínimo la ruta de 400 caracteres, la lista de extensiones no permitidas y el máximo de 60 GB por archivo. Confirmar en el Help Center el alcance de permisos, versiones y canales antes de ofrecerlo.",
        tipo: "advertencia",
      },
    ],
  },

  // ───────────────────────────────────────────────────────────
  // MICROSOFT → GOOGLE
  // El documento de referencia (revisado el 26/11/2026) no cubre esta
  // dirección. El escenario se declara para que el módulo funcione, con la
  // advertencia explícita en lugar de reutilizar el contenido de la dirección
  // inversa, que describe productos de destino distintos.
  // ───────────────────────────────────────────────────────────
  {
    id: "ms-google",
    titulo: "Microsoft 365 → Google Workspace",
    grupo: "microsoft-google",
    subtituloNativa: "Pendiente de relevamiento",
    subtituloBitTitan: "Pendiente de relevamiento",
    nativa: [{ texto: AVISO_NO_CUBIERTO, tipo: "advertencia" }],
    bittitan: [{ texto: AVISO_NO_CUBIERTO, tipo: "advertencia" }],
  },
];

export const PENDIENTES_VALIDAR: string[] = [
  "Limitaciones de la dirección Microsoft a Google (Exchange Online a Gmail, OneDrive a Drive), con herramienta nativa y con BitTitan: no cubiertas por el documento vigente.",
  "Papelera, Spam y Drafts de Gmail en destino, con herramienta nativa y con BitTitan en modo carpetas.",
  "Reservas de salas de Google: contradicción dentro de Learn.",
  "Versiones en Drive a OneDrive con BitTitan: contradicción entre artículos.",
  "Reglas de servidor en BitTitan Exchange Online a Exchange Online.",
  "Guías BitTitan de unidades compartidas a SharePoint, SharePoint a SharePoint y Teams.",
];

export interface FuenteLimitaciones {
  titulo: string;
  url: string;
}

export const FUENTES: FuenteLimitaciones[] = [
  {
    titulo: "Learn: Google Workspace migration (limitaciones)",
    url: "https://learn.microsoft.com/en-us/exchange/mailbox-migration/perform-g-suite-migration",
  },
  {
    titulo: "Learn: permisos, delegados, salas, recursos y tareas desde GWS",
    url: "https://learn.microsoft.com/en-us/exchange/mailbox-migration/manual-migration",
  },
  {
    titulo: "Learn: archivos no soportados en Migration Manager",
    url: "https://learn.microsoft.com/en-us/sharepointmigration/mm-unsupported-files",
  },
  {
    titulo: "Learn: Migration Manager Google FAQs",
    url: "https://learn.microsoft.com/en-us/sharepointmigration/mm-faqs-google",
  },
  {
    titulo: "Learn: límites de tamaño de archivo",
    url: "https://learn.microsoft.com/en-us/sharepointmigration/mm-file-size-limitations",
  },
  {
    titulo: "Learn: cross-tenant mailbox migration",
    url: "https://learn.microsoft.com/en-us/microsoft-365/migration/cross-tenant-mailbox-migration",
  },
  {
    titulo: "Learn: cross-tenant OneDrive migration",
    url: "https://learn.microsoft.com/en-us/microsoft-365/migration/cross-tenant-onedrive-migration",
  },
  {
    titulo: "Learn: cross-tenant SharePoint migration",
    url: "https://learn.microsoft.com/en-us/microsoft-365/migration/cross-tenant-sharepoint-migration",
  },
  {
    titulo: "BitTitan: Gmail Migrations FAQ",
    url: "https://help.bittitan.com/hc/en-us/articles/360044681294",
  },
  {
    titulo: "BitTitan: guía Google Drive a OneDrive for Business",
    url: "https://help.bittitan.com/hc/en-us/articles/115008258688",
  },
  {
    titulo: "BitTitan: Google Drive Migrations FAQ",
    url: "https://help.bittitan.com/hc/en-us/articles/360053641014",
  },
  {
    titulo: "BitTitan: Shared Drives y conversiones",
    url: "https://help.bittitan.com/hc/en-us/articles/1260802040490",
  },
  {
    titulo: "BitTitan: ítems migrados y no migrados",
    url: "https://help.bittitan.com/hc/en-us/articles/360041736314",
  },
];

/** Devuelve los escenarios de un grupo de migración. */
export function escenariosPorGrupo(
  grupo: GrupoMigracion
): EscenarioLimitaciones[] {
  return ESCENARIOS.filter((e) => e.grupo === grupo);
}

/** Items de una herramienta dentro de un escenario. */
export function itemsDeHerramienta(
  escenario: EscenarioLimitaciones,
  herramienta: Herramienta
): ItemLimitacion[] {
  return herramienta === "nativa" ? escenario.nativa : escenario.bittitan;
}
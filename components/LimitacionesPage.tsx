"use client";

import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Divider,
  Tab,
  Tabs,
} from "@nextui-org/react";
import { useSession } from "next-auth/react";
import {
  ESCENARIOS,
  FECHA_REVISION,
  FUENTES,
  GrupoMigracion,
  Herramienta,
  ItemLimitacion,
  NOMBRE_GRUPO,
  PENDIENTES_VALIDAR,
  escenariosPorGrupo,
} from "@/lib/limitaciones-data";
import { generarPDFLimitaciones } from "@/lib/generar-pdf-limitaciones";

const IconoAdvertencia = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);

const IconoPDF = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

function ListaLimitaciones({
  items,
  acento,
}: {
  items: ItemLimitacion[];
  acento: "nativa" | "bittitan";
}) {
  const colorVineta = acento === "nativa" ? "text-seidor-400" : "text-orange-600";

  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => {
        if (item.tipo === "subtitulo") {
          return (
            <li
              key={i}
              className="pt-2 text-xs font-bold uppercase tracking-wide text-gray-700"
            >
              {item.texto}
            </li>
          );
        }

        if (item.tipo === "advertencia") {
          return (
            <li
              key={i}
              className="flex items-start gap-2 rounded-md border-l-4 border-orange-500 bg-orange-50 px-3 py-2"
            >
              <IconoAdvertencia className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
              <span className="text-sm text-orange-900">{item.texto}</span>
            </li>
          );
        }

        return (
          <li key={i} className="flex items-start gap-2">
            <span className={`mt-1 shrink-0 ${colorVineta}`}>•</span>
            <span className="text-sm leading-relaxed text-gray-700">
              {item.texto}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function ContenidoGrupo({
  grupo,
  onDescargar,
}: {
  grupo: GrupoMigracion;
  onDescargar: (herramienta: Herramienta) => void;
}) {
  const escenarios = escenariosPorGrupo(grupo);

  return (
    <div className="space-y-6">
      {/* Botones de descarga por herramienta */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
        <span className="text-sm font-semibold text-seidor-400">
          Descargar limitaciones en PDF:
        </span>
        <Button
          size="sm"
          className="bg-seidor-400 text-white hover:bg-seidor-500"
          startContent={<IconoPDF />}
          onPress={() => onDescargar("nativa")}
        >
          Herramienta nativa
        </Button>
        <Button
          size="sm"
          className="bg-orange-600 text-white hover:bg-orange-700"
          startContent={<IconoPDF />}
          onPress={() => onDescargar("bittitan")}
        >
          BitTitan
        </Button>
      </div>

      {escenarios.map((escenario) => (
        <div key={escenario.id} className="space-y-3">
          <h3 className="text-lg font-bold text-seidor-400">
            {escenario.titulo}
          </h3>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* NATIVA */}
            <Card className="border-t-4 border-t-seidor-400">
              <CardHeader className="flex-col items-start gap-0.5 pb-2">
                <h4 className="font-bold text-seidor-400">
                  Herramienta nativa de Microsoft
                </h4>
                <p className="text-xs text-gray-500">
                  {escenario.subtituloNativa}
                </p>
              </CardHeader>
              <CardBody className="pt-0">
                <ListaLimitaciones items={escenario.nativa} acento="nativa" />
              </CardBody>
            </Card>

            {/* BITTITAN */}
            <Card className="border-t-4 border-t-orange-500">
              <CardHeader className="flex-col items-start gap-0.5 pb-2">
                <h4 className="font-bold text-orange-700">BitTitan</h4>
                <p className="text-xs text-gray-500">
                  {escenario.subtituloBitTitan}
                </p>
              </CardHeader>
              <CardBody className="pt-0">
                <ListaLimitaciones
                  items={escenario.bittitan}
                  acento="bittitan"
                />
              </CardBody>
            </Card>
          </div>
        </div>
      ))}
    </div>
  );
}

export function LimitacionesPage() {
  const { data: session } = useSession();

  const descargar = (herramienta: Herramienta, grupo: GrupoMigracion) => {
    void generarPDFLimitaciones({
      herramienta,
      grupo,
      userName: session?.user?.name ?? undefined,
      userEmail: session?.user?.email ?? undefined,
    });
  };

  const descargarTodo = (herramienta: Herramienta) => {
    void generarPDFLimitaciones({
      herramienta,
      userName: session?.user?.name ?? undefined,
      userEmail: session?.user?.email ?? undefined,
    });
  };

  return (
    <div className="flex-1 bg-gray-50 p-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-seidor-500">
        <span>Inicio</span>
        <span>›</span>
        <span className="font-semibold text-seidor-400">
          Limitaciones de Herramientas
        </span>
      </div>

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="mb-2 text-4xl font-bold text-seidor-400">
          Limitaciones de Herramientas
        </h1>
        <p className="text-lg text-seidor-500">
          Comparativa entre la herramienta nativa de Microsoft y BitTitan
          (MigrationWiz)
        </p>
      </div>

      {/* Nota de alcance */}
      <div className="mb-6 flex items-start gap-3 rounded-lg border-l-4 border-seidor-400 bg-blue-50 p-4">
        <svg
          className="mt-0.5 h-5 w-5 shrink-0 text-seidor-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div className="text-sm text-gray-700">
          <p className="mb-1 font-semibold text-seidor-400">Alcance</p>
          <p className="leading-relaxed">
            Solo usuarios cloud. Cada tipo de migración se compara entre la
            herramienta nativa de Microsoft y BitTitan. Basado en Microsoft Learn
            y la ayuda oficial de BitTitan, revisado el {FECHA_REVISION}. Los
            recuadros naranja marcan puntos no documentados o contradictorios:
            validar en un piloto.
          </p>
        </div>
      </div>

      {/* Descarga completa */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-seidor-400">
          Descargar documento completo:
        </span>
        <Button
          size="sm"
          variant="bordered"
          className="border-seidor-400 text-seidor-400"
          startContent={<IconoPDF />}
          onPress={() => descargarTodo("nativa")}
        >
          Todo — Nativa
        </Button>
        <Button
          size="sm"
          variant="bordered"
          className="border-orange-500 text-orange-700"
          startContent={<IconoPDF />}
          onPress={() => descargarTodo("bittitan")}
        >
          Todo — BitTitan
        </Button>
      </div>

      {/* Tabs por grupo de migración */}
      <Tabs
        aria-label="Grupos de migración"
        color="primary"
        variant="underlined"
        classNames={{
          tabList: "gap-6 border-b border-gray-200",
          tab: "px-1 h-12",
          tabContent: "group-data-[selected=true]:text-seidor-400 font-semibold",
          cursor: "bg-seidor-400",
        }}
      >
        <Tab key="google-microsoft" title={NOMBRE_GRUPO["google-microsoft"]}>
          <div className="pt-4">
            <ContenidoGrupo
              grupo="google-microsoft"
              onDescargar={(h) => descargar(h, "google-microsoft")}
            />
          </div>
        </Tab>
        <Tab key="tenant-tenant" title={NOMBRE_GRUPO["tenant-tenant"]}>
          <div className="pt-4">
            <ContenidoGrupo
              grupo="tenant-tenant"
              onDescargar={(h) => descargar(h, "tenant-tenant")}
            />
          </div>
        </Tab>
        <Tab key="microsoft-google" title={NOMBRE_GRUPO["microsoft-google"]}>
          <div className="pt-4">
            <ContenidoGrupo
              grupo="microsoft-google"
              onDescargar={(h) => descargar(h, "microsoft-google")}
            />
          </div>
        </Tab>
      </Tabs>

      {/* Pendientes de validar */}
      <Card className="mt-8 border-l-4 border-l-orange-500">
        <CardHeader className="gap-2 bg-orange-50">
          <IconoAdvertencia className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-bold text-orange-900">
            Pendientes de validar
          </h3>
        </CardHeader>
        <CardBody>
          <ul className="space-y-2">
            {PENDIENTES_VALIDAR.map((p, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 shrink-0 text-orange-600">•</span>
                <span className="text-sm text-gray-700">{p}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      {/* Fuentes */}
      <Card className="mt-6">
        <CardHeader>
          <div>
            <h3 className="text-lg font-bold text-seidor-400">
              Fuentes consultadas
            </h3>
            <p className="text-sm text-gray-500">
              Revisadas el {FECHA_REVISION}
            </p>
          </div>
        </CardHeader>
        <Divider />
        <CardBody>
          <ul className="space-y-1.5">
            {FUENTES.map((fuente) => (
              <li key={fuente.url} className="flex items-start gap-2">
                <span className="mt-1 shrink-0 text-seidor-400">•</span>
                <a
                  href={fuente.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-seidor-400 underline-offset-2 hover:underline"
                >
                  {fuente.titulo}
                </a>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      {/* Resumen de escenarios cubiertos */}
      <div className="mt-6 flex flex-wrap gap-2">
        {ESCENARIOS.map((e) => (
          <Chip key={e.id} size="sm" variant="flat" className="bg-gray-100">
            {e.titulo}
          </Chip>
        ))}
      </div>
    </div>
  );
}
"use client";

import {
  Card,
  CardBody,
  CardHeader,
  Input,
  RadioGroup,
  Radio,
  Switch,
  Button,
  Divider,
  Chip,
} from "@nextui-org/react";
import {
  usePSTMicrosoftStore,
  UMBRAL_CUENTAS_PST,
} from "@/lib/pst-microsoft-store";
import { calcularTiempoPSTMicrosoft } from "@/lib/calcular-pst-microsoft";
import { generarPDF, obtenerFechaActual } from "@/lib/generar-pdf";
import { useSession } from "next-auth/react";

export function PSTMicrosoftPage() {
  const state = usePSTMicrosoftStore();
  const resultado = calcularTiempoPSTMicrosoft(state);
  const { data: session } = useSession();

  // Tarifa por tramos del Escenario 01: las primeras UMBRAL_CUENTAS_PST
  // cuentas van a la tarifa inicial y el excedente a la tarifa por volumen.
  const enTramoInicial = Math.min(state.cuentasPST, UMBRAL_CUENTAS_PST);
  const enTramoVolumen = Math.max(0, state.cuentasPST - UMBRAL_CUENTAS_PST);

  const tarifaPorTramos = (minInicial: number, minVolumen: number) => {
    if (state.cuentasPST <= 0) return `${minInicial} min/cuenta`;
    const total = enTramoInicial * minInicial + enTramoVolumen * minVolumen;
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h > 0 && m > 0) return `${h} h ${m} min`;
    if (h > 0) return `${h} h`;
    return `${m} min`;
  };

  const handleDescargarPDF = async () => {
    await generarPDF({
      titulo: "PST a Microsoft",
      fecha: obtenerFechaActual(),
      horas: resultado.horas,
      minutos: resultado.minutos,
      desglose: resultado.desglose,
      disclaimer: "Las horas operacionales corren desde la recepción del PST.",
      userName: session?.user?.name ?? undefined,
      userEmail: session?.user?.email ?? undefined,
    });
  };

  return (
    <div className="flex-1 p-8 bg-gray-50">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-seidor-500 mb-6">
        <span>Inicio</span>
        <span>›</span>
        <span>Migración</span>
        <span>›</span>
        <span className="text-seidor-400 font-semibold">
          PST a Microsoft
        </span>
      </div>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-seidor-400 mb-2">
          PST a Microsoft
        </h1>
        <p className="text-lg text-seidor-500">
          Migración de archivos PST a Microsoft 365
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. PANEL - MODIFICADO: 2 horas */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <h3 className="text-lg font-semibold text-seidor-400">Panel</h3>
                <p className="text-sm text-seidor-500">
                  Selecciona el tipo de panel
                </p>
              </div>
            </CardHeader>
            <CardBody>
              <RadioGroup
                value={state.panel}
                onValueChange={(value) =>
                  state.setPanel(value as "crear" | "existente")
                }
              >
                <Radio value="crear" description="2 horas de operación">
                  Crear
                </Radio>
                <Radio value="existente" description="1 hora de operación">
                  Existente
                </Radio>
              </RadioGroup>
            </CardBody>
          </Card>

          {/* 2. USUARIOS - RENOMBRADO */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <h3 className="text-lg font-semibold text-seidor-400">
                  Crear usuarios y asignar licencias
                </h3>
                <p className="text-sm text-seidor-500">
                  1 minuto por cada usuario
                </p>
              </div>
            </CardHeader>
            <CardBody>
              <Input
                type="number"
                label="Cantidad de usuarios"
                placeholder="Ej: 50"
                value={state.cantidadUsuarios.toString()}
                onValueChange={(value) =>
                  state.setCantidadUsuarios(parseInt(value) || 0)
                }
                min={0}
                className="max-w-xs"
                description={
                  state.cantidadUsuarios > 0
                    ? `${state.cantidadUsuarios * 1} minutos total`
                    : ""
                }
              />
            </CardBody>
          </Card>

          {/* 3. TAMAÑO MÁXIMO */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <h3 className="text-lg font-semibold text-seidor-400">
                  Tamaño Máximo
                </h3>
                <p className="text-sm text-seidor-500">
                  Tamaño de referencia para el tiempo de migración
                </p>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              {/* Input y botón en la misma fila */}
              <div className="flex gap-3 items-end">
                <Input
                  type="number"
                  label="Tamaño máximo"
                  placeholder="Ej: 100"
                  value={state.tamanoMaximoGB.toString()}
                  onValueChange={(value) =>
                    state.setTamanoMaximoGB(parseFloat(value) || 0)
                  }
                  min={0}
                  step={0.1}
                  endContent={
                    <div className="pointer-events-none flex items-center">
                      <span className="text-default-400 text-small">GB</span>
                    </div>
                  }
                  className="flex-1"
                />
                <Button
                  color="primary"
                  variant="flat"
                  as="a"
                  href="https://massive.io/es/recursos/calculadora-de-transferencia-de-archivos/"
                  target="_blank"
                  rel="noopener noreferrer"
                  startContent={
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  }
                >
                  Ver tiempo aproximado de Migración
                </Button>
              </div>

              {/* Consideración */}
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-blue-700">
                    Consideración:
                  </span>{" "}
                  Se toma este tamaño como referencia del tiempo aproximado que
                  tomará la migración.
                </p>
              </div>
            </CardBody>
          </Card>

          {/* ESCENARIO DE IMPORTACIÓN DE PST */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-seidor-400 to-seidor-300 text-white">
              <div>
                <h2 className="text-xl font-bold">Escenario de Importación</h2>
                <p className="text-sm opacity-90">
                  Selecciona dónde se encuentran los archivos .pst
                </p>
              </div>
            </CardHeader>
            <CardBody className="p-6 space-y-5">
              <RadioGroup
                value={state.escenarioPST}
                onValueChange={(value) =>
                  state.setEscenarioPST(value as "escenario1" | "escenario2")
                }
              >
                <Radio value="escenario1">
                  <div>
                    <p className="font-semibold text-seidor-400">
                      PSTs descargados en el servidor
                    </p>
                    <p className="text-sm text-seidor-500">
                      Los .pst ya están en el servidor desde donde se importan a
                      los buzones destino
                    </p>
                  </div>
                </Radio>
                <Radio value="escenario2">
                  <div>
                    <p className="font-semibold text-seidor-400">
                      Importar PSTs desde origen
                    </p>
                    <p className="text-sm text-seidor-500">
                      Los .pst deben importarse primero desde el tenant de origen
                    </p>
                  </div>
                </Radio>
              </RadioGroup>

              <div className="space-y-4 pt-4 border-t border-gray-100">
                  <Input
                    type="number"
                    label="Cantidad de cuentas a procesar"
                    placeholder="Ej: 25"
                    value={state.cuentasPST.toString()}
                    onValueChange={(value) =>
                      state.setCuentasPST(parseInt(value) || 0)
                    }
                    min={0}
                    className="max-w-xs"
                    endContent={
                      <span className="text-gray-500 text-sm">cuentas</span>
                    }
                  />

                  {/* Detalle de actividades del escenario */}
                  <div className="space-y-2">
                    {(state.escenarioPST === "escenario1"
                      ? [
                          {
                            label: "Los .pst ya deben estar en el servidor",
                            tiempo: "Pre-requisito",
                            nota: true,
                          },
                          {
                            label: "Creación del proyecto de exportación",
                            tiempo: tarifaPorTramos(10, 5),
                          },
                          {
                            label: "Ejecución de la exportación",
                            tiempo: "1 hora",
                          },
                          {
                            label: "Monitoreo de la exportación",
                            tiempo: tarifaPorTramos(10, 2),
                          },
                          {
                            label: "Generación del reporte de .pst",
                            tiempo: "1 hora",
                          },
                        ]
                      : [
                          {
                            label: "Importación de .pst desde el tenant origen",
                            tiempo: "20 min/cuenta",
                          },
                          {
                            label: "Creación del proyecto de exportación",
                            tiempo: "10 min/cuenta",
                          },
                          {
                            label: "Ejecución de la exportación",
                            tiempo: "1 hora",
                          },
                          {
                            label: "Monitoreo de la exportación",
                            tiempo: "5 min/cuenta",
                          },
                          {
                            label: "Generación del reporte de .pst",
                            tiempo: "1 hora",
                          },
                        ]
                    ).map((act, i) => (
                      <div
                        key={i}
                        className={`flex items-start justify-between gap-3 p-3 rounded-lg border ${
                          act.nota
                            ? "bg-gray-50 border-gray-100"
                            : "bg-gray-50 border-gray-100"
                        }`}
                      >
                        <p
                          className={`text-sm ${
                            act.nota
                              ? "text-gray-500 italic"
                              : "font-medium text-gray-800"
                          }`}
                        >
                          {act.label}
                        </p>
                        <Chip
                          size="sm"
                          variant="flat"
                          className={`shrink-0 font-semibold ${
                            act.nota
                              ? "bg-gray-100 text-gray-500"
                              : "bg-seidor-50 text-seidor-400"
                          }`}
                        >
                          {act.tiempo}
                        </Chip>
                      </div>
                    ))}
                  </div>

                  {/* Regla de rangos del Escenario 01 */}
                  {state.escenarioPST === "escenario1" && (
                    <div className="p-4 bg-blue-50 border-l-4 border-seidor-400 rounded">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-seidor-400">
                          Tarifa por tramos:
                        </span>{" "}
                        las primeras {UMBRAL_CUENTAS_PST} cuentas se cotizan a{" "}
                        <strong>10 min</strong> de creación del proyecto y{" "}
                        <strong>10 min</strong> de monitoreo por cuenta. A
                        partir de la cuenta {UMBRAL_CUENTAS_PST + 1}, el
                        excedente pasa a <strong>5 min</strong> y{" "}
                        <strong>2 min</strong>, respectivamente.
                        {enTramoVolumen > 0 && (
                          <>
                            {" "}
                            En este proyecto: {enTramoInicial} cuentas en el
                            primer tramo y {enTramoVolumen} en el segundo.
                          </>
                        )}
                      </p>
                    </div>
                  )}

                  {/* Total del escenario */}
                  {state.cuentasPST > 0 &&
                    (() => {
                      const c = state.cuentasPST;
                      const total =
                        state.escenarioPST === "escenario1"
                          ? enTramoInicial * 20 + enTramoVolumen * 7 + 120
                          : c * 20 + c * 10 + 60 + c * 5 + 60;
                      const h = Math.floor(total / 60);
                      const m = total % 60;
                      return (
                        <div className="flex items-center justify-between p-3 bg-seidor-50 border border-seidor-100 rounded-lg">
                          <span className="text-sm font-semibold text-seidor-400">
                            Total del escenario:
                          </span>
                          <span className="text-sm font-bold text-seidor-400">
                            {m > 0 ? `${h} horas ${m} min` : `${h} horas`}
                          </span>
                        </div>
                      );
                    })()}
              </div>
            </CardBody>
          </Card>

          {/* INFORME DE MIGRACIÓN Y PRESENTACIÓN */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-seidor-400 to-seidor-300 text-white">
              <div>
                <h2 className="text-xl font-bold">
                  Informe de Migración y Presentación
                </h2>
                <p className="text-sm opacity-90">
                  2 horas por cada informe
                </p>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              <Switch
                isSelected={state.informeMigracion}
                onValueChange={state.setInformeMigracion}
              >
                <div>
                  <p className="font-semibold text-seidor-400">
                    Generar informe de migración y presentación
                  </p>
                  <p className="text-sm text-seidor-500">
                    Informe detallado del proceso de migración
                  </p>
                </div>
              </Switch>

              {state.informeMigracion && (
                <div className="ml-6">
                  <RadioGroup
                    label="Frecuencia del informe"
                    value={state.frecuenciaInforme}
                    onValueChange={(value) =>
                      state.setFrecuenciaInforme(value as "semanal" | "mensual")
                    }
                    size="sm"
                  >
                    <Radio value="semanal">Semanal</Radio>
                    <Radio value="mensual">Mensual</Radio>
                  </RadioGroup>

                  <Input
                    type="number"
                    label="Cantidad de informes"
                    placeholder="Ej: 4"
                    value={state.cantidadInformes.toString()}
                    onValueChange={(value) =>
                      state.setCantidadInformes(parseInt(value) || 0)
                    }
                    min={0}
                    size="sm"
                    className="mt-3 max-w-xs"
                    endContent={
                      <span className="text-gray-500 text-sm">
                        {state.frecuenciaInforme === "semanal"
                          ? "semanales"
                          : "mensuales"}
                      </span>
                    }
                    description={
                      state.cantidadInformes > 0
                        ? `${state.cantidadInformes * 2} horas en total`
                        : "Cada informe toma 2 horas"
                    }
                  />
                </div>
              )}
            </CardBody>
          </Card>

          {/* Disclaimer */}
          <Card className="bg-yellow-50 border-l-4 border-yellow-500">
            <CardBody>
              <div className="flex items-start gap-3">
                <svg
                  className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div className="text-sm text-gray-700">
                  <p className="font-semibold mb-1 text-yellow-800">
                    Importante:
                  </p>
                  <p className="leading-relaxed">
                    Las horas operacionales corren desde la recepción del PST.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Botones de acción */}
          <div className="flex gap-3">
            <Button
              color="danger"
              variant="flat"
              onPress={state.reset}
              startContent={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              }
            >
              Reiniciar
            </Button>
            <Button
              color="primary"
              variant="solid"
              onPress={handleDescargarPDF}
              isDisabled={resultado.total === 0}
              startContent={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              }
            >
              Descargar PDF
            </Button>
          </div>
        </div>

        {/* Resumen de Cálculo */}
        <div className="lg:col-span-1">
          <div className="sticky top-8">
            <Card className="bg-gradient-to-br from-seidor-400 to-seidor-300 text-white max-h-[calc(100vh-6rem)] overflow-y-auto">
              <CardHeader>
                <h3 className="text-xl font-bold">Tiempo Total Estimado</h3>
              </CardHeader>
              <CardBody>
                <div className="text-center py-6">
                  <div className="text-5xl font-bold mb-2">
                    {resultado.horas}
                  </div>
                  <div className="text-xl mb-1">
                    {resultado.horas === 1 ? "hora" : "horas"}
                  </div>
                  {resultado.minutos > 0 && (
                    <div className="text-3xl font-semibold">
                      {resultado.minutos} min
                    </div>
                  )}
                </div>
                
                <Divider className="bg-white/30 my-4" />
                
                <div className="bg-white/10 p-3 rounded-lg text-sm mb-4">
                  <p className="font-semibold mb-1">Tamaño de referencia:</p>
                  <p className="text-2xl font-bold">
                    {state.tamanoMaximoGB > 0
                      ? `${state.tamanoMaximoGB} GB`
                      : "No especificado"}
                  </p>
                </div>
                
                <div className="space-y-3">
                  <p className="font-semibold text-sm opacity-90">
                    Desglose de tiempo:
                  </p>
                  {resultado.desglose.length === 0 ? (
                    <p className="text-sm opacity-75 italic">
                      Completa el formulario para ver el desglose
                    </p>
                  ) : (
                    resultado.desglose.map((item, index) => (
                      <div
                        key={index}
                        className="bg-white/10 p-3 rounded-lg text-sm"
                      >
                        <div className="font-semibold">{item.concepto}</div>
                        <div className="opacity-90">{item.tiempo}</div>
                        {item.detalle && (
                          <div className="text-xs opacity-75 mt-1">
                            {item.detalle}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";

import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Switch,
  RadioGroup,
  Radio,
  Button,
  Divider,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@nextui-org/react";
import { useMicrosoftGoogleStore } from "@/lib/microsoft-google-store";
import { calcularTiempoMicrosoftGoogle } from "@/lib/calcular-microsoft-google";
import { generarPDF, obtenerFechaActual } from "@/lib/generar-pdf";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { generarPDFLimitaciones } from "@/lib/generar-pdf-limitaciones";
import type { Herramienta } from "@/lib/limitaciones-data";

export function MicrosoftGooglePage() {
  const state = useMicrosoftGoogleStore();
  const resultado = calcularTiempoMicrosoftGoogle(state);
  const { data: session } = useSession();

  // Monitoreo de Usuarios es obligatorio para generar el PDF
  const monitoreoFaltante = state.monitoreoUsuarios <= 0;

  // El aviso superior se oculta al cerrarlo manualmente o al completar el monitoreo
  const [avisoCerrado, setAvisoCerrado] = useState(false);
  const mostrarAvisoMonitoreo = monitoreoFaltante && !avisoCerrado;

  // La herramienta de las limitaciones sale de Configuración de Tenant
  const herramientaSeleccionada: Herramienta =
    state.configuracionTenant === "bittitan" ? "bittitan" : "nativa";

  const handleDescargarLimitaciones = async () => {
    await generarPDFLimitaciones({
      herramienta: herramientaSeleccionada,
      grupo: "microsoft-google",
      userName: session?.user?.name ?? undefined,
      userEmail: session?.user?.email ?? undefined,
    });
  };

  const handleDescargarPDF = async () => {
    if (monitoreoFaltante) return;

    await generarPDF({
      titulo: "Microsoft a Google",
      fecha: obtenerFechaActual(),
      horas: resultado.horas,
      minutos: resultado.minutos,
      desglose: resultado.desglose,
      disclaimer:
        "El proceso es gradual y puede tardar días o semanas en buzones muy grandes. Para buzones pequeños (5 - 20 GB): 1 a 2 días, para buzones medianos (20 - 50 GB): 2 a 4 días, y para buzones grandes (100 GB a más): 5 a 10 días.",
      userName: session?.user?.name ?? undefined,
      userEmail: session?.user?.email ?? undefined,
      // Anexa al final las limitaciones de la herramienta elegida
      limitaciones: {
        grupo: "microsoft-google",
        herramientas: [herramientaSeleccionada],
      },
    });
  };

  // Handler para mostrar advertencia antes de activar reglas
  const handleToggleReglas = (value: boolean) => {
    if (value && !state.crearReglas) {
      // Mostrar modal de advertencia
      state.setMostrarAdvertenciaReglas(true);
    } else {
      // Desactivar directamente
      state.setCrearReglas(false);
      state.setCantidadReglas(0);
    }
  };

  // Handler para confirmar creación de reglas
  const handleConfirmarReglas = () => {
    state.setCrearReglas(true);
    state.setMostrarAdvertenciaReglas(false);
  };

  // Handler para cancelar creación de reglas
  const handleCancelarReglas = () => {
    state.setCrearReglas(false);
    state.setMostrarAdvertenciaReglas(false);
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
          Microsoft a Google
        </span>
      </div>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-seidor-400 mb-2">
          Microsoft a Google
        </h1>
        <p className="text-lg text-seidor-500">
          Migración de Microsoft 365 a Google Workspace
        </p>
      </div>

      {/* Aviso superior: Monitoreo de Usuarios obligatorio */}
      {mostrarAvisoMonitoreo && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-lg">
          <svg
            className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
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
          <p className="flex-1 text-sm text-amber-900">
            <span className="font-semibold">Es obligatorio considerar el monitoreo de usuarios.</span>{" "}
            Completa la sección <strong>Monitoreo de Usuarios</strong> para habilitar la descarga del PDF.
          </p>
          <button
            type="button"
            onClick={() => setAvisoCerrado(true)}
            aria-label="Cerrar aviso"
            className="shrink-0 text-amber-600 hover:text-amber-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. PANEL */}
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

          {/* 2. DOMINIOS */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <h3 className="text-lg font-semibold text-seidor-400">
                  Dominios
                </h3>
                <p className="text-sm text-seidor-500">
                  1 hora por cada dominio
                </p>
              </div>
            </CardHeader>
            <CardBody>
              <Input
                type="number"
                label="Cantidad de dominios"
                placeholder="Ej: 2"
                value={state.cantidadDominios.toString()}
                onValueChange={(value) =>
                  state.setCantidadDominios(parseInt(value) || 0)
                }
                min={0}
                className="max-w-xs"
                description={
                  state.cantidadDominios > 0
                    ? `${state.cantidadDominios} ${
                        state.cantidadDominios === 1 ? "hora" : "horas"
                      }`
                    : ""
                }
              />
            </CardBody>
          </Card>

          {/* 3. USUARIOS */}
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

          {/* 4. CONFIGURACIÓN DE TENANT - FUSIONADA */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <h3 className="text-lg font-semibold text-seidor-400">
                  Configuración de Tenant
                </h3>
                <p className="text-sm text-seidor-500">
                  Selecciona el método de configuración
                </p>
              </div>
            </CardHeader>
            <CardBody>
              <RadioGroup
                value={state.configuracionTenant}
                onValueChange={(value) =>
                  state.setConfiguracionTenant(value as "bittitan" | "nativa")
                }
              >
                <Radio value="bittitan">
                  <div>
                    <p className="font-semibold text-seidor-400">BitTitan</p>
                    <p className="text-sm text-seidor-500">20 horas</p>
                    <p className="text-xs text-seidor-400 mt-1">
                      Configuración de tenant origen y destino
                    </p>
                  </div>
                </Radio>
                <Radio value="nativa">
                  <div>
                    <p className="font-semibold text-seidor-400">Nativa</p>
                    <p className="text-sm text-seidor-500">20 horas</p>
                  </div>
                </Radio>
              </RadioGroup>

              {/* Nota de advertencia para opción Nativa */}
              {state.configuracionTenant === "nativa" && (
                <div className="mt-3 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-sm text-red-600 font-medium">
                    Sujeto a limitaciones de la herramienta nativa.
                  </p>
                </div>
              )}

              {/* Descarga de limitaciones de la herramienta elegida */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  Limitaciones de{" "}
                  <strong className="text-seidor-400">
                    {herramientaSeleccionada === "bittitan"
                      ? "BitTitan"
                      : "la herramienta nativa"}
                  </strong>{" "}
                  para esta migración
                </p>
                <Button
                  size="sm"
                  variant="bordered"
                  className="border-seidor-400 text-seidor-400"
                  onPress={handleDescargarLimitaciones}
                  startContent={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  }
                >
                  Descargar PDF de limitaciones
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* CONFIGURACIONES ADICIONALES */}
          <Card className="border-2 border-seidor-200">
            <CardHeader className="bg-seidor-50">
              <div>
                <h2 className="text-xl font-bold text-seidor-400">
                  Configuraciones Adicionales
                </h2>
                <p className="text-sm text-seidor-500">
                  Seguridad y reglas personalizadas
                </p>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              {/* SEGURIDAD */}
              <div className="space-y-3">
                <h3 className="text-md font-semibold text-seidor-400">
                  Seguridad
                </h3>
                <div className="bg-seidor-50 p-4 rounded-lg space-y-3">
                  {/* Listas Blanca/Negra */}
                  <div className="space-y-2">
                    <Switch
                      size="sm"
                      isSelected={state.listasBlancaNegra}
                      onValueChange={state.setListasBlancaNegra}
                    >
                      <div>
                        <p className="text-sm font-medium text-seidor-400">
                          Creación de lista blanca/lista negra
                        </p>
                        <p className="text-xs text-seidor-500">
                          Cuentas, dominios e IPs - 1 minuto por dominio
                        </p>
                      </div>
                    </Switch>
                    {state.listasBlancaNegra && (
                      <Input
                        size="sm"
                        type="number"
                        label="Cantidad de dominios"
                        placeholder="Ej: 10"
                        value={state.cantidadDominiosListas.toString()}
                        onValueChange={(value) =>
                          state.setCantidadDominiosListas(parseInt(value) || 0)
                        }
                        min={0}
                        className="ml-6 max-w-xs"
                        description={
                          state.cantidadDominiosListas > 0
                            ? `${state.cantidadDominiosListas} minutos total`
                            : ""
                        }
                      />
                    )}
                  </div>

                  {/* Listas de Distribución */}
                  <div className="space-y-2">
                    <Switch
                      size="sm"
                      isSelected={state.listasDistribucion}
                      onValueChange={state.setListasDistribucion}
                    >
                      <div>
                        <p className="text-sm font-medium text-seidor-400">
                          Listas de distribución
                        </p>
                        <p className="text-xs text-seidor-500">
                          15 minutos por lista
                        </p>
                      </div>
                    </Switch>
                    {state.listasDistribucion && (
                      <Input
                        size="sm"
                        type="number"
                        label="Cantidad de listas"
                        placeholder="Ej: 5"
                        value={state.cantidadListasDistribucion.toString()}
                        onValueChange={(value) =>
                          state.setCantidadListasDistribucion(
                            parseInt(value) || 0
                          )
                        }
                        min={0}
                        className="ml-6 max-w-xs"
                        description={
                          state.cantidadListasDistribucion > 0
                            ? `${state.cantidadListasDistribucion * 15} minutos total`
                            : ""
                        }
                      />
                    )}
                  </div>
                </div>
              </div>

              <Divider />

              {/* CREACIÓN DE REGLAS - CON ADVERTENCIA */}
              <div>
                <Switch
                  isSelected={state.crearReglas}
                  onValueChange={handleToggleReglas}
                >
                  <div>
                    <p className="font-semibold text-seidor-400">
                      Creación de reglas
                    </p>
                    <p className="text-sm text-seidor-500">
                      15 minutos por regla
                    </p>
                  </div>
                </Switch>
                {state.crearReglas && (
                  <div className="mt-3 ml-6">
                    <Input
                      size="sm"
                      type="number"
                      label="Cantidad de reglas"
                      placeholder="Ej: 8"
                      value={state.cantidadReglas.toString()}
                      onValueChange={(value) =>
                        state.setCantidadReglas(parseInt(value) || 0)
                      }
                      min={0}
                      className="max-w-xs"
                      description={
                        state.cantidadReglas > 0
                          ? `${state.cantidadReglas * 15} minutos total`
                          : ""
                      }
                    />
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* MONITOREO DE USUARIOS - OBLIGATORIO */}
          <Card className={monitoreoFaltante ? "border-2 border-red-300" : ""}>
            <CardHeader className="bg-gradient-to-r from-seidor-400 to-seidor-300 text-white">
              <div className="flex items-center justify-between w-full">
                <div>
                  <h2 className="text-xl font-bold">Monitoreo de Usuarios</h2>
                  <p className="text-sm opacity-90">
                    10 minutos por usuario monitoreado
                  </p>
                </div>
                <Chip
                  size="sm"
                  className="bg-white/20 text-white font-semibold border border-white/30"
                >
                  Obligatorio
                </Chip>
              </div>
            </CardHeader>
            <CardBody>
              <Input
                isRequired
                type="number"
                label="Cantidad de usuarios a monitorear"
                placeholder="Ej: 50"
                value={state.monitoreoUsuarios.toString()}
                onValueChange={(value) =>
                  state.setMonitoreoUsuarios(parseInt(value) || 0)
                }
                min={1}
                className="max-w-xs"
                isInvalid={monitoreoFaltante}
                errorMessage={
                  monitoreoFaltante
                    ? "Ingresa al menos 1 usuario a monitorear"
                    : undefined
                }
                description={
                  state.monitoreoUsuarios > 0
                    ? `${state.monitoreoUsuarios * 10} minutos total`
                    : ""
                }
              />
            </CardBody>
          </Card>

          {/* INFORME DE MIGRACIÓN - NUEVO */}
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
          <Card className="bg-blue-50 border-l-4 border-blue-500">
            <CardBody>
              <div className="flex items-start gap-3">
                <svg
                  className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1"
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
                  <p className="font-semibold mb-2">
                    Información sobre tiempos de migración:
                  </p>
                  <p className="leading-relaxed">
                    El proceso es gradual y puede tardar días o semanas en
                    buzones muy grandes. Para buzones pequeños (5 - 20 GB): 1 a
                    2 días, para buzones medianos (20 - 50 GB): 2 a 4 días, y
                    para buzones grandes (100 GB a más): 5 a 10 días.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Aviso de campo obligatorio pendiente */}
          {monitoreoFaltante && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-sm text-red-600 font-medium">
                Completa la sección <strong>Monitoreo de Usuarios</strong> para poder descargar el PDF.
              </p>
            </div>
          )}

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
              isDisabled={resultado.total === 0 || monitoreoFaltante}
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
                  <div className="text-5xl font-bold mb-2">{resultado.horas}</div>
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

      {/* MODAL DE ADVERTENCIA PARA REGLAS */}
      <Modal
        isOpen={state.mostrarAdvertenciaReglas}
        onClose={handleCancelarReglas}
        size="lg"
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2">
            <svg
              className="w-6 h-6 text-amber-500"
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
            <span>Advertencia - Creación de Reglas</span>
          </ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <p className="text-gray-700 leading-relaxed">
                Antes de habilitar la <strong>Creación de Reglas</strong>, tener
                en cuenta que esta opción puede tener riesgos, tales como:
              </p>
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                <p className="text-amber-900 font-medium">
                  ⚠️ Forward de información sensible a usuario homónimo o no
                  autorizado
                </p>
              </div>
              <p className="text-sm text-gray-600">
                Asegúrese de revisar todas las reglas antes de aplicarlas y
                verifique que los destinatarios sean correctos.
              </p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              color="danger"
              variant="flat"
              onPress={handleCancelarReglas}
            >
              Cancelar
            </Button>
            <Button color="warning" onPress={handleConfirmarReglas}>
              Aceptar y continuar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
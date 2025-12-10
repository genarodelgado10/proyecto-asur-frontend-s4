import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { motion } from "framer-motion";

import styles from "./AuditList.module.css";

import {
  listarAuditoria,
  obtenerMapaUsuarios,
  descargarReporteAuditoria,
} from "../../api/auditService";
import type { RegistroAuditoria } from "../../api/auditService";

export default function AuditList() {
  const navigate = useNavigate();

  const [filtroUsuario, setFiltroUsuario] = useState<string>("");
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string>("");
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string>("");
  const [filtroOperacion, setFiltroOperacion] = useState<string>("");

  const [registros, setRegistros] = useState<RegistroAuditoria[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [page, setPage] = useState(0);
  const pageSize = 15;

  const [mapaUsuarios, setMapaUsuarios] = useState<Record<number, string>>({});

  const [descargando, setDescargando] = useState(false);

  const logo = "/android-chrome-512x512.png";

  const formatearFecha = (s: string) => {
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return d.toLocaleString("es-UY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatearOperacion = (opc: string) => {
    switch (opc.toUpperCase()) {
      case "CREAR":
        return "Crear";
      case "ACTUALIZAR":
        return "Actualizar";
      case "ELIMINAR":
        return "Eliminar";
      case "LISTAR":
        return "Listar";
      default:
        return opc;
    }
  };

  const getOperacionClass = (opc: string) => {
    switch (opc.toUpperCase()) {
      case "CREAR":
        return styles.opCrear;
      case "ACTUALIZAR":
        return styles.opActualizar;
      case "ELIMINAR":
        return styles.opEliminar;
      case "LISTAR":
        return styles.opListar;
      default:
        return styles.opOtra;
    }
  };

  const mostrarNombreUsuario = (idUsuario?: number) => {
    if (idUsuario == null) return "Desconocido";
    return mapaUsuarios[idUsuario] ?? `Usuario #${idUsuario}`;
  };

  const cargarAuditoria = async () => {
    try {
      setLoading(true);

      const data = await listarAuditoria({
        page: 0,
        size: 500, 
      });

      setRegistros(data);
      setPage(0);
    } catch (e: any) {
      alert(e?.message ?? "Error al cargar la auditoría");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarAuditoria();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const mapa = await obtenerMapaUsuarios();

        const normalizado: Record<number, string> = {};
        Object.entries(mapa).forEach(([k, v]) => {
          const id = Number(k);
          if (!isNaN(id)) normalizado[id] = String(v);
        });
        setMapaUsuarios(normalizado);
      } catch {
        
      }
    })();
  }, []);

  const registrosFiltrados = useMemo(() => {
    const desde = filtroFechaDesde
      ? new Date(`${filtroFechaDesde}T00:00:00`)
      : null;
    const hasta = filtroFechaHasta
      ? new Date(`${filtroFechaHasta}T23:59:59`)
      : null;

    return registros.filter((r) => {
      const nombreVisible = mostrarNombreUsuario(r.idUsuario).toLowerCase();

      const okUsuario =
        !filtroUsuario ||
        nombreVisible.includes(filtroUsuario.trim().toLowerCase());

      const okOperacion =
        !filtroOperacion || r.operacion.toUpperCase() === filtroOperacion;

      let okFechas = true;
      if (desde || hasta) {
        const f = new Date(r.fechaHora);
        if (desde && f < desde) okFechas = false;
        if (hasta && f > hasta) okFechas = false;
      }

      return okUsuario && okOperacion && okFechas;
    });
  }, [
    registros,
    filtroUsuario,
    filtroOperacion,
    filtroFechaDesde,
    filtroFechaHasta,
    mapaUsuarios,
  ]);

  const totalPages =
    registrosFiltrados.length === 0
      ? 1
      : Math.ceil(registrosFiltrados.length / pageSize);

  const currentPage = Math.min(page, totalPages - 1);

  const paginaActual = useMemo(() => {
    const start = currentPage * pageSize;
    const end = start + pageSize;
    return registrosFiltrados.slice(start, end);
  }, [registrosFiltrados, currentPage, pageSize]);

  const tienePaginaAnterior = currentPage > 0;
  const tienePaginaSiguiente = currentPage < totalPages - 1;

  const limpiarFiltros = () => {
    setFiltroUsuario("");
    setFiltroFechaDesde("");
    setFiltroFechaHasta("");
    setFiltroOperacion("");
    setPage(0);
  };

  const handleDescargarReporte = async () => {
    try {
      setDescargando(true);

      let idUsuario: number | undefined = undefined;
      if (filtroUsuario.trim()) {
        const texto = filtroUsuario.trim().toLowerCase();
        const entry = Object.entries(mapaUsuarios).find(
          ([_, nombre]) => nombre.toLowerCase().includes(texto)
        );

        if (entry) {
          idUsuario = Number(entry[0]);
        }
      }

      const blob = await descargarReporteAuditoria({
        idUsuario,
        operacion: filtroOperacion || undefined,
        fechaDesde: filtroFechaDesde || undefined,
        fechaHasta: filtroFechaHasta || undefined,
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "auditorias.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e?.message ?? "Error al descargar el reporte");
    } finally {
      setDescargando(false);
    }
  };

  return (
    <>
      <Navbar />
      <motion.div className={styles.page}
      initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <div className={styles.card}>
          <img src={logo} alt="Logo ASUR" className={styles.logo} />
          <h1 className={styles.title}>Listado de Auditoría</h1>

          <div className={styles.filters}>
            <div className={styles.filterItem}>
              <label>Usuario</label>
              <input
                type="text"
                placeholder="Buscar por usuario…"
                value={filtroUsuario}
                onChange={(e) => setFiltroUsuario(e.target.value)}
              />
            </div>

            <div className={styles.filterItem}>
              <label>Fecha desde</label>
              <input
                type="date"
                value={filtroFechaDesde}
                onChange={(e) => setFiltroFechaDesde(e.target.value)}
              />
            </div>

            <div className={styles.filterItem}>
              <label>Fecha hasta</label>
              <input
                type="date"
                value={filtroFechaHasta}
                onChange={(e) => setFiltroFechaHasta(e.target.value)}
              />
            </div>

            <div className={styles.filterItem}>
              <label>Operación</label>
              <select
                value={filtroOperacion}
                onChange={(e) => setFiltroOperacion(e.target.value)}
              >
                <option value="">Todas</option>
                <option value="CREAR">Crear</option>
                <option value="ACTUALIZAR">Actualizar</option>
                <option value="ELIMINAR">Eliminar</option>
                <option value="LISTAR">Listar</option>
              </select>
            </div>

            <div className={styles.filterButtons}>
              <button
                className={styles.btnClear}
                onClick={limpiarFiltros}
                disabled={loading}
              >
                Limpiar
              </button>
              <button
                className={styles.btnBuscar}
                onClick={cargarAuditoria}
                disabled={loading}
              >
                Buscar
              </button>
            </div>
          </div>

          {loading ? (
            <p className={styles.muted}>Cargando…</p>
          ) : (
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha/Hora</th>
                    <th>Usuario</th>
                    <th>Operación</th>
                    <th>Tabla afectada</th>
                    <th>Terminal</th>
                  </tr>
                </thead>

                <tbody>
                  {paginaActual.length === 0 ? (
                    <tr>
                      <td colSpan={5} className={styles.muted}>
                        Sin resultados
                      </td>
                    </tr>
                  ) : (
                    paginaActual.map((reg) => (
                      <tr key={reg.id}>
                        <td>{formatearFecha(reg.fechaHora)}</td>
                        <td>{mostrarNombreUsuario(reg.idUsuario)}</td>
                        <td className={getOperacionClass(reg.operacion)}>
                          {formatearOperacion(reg.operacion)}
                        </td>
                        <td>{reg.modulo || "-"}</td>
                        <td className={styles.terminal}>
                          {reg.terminal || "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className={styles.reportRow}>
                <button
                  className={styles.btnReporte}
                  onClick={handleDescargarReporte}
                  disabled={descargando}
                >
                  {descargando
                    ? "Generando reporte..."
                    : "Descargar reporte"}
                </button>
              </div>

              <div className={styles.pagination}>
                <button
                  className={styles.btnPage}
                  onClick={() => setPage((p) => Math.max(p - 1, 0))}
                  disabled={!tienePaginaAnterior}
                >
                  Anterior
                </button>

                <span className={styles.pageInfo}>
                  Página {currentPage + 1} de {totalPages}
                </span>

                <button
                  className={styles.btnPage}
                  onClick={() =>
                    setPage((p) => (tienePaginaSiguiente ? p + 1 : p))
                  }
                  disabled={!tienePaginaSiguiente}
                >
                  Siguiente
                </button>
              </div>

              <button
                className={styles.btnVolver}
                onClick={() => navigate("/audit/menu")}
              >
                Volver al Menú
              </button>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
}

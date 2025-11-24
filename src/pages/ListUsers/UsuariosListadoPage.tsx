import { useEffect, useState } from "react";
import Navbar from '@/components/Navbar';
import styles from "./UsuariosListadoPage.module.css";

const BASE_URL = import.meta.env.VITE_API_BASE;
const API = `${BASE_URL}/usuarios`;

type Usuario = {
    id: number;
    priNombre: string;
    segNombre?: string | null;
    priApellido: string;
    segApellido?: string | null;
    correo: string;
    tipoUsuario: "SOCIO" | "NO_SOCIO" | "ADMIN";
    estado: boolean;
    fechaNacimiento?: string | null;
    id_pais?: number | null;
    id_departamento?: number | null;
    id_ciudad?: number | null;
    calle?: string | null;
    nroPuerta?: string | null;
    codPostal?: string | null;
    nroDocumento?: string | null;
    documento?: string | null;
};

export default function UsuariosListadoPage() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");
    const [pagina, setPagina] = useState(1);
    const [porPagina] = useState(5);
    const [filtroEstado, setFiltroEstado] = useState<"todos" | "activos" | "inactivos">("todos");
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
    const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
    const [cargandoToggleId, setCargandoToggleId] = useState<number | null>(null);

    const [priNombre, setPriNombre] = useState("");
    const [segNombre, setSegNombre] = useState("");
    const [priApellido, setPriApellido] = useState("");
    const [segApellido, setSegApellido] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState<"SOCIO" | "NO_SOCIO" | "ADMIN">("SOCIO");
    const [editarError, setEditarError] = useState("");
    const [editarErrorDetail, setEditarErrorDetail] = useState("");

    const fetchUsuarios = async () => {
        try {
            const res = await fetch(`${API}/listar`, { credentials: "include" });
            if (!res.ok) throw new Error(await res.text());
            const data = await res.json();
            setUsuarios(data as Usuario[]);
            setError("");
            setErrorDetail("");
        } catch (e: any) {
            setError("No se pudo cargar el listado de usuarios.");
            setErrorDetail(typeof e?.message === "string" ? e.message : "");
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const goBackToList = () => {
        setError("");
        setErrorDetail("");
        setEditarError("");
        setEditarErrorDetail("");
        setMostrarModalEditar(false);
        setUsuarioSeleccionado(null);
        fetchUsuarios();
    };

    const filtrarUsuarios = () => {
        if (filtroEstado === "activos") return usuarios.filter(u => u.estado);
        if (filtroEstado === "inactivos") return usuarios.filter(u => !u.estado);
        return usuarios;
    };

    const usuariosFiltrados = filtrarUsuarios();
    const totalPaginas = Math.ceil(usuariosFiltrados.length / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const usuariosPagina = usuariosFiltrados.slice(inicio, inicio + porPagina);

    const handleEditar = (u: Usuario) => {
        setUsuarioSeleccionado(u);
        setPriNombre(u.priNombre ?? "");
        setSegNombre(u.segNombre ?? "");
        setPriApellido(u.priApellido ?? "");
        setSegApellido(u.segApellido ?? "");
        setTipoUsuario(u.tipoUsuario);
        setEditarError("");
        setEditarErrorDetail("");
        setMostrarModalEditar(true);
    };

    const handleToggleEstado = async (u: Usuario) => {
        const target = !u.estado;
        try {
            setCargandoToggleId(u.id);
            setUsuarios(prev => prev.map(x => (x.id === u.id ? { ...x, estado: target } : x)));
            const url = target ? `${API}/activar/${u.id}` : `${API}/eliminar/${u.id}`;
            const method = target ? "PATCH" : "DELETE";
            const res = await fetch(url, { method, credentials: "include" });
            if (!res.ok) {
                const t = await res.text();
                throw new Error(t || "Error al actualizar estado");
            }
            await fetchUsuarios();
        } catch (e: any) {
            setError("No se pudo actualizar el estado del usuario.");
            setErrorDetail(typeof e?.message === "string" ? e.message : "");
            setUsuarios(prev => prev.map(x => (x.id === u.id ? { ...x, estado: u.estado } : x)));
        } finally {
            setCargandoToggleId(null);
        }
    };

    const handleGuardarCambios = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!usuarioSeleccionado) return;
        const u = usuarioSeleccionado;
        const payload = {
            priNombre,
            segNombre,
            priApellido,
            segApellido,
            tipoUsuario,
            fechaNacimiento: u.fechaNacimiento ? u.fechaNacimiento.substring(0, 10) : "2000-01-01",
            id_pais: Number(u.id_pais ?? 1),
            id_departamento: Number(u.id_departamento ?? 1),
            id_ciudad: Number(u.id_ciudad ?? 1),
            calle: u.calle ?? "S/D",
            nroPuerta: u.nroPuerta ?? "1",
            codPostal: u.codPostal ?? "00000",
            password: "Temporal123$A"
        };
        try {
            const res = await fetch(`${API}/actualizar/${u.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                const t = await res.text();
                throw new Error(t || "Error al modificar");
            }
            setMostrarModalEditar(false);
            await fetchUsuarios();
        } catch (e: any) {
            setEditarError("No se pudo modificar el usuario.");
            setEditarErrorDetail(typeof e?.message === "string" ? e.message : "");
        }
    };

    const doc = (u: Usuario) => u.nroDocumento ?? u.documento ?? "";

    return (
    <>
    <Navbar/>
    <div className={styles.body}>
            <div className={styles.card}>
                <h1 className={styles.title}>Gestión de Usuarios</h1>

                {error && (
                    <div className={styles.errorBar}>
                        <div>
                            <div>{error}</div>
                            {errorDetail && <div className={styles.errorDetail}>{errorDetail}</div>}
                        </div>
                        <div className={styles.errorActions}>
                            <button className={styles.btnGhost} onClick={() => fetchUsuarios()}>Reintentar</button>
                            <button className={styles.btnPrimary} onClick={goBackToList}>Volver</button>
                        </div>
                    </div>
                )}

                {!error && (
                    <>
                        <div className={styles.filterContainer}>
                            <label htmlFor="estado" className={styles.filterLabel}>Estado</label>
                            <select
                                id="estado"
                                value={filtroEstado}
                                onChange={(e) => { setFiltroEstado(e.target.value as any); setPagina(1); }}
                                className={styles.select}
                            >
                                <option value="todos">Todos</option>
                                <option value="activos">Activos</option>
                                <option value="inactivos">Inactivos</option>
                            </select>
                        </div>

                        <table className={styles.table}>
                            <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Segundo nombre</th>
                                <th>Apellido</th>
                                <th>Segundo apellido</th>
                                <th>Documento</th>
                                <th>Correo</th>
                                <th>Tipo</th>
                                <th className="thAcciones" style={{paddingLeft: "25px"}}>Acciones</th>
                                <th className="thEstado" style={{paddingLeft: "25px"}}>Estado</th>
                            </tr>
                            </thead>
                            <tbody>
                            {usuariosPagina.map((u) => (
                                <tr key={u.id}>
                                    <td>{u.priNombre}</td>
                                    <td>{u.segNombre ?? ""}</td>
                                    <td>{u.priApellido}</td>
                                    <td>{u.segApellido ?? ""}</td>
                                    <td>{doc(u)}</td>
                                    <td>{u.correo}</td>
                                    <td>{u.tipoUsuario}</td>
                                    <td className={styles.actions} style={{ paddingLeft: "18px" }}>
                                        <button className={styles.btnPrimary} onClick={() => handleEditar(u)}>Editar</button>
                                    </td>
                                    <td style={{ paddingLeft: "23.5px" }}>
                                        <label className={styles.switch} aria-label="Activar/Desactivar usuario">
                                            <input
                                                type="checkbox"
                                                checked={u.estado}
                                                disabled={cargandoToggleId === u.id}
                                                onChange={() => handleToggleEstado(u)}
                                            />
                                            <span className={styles.slider} />
                                        </label>
                                    </td>
                                </tr>
                            ))}
                            {usuariosPagina.length === 0 && (
                                <tr>
                                    <td colSpan={10} className={styles.noData}>Sin resultados</td>
                                </tr>
                            )}
                            </tbody>
                        </table>

                        <div className={styles.pagination}>
                            <button
                                className={styles.pageBtn}
                                onClick={() => setPagina(p => Math.max(p - 1, 1))}
                                disabled={pagina === 1}
                            >
                                Anterior
                            </button>
                            <span className={styles.pageInfo}>Página {pagina} de {Math.max(totalPaginas, 1)}</span>
                            <button
                                className={styles.pageBtn}
                                onClick={() => setPagina(p => Math.min(p + 1, totalPaginas))}
                                disabled={pagina === totalPaginas || totalPaginas === 0}
                            >
                                Siguiente
                            </button>
                        </div>
                    </>
                )}
            </div>

            {mostrarModalEditar && usuarioSeleccionado && (
                <div className={styles.overlay} role="dialog" aria-modal="true">
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h3>Editar usuario</h3>
                            <button className={styles.btnIcon} aria-label="Cerrar" onClick={goBackToList}>×</button>
                        </div>

                        <form className={styles.modalBody} onSubmit={handleGuardarCambios}>
                            <label>
                                Nombre
                                <input type="text" required value={priNombre} onChange={(e) => setPriNombre(e.target.value)} />
                            </label>
                            <label>
                                Segundo nombre
                                <input type="text" value={segNombre} onChange={(e) => setSegNombre(e.target.value)} />
                            </label>
                            <label>
                                Apellido
                                <input type="text" required value={priApellido} onChange={(e) => setPriApellido(e.target.value)} />
                            </label>
                            <label>
                                Segundo apellido
                                <input type="text" required value={segApellido} onChange={(e) => setSegApellido(e.target.value)} />
                            </label>
                            <label>
                                Tipo de usuario
                                <select value={tipoUsuario} onChange={(e) => setTipoUsuario(e.target.value as any)}>
                                    <option value="SOCIO">SOCIO</option>
                                    <option value="NO_SOCIO">NO_SOCIO</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </label>

                            {editarError && (
                                <div className={styles.errorBar} style={{ marginTop: 6 }}>
                                    <div>
                                        <div>{editarError}</div>
                                        {editarErrorDetail && <div className={styles.errorDetail}>{editarErrorDetail}</div>}
                                    </div>
                                    <div className={styles.errorActions}>
                                        <button type="button" className={styles.btnGhost} onClick={() => setEditarError("")}>Ocultar</button>
                                        <button type="button" className={styles.btnPrimary} onClick={goBackToList}>Volver</button>
                                    </div>
                                </div>
                            )}

                            <div className={styles.modalActions}>
                                <button type="button" className={styles.btnGhost} onClick={goBackToList}>Cancelar</button>
                                <button type="submit" className={styles.btnPrimary}>Guardar cambios</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    </>
        
    );
}

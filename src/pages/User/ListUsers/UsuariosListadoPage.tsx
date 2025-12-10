import { useEffect, useState, type FormEvent } from "react";
import Navbar from "@/components/Navbar";
import styles from "./UsuariosListadoPage.module.css";
import { AnimatePresence, motion } from "framer-motion";


const BASE_URL = import.meta.env.VITE_API_BASE;
const API = `${BASE_URL}/usuarios`;
const REGEX_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;

type TipoUsuario = "SOCIO" | "NO_SOCIO" | "ADMIN" | "AUXILIAR_ADMINISTRATIVO";

type Usuario = {
    id: number;
    priNombre: string;
    segNombre?: string | null;
    priApellido: string;
    segApellido?: string | null;
    correo: string;
    tipoUsuario: TipoUsuario;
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

type SocioResponse = {
    id: number;
    categoria: string;
    dificultadAuditiva: boolean;
    lenguaSenas: boolean;
    idSubcomision: number | null;
};

export default function UsuariosListadoPage() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [error, setError] = useState("");
    const [errorDetail, setErrorDetail] = useState("");
    const [pagina, setPagina] = useState(1);
    const [porPagina] = useState(5);

    const [filtroEstado, setFiltroEstado] = useState<"todos" | "activos" | "inactivos">("todos");
    const [filtroNombre, setFiltroNombre] = useState("");
    const [filtroApellido, setFiltroApellido] = useState("");
    const [filtroDocumento, setFiltroDocumento] = useState("");
    const [filtroTipo, setFiltroTipo] = useState<TipoUsuario | "todos">("todos");

    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
    const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
    const [cargandoToggleId, setCargandoToggleId] = useState<number | null>(null);

    const [priNombre, setPriNombre] = useState("");
    const [segNombre, setSegNombre] = useState("");
    const [priApellido, setPriApellido] = useState("");
    const [segApellido, setSegApellido] = useState("");
    const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario>("SOCIO");
    const [fechaNacimiento, setFechaNacimiento] = useState("");

    const [idPais, setIdPais] = useState<string>("");
    const [idDepartamento, setIdDepartamento] = useState<string>("");
    const [idCiudad, setIdCiudad] = useState<string>("");
    const [calle, setCalle] = useState("");
    const [nroPuerta, setNroPuerta] = useState("");
    const [codPostal, setCodPostal] = useState("");

    const [categoriaSocio, setCategoriaSocio] = useState("");
    const [dificultadAuditiva, setDificultadAuditiva] = useState("");
    const [lenguaSenas, setLenguaSenas] = useState("");
    const [participaSubcomision, setParticipaSubcomision] = useState("");
    const [nombreSubcomision, setNombreSubcomision] = useState("");
    const [tieneSocioPrevio, setTieneSocioPrevio] = useState(false);
    const [socioId, setSocioId] = useState<number | null>(null);

    const [editarError, setEditarError] = useState("");
    const [editarErrorDetail, setEditarErrorDetail] = useState("");

    const [paises, setPaises] = useState<any[]>([]);
    const [departamentos, setDepartamentos] = useState<any[]>([]);
    const [ciudades, setCiudades] = useState<any[]>([]);

    const [correoActual, setCorreoActual] = useState<string | null>(null);

    const esSocioSeleccionado = tipoUsuario === "SOCIO";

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

    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await fetch(`${API}/me`, { credentials: "include" });
                if (!res.ok) return;
                const data = await res.json();
                setCorreoActual(data.correo ?? null);
            } catch (e) {
                console.error("No se pudo obtener el usuario actual", e);
            }
        };
        fetchMe();
    }, []);

    useEffect(() => {
        const cargarAuxiliares = async () => {
            try {
                const [resP, resD, resC] = await Promise.all([
                    fetch(`${BASE_URL}/pais/listar`),
                    fetch(`${BASE_URL}/departamento/listar`),
                    fetch(`${BASE_URL}/ciudad/listar`),
                ]);

                if (resP.ok) setPaises(await resP.json());
                if (resD.ok) setDepartamentos(await resD.json());
                if (resC.ok) setCiudades(await resC.json());
            } catch (err) {
                console.error("Error cargando pais/departamento/ciudad", err);
            }
        };
        cargarAuxiliares();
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

    const doc = (u: Usuario) => u.nroDocumento ?? u.documento ?? "";
    const tipoDeUsuario = (user: Usuario) => {
        if (user) {
            if (user.tipoUsuario == "SOCIO") {
                return "Socio";
            } else if (user.tipoUsuario == "ADMIN") {
                return "Administrador";
            } else if (user.tipoUsuario == "NO_SOCIO") {
                return "No Socio";
            } else if (user.tipoUsuario == "AUXILIAR_ADMINISTRATIVO") {
                return "Auxiliar Administrativo";
            }
        } else {
            return "NONE";
        }
    };

    const filtrarUsuarios = () => {
        return usuarios.filter((u) => {
            const nombreCompleto = `${u.priNombre} ${u.segNombre ?? ""}`.toLowerCase();
            const apellidos = `${u.priApellido} ${u.segApellido ?? ""}`.toLowerCase();
            const documento = doc(u).toLowerCase();

            const coincideNombre =
                !filtroNombre.trim() ||
                nombreCompleto.includes(filtroNombre.toLowerCase().trim());

            const coincideApellido =
                !filtroApellido.trim() ||
                apellidos.includes(filtroApellido.toLowerCase().trim());

            const coincideDocumento =
                !filtroDocumento.trim() ||
                documento.includes(filtroDocumento.toLowerCase().trim());

            const coincideTipo =
                filtroTipo === "todos" || u.tipoUsuario === filtroTipo;

            const coincideEstado =
                filtroEstado === "todos"
                    ? true
                    : filtroEstado === "activos"
                        ? u.estado === true
                        : u.estado === false;

            return (
                coincideNombre &&
                coincideApellido &&
                coincideDocumento &&
                coincideTipo &&
                coincideEstado
            );
        });
    };

    const usuariosFiltrados = filtrarUsuarios();
    const totalPaginas = Math.ceil(usuariosFiltrados.length / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const usuariosPagina = usuariosFiltrados.slice(inicio, inicio + porPagina);

    const handleEditar = async (u: Usuario) => {
        setUsuarioSeleccionado(u);

        setPriNombre(u.priNombre ?? "");
        setSegNombre(u.segNombre ?? "");
        setPriApellido(u.priApellido ?? "");
        setSegApellido(u.segApellido ?? "");
        setTipoUsuario(u.tipoUsuario);

        const fecha = u.fechaNacimiento ? u.fechaNacimiento.substring(0, 10) : "";
        setFechaNacimiento(fecha);

        setIdPais(
            u.id_pais !== null && u.id_pais !== undefined ? String(u.id_pais) : ""
        );
        setIdDepartamento(
            u.id_departamento !== null && u.id_departamento !== undefined
                ? String(u.id_departamento)
                : ""
        );
        setIdCiudad(
            u.id_ciudad !== null && u.id_ciudad !== undefined ? String(u.id_ciudad) : ""
        );
        setCalle(u.calle ?? "");
        setNroPuerta(u.nroPuerta ?? "");
        setCodPostal(u.codPostal ?? "");

        setCategoriaSocio("");
        setDificultadAuditiva("");
        setLenguaSenas("");
        setParticipaSubcomision("");
        setNombreSubcomision("");
        setTieneSocioPrevio(false);
        setSocioId(null);

        setEditarError("");
        setEditarErrorDetail("");
        setMostrarModalEditar(true);

        try {
            const resSocio = await fetch(
                `${BASE_URL}/socios/obtenerPorUsuario?idUsuario=${u.id}`,
                { credentials: "include" }
            );
            if (resSocio.ok) {
                const socio: SocioResponse = await resSocio.json();
                setSocioId(socio.id);
                setCategoriaSocio(socio.categoria ?? "");
                setDificultadAuditiva(socio.dificultadAuditiva ? "SI" : "NO");
                setLenguaSenas(socio.lenguaSenas ? "SI" : "NO");
                if (socio.idSubcomision != null) {
                    setParticipaSubcomision("SI");
                } else {
                    setParticipaSubcomision("NO");
                }
                setTieneSocioPrevio(true);
            }
        } catch (e) {}
    };

    const handleToggleEstado = async (u: Usuario) => {
        const target = !u.estado;
        try {
            setCargandoToggleId(u.id);
            setUsuarios((prev) =>
                prev.map((x) => (x.id === u.id ? { ...x, estado: target } : x))
            );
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
            setUsuarios((prev) =>
                prev.map((x) => (x.id === u.id ? { ...x, estado: u.estado } : x))
            );
        } finally {
            setCargandoToggleId(null);
        }
    };

    const handleGuardarCambios = async (e: FormEvent) => {
        e.preventDefault();
        if (!usuarioSeleccionado) return;

        const priNombreT = priNombre.trim();
        const segNombreT = segNombre.trim();
        const priApellidoT = priApellido.trim();
        const segApellidoT = segApellido.trim();
        const fechaT = fechaNacimiento.trim();
        const idPaisT = idPais.toString().trim();
        const idDepartamentoT = idDepartamento.toString().trim();
        const idCiudadT = idCiudad.toString().trim();
        const calleT = calle.trim();
        const nroPuertaT = nroPuerta.trim();
        const codPostalT = codPostal.trim();

        const hayVacios =
            !priNombreT ||
            !priApellidoT ||
            !fechaT ||
            !idPaisT ||
            !idDepartamentoT ||
            !idCiudadT ||
            !calleT ||
            !nroPuertaT ||
            !codPostalT;

        if (hayVacios) {
            setEditarError("Completa los campos obligatorios.");
            setEditarErrorDetail("");
            return;
        }

        if (tipoUsuario === "SOCIO") {
            if (!categoriaSocio.trim()) {
                setEditarError("Ingresá una categoría de socio.");
                setEditarErrorDetail("");
                return;
            }
            if (
                categoriaSocio.trim().length > 30 ||
                !REGEX_LETRAS.test(categoriaSocio.trim())
            ) {
                setEditarError(
                    "La categoría solo puede contener letras y espacios (máx. 30 caracteres)."
                );
                setEditarErrorDetail("");
                return;
            }
            if (dificultadAuditiva === "" || lenguaSenas === "") {
                setEditarError(
                    "Completá las opciones de dificultad auditiva y lengua de señas."
                );
                setEditarErrorDetail("");
                return;
            }
            if (participaSubcomision === "") {
                setEditarError(
                    "Indicá si participa o no en alguna subcomisión."
                );
                setEditarErrorDetail("");
                return;
            }
            if (participaSubcomision === "SI") {
                if (!nombreSubcomision.trim()) {
                    setEditarError("Indicá el nombre de la subcomisión.");
                    setEditarErrorDetail("");
                    return;
                }
                if (
                    nombreSubcomision.trim().length > 30 ||
                    !REGEX_LETRAS.test(nombreSubcomision.trim())
                ) {
                    setEditarError(
                        "El nombre de la subcomisión solo puede contener letras y espacios (máx. 30 caracteres)."
                    );
                    setEditarErrorDetail("");
                    return;
                }
            }
        }

        const u = usuarioSeleccionado;

        const payload = {
            priNombre: priNombreT,
            segNombre: segNombreT,
            priApellido: priApellidoT,
            segApellido: segApellidoT,
            tipoUsuario,
            fechaNacimiento: fechaT || undefined,
            id_pais: Number(idPaisT),
            id_departamento: Number(idDepartamentoT),
            id_ciudad: Number(idCiudadT),
            calle: calleT,
            nroPuerta: nroPuertaT,
            codPostal: codPostalT,
            nroDocumento: u.nroDocumento ?? null,
            documento: u.documento ?? null,
        };

        try {
            const res = await fetch(`${API}/actualizar/${u.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const t = await res.text();
                throw new Error(t || "Error al modificar");
            }

            if (tipoUsuario === "SOCIO") {
                const socioPayload = {
                    categoria: categoriaSocio.trim(),
                    dificultadAuditiva: dificultadAuditiva === "SI",
                    lenguaSenas: lenguaSenas === "SI",
                    idSubcomision: null,
                };

                const resSocio = await fetch(
                    `${BASE_URL}/socios/crearOActualizarDesdeAdmin?idUsuario=${u.id}`,
                    {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify(socioPayload),
                    }
                );
                if (!resSocio.ok) {
                    const t2 = await resSocio.text();
                    throw new Error(t2 || "Error al guardar los datos de socio.");
                }
            }

            setMostrarModalEditar(false);
            await fetchUsuarios();
        } catch (e: any) {
            setEditarError("No se pudo modificar el usuario.");
            setEditarErrorDetail(typeof e?.message === "string" ? e.message : "");
        }
    };

    return (
        <>
            <Navbar />
            <div className={styles.body}>
                <motion.div className={styles.card}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}>
                    <h1 className={styles.title}>Gestión de Usuarios</h1>

                    {error && (
                        <div className={styles.errorBar}>
                            <div>
                                <div>{error}</div>
                                {errorDetail && (
                                    <div className={styles.errorDetail}>{errorDetail}</div>
                                )}
                            </div>
                            <div className={styles.errorActions}>
                                <button
                                    className={styles.btnGhost}
                                    onClick={() => fetchUsuarios()}
                                >
                                    Reintentar
                                </button>
                                <button className={styles.btnPrimary} onClick={goBackToList}>
                                    Volver
                                </button>
                            </div>
                        </div>
                    )}

                    {!error && (
                        <>
                            <div className={styles.filterContainer}>
                                <div className={styles.filterItem}>
                                    <label className={styles.filterLabel}>Nombre</label>
                                    <input
                                        className={styles.select}
                                        type="text"
                                        value={filtroNombre}
                                        onChange={(e) => {
                                            setFiltroNombre(e.target.value);
                                            setPagina(1);
                                        }}
                                        placeholder="Buscar por nombre"
                                    />
                                </div>

                                <div className={styles.filterItem}>
                                    <label className={styles.filterLabel}>Apellido</label>
                                    <input
                                        className={styles.select}
                                        type="text"
                                        value={filtroApellido}
                                        onChange={(e) => {
                                            setFiltroApellido(e.target.value);
                                            setPagina(1);
                                        }}
                                        placeholder="Buscar por apellido"
                                    />
                                </div>

                                <div className={styles.filterItem}>
                                    <label className={styles.filterLabel}>Documento</label>
                                    <input
                                        className={styles.select}
                                        type="text"
                                        value={filtroDocumento}
                                        onChange={(e) => {
                                            setFiltroDocumento(e.target.value);
                                            setPagina(1);
                                        }}
                                        placeholder="Buscar por documento"
                                    />
                                </div>

                                <div className={styles.filterItem}>
                                    <label className={styles.filterLabel}>Tipo de usuario</label>
                                    <select
                                        className={styles.select}
                                        value={filtroTipo}
                                        onChange={(e) => {
                                            setFiltroTipo(e.target.value as any);
                                            setPagina(1);
                                        }}
                                    >
                                        <option value="todos">Todos</option>
                                        <option value="SOCIO">Socio</option>
                                        <option value="NO_SOCIO">No socio</option>
                                        <option value="ADMIN">Admin</option>
                                        <option value="AUXILIAR_ADMINISTRATIVO">
                                            Auxiliar administrativo
                                        </option>
                                    </select>
                                </div>

                                <div className={styles.filterItem}>
                                    <label className={styles.filterLabel}>Estado</label>
                                    <select
                                        id="estado"
                                        value={filtroEstado}
                                        onChange={(e) => {
                                            setFiltroEstado(e.target.value as any);
                                            setPagina(1);
                                        }}
                                        className={styles.select}
                                    >
                                        <option value="todos">Todos</option>
                                        <option value="activos">Activos</option>
                                        <option value="inactivos">Inactivos</option>
                                    </select>
                                </div>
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
                                    <th className={styles.tipo}>Tipo</th>
                                    <th className={styles.acciones} style={{ paddingLeft: "25px" }}>Acciones</th>
                                    <th className={styles.estado} style={{ paddingLeft: "25px" }}>Estado</th>
                                </tr>
                                </thead>
                                <tbody>
                                {usuariosPagina.map((u) => {
                                    const esUsuarioActual =
                                        correoActual !== null && u.correo === correoActual;

                                    return (
                                        <AnimatePresence>
                                            <motion.tr key={u.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2 }}>
                                            <td>{u.priNombre}</td>
                                            <td>{u.segNombre ?? ""}</td>
                                            <td>{u.priApellido}</td>
                                            <td>{u.segApellido ?? ""}</td>
                                            <td>{doc(u)}</td>
                                            <td>{u.correo}</td>
                                            <td>{tipoDeUsuario(u)}</td>
                                            <td
                                                className={styles.actions}
                                                style={{ paddingLeft: "18px" }}
                                            >
                                                <button
                                                    className={styles.btnPrimary}
                                                    onClick={() => handleEditar(u)}
                                                >
                                                    Editar
                                                </button>
                                            </td>
                                            <td style={{ paddingLeft: "23.5px" }}>
                                                <label
                                                    className={styles.switch}
                                                    aria-label="Activar/Desactivar usuario"
                                                    title={
                                                        esUsuarioActual
                                                            ? "No podés deshabilitar tu propio usuario"
                                                            : ""
                                                    }
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={u.estado}
                                                        disabled={
                                                            cargandoToggleId === u.id ||
                                                            esUsuarioActual
                                                        }
                                                        onChange={() => {
                                                            if (!esUsuarioActual) {
                                                                handleToggleEstado(u);
                                                            }
                                                        }}
                                                    />
                                                    <span className={styles.slider} />
                                                </label>
                                            </td>
                                        </motion.tr>
                                        </AnimatePresence>
                                        
                                    );
                                })}

                                {usuariosPagina.length === 0 && (
                                    <tr>
                                        <td colSpan={10} className={styles.noData}>
                                            Sin resultados
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>

                            <div className={styles.pagination}>
                                <button
                                    className={styles.pageBtn}
                                    onClick={() => setPagina((p) => Math.max(p - 1, 1))}
                                    disabled={pagina === 1}
                                >
                                    Anterior
                                </button>
                                <span className={styles.pageInfo}>
                                    Página {pagina} de {Math.max(totalPaginas, 1)}
                                </span>
                                <button
                                    className={styles.pageBtn}
                                    onClick={() =>
                                        setPagina((p) => Math.min(p + 1, totalPaginas))
                                    }
                                    disabled={pagina === totalPaginas || totalPaginas === 0}
                                >
                                    Siguiente
                                </button>
                            </div>
                        </>
                    )}
                </motion.div>

                {mostrarModalEditar && usuarioSeleccionado && (
                    <div className={styles.overlay} role="dialog" aria-modal="true">
                        <div className={styles.modal}>
                            <div className={styles.modalHeader}>
                                <h3>Editar usuario</h3>
                                <button
                                    className={styles.btnIcon}
                                    aria-label="Cerrar"
                                    onClick={goBackToList}
                                >
                                    ×
                                </button>
                            </div>

                            <form className={styles.modalBody} onSubmit={handleGuardarCambios}>
                                <label>
                                    Nombre
                                    <input
                                        type="text"
                                        required
                                        value={priNombre}
                                        onChange={(e) => setPriNombre(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Segundo nombre
                                    <input
                                        type="text"
                                        value={segNombre}
                                        onChange={(e) => setSegNombre(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Apellido
                                    <input
                                        type="text"
                                        required
                                        value={priApellido}
                                        onChange={(e) => setPriApellido(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Segundo apellido
                                    <input
                                        type="text"
                                        value={segApellido}
                                        onChange={(e) => setSegApellido(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Tipo de usuario
                                    <select
                                        value={tipoUsuario}
                                        onChange={(e) => {
                                            const nuevo = e.target.value as TipoUsuario;
                                            setTipoUsuario(nuevo);
                                            setUsuarioSeleccionado((prev) =>
                                                prev ? { ...prev, tipoUsuario: nuevo } : prev
                                            );
                                        }}
                                    >
                                        <option value="SOCIO">Socio</option>
                                        <option value="NO_SOCIO">No socio</option>
                                        <option value="AUXILIAR_ADMINISTRATIVO">
                                            Auxiliar Administrativo
                                        </option>
                                    </select>
                                </label>

                                <label>
                                    Fecha de nacimiento
                                    <input
                                        type="date"
                                        required
                                        value={fechaNacimiento}
                                        onChange={(e) => setFechaNacimiento(e.target.value)}
                                    />
                                </label>

                                <label>
                                    País
                                    <select
                                        className={styles.select}
                                        required
                                        value={idPais}
                                        onChange={(e) => setIdPais(e.target.value)}
                                    >
                                        <option value="">Seleccione un país</option>
                                        {paises.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Departamento
                                    <select
                                        className={styles.select}
                                        required
                                        value={idDepartamento}
                                        onChange={(e) => setIdDepartamento(e.target.value)}
                                    >
                                        <option value="">Seleccione un departamento</option>
                                        {departamentos.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Ciudad
                                    <select
                                        className={styles.select}
                                        required
                                        value={idCiudad}
                                        onChange={(e) => setIdCiudad(e.target.value)}
                                    >
                                        <option value="">Seleccione una ciudad</option>
                                        {ciudades.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Calle
                                    <input
                                        type="text"
                                        required
                                        value={calle}
                                        onChange={(e) => setCalle(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Número de puerta
                                    <input
                                        type="text"
                                        required
                                        value={nroPuerta}
                                        onChange={(e) => setNroPuerta(e.target.value)}
                                    />
                                </label>

                                <label>
                                    Código postal
                                    <input
                                        type="text"
                                        required
                                        value={codPostal}
                                        onChange={(e) => setCodPostal(e.target.value)}
                                    />
                                </label>

                                {esSocioSeleccionado && (
                                    <>
                                        <h4>Datos de socio</h4>

                                        <label>
                                            Categoría de socio
                                            <input
                                                type="text"
                                                required
                                                value={categoriaSocio}
                                                onChange={(e) => setCategoriaSocio(e.target.value)}
                                            />
                                        </label>

                                        <label>
                                            ¿Tiene dificultad auditiva?
                                            <select
                                                required
                                                value={dificultadAuditiva}
                                                onChange={(e) =>
                                                    setDificultadAuditiva(e.target.value)
                                                }
                                            >
                                                <option value="">Selecciona una opción</option>
                                                <option value="SI">Sí</option>
                                                <option value="NO">No</option>
                                            </select>
                                        </label>

                                        <label>
                                            ¿Maneja lengua de señas?
                                            <select
                                                required
                                                value={lenguaSenas}
                                                onChange={(e) => setLenguaSenas(e.target.value)}
                                            >
                                                <option value="">Selecciona una opción</option>
                                                <option value="SI">Sí</option>
                                                <option value="NO">No</option>
                                            </select>
                                        </label>

                                        <label>
                                            ¿Participa en alguna subcomisión?
                                            <select
                                                required
                                                value={participaSubcomision}
                                                onChange={(e) =>
                                                    setParticipaSubcomision(e.target.value)
                                                }
                                            >
                                                <option value="">Selecciona una opción</option>
                                                <option value="SI">Sí</option>
                                                <option value="NO">No</option>
                                            </select>
                                        </label>

                                        {participaSubcomision === "SI" && (
                                            <label>
                                                Nombre de la subcomisión
                                                <input
                                                    type="text"
                                                    required
                                                    value={nombreSubcomision}
                                                    onChange={(e) =>
                                                        setNombreSubcomision(e.target.value)
                                                    }
                                                />
                                            </label>
                                        )}
                                    </>
                                )}

                                {editarError && (
                                    <div className={styles.errorBar} style={{ marginTop: 6 }}>
                                        <div>
                                            <div>{editarError}</div>
                                            {editarErrorDetail && (
                                                <div className={styles.errorDetail}>
                                                    {editarErrorDetail}
                                                </div>
                                            )}
                                        </div>
                                        <div className={styles.errorActions}>
                                            <button
                                                type="button"
                                                className={styles.btnGhost}
                                                onClick={() => setEditarError("")}
                                            >
                                                Ocultar
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.btnPrimary}
                                                onClick={goBackToList}
                                            >
                                                Volver
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className={styles.modalActions}>
                                    <button
                                        type="button"
                                        className={styles.btnGhost}
                                        onClick={goBackToList}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className={styles.btnPrimary}>
                                        Guardar cambios
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

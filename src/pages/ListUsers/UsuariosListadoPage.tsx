import { useEffect, useState } from "react";
import styles from "./UsuariosListadoPage.module.css";

const API_URL = "http://localhost:8080/usuarios/listar";

export default function UsuariosListadoPage() {
    const [usuarios, setUsuarios] = useState<any[]>([]);
    const [error, setError] = useState("");
    const [pagina, setPagina] = useState(1);
    const [porPagina] = useState(5);
    const [filtroEstado, setFiltroEstado] = useState("todos");

    const filtrarUsuarios = () => {
        switch (filtroEstado) {
            case "activos":
                return usuarios.filter((u) => u.estado === true);
            case "inactivos":
                return usuarios.filter((u) => u.estado === false);
            default:
                return usuarios;
        }
    };

    const usuariosFiltrados = filtrarUsuarios();
    const totalPaginas = Math.ceil(usuariosFiltrados.length / porPagina);
    const inicio = (pagina - 1) * porPagina;
    const usuariosPagina = usuariosFiltrados.slice(inicio, inicio + porPagina);

    useEffect(() => {
        const fetchUsuarios = async () => {
            try {
                /* const token = localStorage.getItem("jwt");
                if (!token) {
                    setError("No se encontró el token. Iniciá sesión nuevamente.");
                    return;
                }
                */
                
                const res = await fetch(API_URL, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                });

                if (!res.ok) {
                    const errorText = await res.text();
                    throw new Error(`Error ${res.status}: ${errorText}`);
                }

                const data = await res.json();
                setUsuarios(data);
                setError("");
            } catch (err: any) {
                console.error("Error al obtener usuarios:", err);
                setError("No se pudo cargar el listado de usuarios.");
            }
        };

        fetchUsuarios();
    }, []);

    return (
        <div className={styles.body}>
            <div className={styles.card}>
                <h1 className={styles.title}>Listado de Usuarios</h1>

                {error && <p className={styles.error}>{error}</p>}

                {!error && usuarios.length > 0 && (
                    <>
                        <div className={styles.filterContainer}>
                            <label htmlFor="estado" className={styles.filterLabel}>
                                Filtrar por estado:
                            </label>
                            <select
                                id="estado"
                                value={filtroEstado}
                                onChange={(e) => {
                                    setFiltroEstado(e.target.value);
                                    setPagina(1);
                                }}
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
                                <th>Apellido</th>
                                <th>Correo</th>
                                <th>Tipo Usuario</th>
                                <th>Estado</th>
                            </tr>
                            </thead>
                            <tbody>
                            {usuariosPagina.map((u, i) => (
                                <tr key={i}>
                                    <td>{u.priNombre}</td>
                                    <td>{u.priApellido}</td>
                                    <td>{u.correo}</td>
                                    <td>{u.tipoUsuario}</td>
                                    <td className={u.estado ? styles.activo : styles.inactivo}>
                                        {u.estado ? "Activo" : "Inactivo"}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>

                        <div className={styles.pagination}>
                            <button
                                className={styles.pageBtn}
                                onClick={() => setPagina((prev) => Math.max(prev - 1, 1))}
                                disabled={pagina === 1}
                            >
                                Anterior
                            </button>
                            <span className={styles.pageInfo}>
                                Página {pagina} de {totalPaginas}
                            </span>
                            <button
                                className={styles.pageBtn}
                                onClick={() => setPagina((prev) => Math.min(prev + 1, totalPaginas))}
                                disabled={pagina === totalPaginas}
                            >
                                Siguiente
                            </button>
                        </div>
                    </>
                )}

                {!error && usuarios.length === 0 && (
                    <p className={styles.noData}>No hay usuarios disponibles.</p>
                )}
            </div>
        </div>
    );
}

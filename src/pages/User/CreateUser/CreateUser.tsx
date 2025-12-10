import { useState, useEffect } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./CreateUser.module.css";
import { motion } from "framer-motion";

import type { PaisResponse } from "@/types/PaisResponse";
import type { CiudadResponse } from "@/types/CiudadResponse";
import type { DepartamentoResponse } from "@/types/DepartamentoResponse";

const REGEX_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
const REGEX_DOC_CI = /^\d{8}$/;
const REGEX_DOC_DNI = /^\d{7,10}$/;
const REGEX_CALLE = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9 .'-]+$/;
const REGEX_NRO_PUERTA = /^\d{1,10}$/;
const REGEX_COD_POSTAL = /^\d{5}$/;
const REGEX_PASSWORD =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*\W).+$/;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CreateUser() {
  const navigate = useNavigate();
  const location = useLocation();

  const [error, setError] = useState<string>("");

  const [priNom, setPriNom] = useState("");
  const [segNom, setSegNom] = useState("");
  const [priApe, setPriApe] = useState("");
  const [segApe, setSegApe] = useState("");
  const [tipDoc, setTipDoc] = useState("ERROR");
  const [doc, setDoc] = useState("");
  const [fechNac, setFechNac] = useState("");
  const [pais, setPais] = useState<number | "">(0);
  const [departamento, setDepartamento] = useState<number | "">(0);
  const [ciudad, setCiudad] = useState<number | "">(0);
  const [calle, setCalle] = useState("");
  const [nroPuerta, setNroPuerta] = useState("");
  const [codPost, setCodPost] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState("ERROR");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [categoriaSocio, setCategoriaSocio] = useState("");
  const [dificultadAuditiva, setDificultadAuditiva] = useState("");
  const [lenguaSenas, setLenguaSenas] = useState("");
  const [participaSubcomision, setParticipaSubcomision] = useState("");
  const [nombreSubcomision, setNombreSubcomision] = useState("");

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [paises, setPaises] = useState<PaisResponse[]>([]);
  const [ciudades, setCiudades] = useState<CiudadResponse[]>([]);
  const [departamentos, setDepartamentos] =
    useState<DepartamentoResponse[]>([]);

  const BASE_URL = import.meta.env.VITE_API_BASE;

  const esSocio = tipoUsuario === "SOCIO";

  const documentoPlaceholder = (() => {
    if (tipDoc === "CI") {
      return "8 dígitos sin guiones";
    }
    if (tipDoc === "DNI") {
      return "Hasta 10 dígitos sin guiones";
    }
    if (tipDoc === "PASAPORTE") {
      return "Número de pasaporte";
    }
    if (tipDoc === "OTRO") {
      return "Número de documento";
    }
    return "Seleccioná el tipo de documento";
  })();

  // Traer email que viene en la URL desde el login con Google
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailFromUrl = params.get("email");
    if (emailFromUrl) {
      setEmail(emailFromUrl);
    }
  }, [location.search]);

  // Cargar combos
  useEffect(() => {
    fetch(`${BASE_URL}/pais/listar`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => setPaises(data))
      .catch(console.error);

    fetch(`${BASE_URL}/departamento/listar`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => setDepartamentos(data))
      .catch(console.error);

    fetch(`${BASE_URL}/ciudad/listar`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => setCiudades(data))
      .catch(console.error);
  }, [BASE_URL]);

  const handleReturn = () => {
    navigate(-1);
  };

  const handleDocumentoChange = (e: ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (tipDoc === "CI") {
      value = value.slice(0, 8);
    } else if (tipDoc === "DNI") {
      value = value.slice(0, 10);
    }
    setDoc(value);
  };

  const handleCodPostalChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 5);
    setCodPost(value);
  };

  const handleNroPuertaChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setNroPuerta(value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (tipDoc === "ERROR") {
      setError("Seleccioná un tipo de documento.");
      return;
    }
    if (tipoUsuario === "ERROR") {
      setError("Seleccioná un tipo de usuario.");
      return;
    }
    if (pais === 0) {
      setError("Seleccioná un país válido.");
      return;
    }
    if (departamento === 0) {
      setError("Seleccioná un departamento válido.");
      return;
    }
    if (ciudad === 0) {
      setError("Seleccioná una ciudad válida.");
      return;
    }

    if (esSocio) {
      if (!categoriaSocio.trim()) {
        setError("Ingresá una categoría de socio.");
        return;
      }
      if (
        categoriaSocio.length > 30 ||
        !REGEX_LETRAS.test(categoriaSocio.trim())
      ) {
        setError(
          "La categoría solo puede contener letras y espacios (máx. 30 caracteres)."
        );
        return;
      }
      if (dificultadAuditiva === "" || lenguaSenas === "") {
        setError(
          "Completá las opciones de dificultad auditiva y lengua de señas."
        );
        return;
      }
      if (participaSubcomision === "") {
        setError("Indicá si participa o no en alguna subcomisión.");
        return;
      }
      if (participaSubcomision === "SI") {
        if (!nombreSubcomision.trim()) {
          setError("Indicá el nombre de la subcomisión.");
          return;
        }
        if (
          nombreSubcomision.trim().length > 30 ||
          !REGEX_LETRAS.test(nombreSubcomision.trim())
        ) {
          setError(
            "El nombre de la subcomisión solo puede contener letras y espacios (máx. 30 caracteres)."
          );
          return;
        }
      }
    }

    if (!REGEX_LETRAS.test(priNom.trim()) || priNom.trim().length > 50) {
      setError(
        "El primer nombre solo puede contener letras y espacios (máx. 50 caracteres)."
      );
      return;
    }

    if (segNom.trim().length > 0) {
      if (!REGEX_LETRAS.test(segNom.trim()) || segNom.trim().length > 50) {
        setError(
          "El segundo nombre solo puede contener letras y espacios (máx. 50 caracteres)."
        );
        return;
      }
    }

    if (!REGEX_LETRAS.test(priApe.trim()) || priApe.trim().length > 50) {
      setError(
        "El primer apellido solo puede contener letras y espacios (máx. 50 caracteres)."
      );
      return;
    }

    if (!REGEX_LETRAS.test(segApe.trim()) || segApe.trim().length > 50) {
      setError(
        "El segundo apellido solo puede contener letras y espacios (máx. 50 caracteres)."
      );
      return;
    }

    if (tipDoc === "CI") {
      if (!REGEX_DOC_CI.test(doc.trim())) {
        setError("La cédula debe tener exactamente 8 dígitos sin guiones.");
        return;
      }
    } else if (tipDoc === "DNI") {
      if (!REGEX_DOC_DNI.test(doc.trim())) {
        setError("El DNI debe tener entre 7 y 10 dígitos sin guiones.");
        return;
      }
    } else {
      if (!doc.trim()) {
        setError("El número de documento es obligatorio.");
        return;
      }
    }

    if (!fechNac) {
      setError("La fecha de nacimiento es obligatoria.");
      return;
    } else {
      const hoy = new Date();
      const fecha = new Date(fechNac);
      if (fecha >= hoy) {
        setError("La fecha de nacimiento debe ser anterior al día de hoy.");
        return;
      }
    }

    if (!REGEX_CALLE.test(calle.trim()) || calle.trim().length > 100) {
      setError(
        "La calle solo puede contener letras, números, espacios y .'- (máx. 100 caracteres)."
      );
      return;
    }

    if (!REGEX_NRO_PUERTA.test(nroPuerta.trim())) {
      setError("El número de puerta debe contener entre 1 y 10 dígitos.");
      return;
    }

    if (!REGEX_COD_POSTAL.test(codPost.trim())) {
      setError("El código postal debe tener exactamente 5 dígitos.");
      return;
    }

    if (!REGEX_EMAIL.test(email.trim())) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }

    if (!REGEX_PASSWORD.test(password)) {
      setError(
        "La contraseña debe tener mayúsculas, minúsculas, números y caracteres especiales."
      );
      return;
    }

    setConfirmVisible(true);
  };

  // Crear usuario + (si corresponde) socio al instante
  const handleConfirm = async () => {
    setSubmitting(true);
    setError("");

    const usuarioPayload = {
      priNombre: priNom.trim(),
      segNombre: segNom.trim(),
      priApellido: priApe.trim(),
      segApellido: segApe.trim(),
      tipoDocumento: tipDoc,
      documento: doc.trim(),
      fechaNacimiento: fechNac,
      id_pais: Number(pais),
      id_departamento: Number(departamento),
      id_ciudad: Number(ciudad),
      calle: calle.trim(),
      nroPuerta: nroPuerta.trim(),
      codPostal: codPost.trim(),
      tipoUsuario: tipoUsuario,
      correo: email.trim(),
      password: password,
    };

    try {
      // 1) Crear usuario
      const response = await fetch(`${BASE_URL}/usuarios/crear`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(usuarioPayload),
      });

      const data: any = await response.json();

      if (!response.ok || data.statusCode) {
        const mensaje = data.message || "Error al registrar el usuario.";
        setError(mensaje);
        alert(`❌ ${mensaje}`);
        setSubmitting(false);
        setConfirmVisible(false);
        return;
      }

      // Intentar leer idUsuario (o id por si acaso)
      const idUsuario: number | undefined = data.idUsuario ?? data.id;

      if (!idUsuario) {
        const msgId =
          "El usuario se creó, pero no se pudo obtener el idUsuario desde la respuesta.";
        setError(msgId);
        alert(`⚠ ${msgId}`);
        setSubmitting(false);
        setConfirmVisible(false);
        return;
      }

      // 2) Si es SOCIO, crear socio al instante usando /socios/crearRegistro
      if (tipoUsuario === "SOCIO") {
        const socioPayload = {
          categoria: categoriaSocio.trim(),
          dificultadAuditiva: dificultadAuditiva === "SI",
          lenguaSenas: lenguaSenas === "SI",
          // Hasta conectar con subcomisiones reales, lo dejamos en null
          idSubcomision:
            participaSubcomision === "SI" ? null : null,
        };

        const socioRes = await fetch(
          `${BASE_URL}/socios/crearRegistro?idUsuario=${idUsuario}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(socioPayload),
          }
        );

        const socioData: any = await socioRes.json().catch(() => ({} as any));

        if (!socioRes.ok || socioData.statusCode) {
          const msgSocio =
            socioData?.message ||
            "El usuario se creó pero hubo un error al registrar los datos de socio.";
          setError(msgSocio);
          alert(`⚠ ${msgSocio}`);
          setSubmitting(false);
          setConfirmVisible(false);
          return;
        }
      }

      // 3) Todo OK
      let mensajeFinal = `✅ Usuario "${priNom} ${priApe}" registrado correctamente.`;
      if (tipoUsuario === "SOCIO") {
        mensajeFinal +=
          "\n✅ Los datos de socio también se registraron correctamente.";
      }
      mensajeFinal +=
        "\nTu cuenta deberá ser activada por un administrador antes de poder iniciar sesión.";

      alert(mensajeFinal);

      setSubmitting(false);
      setConfirmVisible(false);
      navigate("/register/finish");
    } catch (err) {
      console.error(err);
      const mensaje = "Error inesperado al registrar el usuario.";
      setError(mensaje);
      alert(`❌ ${mensaje}`);
      setSubmitting(false);
      setConfirmVisible(false);
    }
  };

  const handleCancelConfirm = () => {
    setConfirmVisible(false);
  };

  return (
    <div className={styles.page}>
      <motion.div className={styles.card}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}>
        <img
          src="/android-chrome-512x512.png"
          alt="Logo ASUR"
          className={styles.logo}
        />
        <h1 className={styles.title}>Registro de Usuario</h1>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="priNombre">
                Primer nombre <span className={styles.required}>*</span>
              </label>
              <input
                id="priNombre"
                className={styles.input}
                type="text"
                value={priNom}
                onChange={(e) => setPriNom(e.target.value)}
                placeholder="Ej: Juan (máx. 50)"
                maxLength={50}
                disabled={submitting}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="segNombre">Segundo nombre</label>
              <input
                id="segNombre"
                className={styles.input}
                type="text"
                value={segNom}
                onChange={(e) => setSegNom(e.target.value)}
                placeholder="Opcional (máx. 50)"
                maxLength={50}
                disabled={submitting}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="priApellido">
                Primer apellido <span className={styles.required}>*</span>
              </label>
              <input
                id="priApellido"
                className={styles.input}
                type="text"
                value={priApe}
                onChange={(e) => setPriApe(e.target.value)}
                placeholder="Ej: Pérez (máx. 50)"
                maxLength={50}
                disabled={submitting}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="segApellido">
                Segundo apellido <span className={styles.required}>*</span>
              </label>
              <input
                id="segApellido"
                className={styles.input}
                type="text"
                value={segApe}
                onChange={(e) => setSegApe(e.target.value)}
                placeholder="Ej: García (máx. 50)"
                maxLength={50}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="tipoDocumento">
                Tipo de documento <span className={styles.required}>*</span>
              </label>
              <select
                id="tipoDocumento"
                className={styles.select}
                value={tipDoc}
                onChange={(e) => setTipDoc(e.target.value)}
                disabled={submitting}
                required
              >
                <option value="ERROR">Selecciona un tipo</option>
                <option value="CI">CI</option>
                <option value="DNI">DNI</option>
                <option value="PASAPORTE">Pasaporte</option>
                <option value="OTRO">Otro</option>
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="documento">
                Número de documento{" "}
                <span className={styles.required}>*</span>
              </label>
              <input
                id="documento"
                className={styles.input}
                type="text"
                value={doc}
                onChange={handleDocumentoChange}
                placeholder={documentoPlaceholder}
                maxLength={tipDoc === "CI" ? 8 : tipDoc === "DNI" ? 10 : 20}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="fechaNacimiento">
                Fecha de nacimiento{" "}
                <span className={styles.required}>*</span>
              </label>
              <input
                id="fechaNacimiento"
                className={styles.input}
                type="date"
                value={fechNac}
                onChange={(e) => setFechNac(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="pais">
                País <span className={styles.required}>*</span>
              </label>
              <select
                id="pais"
                className={styles.select}
                value={pais}
                onChange={(e) => setPais(Number(e.target.value))}
                disabled={submitting}
                required
              >
                <option value={0}>Selecciona un país</option>
                {paises.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="ciudad">
                Ciudad <span className={styles.required}>*</span>
              </label>
              <select
                id="ciudad"
                className={styles.select}
                value={ciudad}
                onChange={(e) => setCiudad(Number(e.target.value))}
                disabled={submitting}
                required
              >
                <option value={0}>Selecciona una ciudad</option>
                {ciudades.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="departamento">
                Departamento <span className={styles.required}>*</span>
              </label>
              <select
                id="departamento"
                className={styles.select}
                value={departamento}
                onChange={(e) => setDepartamento(Number(e.target.value))}
                disabled={submitting}
                required
              >
                <option value={0}>Selecciona un departamento</option>
                {departamentos.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="calle">
                Calle <span className={styles.required}>*</span>
              </label>
              <input
                id="calle"
                className={styles.input}
                type="text"
                value={calle}
                onChange={(e) => setCalle(e.target.value)}
                placeholder="Ej: 18 de julio (máx. 100)"
                maxLength={100}
                disabled={submitting}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="nroPuerta">
                Número de puerta{" "}
                <span className={styles.required}>*</span>
              </label>
              <input
                id="nroPuerta"
                className={styles.input}
                type="text"
                value={nroPuerta}
                onChange={handleNroPuertaChange}
                placeholder="Ej: 1234"
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="codPostal">
                Código postal{" "}
                <span className={styles.required}>*</span>
              </label>
              <input
                id="codPostal"
                className={styles.input}
                type="text"
                value={codPost}
                onChange={handleCodPostalChange}
                placeholder="5 dígitos"
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="tipoUsuario">
                Tipo de usuario{" "}
                <span className={styles.required}>*</span>
              </label>
              <select
                id="tipoUsuario"
                className={styles.select}
                value={tipoUsuario}
                onChange={(e) => setTipoUsuario(e.target.value)}
                disabled={submitting}
                required
              >
                <option value="ERROR">Selecciona un tipo</option>
                <option value="NO_SOCIO">No socio</option>
                <option value="SOCIO">Socio</option>
              </select>
            </div>
          </div>

          {esSocio && (
            <fieldset className={styles.socioBox}>
              <legend className={styles.socioLegend}>Datos de socio</legend>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="categoriaSocio">
                    Categoría de socio{" "}
                    <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="categoriaSocio"
                    className={styles.input}
                    type="text"
                    value={categoriaSocio}
                    onChange={(e) => setCategoriaSocio(e.target.value)}
                    placeholder="Ej: Juvenil, Activo, Honorario..."
                    maxLength={30}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="dificultadAuditiva">
                    ¿Tiene dificultad auditiva?{" "}
                    <span className={styles.required}>*</span>
                  </label>
                  <select
                    id="dificultadAuditiva"
                    className={styles.select}
                    value={dificultadAuditiva}
                    onChange={(e) => setDificultadAuditiva(e.target.value)}
                    disabled={submitting}
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="SI">Sí</option>
                    <option value="NO">No</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="lenguaSenas">
                    ¿Maneja lengua de señas?{" "}
                    <span className={styles.required}>*</span>
                  </label>
                  <select
                    id="lenguaSenas"
                    className={styles.select}
                    value={lenguaSenas}
                    onChange={(e) => setLenguaSenas(e.target.value)}
                    disabled={submitting}
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="SI">Sí</option>
                    <option value="NO">No</option>
                  </select>
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="participaSubcomision">
                    ¿Participa en alguna subcomisión?{" "}
                    <span className={styles.required}>*</span>
                  </label>
                  <select
                    id="participaSubcomision"
                    className={styles.select}
                    value={participaSubcomision}
                    onChange={(e) => setParticipaSubcomision(e.target.value)}
                    disabled={submitting}
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="SI">Sí</option>
                    <option value="NO">No</option>
                  </select>
                </div>

                {participaSubcomision === "SI" && (
                  <div className={styles.field}>
                    <label htmlFor="nombreSubcomision">
                      Nombre de la subcomisión{" "}
                      <span className={styles.required}>*</span>
                    </label>
                    <input
                      id="nombreSubcomision"
                      className={styles.input}
                      type="text"
                      value={nombreSubcomision}
                      onChange={(e) =>
                        setNombreSubcomision(e.target.value)
                      }
                      placeholder="Ej: Deportes (máx. 30)"
                      maxLength={30}
                      disabled={submitting}
                      required
                    />
                  </div>
                )}
              </div>
            </fieldset>
          )}

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="correo">
                Correo electrónico{" "}
                <span className={styles.required}>*</span>
              </label>
              <input
                id="correo"
                className={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={`${styles.field} ${styles.passwordField}`}>
              <label htmlFor="password">
                Contraseña <span className={styles.required}>*</span>
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  className={`${styles.input} ${styles.passwordInput}`}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres (Aa1$...)"
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={submitting}
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.buttons}>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={submitting}
            >
              {submitting ? "Enviando..." : "Registrar"}
            </button>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={handleReturn}
              disabled={submitting}
            >
              Volver
            </button>
          </div>

          <p className={styles.requiredNote}>
            <span className={styles.required}>*</span> Campo obligatorio
          </p>
        </form>

        {confirmVisible && (
          <div className={styles.confirmBox}>
            <p className={styles.confirmText}>
              ¿Deseás confirmar el registro del usuario{" "}
              <strong>
                {priNom} {priApe}
              </strong>
              ?
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.confirmBtn}
                onClick={handleConfirm}
                disabled={submitting}
              >
                {submitting ? "Confirmando..." : "Confirmar"}
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={handleCancelConfirm}
                disabled={submitting}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

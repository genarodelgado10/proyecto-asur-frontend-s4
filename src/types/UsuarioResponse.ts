export interface Usuario{
    id: number;
    priNombre: string;
    segNombre: string;
    priApellido: string;
    segApellido: string;
    tipoDocumento: string;
    documento: string;
    fechaNacimiento: string;
    tipoUsuario: string;
    id_pais: number;
    id_departamento: number;
    id_ciudad: number;
    calle: string;
    nroPuerta: number;
    codPostal: number;
    correo: string;
    estado: boolean;
}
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
    idPais: number;
    idDepartamento: number;
    idCiudad: number;
    correo: string;
    estado: boolean;
}
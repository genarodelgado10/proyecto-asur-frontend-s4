export default function MenuPrincipal(){
    const token = localStorage.getItem("jwt");
    
    return(
        <h1>Este es el menu principal {token}</h1>
    );
}
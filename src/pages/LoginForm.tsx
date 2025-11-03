import {useState} from "react";
import "./LoginForm.css"

export default function LoginForm(){
    return(
    <form className="login-form">
        <input type="text" className="user" placeholder="Correo"></input>
        <input type="password" className="password" placeholder="Contraseña"></input>
        <button type="submit">Ingresar</button>
        <a><p>¿Has olvidado tu contraseña?</p></a>
        <a><p>Crear usuario</p></a>
    </form>)
}
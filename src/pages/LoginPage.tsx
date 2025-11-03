import "./LoginPage.css"
import LoginForm from "./LoginForm"
import logo from '/media/matias/3tb/Intellij/proyecto-frontend-s4/public/android-chrome-512x512.png';

export default function LoginPage(){
    return(
        <div>
            <img src={logo} id="logo"/>
            <h1>Inicio de sesion</h1>
            <LoginForm/>
        </div>
        
    )
}
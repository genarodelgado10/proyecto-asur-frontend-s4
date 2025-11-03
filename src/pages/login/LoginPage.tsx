import "./LoginPage.css"
import LoginForm from "./LoginForm"

export default function LoginPage(){
    return(
        <div>
            <img src="/android-chrome-512x512.png" id="logo"/>
            <h1>Inicio de sesión</h1>
            <LoginForm/>
        </div>
        
    )
}
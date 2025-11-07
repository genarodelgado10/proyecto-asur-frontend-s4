import { BrowserRouter, Routes, Route } from "react-router-dom";
import styles from './App.module.css'
import LoginPage from './pages/login/LoginPage'
import PasswordReset from './pages/passwordRestart/PasswordRestart'
import CreateUser from './pages/CreateUser/CreateUser'
import MenuPrincipal from './pages/MenuPrincipal/MenuPrincipal';
import TokenValidate from './pages/passwordRestart/TokenValidate';
import NewPassword from './pages/passwordRestart/NewPassword';
import Inicial from './pages/inicial/Inicial';

function App() {

  return (
    <>
      <BrowserRouter>
      <Routes>
      <Route path="/" element={<Inicial />}/>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset/ingresar" element={<PasswordReset/>} />
      <Route path="/register" element={<CreateUser/>}/>
      <Route path="/home" element={<MenuPrincipal/>}/>
      <Route path="/reset/token" element={<TokenValidate/>}/>
      <Route path="/reset/end" element={<NewPassword/>} />
    </Routes>
    </BrowserRouter>

    

    </>
    

    
  )
}

export default App



import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from './pages/login/LoginPage'
import PasswordReset from './pages/passwordRestart/PasswordRestart'
import CreateUser from './pages/CreateUser/CreateUser'
import MenuPrincipal from './pages/MenuPrincipal/MenuPrincipal';
import CreateSpace from './pages/CreateSpace/CreateSpace';
import CreatedSpace from './pages/CreateSpace/Created';


import Created from './pages/CreateUser/Created';
// import NewSocio from './pages/CreateUser/NewSocio';
import TokenValidate from './pages/passwordRestart/TokenValidate';
import NewPassword from './pages/passwordRestart/NewPassword';
import Inicial from './pages/inicial/Inicial';
import Unauthorized from './pages/error/Unauthorized/Unauthorized';
import Sessionended from './pages/error/ended-session/Ended-session';
import UsuariosListadoPage from "@/pages/ListUsers/UsuariosListadoPage.tsx";
import DatosPropiosPage from "@/pages/DatosPropios/DatosPropios.tsx";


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

      <Route path="/spaces/create" element={<CreateSpace />} />
      <Route path="/spaces/finish" element={<CreatedSpace />} />

      <Route path="/register/finish" element={<Created />}/>
      <Route path="/reset/token" element={<TokenValidate/>}/>
      <Route path="/reset/end" element={<NewPassword/>} />
      <Route path="/error/unauthorized" element={<Unauthorized/>} />
      <Route path="/error/expired" element={<Sessionended />} />
      <Route path="/usuarioslistado" element={<UsuariosListadoPage/>} />
      <Route path="/datospropios" element={<DatosPropiosPage/>} />
    </Routes>
    </BrowserRouter>

    </>
    

    
  )
}

export default App

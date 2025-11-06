import { useState } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'
import LoginPage from './pages/login/LoginPage'
import PasswordReset from './pages/passwordRestart/PasswordRestart'
import CreateUser from './pages/CreateUser/CreateUser'
import MenuPrincipal from './pages/MenuPrincipal/MenuPrincipal';
import MenuActividadS from './pages/Actividad/MenuActividadSocio';
import MenuActividadA from './pages/Actividad/MenuActividadAux';
import CrearActividad from './pages/Actividad/CrearActividad';

import TokenValidate from './pages/passwordRestart/TokenValidate';
import NewPassword from './pages/passwordRestart/NewPassword';

function App() {

  return (
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset/ingresar" element={<PasswordReset/>} />
      <Route path="/register" element={<CreateUser/>}/>
      <Route path="/home" element={<MenuPrincipal/>}/>
      <Route path="/menuactividadS" element={<MenuActividadS />} />
      <Route path="/menuactividadA" element={<MenuActividadA />} />
      <Route path="/crearActividad" element={<CrearActividad />} />
      <Route path="/reset/token" element={<TokenValidate/>}/>
      <Route path="/reset/end" element={<NewPassword/>} />
    </Routes>
    </BrowserRouter>

    /*
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
    */
  )
}

export default App

import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'
import LoginPage from './pages/login/LoginPage'
import PasswordReset from './pages/passwordRestart/PasswordRestart'
import CreateUser from './pages/CreateUser/CreateUser'
import MenuPrincipal from './pages/MenuPrincipal/MenuPrincipal';
import Created from './pages/CreateUser/Created';
// import NewSocio from './pages/CreateUser/NewSocio';
import TokenValidate from './pages/passwordRestart/TokenValidate';
import NewPassword from './pages/passwordRestart/NewPassword';
import Unauthorized from './pages/error/Unauthorized/Unauthorized';
import Sessionended from './pages/error/ended-session/Ended-session';
import ProfilesMenu from './pages/Profiles/ProfilesMenu';
import ProfilesCreate from './pages/Profiles/ProfilesCreate';
import ProfilesList from './pages/Profiles/ProfilesList';
import ProfilesEdit from './pages/Profiles/ProfilesEdit';


function App() {

  return (
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset/ingresar" element={<PasswordReset/>} />
      <Route path="/register" element={<CreateUser/>}/>
      <Route path="/home" element={<MenuPrincipal/>}/>
      <Route path="/register/finish" element={<Created />}/>
      <Route path="/reset/token" element={<TokenValidate/>}/>
      <Route path="/reset/end" element={<NewPassword/>} />
      <Route path="/error/unauthorized" element={<Unauthorized/>} />
      <Route path="/error/expired" element={<Sessionended />} />
      <Route path="/profiles" element={<ProfilesMenu />} />
      <Route path="/profiles/new" element={<ProfilesCreate />} />
      <Route path="/profiles/list" element={<ProfilesList />} />
      <Route path="/profiles/:id/edit" element={<ProfilesEdit />} />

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

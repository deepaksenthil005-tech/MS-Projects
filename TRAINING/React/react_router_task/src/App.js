import { Route, Routes } from "react-router-dom";
import Login from './components/Login.js';
import Register from './components/Register.js';
import Dashboard from "./components/Dashboard.js";
import PrivateRoutes from "./components/PrivateRoutes.js";
import Userdata from "./components/Userdata.js";
import PublicRoutes from "./components/PublicRoutes.js";
import { useState } from "react";
import { ToastContainer } from 'react-toastify';

const App = () => {
  const user = JSON.parse(localStorage.getItem("user")) || []
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {}
  const [users, setUsers] = useState(user)
  const [admin, setAdmin] = useState(currentUser)
  return (
    <>
      <Routes>
        <Route exact element={<PublicRoutes />}>
          <Route path="/" element={<Login user={users} admin={admin} setAdmin={setAdmin} />}> </Route>
          <Route path="/register" element={<Register user={users} setUsers={setUsers} />}> </Route>
        </Route>
        <Route element={<PrivateRoutes />}>
          <Route path="/dashboard" element={<Dashboard user={users} setUsers={setUsers} admin={admin} setAdmin={setAdmin} />} />
          <Route path="/adduser" element={<Userdata user={users} setUsers={setUsers} admin={admin} setAdmin={setAdmin} />}></Route>
          <Route path="/edituser/:id" element={<Userdata user={users} setUsers={setUsers} admin={admin} setAdmin={setAdmin} />}></Route>
          <Route path="/viewuser/:id" element={<Userdata user={users} setUsers={setUsers} admin={admin} setAdmin={setAdmin} />}></Route>
        </Route>
      </Routes >
      <ToastContainer style={{width:"800px",height:"150px"}}/>
    </>
  )
}
export default App;
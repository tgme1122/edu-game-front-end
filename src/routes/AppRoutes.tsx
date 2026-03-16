import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Profile from "../pages/Profile";
import Games from "../pages/Games";
import PlayGame from "../pages/PlayGame";

import ProtectedRoute from "./ProtectedRoute";
import AdminRoutes from "./AdminRoutes";
import AdminPanel from "../pages/AdminPanel";
import SignUpPage from "../features/auth/SignUpPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/login/signup" element={<SignUpPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/:slug" element={<PlayGame />} />
      </Route>
      <Route element={<AdminRoutes />}>
        <Route path="/admin" element={<AdminPanel />} />
      </Route>
    </Routes>
  );
}
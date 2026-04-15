import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import { AuthProvider } from "./context/AuthContext";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import DelegateDropPage from "./pages/developer/DelegateDropPage";
import DevDashboard from "./pages/developer/DevDashboard";
import MyTasksPage from "./pages/developer/MyTasksPage";
import PriorityPage from "./pages/developer/PriorityPage";
import LoginPage from "./pages/LoginPage";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import RequestsPage from "./pages/manager/RequestsPage";
import TasksPage from "./pages/manager/TasksPage";
import TeamPage from "./pages/manager/TeamPage";
import NotFound from "./pages/NotFound";
import { BrowserRouter, Routes, Route ,Navigate} from "react-router-dom";


export default function App() {
  return (
    <AuthProvider>
        <Routes>

          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute allowed={['ROLE_SUPER_ADMIN']} />}>

              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              <Route path="/admin/users" element={<UsersPage />} />

            </Route>

            <Route element={<RoleRoute allowed={['ROLE_MANAGER']} />}>
              <Route path="/manager/dashboard" element={<ManagerDashboard />} />
              <Route path="/manager/tasks" element={<TasksPage />} />
              <Route path="/manager/requests" element={<RequestsPage />} />
              <Route path="/manager/team" element={<TeamPage />} />


            </Route>

            <Route element={<RoleRoute allowed={['ROLE_DEVELOPER']} />}>
              <Route path="/dev/dashboard" element={<DevDashboard />} />

              <Route path="/dev/tasks" element={<MyTasksPage />} />
              <Route path="/dev/requests" element={<DelegateDropPage />} />

              <Route path="/dev/priority" element={<PriorityPage />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
    </AuthProvider>
  )
}
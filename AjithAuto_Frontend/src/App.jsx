import { Login } from "@/pages/Login.jsx"
import { Dashboard } from "@/pages/Dashboard.jsx"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { ProtectedRoute } from "./components/ProtectedRoute" // Import the wrapper
import { Customers } from "./pages/Customers"
import { Vehicles } from "./pages/Vehicale"
import { Suppliers } from "./pages/Suppliers"
import { Purchases } from "./pages/Purchases"
import {PageTitleUpdater} from "./components/PageTitleUpdater"

function App() {
  return (
    <BrowserRouter>
      {/* Add this here */}
      <PageTitleUpdater />
      
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
        <Route path="/vehicles" element={<ProtectedRoute><Vehicles /></ProtectedRoute>} />
        <Route path="/suppliers" element={<ProtectedRoute><Suppliers /></ProtectedRoute>} />
        <Route path="/purchases" element={<ProtectedRoute><Purchases /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
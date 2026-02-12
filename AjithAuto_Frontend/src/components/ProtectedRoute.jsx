import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token"); // Or wherever you store your JWT

  if (!token) {
    // Redirect to login if no token is found
    return <Navigate to="/" replace />;
  }

  return children;
};
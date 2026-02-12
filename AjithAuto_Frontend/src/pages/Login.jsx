import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Car, Lock, CircleUser, Eye, EyeOff } from "lucide-react";
import { cn } from "../lib/utils"; // Import your utility
import Button from "../components/Button"; // Import your new Button component
import { ThemeToggle } from "../components/ThemeToggle";

export const Login = () => {
  const [goToDashboard, setGoToDashboard] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8081/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password: password }),
      });

      if (!response.ok) throw new Error("Invalid username or password");

      const data = await response.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role);

      setGoToDashboard(true);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  if (goToDashboard) return <Navigate to="/dashboard" />;

  return (
    <>
    <div className={cn("fixed", "top-5", "right-5", "z-50" , "items-center", "gap-4", "flex")}><ThemeToggle /></div>
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="star w-1 h-1 top-20 left-[10%] animate-pulse" />
        <div className="star w-2 h-2 top-40 left-[80%] animate-pulse-subtle" />
        <div className="star w-1 h-1 bottom-20 left-[40%] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]" />

        {/* Login Card */}
        <div
          className={cn(
            "w-full max-w-md p-8 rounded-2xl z-10",
            "bg-card/50 backdrop-blur-xl border border-border shadow-2xl animate-fade-in"
          )}
        >
          {/* Header */}
          <div className="text-center mb-10">
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-float">
                <Car className="w-10 h-10 text-primary text-glow" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight text-glow">
              Ajith Auto <span className="text-primary">GMS</span>
            </h1>
            <p className="text-sm text-foreground/60 mt-2 uppercase tracking-[0.2em] font-medium">
              Garage Management System
            </p>
          </div>

          {/* Form */}
          <form className="space-y-6" onSubmit={handleLogin}>
            {/* Email / Username */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase ml-1">
                User Name
              </label>
              <div className="relative group">
                <CircleUser className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={cn(
                    "w-full pl-12 pr-4 py-3 rounded-xl bg-primary/5 border border-border text-foreground transition-all",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 placeholder:text-foreground/30"
                  )}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground/70 uppercase ml-1">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40 group-focus-within:text-primary transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={cn(
                    "w-full pl-12 pr-12 py-3 rounded-xl bg-primary/5 border border-border text-foreground transition-all",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 placeholder:text-foreground/30"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-2 px-4 rounded-lg animate-pulse text-center">
                {error}
              </div>
            )}

            {/* Submit Button using our custom Button component */}
            <Button
              type="submit"
              variant="primary"
              isLoading={loading}
              className="w-full py-6 text-base shadow-blue-500/40"
            >
              Sign Into System
            </Button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-[10px] text-foreground/40 uppercase tracking-widest">
              Authorized Personnel Only
            </p>
            <p className="text-[10px] text-foreground/30 mt-2">
              © {new Date().getFullYear()} AJITH AUTO GMS • v2.0.4
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

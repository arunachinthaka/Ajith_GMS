import { Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

const Button = ({ 
  children, 
  className, 
  variant = "primary", 
  size = "md", 
  isLoading = false, 
  icon: Icon,
  ...props 
}) => {
  
  // Base styles for all buttons
  const baseStyles = "relative inline-flex items-center justify-center font-medium transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none overflow-hidden";

  // Variant definitions
  const variants = {
    primary: "cosmic-button text-primary-foreground shadow-lg shadow-blue-500/20",
    outline: "border-2 border-primary text-primary hover:bg-primary/10 bg-transparent",
    ghost: "text-primary hover:bg-primary/10 bg-transparent",
    glow: "bg-primary text-primary-foreground text-glow animate-pulse-subtle shadow-[0_0_20px_rgba(59,130,246,0.5)]",
  };

  // Size definitions
  const sizes = {
    sm: "px-4 py-1.5 text-xs",
    md: "px-6 py-2.5 text-sm",
    lg: "px-8 py-3 text-base",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {/* Loading Spinner */}
      {isLoading && (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      )}

      {/* Optional Icon (if not loading) */}
      {!isLoading && Icon && (
        <Icon className="mr-2 h-4 w-4" />
      )}

      {/* Button Content */}
      <span className="relative z-10">{children}</span>
      
      {/* Subtle Shine Effect on Hover (Primary only) */}
      {variant === "primary" && (
        <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:animate-[shimmer_1.5s_infinite] transition-transform" />
      )}
    </button>
  );
};

export default Button;
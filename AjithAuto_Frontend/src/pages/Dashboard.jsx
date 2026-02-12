import Button from "../components/Button";
import Sidebar from "../components/Sidebar";
import { ThemeToggle } from "../components/ThemeToggle";
import { cn } from "@/lib/utils";

export const Dashboard = () => {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <div>
        <Sidebar />
      </div>
     
         
     
      <div className={cn("fixed", "top-5", "right-5", "z-50" , "items-center", "gap-4", "flex")}>
        <ThemeToggle />
        <Button variant="ghost" className="text-primary-500 bg-red-600/20  hover:bg-red-800/15 rounded-full" onClick={() => {
        // Clear user session or token here
        localStorage.removeItem("token");
        // Redirect to login page
        window.location.href = "/";
      }}>
        Exit
      </Button>
        
      </div>
      Dashboard Page
      
    </div>
  );
};

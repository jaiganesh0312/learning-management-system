import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SidebarContent } from "@/components/NavigationDrawer";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NO_SIDEBAR = ["/login", "/register", "/verify-otp", "/select-role"];

export default function MainLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const hasSidebar = isAuthenticated && !NO_SIDEBAR.includes(pathname);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:shadow-lg">
        Skip to content
      </a>
      {hasSidebar && (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
          <SidebarContent />
        </aside>
      )}
      <div className={cn("flex min-h-screen min-w-0 flex-col", hasSidebar && "lg:pl-64")}>
        <Navbar hasSidebar={hasSidebar} />
        <main id="main" className="min-w-0 flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}

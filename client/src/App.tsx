import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Transactions from "./pages/Transactions";
import Settings from "./pages/Settings";
import SwapsAdmin from "./pages/SwapsAdmin";
import UserLogin from "./pages/UserLogin";
import UserDashboard from "./pages/UserDashboard";
import UserSwap from "./pages/UserSwap";

function Router() {
  const isAdminLoggedIn = typeof window !== "undefined" && localStorage.getItem("admin");
  const isUserLoggedIn = typeof window !== "undefined" && localStorage.getItem("user");

  return (
    <Switch>
      {/* Admin Routes */}
      <Route path={"/"} component={AdminLogin} />
      <Route path={"/login"} component={AdminLogin} />
      {isAdminLoggedIn && (
        <>
          <Route path={"/dashboard"} component={Dashboard} />
          <Route path={"/users"} component={Users} />
          <Route path={"/transactions"} component={Transactions} />
          <Route path={"/swaps"} component={SwapsAdmin} />
          <Route path={"/settings"} component={Settings} />
        </>
      )}

      {/* User Routes */}
      <Route path={"/user/login"} component={UserLogin} />
      {isUserLoggedIn && (
        <>
          <Route path={"/user/dashboard"} component={UserDashboard} />
          <Route path={"/user/swap"} component={UserSwap} />
        </>
      )}

      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

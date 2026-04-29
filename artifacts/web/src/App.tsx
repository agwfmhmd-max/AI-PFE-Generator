import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RequireAuth, RequireAdmin } from "@/components/auth/RequireAuth";
import { Shell } from "@/components/layout/Shell";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import PaymentRequest from "@/pages/payment-request";
import PaymentHistory from "@/pages/payment-history";
import Projects from "@/pages/projects";
import ProjectDetail from "@/pages/project-detail";
import Notifications from "@/pages/notifications";
import Admin from "@/pages/admin";
import AdminLogin from "@/pages/admin-login";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />

      <Route path="/dashboard">
        <RequireAuth>
          <Shell>
            <Dashboard />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/profile">
        <RequireAuth>
          <Shell>
            <Profile />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/payment">
        <RequireAuth>
          <Shell>
            <PaymentRequest />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/payments">
        <RequireAuth>
          <Shell>
            <PaymentHistory />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/projects">
        <RequireAuth>
          <Shell>
            <Projects />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/projects/:id">
        <RequireAuth>
          <Shell>
            <ProjectDetail />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/notifications">
        <RequireAuth>
          <Shell>
            <Notifications />
          </Shell>
        </RequireAuth>
      </Route>

      <Route path="/admin/login" component={AdminLogin} />

      <Route path="/admin">
        <RequireAdmin>
          <Admin />
        </RequireAdmin>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

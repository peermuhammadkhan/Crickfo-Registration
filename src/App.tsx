import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./components/AuthProvider";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tournaments from "./pages/Tournaments";
import TournamentForm from "./pages/TournamentForm";
import Matches from "./pages/Matches";
import MatchForm from "./pages/MatchForm";
import TournamentDetails from "./pages/TournamentDetails";
import Teams from "./pages/Teams";
import TeamProfile from "./pages/TeamProfile";
import LiveMatch from "./pages/LiveMatch";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Groups from "./pages/Groups";
import PointsTable from "./pages/PointsTable";
import Stats from "./pages/Stats";
import Brackets from "./pages/Brackets";
import PlayerProfile from "./pages/PlayerProfile";
import PlayerForm from "./pages/PlayerForm";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/tournaments/new" element={<TournamentForm />} />
            <Route path="/tournaments/:id/edit" element={<TournamentForm />} />
            <Route path="/tournaments/:id" element={<TournamentDetails />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/matches/new" element={<MatchForm />} />
            <Route path="/matches/:id/edit" element={<MatchForm />} />
            <Route path="/matches/:id/live" element={<LiveMatch />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/points" element={<PointsTable />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/brackets" element={<Brackets />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:id" element={<TeamProfile />} />
            <Route path="/players" element={<PlayerForm />} />
            <Route path="/players/:id" element={<PlayerProfile />} />
            <Route path="/players/:id/edit" element={<PlayerForm />} />
            <Route path="/settings" element={<Settings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

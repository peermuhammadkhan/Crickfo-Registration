import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Edit, Calendar, Trophy, Trash2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface Match {
  id: string;
  tournament_id: string;
  team1_id: string;
  team2_id: string;
  match_date: string;
  match_time: string;
  venue: string;
  status: string;
  match_type: string;
  team1_runs: number;
  team1_wickets: number;
  team1_overs: number;
  team2_runs: number;
  team2_wickets: number;
  team2_overs: number;
  winner_team_id?: string;
  margin?: string;
  tournaments?: { name: string };
  team1?: { team_name: string } | null;
  team2?: { team_name: string } | null;
  winner_team?: { team_name: string } | null;
}

const Matches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      // Fetch raw matches first (avoid schema relationship dependency)
      const { data: matchesData, error: matchesError } = await supabase
        .from('matches')
        .select('*')
        .order('match_date', { ascending: true });

      if (matchesError) throw matchesError;

      // Fetch related tables and enrich on client
      const [teamsRes, tournamentsRes] = await Promise.all([
        supabase.from('teams').select('id, team_name'),
        supabase.from('tournaments').select('id, name'),
      ]);

      if (teamsRes.error) throw teamsRes.error;
      if (tournamentsRes.error) throw tournamentsRes.error;

      const teamMap = new Map<string, { team_name: string }>();
      (teamsRes.data || []).forEach((t: any) => teamMap.set(t.id, { team_name: t.team_name }));

      const tournamentMap = new Map<string, { name: string }>();
      (tournamentsRes.data || []).forEach((t: any) => tournamentMap.set(t.id, { name: t.name }));

      const enriched = (matchesData || []).map((m: any) => ({
        ...m,
        tournaments: m.tournament_id ? tournamentMap.get(m.tournament_id) : undefined,
        team1: m.team1_id ? teamMap.get(m.team1_id) : null,
        team2: m.team2_id ? teamMap.get(m.team2_id) : null,
        winner_team: m.winner_team_id ? teamMap.get(m.winner_team_id) : null,
      }));

      setMatches(enriched as any);
    } catch (error: any) {
      console.error('Error fetching matches:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to fetch matches",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      scheduled: { 
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: '⏰'
      },
      live: { 
        className: 'bg-red-100 text-red-800 border-red-200 animate-pulse',
        icon: '🔴'
      },
      completed: { 
        className: 'bg-green-100 text-green-800 border-green-200',
        icon: '✅'
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;

    return (
      <Badge className={`${config.className} border`}>
        <span className="mr-1">{config.icon}</span>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredMatches = matches.filter(match => {
    switch (activeTab) {
      case 'upcoming':
        return match.status === 'scheduled';
      case 'live':
        return match.status === 'live';
      case 'completed':
        return match.status === 'completed';
      default:
        return true;
    }
  });

  const handleDeleteMatch = async (matchId: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .delete()
        .eq('id', matchId);

      if (error) throw error;

      // Remove the match from local state
      setMatches(prev => prev.filter(match => match.id !== matchId));

      toast({
        title: "Success",
        description: "Match deleted successfully",
      });
    } catch (error: any) {
      console.error('Error deleting match:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to delete match",
        variant: "destructive",
      });
    }
  };

  const renderMatchRow = (match: Match) => (
    <TableRow key={match.id}>
      <TableCell>
        <div className="font-medium">{match.team1?.team_name || 'Team 1'}</div>
        <div className="text-sm text-muted-foreground">vs</div>
        <div className="font-medium">{match.team2?.team_name || 'Team 2'}</div>
      </TableCell>
      <TableCell>{match.tournaments?.name || 'Tournament'}</TableCell>
      <TableCell>
        <div>{new Date(match.match_date).toLocaleDateString()}</div>
        <div className="text-sm text-muted-foreground">{match.match_time}</div>
      </TableCell>
      <TableCell>{match.venue}</TableCell>
      <TableCell>{match.match_type}</TableCell>
      <TableCell>
        {match.status === 'completed' ? (
          <div>
            {match.winner_team?.team_name ? (
              <>
                <div className="font-medium">{match.winner_team.team_name}</div>
                {match.margin && (
                  <div className="text-sm text-muted-foreground">{match.margin}</div>
                )}
              </>
            ) : (
              <div className="font-medium">Completed</div>
            )}
            <div className="mt-1 text-sm">
              {match.team1?.team_name}: {match.team1_runs}/{match.team1_wickets} ({match.team1_overs})
            </div>
            <div className="text-sm">
              {match.team2?.team_name}: {match.team2_runs}/{match.team2_wickets} ({match.team2_overs})
            </div>
          </div>
        ) : match.status === 'live' ? (
          <div>
            <div className="text-sm">
              {match.team1?.team_name}: {match.team1_runs}/{match.team1_wickets} ({match.team1_overs})
            </div>
            <div className="text-sm">
              {match.team2?.team_name}: {match.team2_runs}/{match.team2_wickets} ({match.team2_overs})
            </div>
          </div>
        ) : (
          getStatusBadge(match.status)
        )}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          {match.status === 'live' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/matches/${match.id}/live`)}
              className="text-red-600 hover:text-red-700"
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : match.status === 'scheduled' ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/matches/${match.id}/edit`)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/matches/${match.id}/live`)}
                className="text-green-600 border-green-600 hover:bg-green-50"
              >
                Start Live
              </Button>
            </>
          ) : match.status === 'completed' ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/matches/${match.id}/edit`)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Match</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this match? This action cannot be undone.
                      <br />
                      <strong>{match.team1?.team_name || 'Team 1'} vs {match.team2?.team_name || 'Team 2'}</strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDeleteMatch(match.id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Delete Match
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/matches/${match.id}/edit`)}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Hero Header Section */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 rounded-3xl blur-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"></div>
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-10 border border-white/30 shadow-2xl">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                <div className="flex items-center gap-8">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl flex items-center justify-center shadow-2xl">
                      <Calendar className="h-10 w-10 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-green-400 to-blue-500 rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <h1 className="text-5xl font-black bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent mb-3">
                      Match Management
                    </h1>
                    <p className="text-gray-600 text-xl font-medium">
                      Schedule, manage, and track all your cricket matches with professional precision
                    </p>
                    <div className="flex items-center gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-gray-600">Live Updates</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm font-medium text-gray-600">Real-time Stats</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-sm font-medium text-gray-600">Advanced Analytics</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <Button 
                    onClick={() => navigate('/matches/new')}
                    className="h-14 px-10 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 text-lg"
                  >
                    <Plus className="h-6 w-6 mr-3" />
                    Schedule New Match
                  </Button>
                  <div className="text-center">
                    <p className="text-sm text-gray-500 font-medium">Quick Actions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-xl">
                    <Calendar className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-4xl font-black text-gray-900 mb-1">{matches.filter(m => m.status === 'scheduled').length}</p>
                    <p className="text-lg font-semibold text-gray-600">Upcoming Matches</p>
                    <p className="text-sm text-gray-500 mt-1">Scheduled fixtures</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-400/20 to-pink-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl">
                    <span className="text-white text-2xl animate-pulse">🔴</span>
                  </div>
                  <div>
                    <p className="text-4xl font-black text-gray-900 mb-1">{matches.filter(m => m.status === 'live').length}</p>
                    <p className="text-lg font-semibold text-gray-600">Live Matches</p>
                    <p className="text-sm text-gray-500 mt-1">Currently playing</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-xl">
                    <CheckCircle className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-4xl font-black text-gray-900 mb-1">{matches.filter(m => m.status === 'completed').length}</p>
                    <p className="text-lg font-semibold text-gray-600">Completed</p>
                    <p className="text-sm text-gray-500 mt-1">Finished matches</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-indigo-500/20 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-xl">
                    <Trophy className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-4xl font-black text-gray-900 mb-1">{matches.length}</p>
                    <p className="text-lg font-semibold text-gray-600">Total Matches</p>
                    <p className="text-sm text-gray-500 mt-1">All fixtures</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Card */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
            <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
              <CardHeader className="p-8 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      Match Directory
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-base">
                      Comprehensive overview of all your cricket matches
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-3 bg-gray-100 rounded-xl p-1">
                    <TabsTrigger 
                      value="upcoming" 
                      className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-medium"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Upcoming
                    </TabsTrigger>
                    <TabsTrigger 
                      value="live" 
                      className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-medium"
                    >
                      <span className="mr-2">🔴</span>
                      Live
                    </TabsTrigger>
                    <TabsTrigger 
                      value="completed" 
                      className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm font-medium"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Completed
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="mt-8">
                    {loading ? (
                      <div className="flex justify-center p-12">
                        <div className="flex flex-col items-center gap-4">
                          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                          <p className="text-gray-600 font-medium">Loading matches...</p>
                        </div>
                      </div>
                    ) : filteredMatches.length === 0 ? (
                      <div className="text-center p-12">
                        <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                          <Calendar className="h-12 w-12 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                          No {activeTab} matches
                        </h3>
                        <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                          {activeTab === 'upcoming' ? 'Schedule your first match to get started' : 
                           activeTab === 'live' ? 'No matches are currently live' :
                           'No completed matches yet'}
                        </p>
                        {activeTab === 'upcoming' && (
                          <Button 
                            onClick={() => navigate('/matches/new')}
                            className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                          >
                            <Plus className="h-5 w-5 mr-2" />
                            Schedule Your First Match
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredMatches.map((match, index) => (
                          <div key={match.id} className="group relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-2xl blur-sm group-hover:blur-none transition-all duration-300"></div>
                            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.01]">
                              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                <div className="flex items-start gap-6">
                                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                                    <span className="text-white text-xl font-bold">#{index + 1}</span>
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                      <h3 className="text-xl font-bold text-gray-900">
                                        {match.team1?.team_name || 'Team 1'} vs {match.team2?.team_name || 'Team 2'}
                                      </h3>
                                      {getStatusBadge(match.status)}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                        <span className="font-medium">Tournament:</span>
                                        <span>{match.tournaments?.name || 'N/A'}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="font-medium">Date:</span>
                                        <span>{new Date(match.match_date).toLocaleDateString()} at {match.match_time}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                        <span className="font-medium">Venue:</span>
                                        <span>{match.venue || 'TBD'}</span>
                                      </div>
                                    </div>
                                    {match.status === 'completed' && (
                                      <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                                        <div className="flex items-center gap-2 mb-2">
                                          <Trophy className="h-5 w-5 text-green-600" />
                                          <span className="font-semibold text-green-800">Winner: {match.winner_team?.team_name}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                          <div>
                                            <span className="font-medium">{match.team1?.team_name}:</span>
                                            <span className="ml-2">{match.team1_runs}/{match.team1_wickets} ({match.team1_overs} overs)</span>
                                          </div>
                                          <div>
                                            <span className="font-medium">{match.team2?.team_name}:</span>
                                            <span className="ml-2">{match.team2_runs}/{match.team2_wickets} ({match.team2_overs} overs)</span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    {match.status === 'live' && (
                                      <div className="mt-4 p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-100">
                                        <div className="flex items-center gap-2 mb-2">
                                          <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                                          <span className="font-semibold text-red-800">LIVE MATCH</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                          <div>
                                            <span className="font-medium">{match.team1?.team_name}:</span>
                                            <span className="ml-2">{match.team1_runs}/{match.team1_wickets} ({match.team1_overs} overs)</span>
                                          </div>
                                          <div>
                                            <span className="font-medium">{match.team2?.team_name}:</span>
                                            <span className="ml-2">{match.team2_runs}/{match.team2_wickets} ({match.team2_overs} overs)</span>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                  {match.status === 'live' ? (
                                    <Button
                                      onClick={() => navigate(`/matches/${match.id}/live`)}
                                      className="h-10 px-6 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                      <Edit className="h-4 w-4 mr-2" />
                                      Update Live
                                    </Button>
                                  ) : match.status === 'scheduled' ? (
                                    <>
                                      <Button
                                        onClick={() => navigate(`/matches/${match.id}/edit`)}
                                        className="h-10 px-4 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition-all duration-200"
                                        variant="outline"
                                        size="sm"
                                      >
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit
                                      </Button>
                                      <Button
                                        onClick={() => navigate(`/matches/${match.id}/live`)}
                                        className="h-10 px-6 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                                      >
                                        <span className="mr-2">▶️</span>
                                        Start Live
                                      </Button>
                                    </>
                                  ) : match.status === 'completed' ? (
                                    <>
                                      <Button
                                        onClick={() => navigate(`/matches/${match.id}/edit`)}
                                        className="h-10 px-4 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition-all duration-200"
                                        variant="outline"
                                        size="sm"
                                      >
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit
                                      </Button>
                                      <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-10 px-4 border-red-300 text-red-700 hover:bg-red-50 font-medium rounded-xl transition-all duration-200"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>Delete Match</AlertDialogTitle>
                                            <AlertDialogDescription>
                                              Are you sure you want to delete this match? This action cannot be undone.
                                              <br />
                                              <strong>{match.team1?.team_name || 'Team 1'} vs {match.team2?.team_name || 'Team 2'}</strong>
                                            </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction
                                              onClick={() => handleDeleteMatch(match.id)}
                                              className="bg-red-600 hover:bg-red-700"
                                            >
                                              Delete Match
                                            </AlertDialogAction>
                                          </AlertDialogFooter>
                                        </AlertDialogContent>
                                      </AlertDialog>
                                    </>
                                  ) : (
                                    <Button
                                      onClick={() => navigate(`/matches/${match.id}/edit`)}
                                      className="h-10 px-4 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition-all duration-200"
                                      variant="outline"
                                      size="sm"
                                    >
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Matches;
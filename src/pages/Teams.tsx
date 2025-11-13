import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Users, Trophy, Target, UserCheck, Plus, Eye, TrendingUp, BarChart3, Star, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { updatePlayerStatistics } from '@/lib/playerStats';

interface Team {
  id: string;
  team_name: string;
  logo_url?: string;
  captain_id?: string;
  captain_name?: string;
  total_players: number;
  total_batsmen: number;
  total_bowlers: number;
  total_all_rounders: number;
  institutions?: {
    institution_name: string;
  };
  players?: Player[];
}

interface Player {
  id: string;
  name: string;
  role: string;
  is_captain: boolean;
  total_runs: number;
  total_wickets: number;
  matches_played: number;
  batting_average: number;
  bowling_average: number;
}

const Teams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      // Fetch teams with player statistics directly from players table
      const [teamsRes, playersRes] = await Promise.all([
        supabase
          .from('teams')
          .select('id, team_name, logo_url, institutions(institution_name, institution_type)')
          .order('team_name'),
        supabase
          .from('players')
          .select('id, team_id, name, is_captain, role, matches_played, total_runs, total_wickets')
      ]);

      if (teamsRes.error) throw teamsRes.error;
      if (playersRes.error) throw playersRes.error;

      const playersByTeam = new Map<string, any[]>();
      (playersRes.data || []).forEach((p: any) => {
        const arr = playersByTeam.get(p.team_id) || [];
        arr.push(p);
        playersByTeam.set(p.team_id, arr);
      });

      const computed = (teamsRes.data || []).map((t: any) => {
        const list = playersByTeam.get(t.id) || [];
        const totalPlayers = list.length;
        const captain = list.find(p => p.is_captain);
        const totalBatsmen = list.filter(p => p.role?.toLowerCase() === 'batsman').length;
        const totalBowlers = list.filter(p => p.role?.toLowerCase() === 'bowler').length;
        const totalAllRounders = list.filter(p => p.role?.toLowerCase() === 'all-rounder').length;
        
        // Players already have statistics from the players table
        const playersWithStats = list.map((player: any) => ({
          ...player,
          batting_average: player.matches_played && player.matches_played > 0 
            ? Number((player.total_runs / player.matches_played).toFixed(2))
            : 0,
          bowling_average: player.total_wickets && player.total_wickets > 0 
            ? Number((player.total_runs / player.total_wickets).toFixed(2))
            : 0
        }));

        return {
          id: t.id,
          team_name: t.team_name,
          logo_url: t.logo_url,
          captain_id: captain?.id,
          captain_name: captain?.name,
          total_players: totalPlayers,
          total_batsmen: totalBatsmen,
          total_bowlers: totalBowlers,
          total_all_rounders: totalAllRounders,
          institutions: t.institutions,
          players: playersWithStats
        } as Team;
      });

      setTeams(computed);
    } catch (error: any) {
      console.error('Error fetching teams:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to fetch teams",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshPlayerStats = async () => {
    setRefreshing(true);
    try {
      // Get all players
      const { data: players, error } = await supabase
        .from('players')
        .select('id, name');

      if (error) throw error;

      // Update statistics for each player
      for (const player of players || []) {
        const stats = await updatePlayerStatistics(player.id);
        
        // Update the player record with calculated stats
        await supabase
          .from('players')
          .update({
            matches_played: stats.matches_played,
            total_runs: stats.total_runs,
            total_wickets: stats.total_wickets
          })
          .eq('id', player.id);
      }

      // Refresh the teams data
      await fetchTeams();

      toast({
        title: "Success",
        description: "Player statistics have been refreshed successfully",
      });
    } catch (error: any) {
      console.error('Error refreshing player stats:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to refresh player statistics",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case 'batsman':
        return <Trophy className="h-4 w-4 text-orange-500" />;
      case 'bowler':
        return <Target className="h-4 w-4 text-red-500" />;
      case 'all-rounder':
        return <Users className="h-4 w-4 text-purple-500" />;
      case 'wicketkeeper':
        return <UserCheck className="h-4 w-4 text-green-500" />;
      default:
        return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Hero Header Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      Team Management
                    </h1>
                    <p className="text-gray-600 text-lg mt-2">
                      Manage cricket teams, players, and track comprehensive statistics
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={() => navigate('/teams/new')}
                    className="flex-1 h-12 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Add New Team
                  </Button>
                  <Button 
                    onClick={refreshPlayerStats}
                    disabled={refreshing}
                    className="h-12 px-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                    title="Refresh Player Statistics"
                  >
                    <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{teams.length}</p>
                  <p className="text-sm text-gray-600">Total Teams</p>
                </div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{teams.reduce((sum, team) => sum + team.total_players, 0)}</p>
                  <p className="text-sm text-gray-600">Total Players</p>
                </div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{teams.reduce((sum, team) => sum + team.total_batsmen, 0)}</p>
                  <p className="text-sm text-gray-600">Batsmen</p>
                </div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{teams.reduce((sum, team) => sum + team.total_bowlers, 0)}</p>
                  <p className="text-sm text-gray-600">Bowlers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
            <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
              <CardHeader className="p-8 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      Team Directory
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-base">
                      Comprehensive overview of all teams with player statistics
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                {loading ? (
                  <div className="flex justify-center p-12">
                    <div className="flex flex-col items-center gap-4">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                      <p className="text-gray-600 font-medium">Loading teams...</p>
                    </div>
                  </div>
                ) : teams.length === 0 ? (
                  <div className="text-center p-12">
                    <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Users className="h-12 w-12 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No teams found</h3>
                    <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                      Start building your cricket league by adding your first team
                    </p>
                    <Button 
                      onClick={() => navigate('/teams/new')}
                      className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <Plus className="h-5 w-5 mr-2" />
                      Add Your First Team
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {teams.map((team, index) => (
                      <div key={team.id} className="group relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-2xl blur-sm group-hover:blur-none transition-all duration-300"></div>
                        <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] h-full">
                          {/* Team Header */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                              {team.logo_url ? (
                                <img 
                                  src={team.logo_url} 
                                  alt={team.team_name}
                                  className="w-8 h-8 object-contain rounded-lg"
                                  onError={(e) => {
                                    const img = e.target as HTMLImageElement;
                                    img.src = '/Crickfo (2).png';
                                  }}
                                />
                              ) : (
                                <span className="text-white text-lg font-bold">#{index + 1}</span>
                              )}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-gray-900 mb-1">{team.team_name}</h3>
                              <p className="text-gray-600 text-xs">
                                {team.institutions?.institution_name || 'No institution'}
                                {team.institutions?.institution_type ? ` • ${team.institutions.institution_type}` : ''}
                              </p>
                            </div>
                          </div>

                          {/* Team Stats */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-100">
                              <div className="flex items-center gap-1 mb-1">
                                <Users className="h-3 w-3 text-blue-600" />
                                <span className="text-xs font-medium text-blue-800">Players</span>
                              </div>
                              <p className="text-lg font-bold text-blue-900">{team.total_players}</p>
                            </div>
                            <div className="p-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
                              <div className="flex items-center gap-1 mb-1">
                                <Trophy className="h-3 w-3 text-green-600" />
                                <span className="text-xs font-medium text-green-800">Batsmen</span>
                              </div>
                              <p className="text-lg font-bold text-green-900">{team.total_batsmen}</p>
                            </div>
                            <div className="p-2 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
                              <div className="flex items-center gap-1 mb-1">
                                <Target className="h-3 w-3 text-orange-600" />
                                <span className="text-xs font-medium text-orange-800">Bowlers</span>
                              </div>
                              <p className="text-lg font-bold text-orange-900">{team.total_bowlers}</p>
                            </div>
                            <div className="p-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100">
                              <div className="flex items-center gap-1 mb-1">
                                <UserCheck className="h-3 w-3 text-purple-600" />
                                <span className="text-xs font-medium text-purple-800">All-rounders</span>
                              </div>
                              <p className="text-lg font-bold text-purple-900">{team.total_all_rounders}</p>
                            </div>
                          </div>

                          {/* Captain Info */}
                          {team.captain_name && (
                            <div className="p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-100 mb-4">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                                  <Star className="h-3 w-3 text-white" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-yellow-800">Captain</p>
                                  <p className="text-sm font-bold text-yellow-900">{team.captain_name}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Top Performers */}
                          {team.players && team.players.length > 0 && (
                            <div className="mb-4">
                              <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" />
                                Top Performers
                              </h4>
                              <div className="space-y-1">
                                {team.players
                                  .sort((a, b) => (b.total_runs + b.total_wickets * 20) - (a.total_runs + a.total_wickets * 20))
                                  .slice(0, 3)
                                  .map((player, idx) => (
                                    <div key={player.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => navigate(`/players/${player.id}`)}>
                                      <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                          <span className="text-white text-xs font-bold">{idx + 1}</span>
                                        </div>
                                        <span className="text-xs font-medium text-gray-900">{player.name}</span>
                                        {player.is_captain && <Star className="h-2 w-2 text-yellow-500" />}
                                      </div>
                                      <div className="flex items-center gap-2 text-xs text-gray-600">
                                        <span>{player.total_runs}r</span>
                                        <span>{player.total_wickets}w</span>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Action Button */}
                          <Button 
                            onClick={() => navigate(`/teams/${team.id}`)}
                            className="w-full h-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 text-sm"
                          >
                            <Eye className="h-3 w-3 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Teams;

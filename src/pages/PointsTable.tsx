import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { RefreshCw, Trophy, TrendingUp, Award, Target, Zap } from 'lucide-react';

interface Tournament { id: string; name: string }
interface Group { id: string; name: string | null }
interface Standing {
  team_id: string;
  team_name: string;
  points: number;
  net_run_rate: number;
  matches_played: number;
  wins: number;
  losses: number;
  ties: number;
  no_results: number;
}

const PointsTable = () => {
  const [params] = useSearchParams();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([{ id: 'all', name: 'All' }]);
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(false);

  const handleTournamentChange = (val: string) => {
    setSelectedTournament(val && val !== '' ? val : '');
  };
  const handleGroupChange = (val: string) => {
    setSelectedGroup(val && val !== '' ? val : 'all');
  };

  const refreshStandings = async () => {
    if (!selectedTournament) return;
    
    setLoading(true);
    try {
      // Get all completed matches for this tournament
      const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select(`
          id,
          team1_id,
          team2_id,
          team1_runs,
          team1_overs,
          team2_runs,
          team2_overs,
          winner_team_id,
          status
        `)
        .eq('tournament_id', selectedTournament)
        .eq('status', 'completed');

      if (matchesError) {
        console.error('Error fetching matches:', matchesError);
        setStandings([]);
        return;
      }

      console.log('Completed matches found:', matches);
      
      if (!matches || matches.length === 0) {
        console.log('No completed matches found for tournament:', selectedTournament);
        setStandings([]);
        return;
      }

      // Get all teams in this tournament
      const { data: teams, error: teamsError } = await supabase
        .from('teams')
        .select('id, team_name')
        .in('id', [
          ...matches.map(m => m.team1_id),
          ...matches.map(m => m.team2_id)
        ]);

      if (teamsError) {
        console.error('Error fetching teams:', teamsError);
        setStandings([]);
        return;
      }

      // Calculate standings for each team
      const teamStats = new Map();
      
      // Initialize all teams
      teams.forEach(team => {
        teamStats.set(team.id, {
          team_id: team.id,
          team_name: team.team_name,
          matches_played: 0,
          wins: 0,
          losses: 0,
          ties: 0,
          no_results: 0,
          points: 0,
          runs_scored: 0,
          overs_faced: 0,
          runs_conceded: 0,
          overs_bowled: 0
        });
      });

      // Process each match
      matches.forEach(match => {
        const team1Stats = teamStats.get(match.team1_id);
        const team2Stats = teamStats.get(match.team2_id);

        if (team1Stats && team2Stats) {
          // Update matches played
          team1Stats.matches_played++;
          team2Stats.matches_played++;

          // Update runs and overs
          team1Stats.runs_scored += match.team1_runs || 0;
          team1Stats.overs_faced += match.team1_overs || 0;
          team1Stats.runs_conceded += match.team2_runs || 0;
          team1Stats.overs_bowled += match.team2_overs || 0;

          team2Stats.runs_scored += match.team2_runs || 0;
          team2Stats.overs_faced += match.team2_overs || 0;
          team2Stats.runs_conceded += match.team1_runs || 0;
          team2Stats.overs_bowled += match.team1_overs || 0;

          // Update wins/losses/ties
          if (match.winner_team_id) {
            if (match.winner_team_id === match.team1_id) {
              team1Stats.wins++;
              team2Stats.losses++;
              team1Stats.points += 2;
            } else if (match.winner_team_id === match.team2_id) {
              team2Stats.wins++;
              team1Stats.losses++;
              team2Stats.points += 2;
            }
          } else {
            // Tie
            team1Stats.ties++;
            team2Stats.ties++;
            team1Stats.points += 1;
            team2Stats.points += 1;
          }
        }
      });

      // Calculate Net Run Rate and create standings array
      const standings = Array.from(teamStats.values()).map(team => {
        const nrr = team.overs_faced > 0 && team.overs_bowled > 0 
          ? ((team.runs_scored / team.overs_faced) - (team.runs_conceded / team.overs_bowled))
          : 0;
        
        return {
          ...team,
          net_run_rate: Math.round(nrr * 1000) / 1000 // Round to 3 decimal places
        };
      });

      // Sort by points, then by Net Run Rate
      standings.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return b.net_run_rate - a.net_run_rate;
      });

      console.log('Final standings calculated:', standings);
      setStandings(standings);
    } catch (error) {
      console.error('Error calculating standings:', error);
      setStandings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('tournaments').select('id, name').order('created_at', { ascending: false });
      setTournaments(data || []);
    })();
  }, []);

  useEffect(() => {
    const tid = params.get('tournamentId');
    if (tid) setSelectedTournament(tid);
  }, [params]);

  useEffect(() => {
    (async () => {
      if (!selectedTournament) { setGroups([{ id: '', name: 'All' }]); setStandings([]); return; }
      const { data: groupData } = await supabase
        .from('tournament_groups')
        .select('id, name')
        .eq('tournament_id', selectedTournament)
        .order('sort_order');
      setGroups([{ id: 'all', name: 'All' }, ...(groupData || [])]);
    })();
  }, [selectedTournament]);

  useEffect(() => {
    refreshStandings();
  }, [selectedTournament, selectedGroup]);

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <Trophy className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      Points Table
                    </h1>
                    <p className="text-gray-600 text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Auto-ranked by points, then Net Run Rate
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={refreshStandings} 
                  disabled={loading || !selectedTournament}
                  className="h-12 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <RefreshCw className={`h-5 w-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
          </div>

          {/* Filters Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-600/5 to-blue-600/5 rounded-2xl blur-xl"></div>
            <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-xl rounded-2xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-600 via-blue-600 to-purple-600"></div>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {!params.get('tournamentId') && (
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Target className="h-4 w-4 text-blue-600" />
                        Tournament
                      </label>
                      <Select value={selectedTournament || undefined} onValueChange={handleTournamentChange}>
                        <SelectTrigger className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 transition-all duration-200">
                          <SelectValue placeholder="Select tournament" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-200 shadow-xl">
                          {tournaments.map(t => (
                            <SelectItem key={t.id} value={t.id} className="rounded-lg">
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Award className="h-4 w-4 text-purple-600" />
                      Group
                    </label>
                    <Select value={selectedGroup || 'all'} onValueChange={handleGroupChange}>
                      <SelectTrigger className="h-12 rounded-xl border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-200">
                        <SelectValue placeholder="All groups" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-200 shadow-xl">
                        {groups.filter(g => !!g.id && g.id !== '').map(g => (
                          <SelectItem key={g.id} value={g.id} className="rounded-lg">
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Points Table Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/5 to-orange-600/5 rounded-3xl blur-2xl"></div>
            <Card className="relative bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600"></div>
              <CardHeader className="p-8 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      Tournament Standings
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-base">
                      Current team rankings and performance metrics
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="overflow-hidden rounded-2xl border border-gray-200">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">#</TableHead>
                        <TableHead className="h-16 font-bold text-gray-800 text-lg">Team</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">P</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">W</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">L</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">T</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">NR</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">Pts</TableHead>
                        <TableHead className="h-16 text-center font-bold text-gray-800 text-lg">NRR</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {standings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-16">
                            <div className="flex flex-col items-center gap-4">
                              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                <Trophy className="h-8 w-8 text-gray-400" />
                              </div>
                              <div>
                                <p className="text-lg font-semibold text-gray-600">
                                  {selectedTournament ? 'No standings data available' : 'Select a tournament to view standings'}
                                </p>
                                <p className="text-gray-500">
                                  {selectedTournament ? 'Complete some matches to see the points table.' : 'Choose a tournament from the dropdown above.'}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        standings.map((s, idx) => {
                          const isTopThree = idx < 3;
                          const isTopFour = idx < 4;
                          
                          return (
                            <TableRow 
                              key={s.team_id} 
                              className={`group hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 ${
                                isTopThree ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400' : 
                                isTopFour ? 'bg-gradient-to-r from-gray-50 to-blue-50' : ''
                              }`}
                            >
                              <TableCell className="text-center py-6">
                                <div className="flex items-center justify-center gap-2">
                                  <span className={`text-2xl font-bold ${
                                    idx === 0 ? 'text-yellow-600' : 
                                    idx === 1 ? 'text-gray-500' : 
                                    idx === 2 ? 'text-orange-600' : 'text-gray-600'
                                  }`}>
                                    {idx + 1}
                                  </span>
                                  {isTopThree && (
                                    <Trophy className={`h-5 w-5 ${
                                      idx === 0 ? 'text-yellow-500' : 
                                      idx === 1 ? 'text-gray-400' : 'text-orange-500'
                                    }`} />
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="py-6">
                                <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                                    idx === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                                    idx === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                                    idx === 2 ? 'bg-gradient-to-r from-orange-400 to-red-500' :
                                    'bg-gradient-to-r from-blue-500 to-purple-600'
                                  }`}>
                                    {s.team_name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-gray-900 text-lg">{s.team_name}</p>
                                    {isTopFour && (
                                      <Badge className={`text-xs ${
                                        idx === 0 ? 'bg-yellow-100 text-yellow-800' :
                                        idx === 1 ? 'bg-gray-100 text-gray-800' :
                                        idx === 2 ? 'bg-orange-100 text-orange-800' :
                                        'bg-blue-100 text-blue-800'
                                      }`}>
                                        {idx === 0 ? 'Champion' : idx === 1 ? 'Runner-up' : idx === 2 ? '3rd Place' : 'Qualified'}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className="text-lg font-semibold text-gray-700">{s.matches_played}</span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className="text-lg font-semibold text-green-600">{s.wins}</span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className="text-lg font-semibold text-red-600">{s.losses}</span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className="text-lg font-semibold text-yellow-600">{s.ties}</span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className="text-lg font-semibold text-gray-600">{s.no_results}</span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className={`text-xl font-bold ${
                                  s.points >= 8 ? 'text-green-600' :
                                  s.points >= 6 ? 'text-blue-600' :
                                  s.points >= 4 ? 'text-yellow-600' : 'text-gray-600'
                                }`}>
                                  {s.points}
                                </span>
                              </TableCell>
                              <TableCell className="text-center py-6">
                                <span className={`text-lg font-semibold ${
                                  s.net_run_rate > 0 ? 'text-green-600' : 
                                  s.net_run_rate < 0 ? 'text-red-600' : 'text-gray-600'
                                }`}>
                                  {Number(s.net_run_rate).toFixed(3)}
                                </span>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default PointsTable;



import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { 
  ArrowLeft, 
  Users, 
  Trophy, 
  Target, 
  UserCheck, 
  Calendar,
  Edit,
  Plus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Player {
  id: string;
  name: string;
  role: string;
  age?: number;
  jersey_number?: number;
  photo_url?: string;
  is_captain: boolean;
  matches_played: number;
  total_runs: number;
  total_wickets: number;
}

interface Team {
  id: string;
  team_name: string;
  logo_url?: string;
  captain_id?: string;
  institutions?: {
    institution_name: string;
    institution_type?: string;
  };
}

interface TeamStats {
  matches_played: number;
  wins: number;
  losses: number;
  win_probability: number;
}

const TeamProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [teamStats, setTeamStats] = useState<TeamStats>({
    matches_played: 0,
    wins: 0,
    losses: 0,
    win_probability: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchTeamData();
    }
  }, [id]);

  const fetchTeamData = async () => {
    try {
      // Fetch team details
      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select(`
          *,
          institutions(institution_name, institution_type)
        `)
        .eq('id', id)
        .single();

      if (teamError) throw teamError;
      setTeam(teamData);

      // Fetch players
      const { data: playersData, error: playersError } = await supabase
        .from('players')
        .select('*')
        .eq('team_id', id)
        .order('is_captain', { ascending: false })
        .order('name');

      if (playersError) throw playersError;
      console.log('Players data:', playersData);
      playersData?.forEach(player => {
        console.log(`Player ${player.name} photo_url:`, player.photo_url);
      });
      setPlayers(playersData || []);

      // Fetch team statistics from matches
      await fetchTeamStats();
    } catch (error: any) {
      console.error('Error fetching team data:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to fetch team data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamStats = async () => {
    try {
      // Get all matches where this team participated
      const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select('id, team1_id, team2_id, winner_team_id, status')
        .or(`team1_id.eq.${id},team2_id.eq.${id}`)
        .eq('status', 'completed');

      if (matchesError) throw matchesError;

      const matches_played = matches?.length || 0;
      const wins = matches?.filter(match => match.winner_team_id === id).length || 0;
      const losses = matches_played - wins;
      const win_probability = matches_played > 0 ? (wins / matches_played) * 100 : 0;

      setTeamStats({
        matches_played,
        wins,
        losses,
        win_probability: Math.round(win_probability * 100) / 100
      });

      console.log('Team stats:', { matches_played, wins, losses, win_probability });
    } catch (error) {
      console.error('Error fetching team stats:', error);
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

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'batsman':
        return 'bg-orange-100 text-orange-800';
      case 'bowler':
        return 'bg-red-100 text-red-800';
      case 'all-rounder':
        return 'bg-purple-100 text-purple-800';
      case 'wicketkeeper':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-6">
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!team) {
    return (
      <AdminLayout>
        <div className="p-6">
          <Card>
            <CardContent className="text-center p-8">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Team not found</h3>
              <Button onClick={() => navigate('/teams')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Teams
              </Button>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  const captain = players.find(p => p.is_captain);
  const totalBatsmen = players.filter(p => p.role?.toLowerCase() === 'batsman').length;
  const totalBowlers = players.filter(p => p.role?.toLowerCase() === 'bowler').length;
  const totalAllRounders = players.filter(p => p.role?.toLowerCase() === 'all-rounder').length;

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/teams')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Teams
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{team.team_name}</h1>
            <p className="text-muted-foreground">
              {team.institutions?.institution_name || 'No institution'}
            </p>
          </div>
        </div>

        {/* Team Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-primary/10 rounded-lg flex items-center justify-center">
                  {team.logo_url ? (
                    <img 
                      src={team.logo_url} 
                      alt={team.team_name}
                      className="w-16 h-16 object-contain"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.src = '/Crickfo (2).png';
                      }}
                    />
                  ) : (
                    <Users className="h-10 w-10 text-primary" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-2xl">{team.team_name}</CardTitle>
                  <CardDescription className="text-lg">
                    {team.institutions?.institution_name || 'No institution'}
                    {team.institutions?.institution_type ? ` • ${team.institutions.institution_type}` : ''}
                  </CardDescription>
                  {captain && (
                    <div className="flex items-center gap-2 mt-2">
                      <Trophy className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-muted-foreground">
                        Captain: <span className="font-medium">{captain.name}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {/* Edit button removed as requested */}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{players.length}</div>
                <div className="text-sm text-muted-foreground">Players</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{totalBatsmen}</div>
                <div className="text-sm text-muted-foreground">Total Batsmen</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{totalBowlers}</div>
                <div className="text-sm text-muted-foreground">Total Bowlers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{totalAllRounders}</div>
                <div className="text-sm text-muted-foreground">Total All-Rounders</div>
              </div>
            </div>
            
            {/* Team Performance Statistics */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4 text-center">Team Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{teamStats.matches_played}</div>
                  <div className="text-sm text-muted-foreground">Matches Played</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{teamStats.wins}</div>
                  <div className="text-sm text-muted-foreground">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{teamStats.losses}</div>
                  <div className="text-sm text-muted-foreground">Losses</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{teamStats.win_probability}%</div>
                  <div className="text-sm text-muted-foreground">Win Probability</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Players Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Players ({players.length})
                </CardTitle>
                <CardDescription>Team roster and player statistics</CardDescription>
              </div>
              <Button 
                onClick={() => navigate(`/players?team_id=${id}`)}
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {players.length === 0 ? (
              <div className="text-center p-8">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No players found</h3>
                <p className="text-muted-foreground mb-4">No players added for this team.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {players.map((player) => (
                  <Card key={player.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/players/${player.id}`)}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage 
                            src={player.photo_url && player.photo_url.trim() !== '' ? player.photo_url : '/Crickfo (2).png'} 
                            alt={player.name}
                            onError={(e) => {
                              const img = e.target as HTMLImageElement;
                              console.log(`Image failed to load for ${player.name}, falling back to default`);
                              img.src = '/Crickfo (2).png';
                            }}
                            onLoad={() => {
                              console.log(`Image loaded successfully for ${player.name}:`, player.photo_url);
                            }}
                          />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {player.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium truncate">{player.name}</h4>
                            {player.is_captain && (
                              <Badge variant="secondary" className="text-xs">
                                <Trophy className="h-3 w-3 mr-1" />
                                Captain
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            {getRoleIcon(player.role)}
                            <Badge className={`text-xs ${getRoleColor(player.role)}`}>
                              {player.role}
                            </Badge>
                            {player.jersey_number && (
                              <span className="text-xs text-muted-foreground">
                                #{player.jersey_number}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                            <div>
                              <div className="font-medium">{player.matches_played}</div>
                              <div>Matches</div>
                            </div>
                            <div>
                              <div className="font-medium">{player.total_runs}</div>
                              <div>Runs</div>
                            </div>
                            <div>
                              <div className="font-medium">{player.total_wickets}</div>
                              <div>Wickets</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default TeamProfile;

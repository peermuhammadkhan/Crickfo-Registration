import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Trophy, Calendar, CheckCircle, Plus, Users, TrendingUp, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Stats {
  totalTournaments: number;
  totalMatches: number;
  completedMatches: number;
  upcomingMatches: number;
  totalTeams: number;
}

interface Tournament {
  id: string;
  name: string;
  status: string;
  start_date: string;
  format: string;
}

interface Match {
  id: string;
  team1: { team_name: string };
  team2: { team_name: string };
  match_date: string;
  match_time: string;
  status: string;
  venue: string;
}

const Dashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalTournaments: 0,
    totalMatches: 0,
    completedMatches: 0,
    upcomingMatches: 0,
    totalTeams: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentTournaments, setRecentTournaments] = useState<Tournament[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
    fetchRecentData();
    
    // Set up real-time subscriptions
    const statsChannel = supabase
      .channel('dashboard-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournaments' }, () => {
        fetchStats();
        fetchRecentData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, () => {
        fetchStats();
        fetchRecentData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(statsChannel);
    };
  }, []);

  const fetchStats = async () => {
    try {
      const [tournamentsResult, matchesResult, completedMatchesResult, upcomingMatchesResult, teamsResult] = await Promise.all([
        supabase.from('tournaments').select('id'),
        supabase.from('matches').select('id'),
        supabase.from('matches').select('id').eq('status', 'completed'),
        supabase.from('matches').select('id').eq('status', 'scheduled'),
        supabase.from('teams').select('id'),
      ]);

      setStats({
        totalTournaments: tournamentsResult.data?.length || 0,
        totalMatches: matchesResult.data?.length || 0,
        completedMatches: completedMatchesResult.data?.length || 0,
        upcomingMatches: upcomingMatchesResult.data?.length || 0,
        totalTeams: teamsResult.data?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentData = async () => {
    try {
      const [tournamentsResult, matchesResult] = await Promise.all([
        supabase
          .from('tournaments')
          .select('id, name, status, start_date, format')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('matches')
          .select(`
            id, match_date, match_time, status, venue,
            team1:teams!matches_team1_id_fkey(team_name),
            team2:teams!matches_team2_id_fkey(team_name)
          `)
          .eq('status', 'scheduled')
          .order('match_date', { ascending: true })
          .limit(3),
      ]);

      setRecentTournaments(tournamentsResult.data || []);
      setUpcomingMatches(matchesResult.data || []);
    } catch (error) {
      console.error('Error fetching recent data:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Tournaments',
      value: stats.totalTournaments,
      icon: Trophy,
      description: 'Tournaments created',
      color: 'text-[hsl(var(--cricket-green))]',
      bg: 'bg-[hsl(var(--cricket-green))]/10',
    },
    {
      title: 'Total Teams',
      value: stats.totalTeams,
      icon: Users,
      description: 'Registered teams',
      color: 'text-[hsl(var(--cricket-blue))]',
      bg: 'bg-[hsl(var(--cricket-blue))]/10',
    },
    {
      title: 'Upcoming Matches',
      value: stats.upcomingMatches,
      icon: Calendar,
      description: 'Scheduled matches',
      color: 'text-[hsl(var(--cricket-orange))]',
      bg: 'bg-[hsl(var(--cricket-orange))]/10',
    },
    {
      title: 'Matches Completed',
      value: stats.completedMatches,
      icon: CheckCircle,
      description: 'Finished matches',
      color: 'text-[hsl(var(--accent))]',
      bg: 'bg-[hsl(var(--accent))]/10',
    },
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      upcoming: 'bg-[hsl(var(--cricket-orange))]/20 text-[hsl(var(--cricket-orange))]',
      ongoing: 'bg-[hsl(var(--cricket-green))]/20 text-[hsl(var(--cricket-green))]',
      completed: 'bg-muted text-muted-foreground',
      scheduled: 'bg-[hsl(var(--cricket-blue))]/20 text-[hsl(var(--cricket-blue))]',
    };
    return variants[status as keyof typeof variants] || variants.upcoming;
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
                    <LayoutDashboard className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      Admin Dashboard
                    </h1>
                    <p className="text-gray-600 text-lg mt-2">
                      Comprehensive overview of your cricket league management system
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>System Online</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Real-time Updates</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Advanced Analytics</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat, index) => (
              <div key={index} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-2xl blur-sm group-hover:blur-none transition-all duration-300"></div>
                <Card className="relative bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] rounded-2xl overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 p-6">
                    <CardTitle className="text-sm font-semibold text-gray-600">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-3 rounded-xl ${stat.bg} shadow-lg`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-0">
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      {loading ? (
                        <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                      ) : (
                        stat.value
                      )}
                    </div>
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {/* Recent Data Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Tournaments */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
              <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-600 via-blue-600 to-purple-600"></div>
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Trophy className="h-5 w-5 text-white" />
                    </div>
                    Recent Tournaments
                  </CardTitle>
                  <CardDescription className="text-gray-600">Latest tournament activities and updates</CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : recentTournaments.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Trophy className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">No tournaments yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentTournaments.map((tournament) => (
                        <div key={tournament.id} className="group p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{tournament.name}</h4>
                              <p className="text-sm text-gray-600 mt-1">
                                {tournament.format} • {new Date(tournament.start_date).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge className={getStatusBadge(tournament.status)}>
                              {tournament.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Matches */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
              <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
                <CardHeader className="p-6 pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    Upcoming Matches
                  </CardTitle>
                  <CardDescription className="text-gray-600">Next scheduled matches and fixtures</CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : upcomingMatches.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">No upcoming matches</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {upcomingMatches.map((match) => (
                        <div key={match.id} className="group p-4 bg-gradient-to-r from-gray-50 to-purple-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                              {match.team1?.team_name} vs {match.team2?.team_name}
                            </h4>
                            <Badge className={getStatusBadge(match.status)}>
                              {match.status}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm text-gray-600">
                              📅 {new Date(match.match_date).toLocaleDateString()} at {match.match_time}
                            </p>
                            {match.venue && (
                              <p className="text-xs text-gray-500">📍 {match.venue}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
            <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
              <CardHeader className="p-8 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-white text-xl">⚡</span>
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">Quick Actions</CardTitle>
                    <CardDescription className="text-gray-600 text-base">Manage your cricket tournaments and matches efficiently</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Button 
                    onClick={() => navigate('/tournaments/new')}
                    className="h-32 flex flex-col gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    size="lg"
                  >
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Plus className="h-6 w-6" />
                    </div>
                    <span className="text-lg">Create Tournament</span>
                    <span className="text-sm opacity-90">Start a new competition</span>
                  </Button>
                  <Button 
                    onClick={() => navigate('/matches/new')}
                    className="h-32 flex flex-col gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    size="lg"
                  >
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Calendar className="h-6 w-6" />
                    </div>
                    <span className="text-lg">Schedule Match</span>
                    <span className="text-sm opacity-90">Add new fixtures</span>
                  </Button>
                  <Button 
                    onClick={() => navigate('/matches')}
                    className="h-32 flex flex-col gap-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    size="lg"
                  >
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <span className="text-lg">View Matches</span>
                    <span className="text-sm opacity-90">Browse all fixtures</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
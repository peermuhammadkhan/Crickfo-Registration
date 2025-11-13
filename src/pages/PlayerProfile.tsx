import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Trophy, Target, Users, RefreshCw, TrendingUp, BarChart3, Star, Award, Zap } from 'lucide-react';

interface PlayerRow {
  id: string;
  name: string;
  role: string;
  team_id: string;
  jersey_number: number | null;
  photo_url: string | null;
  matches_played: number | null;
  total_runs: number | null;
  total_wickets: number | null;
  teams?: { team_name: string } | null;
}

const PlayerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState<PlayerRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchPlayer();
  }, [id]);

  const roleIcon = (role?: string) => {
    switch ((role || '').toLowerCase()) {
      case 'batsman':
        return <Trophy className="h-4 w-4 text-orange-500" />;
      case 'bowler':
        return <Target className="h-4 w-4 text-red-500" />;
      default:
        return <Users className="h-4 w-4 text-purple-500" />;
    }
  };

  const updatePlayerPhoto = async () => {
    if (!player) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('players')
        .update({ photo_url: '/Crickfo (2).png' })
        .eq('id', player.id);

      if (error) throw error;

      // Refresh player data
      await fetchPlayer();
      console.log('Player photo updated successfully');
    } catch (error) {
      console.error('Error updating player photo:', error);
    } finally {
      setUpdating(false);
    }
  };

  const fetchPlayer = async () => {
    if (!id) return;
    
    const { data, error } = await supabase
      .from('players')
      .select('*, teams:teams(team_name)')
      .eq('id', id)
      .single();
    if (!error) {
      console.log('Player data:', data);
      console.log('Player photo_url:', data.photo_url);
      setPlayer(data as any);
    } else {
      console.error('Error fetching player:', error);
    }
    setLoading(false);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Hero Header Section */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 rounded-3xl blur-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"></div>
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl">
              <div className="flex items-center gap-6 mb-6">
                <Button 
                  variant="ghost" 
                  onClick={() => navigate(-1)}
                  className="hover:bg-gray-100 rounded-xl transition-all duration-200"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Back
                </Button>
                <div className="flex-1">
                  <h1 className="text-4xl font-black bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                    Player Profile
                  </h1>
                  <p className="text-gray-600 text-lg font-medium">
                    Comprehensive player statistics and performance analysis
                  </p>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center p-12">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                <p className="text-gray-600 font-medium">Loading player data...</p>
              </div>
            </div>
          ) : player ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Player Info Card */}
              <div className="lg:col-span-1">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
                  <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
                    <CardHeader className="p-8 pb-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="relative mb-6">
                          <Avatar className="h-32 w-32 border-4 border-white shadow-2xl">
                            <AvatarImage 
                              src={player.photo_url && player.photo_url.trim() !== '' ? player.photo_url : '/Crickfo (2).png'} 
                              alt={player.name}
                              onError={(e) => {
                                const img = e.target as HTMLImageElement;
                                img.src = '/Crickfo (2).png';
                              }}
                            />
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold text-2xl">
                              {player.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                            <Star className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <CardTitle className="text-2xl font-bold text-gray-900 mb-2">{player.name}</CardTitle>
                        <CardDescription className="text-lg text-gray-600 mb-4">{player.teams?.team_name || 'No Team'}</CardDescription>
                        <div className="flex items-center gap-3 mb-4">
                          {roleIcon(player.role)}
                          <span className="text-sm font-semibold text-gray-700 capitalize">{player.role}</span>
                          {player.jersey_number && (
                            <span className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 rounded-full text-sm font-bold">
                              #{player.jersey_number}
                            </span>
                          )}
                        </div>
                        <Button 
                          onClick={updatePlayerPhoto} 
                          disabled={updating}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          <RefreshCw className={`h-4 w-4 mr-2 ${updating ? 'animate-spin' : ''}`} />
                          {updating ? 'Updating...' : 'Update Photo'}
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="lg:col-span-2 space-y-6">
                {/* Main Stats */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
                  <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
                    <CardHeader className="p-6 pb-4">
                      <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                        <BarChart3 className="h-6 w-6 text-blue-600" />
                        Performance Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-0">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                              <Trophy className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-blue-800">Matches Played</p>
                              <p className="text-xs text-blue-600">Total appearances</p>
                            </div>
                          </div>
                          <p className="text-3xl font-black text-blue-900">{player.matches_played ?? 0}</p>
                        </div>
                        <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                              <Zap className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-green-800">Total Runs</p>
                              <p className="text-xs text-green-600">Batting performance</p>
                            </div>
                          </div>
                          <p className="text-3xl font-black text-green-900">{player.total_runs ?? 0}</p>
                        </div>
                        <div className="p-6 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl border border-orange-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                              <Target className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-orange-800">Total Wickets</p>
                              <p className="text-xs text-orange-600">Bowling performance</p>
                            </div>
                          </div>
                          <p className="text-3xl font-black text-orange-900">{player.total_wickets ?? 0}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Additional Stats */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
                  <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600"></div>
                    <CardHeader className="p-6 pb-4">
                      <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                        <TrendingUp className="h-6 w-6 text-purple-600" />
                        Performance Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-0">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                              <Award className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-purple-800">Batting Average</p>
                              <p className="text-xs text-purple-600">Runs per dismissal</p>
                            </div>
                          </div>
                          <p className="text-2xl font-black text-purple-900">
                            {player.matches_played && player.matches_played > 0 
                              ? ((player.total_runs ?? 0) / player.matches_played).toFixed(2)
                              : '0.00'
                            }
                          </p>
                        </div>
                        <div className="p-6 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center">
                              <Target className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-indigo-800">Bowling Average</p>
                              <p className="text-xs text-indigo-600">Runs per wicket</p>
                            </div>
                          </div>
                          <p className="text-2xl font-black text-indigo-900">
                            {player.total_wickets && player.total_wickets > 0 
                              ? ((player.total_runs ?? 0) / player.total_wickets).toFixed(2)
                              : '0.00'
                            }
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-12">
              <div className="w-24 h-24 bg-gradient-to-r from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-12 w-12 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Player not found</h3>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                The player you're looking for doesn't exist or has been removed.
              </p>
              <Button 
                onClick={() => navigate(-1)}
                className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Go Back
              </Button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default PlayerProfile;



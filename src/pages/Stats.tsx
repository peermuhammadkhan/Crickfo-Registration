import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  Trophy, 
  Target, 
  Zap, 
  Award, 
  TrendingUp, 
  Users, 
  Star,
  Crown,
  Medal,
  Flame
} from 'lucide-react';

interface Tournament { id: string; name: string }

type Leader = { label: string; value: string };

const Stats = () => {
  const [params] = useSearchParams();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<string>('');
  const [leaders, setLeaders] = useState<Record<string, Leader[]>>({});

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
      if (!selectedTournament) { setLeaders({}); return; }
      // For now, derive from matches top_scorer/best_bowler strings
      const { data: matches } = await supabase
        .from('matches')
        .select('top_scorer, best_bowler')
        .eq('tournament_id', selectedTournament)
        .eq('status', 'completed');
      const runsMap: Record<string, number> = {};
      const bowlMap: Record<string, number> = {};
      (matches || []).forEach(m => {
        if (m.top_scorer) {
          const name = String(m.top_scorer).split('(')[0].trim();
          const runs = Number(String(m.top_scorer).match(/(\d+)/)?.[1] || 0);
          runsMap[name] = (runsMap[name] || 0) + runs;
        }
        if (m.best_bowler) {
          const name = String(m.best_bowler).split('(')[0].trim();
          const wkts = Number(String(m.best_bowler).match(/(\d+)[\/-]/)?.[1] || 0);
          bowlMap[name] = (bowlMap[name] || 0) + wkts;
        }
      });
      const topRuns = Object.entries(runsMap).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>({ label: k, value: String(v)}));
      const topWkts = Object.entries(bowlMap).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>({ label: k, value: String(v)}));
      setLeaders({
        'Top Run Scorers': topRuns,
        'Highest Wicket Takers': topWkts,
      });
    })();
  }, [selectedTournament]);

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-100 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                    Tournament Statistics
                  </h1>
                  <p className="text-gray-600 text-lg flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Leaders computed from match results
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tournament Selector */}
            {!params.get('tournamentId') && (
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-2xl blur-xl"></div>
              <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-xl rounded-2xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
                <CardContent className="p-6">
                  <div className="max-w-md">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                      <Target className="h-4 w-4 text-blue-600" />
                      Select Tournament
                    </label>
                <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                      <SelectTrigger className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 transition-all duration-200">
                        <SelectValue placeholder="Choose a tournament" />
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
                  </CardContent>
                </Card>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {Object.entries(leaders).map(([title, list], cardIndex) => {
              const isBatting = title.includes('Run');
              const icon = isBatting ? Target : Users;
              const gradientFrom = isBatting ? 'from-blue-500' : 'from-green-500';
              const gradientTo = isBatting ? 'to-purple-500' : 'to-teal-500';
              const accentColor = isBatting ? 'blue' : 'green';
              
              return (
                <div key={title} className="relative">
                  <div className={`absolute inset-0 bg-gradient-to-r ${gradientFrom}/5 ${gradientTo}/5 rounded-3xl blur-2xl`}></div>
                  <Card className="relative bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradientFrom} ${gradientTo}`}></div>
                    <CardHeader className="p-8 pb-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 bg-gradient-to-r ${gradientFrom} ${gradientTo} rounded-xl flex items-center justify-center shadow-lg`}>
                          {React.createElement(icon, { className: "h-6 w-6 text-white" })}
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold text-gray-900">
                            {title}
                          </CardTitle>
                          <CardDescription className="text-gray-600 text-base">
                            Top performers in this category
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-8 pt-0">
                      {list.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trophy className="h-8 w-8 text-gray-400" />
                          </div>
                          <p className="text-lg font-semibold text-gray-600">No data available</p>
                          <p className="text-gray-500">Complete some matches to see statistics</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {list.map((l, idx) => {
                            const isTopThree = idx < 3;
                            const medalColors = {
                              0: { bg: 'from-yellow-400 to-orange-500', icon: Crown, text: 'text-yellow-600' },
                              1: { bg: 'from-gray-400 to-gray-600', icon: Medal, text: 'text-gray-600' },
                              2: { bg: 'from-orange-400 to-red-500', icon: Award, text: 'text-orange-600' }
                            };
                            
                            return (
                              <div 
                                key={idx} 
                                className={`group flex items-center justify-between p-4 rounded-2xl transition-all duration-200 hover:shadow-lg ${
                                  isTopThree 
                                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200' 
                                    : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                                }`}
                              >
                                <div className="flex items-center gap-4">
                                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                    isTopThree 
                                      ? `bg-gradient-to-r ${medalColors[idx as keyof typeof medalColors]?.bg}` 
                                      : 'bg-gradient-to-r from-blue-500 to-purple-600'
                                  }`}>
                                    {isTopThree ? (
                                      React.createElement(medalColors[idx as keyof typeof medalColors]?.icon || Award, { 
                                        className: "h-6 w-6 text-white" 
                                      })
                                    ) : (
                                      <span className="text-white font-bold text-lg">{idx + 1}</span>
                                    )}
                                  </div>
                                  <div>
                                    <p className="font-bold text-gray-900 text-lg">{l.label}</p>
                                    {isTopThree && (
                                      <Badge className={`text-xs ${
                                        idx === 0 ? 'bg-yellow-100 text-yellow-800' :
                                        idx === 1 ? 'bg-gray-100 text-gray-800' :
                                        'bg-orange-100 text-orange-800'
                                      }`}>
                                        {idx === 0 ? '🏆 Champion' : idx === 1 ? '🥈 Runner-up' : '🥉 3rd Place'}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className={`text-2xl font-bold ${
                                    isTopThree 
                                      ? medalColors[idx as keyof typeof medalColors]?.text 
                                      : 'text-gray-700'
                                  }`}>
                                    {l.value}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {isBatting ? 'runs' : 'wickets'}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>

          {/* Additional Stats Section */}
          {Object.keys(leaders).length > 0 && (
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
              <Card className="relative bg-white/95 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"></div>
                <CardHeader className="p-8 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Flame className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold text-gray-900">
                        Performance Insights
                      </CardTitle>
                      <CardDescription className="text-gray-600 text-base">
                        Key statistics and achievements
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border border-blue-200">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Zap className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg mb-2">Total Players</h3>
                      <p className="text-3xl font-bold text-blue-600">
                        {Object.values(leaders).flat().length}
                      </p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl border border-green-200">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Star className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg mb-2">Categories</h3>
                      <p className="text-3xl font-bold text-green-600">
                        {Object.keys(leaders).length}
                      </p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl border border-orange-200">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg mb-2">Top Performers</h3>
                      <p className="text-3xl font-bold text-orange-600">3</p>
                    </div>
            </div>
          </CardContent>
        </Card>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Stats;



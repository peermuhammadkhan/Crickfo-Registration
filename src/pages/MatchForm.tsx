import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Calendar, Clock, MapPin, Trophy, Users, Target, Zap, Star, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Tournament {
  id: string;
  name: string;
}

interface Team {
  id: string;
  team_name: string;
  institution_id: string;
  institutions: {
    institution_name: string;
  };
}

interface Group {
  id: string;
  name: string;
  stage: string;
}

interface MatchData {
  tournament_id: string;
  team1_id: string;
  team2_id: string;
  match_date: string;
  match_time: string;
  venue: string;
  match_type: string;
  status: string;
  stage?: string;
  group_id?: string;
  match_no?: number | null;
  team1_runs: number;
  team1_wickets: number;
  team1_overs: number;
  team2_runs: number;
  team2_wickets: number;
  team2_overs: number;
  winner_team_id: string;
  margin: string;
  top_scorer: string;
  best_bowler: string;
}

const MatchForm = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeTab, setActiveTab] = useState('details');

  const [formData, setFormData] = useState<MatchData>({
    tournament_id: '',
    team1_id: '',
    team2_id: '',
    match_date: '',
    match_time: '',
    venue: '',
    match_type: 'T20',
    status: 'scheduled',
    stage: 'group',
    group_id: '',
    match_no: null,
    team1_runs: 0,
    team1_wickets: 0,
    team1_overs: 0,
    team2_runs: 0,
    team2_wickets: 0,
    team2_overs: 0,
    winner_team_id: '',
    margin: '',
    top_scorer: '',
    best_bowler: '',
  });

  const [isLive, setIsLive] = useState(false);

  const isEdit = Boolean(id);

  useEffect(() => {
    fetchTournaments();
    fetchTeams();
    if (isEdit) {
      setInitialLoading(true);
      fetchMatch().finally(() => setInitialLoading(false));
    }
  }, [id, isEdit]);

  useEffect(() => {
    const tid = params.get('tournamentId');
    if (tid) {
      setFormData(prev => ({ ...prev, tournament_id: tid }));
    }
  }, [params]);

  useEffect(() => {
    const loadGroups = async () => {
      if (!formData.tournament_id) { setGroups([]); return; }
      const { data, error } = await supabase
        .from('tournament_groups')
        .select('id, name, stage')
        .eq('tournament_id', formData.tournament_id)
        .order('sort_order');
      if (!error) setGroups(data || []);
    };
    loadGroups();
  }, [formData.tournament_id]);

  const fetchTournaments = async () => {
    const { data } = await supabase.from('tournaments').select('id, name');
    setTournaments(data || []);
  };

  const fetchTeams = async () => {
    try {
      const { data, error } = await supabase
        .from('teams')
        .select(`
          id, 
          team_name, 
          institution_id,
          institutions(institution_name)
        `)
        .order('team_name');

      if (error) throw error;
      setTeams(data || []);
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast({
        title: "Error",
        description: "Failed to fetch teams",
        variant: "destructive",
      });
    }
  };

  const fetchMatch = async () => {
    try {
      console.log('Fetching match with ID:', id);
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('id', id)
        .single();

      console.log('Match fetch result:', { data, error });

      if (error) throw error;

      const normalizeDate = (val: any) => {
        if (!val) return '';
        // support Date, ISO string, or YYYY-MM-DD
        try {
          const s = typeof val === 'string' ? val : new Date(val).toISOString();
          return s.slice(0, 10);
        } catch {
          return '';
        }
      };
      const normalizeTime = (val: any) => {
        if (!val) return '';
        const s = String(val);
        // expect HH:MM[:SS]
        const match = s.match(/^(\d{2}:\d{2})/);
        return match ? match[1] : '';
      };

      const formData = {
        tournament_id: data.tournament_id || '',
        team1_id: data.team1_id || '',
        team2_id: data.team2_id || '',
        match_date: normalizeDate(data.match_date),
        match_time: normalizeTime(data.match_time),
        venue: data.venue || '',
        match_type: data.match_type || 'T20',
        status: data.status || 'scheduled',
        stage: data.stage || 'group',
        group_id: data.group_id || '',
        match_no: data.match_no ?? null,
        team1_runs: data.team1_runs || 0,
        team1_wickets: data.team1_wickets || 0,
        team1_overs: data.team1_overs || 0,
        team2_runs: data.team2_runs || 0,
        team2_wickets: data.team2_wickets || 0,
        team2_overs: data.team2_overs || 0,
        winner_team_id: data.winner_team_id || 'no-result',
        margin: data.margin || '',
        top_scorer: data.top_scorer || '',
        best_bowler: data.best_bowler || '',
      };

      console.log('Setting form data:', formData);
      setFormData(formData);

      if (data.status !== 'scheduled') {
        setActiveTab('score');
      }
      setIsLive(data.status === 'live');
    } catch (error) {
      console.error('Error fetching match:', error);
      toast({
        title: "Error",
        description: "Failed to fetch match details",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Basic validation for required fields
      if (!formData.tournament_id) throw new Error('Select a tournament');
      if (!formData.team1_id) throw new Error('Select Team A');
      if (!formData.team2_id) throw new Error('Select Team B');
      if (formData.team1_id === formData.team2_id) throw new Error('Teams must be different');
      if (!formData.match_date) throw new Error('Select a match date');
      if (!formData.match_time) throw new Error('Select a match time');
      if (!formData.venue?.trim()) throw new Error('Enter a venue');

      // Coerce numeric fields to numbers (avoid empty strings)
      const payload = {
        ...formData,
        // Coerce UUIDs: empty string -> null where allowed
        tournament_id: formData.tournament_id || null,
        group_id: formData.group_id || null,
        team1_id: formData.team1_id,
        team2_id: formData.team2_id,
        stage: formData.stage || null,
        match_no: formData.match_no ?? null,
        winner_team_id: formData.winner_team_id === 'no-result' ? null : formData.winner_team_id || null,
        // Numbers
        team1_runs: Number(formData.team1_runs) || 0,
        team1_wickets: Number(formData.team1_wickets) || 0,
        team1_overs: Number(formData.team1_overs) || 0,
        team2_runs: Number(formData.team2_runs) || 0,
        team2_wickets: Number(formData.team2_wickets) || 0,
        team2_overs: Number(formData.team2_overs) || 0,
      };

      if (isEdit) {
        const { error } = await supabase
          .from('matches')
          .update(payload)
          .eq('id', id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Match updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('matches')
          .insert([payload]);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Match scheduled successfully",
        });
      }

      navigate('/matches');
    } catch (error: any) {
      console.error('Error saving match:', error);
      toast({
        title: "Error",
        description: error?.message || `Failed to ${isEdit ? 'update' : 'schedule'} match`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof MatchData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const startLiveMatch = async () => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'live' })
        .eq('id', id);

      if (error) throw error;

      setFormData(prev => ({ ...prev, status: 'live' }));
      setIsLive(true);
      setActiveTab('score');
      if (id) {
        navigate(`/matches/${id}/live`);
      }
      
      toast({
        title: "Success",
        description: "Match is now live!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to start live match",
        variant: "destructive",
      });
    }
  };

  const endMatch = async () => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({
          status: 'completed',
          team1_runs: formData.team1_runs,
          team1_wickets: formData.team1_wickets,
          team1_overs: formData.team1_overs,
          team2_runs: formData.team2_runs,
          team2_wickets: formData.team2_wickets,
          team2_overs: formData.team2_overs,
          winner_team_id: formData.winner_team_id === 'no-result' ? null : formData.winner_team_id || null,
          margin: formData.margin,
          top_scorer: formData.top_scorer,
          best_bowler: formData.best_bowler,
        })
        .eq('id', id);

      if (error) throw error;

      setFormData(prev => ({ ...prev, status: 'completed' }));
      setIsLive(false);
      
      toast({
        title: "Success",
        description: "Match ended successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to end match",
        variant: "destructive",
      });
    }
  };

  const updateLiveScore = async () => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({
          team1_runs: formData.team1_runs,
          team1_wickets: formData.team1_wickets,
          team1_overs: formData.team1_overs,
          team2_runs: formData.team2_runs,
          team2_wickets: formData.team2_wickets,
          team2_overs: formData.team2_overs,
        })
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Live score updated",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update score",
        variant: "destructive",
      });
    }
  };

  if (isEdit && initialLoading) {
    return (
      <AdminLayout>
        <div className="p-6">Loading match...</div>
      </AdminLayout>
    );
  }

  // Debug logging
  console.log('MatchForm render state:', { 
    isEdit, 
    initialLoading, 
    formData: formData ? 'loaded' : 'not loaded',
    tournaments: tournaments.length,
    teams: teams.length 
  });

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
                  onClick={() => navigate('/matches')}
                  className="hover:bg-gray-100 rounded-xl transition-all duration-200"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Back to Matches
                </Button>
                <div className="flex-1">
                  <h1 className="text-4xl font-black bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                    {isEdit ? 'Edit Match' : 'Schedule Match'}
                  </h1>
                  <p className="text-gray-600 text-lg font-medium">
                    {isEdit ? 'Update match details and live scores with precision' : 'Schedule a new match between teams with professional management'}
                  </p>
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
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      {isEdit ? 'Edit Match' : 'Match Details'}
                    </CardTitle>
                    <CardDescription className="text-lg text-gray-600">
                      {isEdit ? 'Update match information and live scores' : 'Fill in the match details below'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-2xl p-1">
                    <TabsTrigger 
                      value="details" 
                      className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-600 font-semibold"
                    >
                      <Trophy className="h-4 w-4 mr-2" />
                      Match Details
                    </TabsTrigger>
                    <TabsTrigger 
                      value="score" 
                      disabled={!isEdit}
                      className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-blue-600 font-semibold disabled:opacity-50"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Live Score & Results
                    </TabsTrigger>
                  </TabsList>

                  {/* Live Match Controls */}
                  {isEdit && formData.status === 'scheduled' && (
                    <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-200 shadow-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Zap className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-blue-900">Ready to start the match?</h3>
                            <p className="text-sm text-blue-700">Click to begin live scoring and real-time updates</p>
                          </div>
                        </div>
                        <Button 
                          onClick={startLiveMatch} 
                          className="h-12 px-8 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        >
                          <Zap className="h-5 w-5 mr-2" />
                          Start Live Match
                        </Button>
                      </div>
                    </div>
                  )}

                  {isLive && (
                    <div className="mt-6 p-6 bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl border border-red-200 shadow-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <div className="w-6 h-6 bg-white rounded-full animate-pulse"></div>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-red-900 flex items-center gap-2">
                              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                              Match is LIVE
                            </h3>
                            <p className="text-sm text-red-700">Real-time scoring and live updates active</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Button 
                            onClick={updateLiveScore} 
                            variant="outline" 
                            className="h-10 px-6 border-blue-300 text-blue-700 hover:bg-blue-50 rounded-xl font-semibold"
                          >
                            <Target className="h-4 w-4 mr-2" />
                            Update Score
                          </Button>
                          <Button 
                            onClick={endMatch} 
                            className="h-10 px-6 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg"
                          >
                            <Trophy className="h-4 w-4 mr-2" />
                            End Match
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <TabsContent value="details" className="space-y-8 mt-8">
                    <form onSubmit={handleSubmit}>
                      {/* Tournament & Match Type Section */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <Label htmlFor="tournament" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Trophy className="h-4 w-4 text-blue-600" />
                            Tournament
                          </Label>
                          <Select 
                            value={formData.tournament_id} 
                            onValueChange={(value) => handleChange('tournament_id', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 focus:border-blue-500 transition-colors">
                              <SelectValue placeholder="Select tournament" />
                            </SelectTrigger>
                            <SelectContent>
                              {tournaments.map((tournament) => (
                                <SelectItem key={tournament.id} value={tournament.id}>
                                  {tournament.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label htmlFor="match_type" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Target className="h-4 w-4 text-purple-600" />
                            Match Type
                          </Label>
                          <Select 
                            value={formData.match_type} 
                            onValueChange={(value) => handleChange('match_type', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-purple-300 focus:border-purple-500 transition-colors">
                              <SelectValue placeholder="Select match type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="T20">T20</SelectItem>
                              <SelectItem value="ODI">ODI</SelectItem>
                              <SelectItem value="Test">Test</SelectItem>
                              <SelectItem value="Custom">Custom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Teams Selection Section */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <Label htmlFor="team1" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Users className="h-4 w-4 text-green-600" />
                            Team A
                          </Label>
                          <Select 
                            value={formData.team1_id} 
                            onValueChange={(value) => handleChange('team1_id', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-green-300 focus:border-green-500 transition-colors">
                              <SelectValue placeholder="Select Team A" />
                            </SelectTrigger>
                            <SelectContent>
                              {teams.filter(team => team.id !== formData.team2_id).map((team) => (
                                <SelectItem key={team.id} value={team.id}>
                                  <div className="flex flex-col">
                                    <span className="font-medium">{team.team_name}</span>
                                    <span className="text-sm text-muted-foreground">
                                      {team.institutions?.institution_name}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label htmlFor="team2" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Users className="h-4 w-4 text-orange-600" />
                            Team B
                          </Label>
                          <Select 
                            value={formData.team2_id} 
                            onValueChange={(value) => handleChange('team2_id', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-orange-300 focus:border-orange-500 transition-colors">
                              <SelectValue placeholder="Select Team B" />
                            </SelectTrigger>
                            <SelectContent>
                              {teams.filter(team => team.id !== formData.team1_id).map((team) => (
                                <SelectItem key={team.id} value={team.id}>
                                  <div className="flex flex-col">
                                    <span className="font-medium">{team.team_name}</span>
                                    <span className="text-sm text-muted-foreground">
                                      {team.institutions?.institution_name}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Date, Time & Status Section */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                          <Label htmlFor="match_date" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-600" />
                            Match Date
                          </Label>
                          <Input
                            id="match_date"
                            type="date"
                            value={formData.match_date}
                            onChange={(e) => handleChange('match_date', e.target.value)}
                            required
                            className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 focus:border-blue-500 transition-colors"
                          />
                        </div>

                        <div className="space-y-3">
                          <Label htmlFor="match_time" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-purple-600" />
                            Match Time
                          </Label>
                          <Input
                            id="match_time"
                            type="time"
                            value={formData.match_time}
                            onChange={(e) => handleChange('match_time', e.target.value)}
                            required
                            className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-purple-300 focus:border-purple-500 transition-colors"
                          />
                        </div>

                        <div className="space-y-3">
                          <Label htmlFor="status" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Star className="h-4 w-4 text-green-600" />
                            Status
                          </Label>
                          <Select 
                            value={formData.status} 
                            onValueChange={(value) => handleChange('status', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-green-300 focus:border-green-500 transition-colors">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="scheduled">Scheduled</SelectItem>
                              <SelectItem value="live">Live</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Stage, Group & Match Number Section */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                          <Label htmlFor="stage" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Trophy className="h-4 w-4 text-yellow-600" />
                            Stage
                          </Label>
                          <Select 
                            value={formData.stage}
                            onValueChange={(value) => handleChange('stage', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-yellow-300 focus:border-yellow-500 transition-colors">
                              <SelectValue placeholder="Select stage" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="group">Group</SelectItem>
                              <SelectItem value="quarterfinal">Quarter-final</SelectItem>
                              <SelectItem value="semifinal">Semi-final</SelectItem>
                              <SelectItem value="final">Final</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor="group_id" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Users className="h-4 w-4 text-indigo-600" />
                            Group
                          </Label>
                          <Select 
                            value={formData.group_id}
                            onValueChange={(value) => handleChange('group_id', value)}
                          >
                            <SelectTrigger className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-indigo-300 focus:border-indigo-500 transition-colors">
                              <SelectValue placeholder="Optional: Select group" />
                            </SelectTrigger>
                            <SelectContent>
                              {groups.map((g) => (
                                <SelectItem key={g.id} value={g.id}>
                                  {g.name} ({g.stage})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor="match_no" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Target className="h-4 w-4 text-red-600" />
                            Match No.
                          </Label>
                          <Input
                            id="match_no"
                            type="number"
                            min={1}
                            value={formData.match_no ?? ''}
                            onChange={(e) => handleChange('match_no', e.target.value ? Number(e.target.value) : null)}
                            placeholder="e.g., 12"
                            className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-red-300 focus:border-red-500 transition-colors"
                          />
                        </div>
                      </div>

                      {/* Venue Section */}
                      <div className="space-y-3">
                        <Label htmlFor="venue" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-pink-600" />
                          Venue
                        </Label>
                        <Input
                          id="venue"
                          value={formData.venue}
                          onChange={(e) => handleChange('venue', e.target.value)}
                          placeholder="Enter match venue"
                          required
                          className="h-12 bg-white border-2 border-gray-200 rounded-xl hover:border-pink-300 focus:border-pink-500 transition-colors"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
                        <Button 
                          type="submit" 
                          disabled={loading}
                          className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        >
                          {loading ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                              Saving...
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Trophy className="h-5 w-5" />
                              {isEdit ? 'Update Match' : 'Schedule Match'}
                            </div>
                          )}
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => navigate('/matches')}
                          className="h-12 px-8 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 rounded-xl font-semibold transition-all duration-200"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="score" className="space-y-6 mt-6">
                    {/* Cricket Scoreboard Design */}
                    <div className="bg-gradient-to-r from-green-800 to-green-900 rounded-lg p-6 text-white">
                      <div className="text-center mb-6">
                        <h3 className="text-2xl font-bold">LIVE SCOREBOARD</h3>
                        <p className="text-green-200">{formData.match_type} Match</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-8">
                        {/* Team 1 Scoreboard */}
                        <div className="bg-white/10 rounded-lg p-4">
                          <div className="text-center mb-4">
                            <h4 className="text-xl font-bold text-yellow-300">
                              {teams.find(t => t.id === formData.team1_id)?.team_name || 'Team A'}
                            </h4>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team1_runs}</div>
                              <div className="text-sm text-green-200">RUNS</div>
                            </div>
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team1_wickets}</div>
                              <div className="text-sm text-green-200">WICKETS</div>
                            </div>
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team1_overs}</div>
                              <div className="text-sm text-green-200">OVERS</div>
                            </div>
                          </div>
                          <div className="mt-4 grid grid-cols-3 gap-2">
                            <div>
                              <Label className="text-green-200 text-xs">Runs</Label>
                              <Input
                                type="number"
                                value={formData.team1_runs}
                                onChange={(e) => handleChange('team1_runs', parseInt(e.target.value) || 0)}
                                min="0"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <Label className="text-green-200 text-xs">Wickets</Label>
                              <Input
                                type="number"
                                value={formData.team1_wickets}
                                onChange={(e) => handleChange('team1_wickets', parseInt(e.target.value) || 0)}
                                min="0"
                                max="10"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <Label className="text-green-200 text-xs">Overs</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={formData.team1_overs}
                                onChange={(e) => handleChange('team1_overs', parseFloat(e.target.value) || 0)}
                                min="0"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0.0"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Team 2 Scoreboard */}
                        <div className="bg-white/10 rounded-lg p-4">
                          <div className="text-center mb-4">
                            <h4 className="text-xl font-bold text-yellow-300">
                              {teams.find(t => t.id === formData.team2_id)?.team_name || 'Team B'}
                            </h4>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team2_runs}</div>
                              <div className="text-sm text-green-200">RUNS</div>
                            </div>
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team2_wickets}</div>
                              <div className="text-sm text-green-200">WICKETS</div>
                            </div>
                            <div className="bg-white/20 rounded p-3">
                              <div className="text-3xl font-bold">{formData.team2_overs}</div>
                              <div className="text-sm text-green-200">OVERS</div>
                            </div>
                          </div>
                          <div className="mt-4 grid grid-cols-3 gap-2">
                            <div>
                              <Label className="text-green-200 text-xs">Runs</Label>
                              <Input
                                type="number"
                                value={formData.team2_runs}
                                onChange={(e) => handleChange('team2_runs', parseInt(e.target.value) || 0)}
                                min="0"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <Label className="text-green-200 text-xs">Wickets</Label>
                              <Input
                                type="number"
                                value={formData.team2_wickets}
                                onChange={(e) => handleChange('team2_wickets', parseInt(e.target.value) || 0)}
                                min="0"
                                max="10"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <Label className="text-green-200 text-xs">Overs</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={formData.team2_overs}
                                onChange={(e) => handleChange('team2_overs', parseFloat(e.target.value) || 0)}
                                min="0"
                                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                                placeholder="0.0"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Match Result */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Match Result</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="winner">Winner</Label>
                            <Select 
                              value={formData.winner_team_id} 
                              onValueChange={(value) => handleChange('winner_team_id', value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select winner" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="no-result">No Result</SelectItem>
                                {[formData.team1_id, formData.team2_id].filter(Boolean).map((teamId) => (
                                  <SelectItem key={teamId} value={teamId}>
                                    {teams.find(t => t.id === teamId)?.team_name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="margin">Margin</Label>
                            <Input
                              id="margin"
                              value={formData.margin}
                              onChange={(e) => handleChange('margin', e.target.value)}
                              placeholder="e.g., 5 wickets, 20 runs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="top_scorer">Top Scorer</Label>
                            <Input
                              id="top_scorer"
                              value={formData.top_scorer}
                              onChange={(e) => handleChange('top_scorer', e.target.value)}
                              placeholder="Player name (runs)"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="best_bowler">Best Bowler</Label>
                            <Input
                              id="best_bowler"
                              value={formData.best_bowler}
                              onChange={(e) => handleChange('best_bowler', e.target.value)}
                              placeholder="Player name (figures)"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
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

export default MatchForm;
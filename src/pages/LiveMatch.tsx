import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Team { id: string; team_name: string; logo_url?: string | null }

export default function LiveMatch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState<any>(null);
  const [team1, setTeam1] = useState<Team | null>(null);
  const [team2, setTeam2] = useState<Team | null>(null);

  const [form, setForm] = useState({
    team1_runs: 0,
    team1_wickets: 0,
    team1_overs: 0,
    team2_runs: 0,
    team2_wickets: 0,
    team2_overs: 0,
  });

  useEffect(() => {
    fetchMatch();
  }, [id]);

  const fetchMatch = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('matches').select('*').eq('id', id).single();
      if (error) throw error;
      setMatch(data);
      setForm({
        team1_runs: data.team1_runs || 0,
        team1_wickets: data.team1_wickets || 0,
        team1_overs: data.team1_overs || 0,
        team2_runs: data.team2_runs || 0,
        team2_wickets: data.team2_wickets || 0,
        team2_overs: data.team2_overs || 0,
      });

      // If match is not live yet, start it
      if (data.status !== 'live') {
        const { error: updateError } = await supabase
          .from('matches')
          .update({ status: 'live' })
          .eq('id', id);
        if (updateError) throw updateError;
        setMatch(prev => ({ ...prev, status: 'live' }));
        toast({ title: 'Match Started', description: 'Match is now live!' });
      }

      const [t1, t2] = await Promise.all([
        supabase.from('teams').select('id, team_name, logo_url').eq('id', data.team1_id).single(),
        supabase.from('teams').select('id, team_name, logo_url').eq('id', data.team2_id).single(),
      ]);
      if (t1.error) throw t1.error;
      if (t2.error) throw t2.error;
      setTeam1(t1.data as Team);
      setTeam2(t2.data as Team);
    } catch (e: any) {
      toast({ title: 'Error', description: e.message || 'Failed to load live match', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const updateScore = async () => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({
          team1_runs: form.team1_runs,
          team1_wickets: form.team1_wickets,
          team1_overs: form.team1_overs,
          team2_runs: form.team2_runs,
          team2_wickets: form.team2_wickets,
          team2_overs: form.team2_overs,
        })
        .eq('id', id);
      if (error) throw error;
      toast({ title: 'Saved', description: 'Score updated' });
      await fetchMatch();
    } catch (e: any) {
      toast({ title: 'Error', description: e.message || 'Failed to update score', variant: 'destructive' });
    }
  };

  const endMatch = async () => {
    try {
      // Determine winner based on runs
      let winner_team_id = null;
      if (form.team1_runs > form.team2_runs) {
        winner_team_id = match.team1_id;
      } else if (form.team2_runs > form.team1_runs) {
        winner_team_id = match.team2_id;
      }
      // If runs are equal, it's a tie (winner_team_id remains null)

      const { error } = await supabase
        .from('matches')
        .update({
          status: 'completed',
          team1_runs: form.team1_runs,
          team1_wickets: form.team1_wickets,
          team1_overs: form.team1_overs,
          team2_runs: form.team2_runs,
          team2_wickets: form.team2_wickets,
          team2_overs: form.team2_overs,
          winner_team_id: winner_team_id,
        })
        .eq('id', id);
      if (error) throw error;

      // Standings will be calculated automatically when viewing the points table

      toast({ title: 'Match Completed', description: 'Match marked as completed and standings updated' });
      navigate('/matches');
    } catch (e: any) {
      toast({ title: 'Error', description: e.message || 'Failed to end match', variant: 'destructive' });
    }
  };

  const ScorePanel = ({ teamKey, team }: { teamKey: 'team1' | 'team2'; team: Team | null }) => {
    const runsKey = teamKey + '_runs' as keyof typeof form;
    const wicketsKey = teamKey + '_wickets' as keyof typeof form;
    const oversKey = teamKey + '_overs' as keyof typeof form;
    const label = team?.team_name || (teamKey === 'team1' ? 'Team A' : 'Team B');

    return (
      <Card className="bg-white/90">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-muted rounded flex items-center justify-center overflow-hidden">
              {team?.logo_url ? (
                <img src={team.logo_url} className="w-10 h-10 object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/Crickfo (2).png'; }} />
              ) : (
                <div className="text-sm font-semibold">{label.substring(0,2).toUpperCase()}</div>
              )}
            </div>
            <CardTitle className="text-xl">{label}</CardTitle>
          </div>
          <CardDescription>Update current score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <Label>Runs</Label>
              <Input type="number" value={form[runsKey] as number} onChange={(e) => setForm({ ...form, [runsKey]: parseInt(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>Wickets</Label>
              <Input type="number" value={form[wicketsKey] as number} onChange={(e) => setForm({ ...form, [wicketsKey]: parseInt(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>Overs</Label>
              <Input type="number" step="0.1" value={form[oversKey] as number} onChange={(e) => setForm({ ...form, [oversKey]: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="text-2xl font-bold">
            {(form[runsKey] as number)}/{(form[wicketsKey] as number)} <span className="text-muted-foreground">({(form[oversKey] as number)})</span>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading || !match) {
    return (
      <AdminLayout>
        <div className="p-6">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/matches')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Matches
          </Button>
          <Badge className="bg-red-600 text-white">LIVE</Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{team1?.team_name || 'Team A'} vs {team2?.team_name || 'Team B'}</CardTitle>
            <CardDescription>
              {match.tournament_id ? `Tournament • #${match.match_no || '-'} • ` : ''}
              {match.venue || 'Venue'} • {new Date(match.match_date).toLocaleDateString()} {match.match_time}
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ScorePanel teamKey="team1" team={team1} />
          <ScorePanel teamKey="team2" team={team2} />
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={updateScore}>Update Score</Button>
          <Button variant="destructive" onClick={endMatch}>End Match</Button>
        </div>
      </div>
    </AdminLayout>
  );
}



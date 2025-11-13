import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Tournament { id: string; name: string }
interface MatchRow {
  id: string;
  match_no: number | null;
  stage: string | null;
  team1_id: string;
  team2_id: string;
  winner_team_id: string | null;
  venue: string | null;
  match_date: string;
  match_time: string;
  team1: { team_name: string } | null;
  team2: { team_name: string } | null;
  winner: { team_name: string } | null;
}

const Brackets = () => {
  const { toast } = useToast();
  const [params] = useSearchParams();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<string>('');
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [loading, setLoading] = useState(false);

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

  const loadMatches = async (tournamentId: string) => {
    const { data, error } = await supabase
      .from('matches')
      .select('id, match_no, stage, team1_id, team2_id, winner_team_id, venue, match_date, match_time, team1:teams!matches_team1_id_fkey(team_name), team2:teams!matches_team2_id_fkey(team_name), winner:teams!matches_winner_team_id_fkey(team_name)')
      .eq('tournament_id', tournamentId)
      .order('match_no', { ascending: true });
    if (!error) setMatches(data || []);
  };

  useEffect(() => {
    if (!selectedTournament) { setMatches([]); return; }
    loadMatches(selectedTournament);
  }, [selectedTournament]);

  const byStage = useMemo(() => {
    const map: Record<string, MatchRow[]> = { group: [], quarterfinal: [], semifinal: [], final: [] };
    matches.forEach(m => {
      const s = (m.stage || 'group') as keyof typeof map;
      if (!map[s]) map[s] = [] as any;
      map[s].push(m);
    });
    return map;
  }, [matches]);

  const inferVenue = () => matches.find(m => !!m.venue)?.venue || 'TBD';
  const inferTime = () => ({ date: new Date().toISOString().slice(0,10), time: '10:00' });

  const pairWinners = (list: MatchRow[]) => {
    const winners = list.map(m => m.winner_team_id).filter(Boolean) as string[];
    const pairs: Array<[string, string]> = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (winners[i+1]) pairs.push([winners[i], winners[i+1]]);
    }
    return pairs;
  };

  const generateNextRound = async (fromStage: 'quarterfinal' | 'semifinal') => {
    if (!selectedTournament) return;
    setLoading(true);
    try {
      const source = fromStage === 'quarterfinal' ? byStage.quarterfinal : byStage.semifinal;
      const nextStage = fromStage === 'quarterfinal' ? 'semifinal' : 'final';
      const pairs = pairWinners(source);
      if (pairs.length === 0) {
        toast({ title: 'No pairs ready', description: `Set winners in ${fromStage} first`, variant: 'destructive' });
        setLoading(false);
        return;
      }
      const { date, time } = inferTime();
      const rows = pairs.map(([a,b], idx) => ({
        tournament_id: selectedTournament,
        team1_id: a,
        team2_id: b,
        stage: nextStage,
        group_id: null,
        match_no: (matches.findLast(m => m.match_no != null)?.match_no || 0) + idx + 1,
        venue: inferVenue(),
        match_date: date,
        match_time: time,
        status: 'scheduled',
        match_type: 'T20',
      }));
      const { error } = await supabase.from('matches').insert(rows as any);
      if (error) throw error;
      await loadMatches(selectedTournament);
      toast({ title: 'Next round generated', description: `Created ${rows.length} ${nextStage} match(es)` });
    } catch (e: any) {
      toast({ title: 'Error', description: e?.message || 'Failed to generate', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Knockout Brackets</CardTitle>
            <CardDescription>Generate and visualize elimination rounds</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!params.get('tournamentId') && (
              <div className="max-w-md">
                <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                  <SelectTrigger><SelectValue placeholder="Select tournament" /></SelectTrigger>
                  <SelectContent>
                    {tournaments.map(t => (<SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedTournament && (
              <div className="space-y-6">
                <div className="flex gap-2">
                  <Button disabled={loading} onClick={() => generateNextRound('quarterfinal')}>Generate Semifinals</Button>
                  <Button disabled={loading} onClick={() => generateNextRound('semifinal')}>Generate Final</Button>
                </div>

                {(['quarterfinal','semifinal','final'] as const).map(stage => (
                  <Card key={stage}>
                    <CardHeader>
                      <CardTitle className="text-base capitalize">{stage}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Team A</TableHead>
                            <TableHead>Team B</TableHead>
                            <TableHead>Winner</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {byStage[stage]?.map(m => (
                            <TableRow key={m.id}>
                              <TableCell>{m.match_no ?? '-'}</TableCell>
                              <TableCell>{m.team1?.team_name}</TableCell>
                              <TableCell>{m.team2?.team_name}</TableCell>
                              <TableCell>{m.winner?.team_name || '-'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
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

export default Brackets;



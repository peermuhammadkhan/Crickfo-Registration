import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Tournament { id: string; name: string }
interface Group { id: string; name: string; stage: string; sort_order: number }
interface Team { id: string; team_name: string }
interface GroupTeamRow { id: string; group_id: string | null; team_id: string; team: Team }

const Groups = () => {
  const { toast } = useToast();
  const [params] = useSearchParams();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<string>('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [groupTeams, setGroupTeams] = useState<GroupTeamRow[]>([]);
  const [newGroup, setNewGroup] = useState({ name: '', stage: 'group', sort_order: 0 });
  const [assign, setAssign] = useState({ team_id: '', group_id: 'none' });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from('tournaments')
          .select('id, name')
          .order('created_at', { ascending: false });
        if (error) throw error;
        setTournaments(data || []);
      } catch (e: any) {
        setErrorMsg(e?.message || 'Failed to load tournaments');
        toast({ title: 'Error', description: e?.message || 'Failed to load tournaments', variant: 'destructive' });
      } finally {
        setPageLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedTournament) { setGroups([]); setGroupTeams([]); return; }
    (async () => {
      try {
        const [gRes, tRes, gtRes] = await Promise.all([
          supabase.from('tournament_groups').select('*').eq('tournament_id', selectedTournament).order('sort_order'),
          supabase.from('teams').select('id, team_name').order('team_name'),
          supabase.from('tournament_group_teams').select('id, group_id, team_id, team:teams(id, team_name)').eq('tournament_id', selectedTournament)
        ]);
        if (gRes.error) throw gRes.error;
        if (tRes.error) throw tRes.error;
        if (gtRes.error) throw gtRes.error;
        setGroups(gRes.data || []);
        setTeams(tRes.data || []);
        setGroupTeams(gtRes.data || []);
      } catch (e: any) {
        setErrorMsg(e?.message || 'Failed to load data');
        toast({ title: 'Error', description: e?.message || 'Failed to load data', variant: 'destructive' });
      }
    })();
  }, [selectedTournament]);

  const teamsNotInTournament = useMemo(() => {
    const inTournament = new Set(groupTeams.map(gt => gt.team_id));
    return teams.filter(t => !inTournament.has(t.id));
  }, [teams, groupTeams]);

  const createGroup = async () => {
    if (!selectedTournament) return;
    if (!newGroup.name.trim()) { toast({ title: 'Error', description: 'Enter group name', variant: 'destructive' }); return; }
    setLoading(true);
    const { error } = await supabase.from('tournament_groups').insert([{ 
      tournament_id: selectedTournament,
      name: newGroup.name.trim(),
      stage: newGroup.stage,
      sort_order: Number(newGroup.sort_order) || 0,
    }]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Group created' });
      const { data } = await supabase.from('tournament_groups').select('*').eq('tournament_id', selectedTournament).order('sort_order');
      setGroups(data || []);
      setNewGroup({ name: '', stage: 'group', sort_order: 0 });
    }
    setLoading(false);
  };

  const addTeamToTournament = async () => {
    if (!selectedTournament || !assign.team_id) return;
    setLoading(true);
    const { error } = await supabase.from('tournament_group_teams').insert([{ 
      tournament_id: selectedTournament,
      team_id: assign.team_id,
      group_id: assign.group_id === 'none' ? null : assign.group_id,
    }]);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Team added' });
      const { data } = await supabase.from('tournament_group_teams').select('id, group_id, team_id, team:teams(id, team_name)').eq('tournament_id', selectedTournament);
      setGroupTeams(data || []);
      setAssign({ team_id: '', group_id: 'none' });
    }
    setLoading(false);
  };

  const updateTeamGroup = async (rowId: string, groupId: string | null | 'none') => {
    const { error } = await supabase.from('tournament_group_teams').update({ group_id: groupId === 'none' ? null : groupId }).eq('id', rowId);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setGroupTeams(prev => prev.map(r => r.id === rowId ? { ...r, group_id: groupId && groupId !== 'none' ? groupId : null } : r));
    }
  };

  const removeTeam = async (rowId: string) => {
    const { error } = await supabase.from('tournament_group_teams').delete().eq('id', rowId);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setGroupTeams(prev => prev.filter(r => r.id !== rowId));
    }
  };

  useEffect(() => {
    const tid = params.get('tournamentId');
    if (tid) setSelectedTournament(tid);
  }, [params]);

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Groups & Teams</CardTitle>
            <CardDescription>Manage groups/stages and assign teams to a tournament</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {pageLoading ? (
              <div className="p-4">Loading...</div>
            ) : null}
            {errorMsg ? (
              <div className="p-4 text-red-600 bg-red-50 rounded border border-red-200">{errorMsg}</div>
            ) : null}
            {!params.get('tournamentId') && (
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Tournament</Label>
                  <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select tournament" />
                    </SelectTrigger>
                    <SelectContent>
                      {tournaments.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {selectedTournament && (
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Create Group</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input value={newGroup.name} onChange={(e) => setNewGroup(v => ({ ...v, name: e.target.value }))} placeholder="Group A" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Stage</Label>
                        <Select value={newGroup.stage} onValueChange={(val) => setNewGroup(v => ({ ...v, stage: val }))}>
                          <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="group">Group</SelectItem>
                            <SelectItem value="quarterfinal">Quarter-final</SelectItem>
                            <SelectItem value="semifinal">Semi-final</SelectItem>
                            <SelectItem value="final">Final</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Sort Order</Label>
                        <Input type="number" value={newGroup.sort_order} onChange={(e) => setNewGroup(v => ({ ...v, sort_order: Number(e.target.value) || 0 }))} />
                      </div>
                    </div>
                    <Button disabled={loading} onClick={createGroup}>Create Group</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Add Team to Tournament</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Team</Label>
                        <Select value={assign.team_id} onValueChange={(val) => setAssign(v => ({ ...v, team_id: val }))}>
                          <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                          <SelectContent>
                            {teamsNotInTournament.map(t => (<SelectItem key={t.id} value={t.id}>{t.team_name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Group (optional)</Label>
                        <Select value={assign.group_id} onValueChange={(val) => setAssign(v => ({ ...v, group_id: val }))}>
                          <SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Group</SelectItem>
                            {groups.map(g => (<SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button disabled={loading || !assign.team_id} onClick={addTeamToTournament}>Add Team</Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {selectedTournament && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Teams in Tournament</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Team</TableHead>
                        <TableHead>Group</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {groupTeams.map(row => (
                        <TableRow key={row.id}>
                          <TableCell>{row.team?.team_name}</TableCell>
                          <TableCell>
                            <Select value={row.group_id || 'none'} onValueChange={(val) => updateTeamGroup(row.id, val)}>
                              <SelectTrigger><SelectValue placeholder="Assign group" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">No Group</SelectItem>
                                {groups.map(g => (<SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="destructive" size="sm" onClick={() => removeTeam(row.id)}>Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default Groups;



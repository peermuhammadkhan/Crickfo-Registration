import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface TournamentRow {
  id: string;
  name: string;
  format: string | null;
  start_date: string;
  end_date: string;
  status: string;
  description: string | null;
  logo_url: string | null;
  overs_per_innings: number | null;
  location: string | null;
  organizer: string | null;
}


const TournamentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<TournamentRow | null>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    (async () => {
      if (!id) {
        console.log('No tournament ID provided');
        return;
      }
      console.log('=== TOURNAMENT LOADING START ===');
      console.log('Loading tournament with ID:', id);
      console.log('Tournament ID type:', typeof id);
      
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', id)
        .single();
        
      if (!error) {
        console.log('✅ Tournament data loaded successfully:', data);
        setData(data as any);
      } else {
        console.error('❌ Error loading tournament:', error);
        console.log('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint
        });
      }
      setLoading(false);
      console.log('=== TOURNAMENT LOADING END ===');
    })();
  }, [id]);


  const statusBadge = (status?: string) => (
    <Badge className={status === 'ongoing' ? 'bg-green-100 text-green-800' : status === 'upcoming' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
      {status}
    </Badge>
  );

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Tournament</h1>
            <p className="text-muted-foreground">Overview and quick actions</p>
          </div>
          <Button variant="outline" onClick={() => navigate('/tournaments')}>Back</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              {data?.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={data.logo_url} alt={data.name} className="h-10 w-10 rounded object-cover" />
              )}
              <span>{data?.name || 'Loading...'}</span>
              {statusBadge(data?.status)}
            </CardTitle>
            <CardDescription>
              {data?.description || ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="p-4">Loading...</div>
            ) : data ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Format</div>
                    <div className="font-medium">{data.format || '-'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Overs/Innings</div>
                    <div className="font-medium">{data.overs_per_innings ?? '-'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Start</div>
                    <div className="font-medium">{new Date(data.start_date).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">End</div>
                    <div className="font-medium">{new Date(data.end_date).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Location</div>
                    <div className="font-medium">{data.location || '-'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Organizer</div>
                    <div className="font-medium">{data.organizer || '-'}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <Button onClick={() => navigate(`/groups?tournamentId=${data.id}`)}>Groups</Button>
                  <Button onClick={() => navigate(`/matches/new?tournamentId=${data.id}`)}>Schedule Match</Button>
                  <Button variant="outline" onClick={() => navigate(`/points?tournamentId=${data.id}`)}>Points</Button>
                  <Button variant="outline" onClick={() => navigate(`/stats?tournamentId=${data.id}`)}>Stats</Button>
                  <Button variant="outline" onClick={() => navigate(`/brackets?tournamentId=${data.id}`)}>Brackets</Button>
                </div>
              </div>
            ) : (
              <div className="p-4">Not found</div>
            )}
          </CardContent>
        </Card>

      </div>
    </AdminLayout>
  );
};

export default TournamentDetails;



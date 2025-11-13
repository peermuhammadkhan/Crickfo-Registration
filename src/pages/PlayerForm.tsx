import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { uploadPlayerImage } from '@/lib/imageUpload';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Upload, User } from 'lucide-react';

interface PlayerData {
  name: string;
  role: string;
  age: number | null;
  jersey_number: number | null;
  photo_url: string | null;
  is_captain: boolean;
  team_id: string;
}

const PlayerForm = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [teams, setTeams] = useState<any[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<PlayerData>({
    name: '',
    role: 'batsman',
    age: null,
    jersey_number: null,
    photo_url: null,
    is_captain: false,
    team_id: '',
  });

  const isEdit = Boolean(id);

  useEffect(() => {
    fetchTeams();
    if (isEdit) {
      setInitialLoading(true);
      fetchPlayer().finally(() => setInitialLoading(false));
    }
    
    // Set team_id from URL parameter if provided
    const teamId = searchParams.get('team_id');
    if (teamId && !isEdit) {
      setFormData(prev => ({ ...prev, team_id: teamId }));
    }
  }, [id, isEdit, searchParams]);

  const fetchTeams = async () => {
    const { data } = await supabase.from('teams').select('id, team_name');
    setTeams(data || []);
  };

  const fetchPlayer = async () => {
    if (!id) return;
    
    const { data, error } = await supabase
      .from('players')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    setFormData(data);
    if (data.photo_url) {
      setImagePreview(data.photo_url);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let photoUrl = formData.photo_url;

      // Upload new image if selected
      if (imageFile) {
        const uploadedUrl = await uploadPlayerImage(imageFile, id || 'new');
        if (uploadedUrl) {
          photoUrl = uploadedUrl;
        }
      }

      const payload = {
        ...formData,
        photo_url: photoUrl,
        age: formData.age || null,
        jersey_number: formData.jersey_number || null,
      };

      if (isEdit) {
        const { error } = await supabase
          .from('players')
          .update(payload)
          .eq('id', id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Player updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('players')
          .insert([payload]);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Player created successfully",
        });
      }

      navigate('/teams');
    } catch (error: any) {
      console.error('Error saving player:', error);
      toast({
        title: "Error",
        description: error?.message || `Failed to ${isEdit ? 'update' : 'create'} player`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof PlayerData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (initialLoading) {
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
            <h1 className="text-3xl font-bold text-foreground">
              {isEdit ? 'Edit Player' : 'Add Player'}
            </h1>
            <p className="text-muted-foreground">
              {isEdit ? 'Update player information' : 'Add a new player to the team'}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Player Information</CardTitle>
            <CardDescription>
              {isEdit ? 'Update player details and statistics' : 'Enter player details'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Profile Image */}
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Avatar className="h-20 w-20">
                    <AvatarImage 
                      src={imagePreview || '/Crickfo (2).png'} 
                      alt={formData.name || 'Player'}
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.src = '/Crickfo (2).png';
                      }}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                      <User className="h-8 w-8" />
                    </AvatarFallback>
                  </Avatar>
                  <Label htmlFor="photo" className="cursor-pointer">
                    <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors">
                      <Upload className="h-4 w-4" />
                      Upload Photo
                    </div>
                  </Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    Upload a profile photo for the player. Supported formats: JPG, PNG, GIF
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Player Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter player name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select value={formData.role} onValueChange={(value) => handleChange('role', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="batsman">Batsman</SelectItem>
                      <SelectItem value="bowler">Bowler</SelectItem>
                      <SelectItem value="all-rounder">All-Rounder</SelectItem>
                      <SelectItem value="wicketkeeper">Wicketkeeper</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="team_id">Team *</Label>
                  <Select value={formData.team_id} onValueChange={(value) => handleChange('team_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map(team => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.team_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jersey_number">Jersey Number</Label>
                  <Input
                    id="jersey_number"
                    type="number"
                    value={formData.jersey_number || ''}
                    onChange={(e) => handleChange('jersey_number', e.target.value ? parseInt(e.target.value) : null)}
                    placeholder="Enter jersey number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age || ''}
                    onChange={(e) => handleChange('age', e.target.value ? parseInt(e.target.value) : null)}
                    placeholder="Enter age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="is_captain">Captain</Label>
                  <Select value={formData.is_captain.toString()} onValueChange={(value) => handleChange('is_captain', value === 'true')}>
                    <SelectTrigger>
                      <SelectValue placeholder="Is captain?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">No</SelectItem>
                      <SelectItem value="true">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (isEdit ? 'Update Player' : 'Add Player')}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/teams')}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default PlayerForm;

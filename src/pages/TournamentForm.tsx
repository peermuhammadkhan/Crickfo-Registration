import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TournamentData {
  name: string;
  format: string;
  start_date: string;
  end_date: string;
  description: string;
  status: string;
  logo_url?: string;
  overs_per_innings?: number | null;
  location?: string;
  organizer?: string;
}

const TournamentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<TournamentData>({
    name: '',
    format: 'T20',
    start_date: '',
    end_date: '',
    description: '',
    status: 'upcoming',
    logo_url: '',
    overs_per_innings: null,
    location: '',
    organizer: '',
  });

  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      fetchTournament();
    }
  }, [id, isEdit]);

  const fetchTournament = async () => {
    try {
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setFormData({
        name: data.name,
        format: data.format,
        start_date: data.start_date,
        end_date: data.end_date,
        description: data.description || '',
        status: data.status,
        logo_url: data.logo_url || '',
        overs_per_innings: data.overs_per_innings ?? null,
        location: data.location || '',
        organizer: data.organizer || '',
      });
    } catch (error) {
      console.error('Error fetching tournament:', error);
      toast({
        title: "Error",
        description: "Failed to fetch tournament details",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Basic client-side validation
      if (!formData.name?.trim()) {
        throw new Error('Missing tournament name');
      }
      if (!formData.start_date) {
        throw new Error('Missing start date');
      }
      if (!formData.end_date) {
        throw new Error('Missing end date');
      }
      if (new Date(formData.end_date) < new Date(formData.start_date)) {
        throw new Error('End date cannot be before start date');
      }

      if (isEdit) {
        const { error } = await supabase
          .from('tournaments')
          .update(formData)
          .eq('id', id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Tournament updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('tournaments')
          .insert([formData]);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Tournament created successfully",
        });
      }

      navigate('/tournaments');
    } catch (error: any) {
      console.error('Error saving tournament:', error);
      toast({
        title: "Error",
        description: error?.message || `Failed to ${isEdit ? 'update' : 'create'} tournament`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof TournamentData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/tournaments')}
                  className="self-start hover:bg-gray-100 rounded-xl transition-all duration-200"
                >
                  <ArrowLeft className="h-5 w-5 mr-2" />
                  Back to Tournaments
                </Button>
                <div className="flex-1">
                  <div className="flex items-center gap-6 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-white text-2xl font-bold">🏆</span>
                    </div>
                    <div>
                      <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                        {isEdit ? 'Edit Tournament' : 'Create Tournament'}
                      </h1>
                      <p className="text-gray-600 text-lg mt-2">
                        {isEdit ? 'Update tournament details and settings' : 'Design and launch a new cricket tournament'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>Professional Management</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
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
          </div>

          {/* Form Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl blur-2xl"></div>
            <Card className="relative bg-white/90 backdrop-blur-sm border-0 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
              <CardHeader className="p-8 pb-6">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-white text-xl">⚙️</span>
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                      {isEdit ? 'Edit Tournament' : 'Tournament Configuration'}
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-base">
                      Configure all the essential details to {isEdit ? 'update' : 'launch'} your tournament
                    </CardDescription>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 text-sm">💡</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Pro Tip</p>
                      <p className="text-sm text-gray-600">Complete all fields for the best tournament experience</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-3">
                    <Label htmlFor="name" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                      Tournament Name
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Enter tournament name"
                      required
                      className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="format" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
                      Format
                    </Label>
                    <Select value={formData.format} onValueChange={(value) => handleChange('format', value)}>
                      <SelectTrigger className="h-12 rounded-xl border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-200">
                        <SelectValue placeholder="Select match format" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-200 shadow-xl">
                        <SelectItem value="T20" className="rounded-lg">T20</SelectItem>
                        <SelectItem value="ODI" className="rounded-lg">ODI</SelectItem>
                        <SelectItem value="Test" className="rounded-lg">Test</SelectItem>
                        <SelectItem value="Tape-ball" className="rounded-lg">Tape-ball</SelectItem>
                        <SelectItem value="Custom" className="rounded-lg">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="start_date" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                        Start Date
                      </Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => handleChange('start_date', e.target.value)}
                        required
                        className="h-12 rounded-xl border-gray-200 focus:border-green-500 focus:ring-green-500/20 transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="end_date" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                        End Date
                      </Label>
                      <Input
                        id="end_date"
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => handleChange('end_date', e.target.value)}
                        required
                        className="h-12 rounded-xl border-gray-200 focus:border-red-500 focus:ring-red-500/20 transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="overs_per_innings" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-600 rounded-full"></span>
                        Overs per Innings
                      </Label>
                      <Input
                        id="overs_per_innings"
                        type="number"
                        min={1}
                        value={formData.overs_per_innings ?? ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, overs_per_innings: e.target.value ? Number(e.target.value) : null }))}
                        placeholder="e.g., 20"
                        className="h-12 rounded-xl border-gray-200 focus:border-orange-500 focus:ring-orange-500/20 transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="logo_url" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-pink-600 rounded-full"></span>
                        Tournament Logo URL
                      </Label>
                      <Input
                        id="logo_url"
                        value={formData.logo_url}
                        onChange={(e) => handleChange('logo_url', e.target.value)}
                        placeholder="https://..."
                        className="h-12 rounded-xl border-gray-200 focus:border-pink-500 focus:ring-pink-500/20 transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="location" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                        Location
                      </Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        placeholder="City / Stadium"
                        className="h-12 rounded-xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="organizer" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-teal-600 rounded-full"></span>
                        Organizer
                      </Label>
                      <Input
                        id="organizer"
                        value={formData.organizer}
                        onChange={(e) => handleChange('organizer', e.target.value)}
                        placeholder="Organizer name"
                        className="h-12 rounded-xl border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="status" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-amber-600 rounded-full"></span>
                      Status
                    </Label>
                    <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                      <SelectTrigger className="h-12 rounded-xl border-gray-200 focus:border-amber-500 focus:ring-amber-500/20 transition-all duration-200">
                        <SelectValue placeholder="Select tournament status" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-gray-200 shadow-xl">
                        <SelectItem value="upcoming" className="rounded-lg">Upcoming</SelectItem>
                        <SelectItem value="ongoing" className="rounded-lg">Ongoing</SelectItem>
                        <SelectItem value="completed" className="rounded-lg">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-cyan-600 rounded-full"></span>
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Enter tournament description and rules"
                      rows={4}
                      className="rounded-xl border-gray-200 focus:border-cyan-500 focus:ring-cyan-500/20 transition-all duration-200 resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <Button 
                      type="submit" 
                      disabled={loading}
                      className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex-1 sm:flex-none"
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Saving...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>{isEdit ? 'Update Tournament' : 'Create Tournament'}</span>
                          <span className="text-lg">✨</span>
                        </div>
                      )}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => navigate('/tournaments')}
                      className="h-12 px-8 border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold rounded-xl transition-all duration-200 flex-1 sm:flex-none"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TournamentForm;
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Calendar, Users, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <img src="/Crickfo (2).png" alt="Crickfo" className="h-16 w-16 mx-auto mb-6 object-contain" />
          <h1 className="text-5xl font-bold text-foreground mb-4">
            Crickfo Admin
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Manage tournaments, schedule matches, and track live scores for your cricket league.
          </p>
          <Button size="lg" onClick={() => navigate('/login')}>
            Access Admin Panel
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <Trophy className="h-12 w-12 mx-auto mb-4 text-blue-600" />
              <CardTitle>Tournament Management</CardTitle>
              <CardDescription>
                Create and manage tournaments with different formats
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Calendar className="h-12 w-12 mx-auto mb-4 text-green-600" />
              <CardTitle>Match Scheduling</CardTitle>
              <CardDescription>
                Schedule matches between teams and manage fixtures
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="h-12 w-12 mx-auto mb-4 text-purple-600" />
              <CardTitle>Live Scoring</CardTitle>
              <CardDescription>
                Update live scores and enter match results
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;

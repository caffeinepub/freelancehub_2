import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserRole, useGetAllProjects, useGetCallerUserProfile } from '../hooks/useQueries';
import { Link, useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Briefcase, DollarSign, TrendingUp, Award } from 'lucide-react';
import { useEffect } from 'react';

export default function FreelancerDashboard() {
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetUserRole();
  const { data: projects = [], isLoading } = useGetAllProjects();
  const { data: profile } = useGetCallerUserProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    } else if (userRole && userRole !== 'freelancer') {
      navigate({ to: '/dashboard/client' });
    }
  }, [identity, userRole, navigate]);

  if (!identity || !userRole) {
    return null;
  }

  const recommendedProjects = profile?.skills
    ? projects.filter(p => 
        p.requiredSkills.some(skill => profile.skills.includes(skill))
      ).slice(0, 5)
    : projects.slice(0, 5);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Freelancer Dashboard</h1>
        <p className="text-muted-foreground">Find projects that match your skills</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Bids</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Projects Won</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0 ICP</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Setup Reminder */}
      {!profile && (
        <Card className="mb-8 border-primary/50 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold mb-1">Complete Your Profile</h3>
                <p className="text-sm text-muted-foreground">
                  Add your skills and portfolio to get better project recommendations
                </p>
              </div>
              <Link to="/profile">
                <Button>Setup Profile</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommended Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recommended Projects</CardTitle>
          <Link to="/projects">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading projects...</div>
          ) : recommendedProjects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No projects available at the moment</p>
              <Link to="/projects">
                <Button>Browse All Projects</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recommendedProjects.map((project) => (
                <Link key={project.id.toString()} to="/projects/$id" params={{ id: project.id.toString() }}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border hover:border-primary/50 transition-colors gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{project.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {project.requiredSkills.slice(0, 3).map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-sm font-medium">
                        {Number(project.budgetRange[0])} - {Number(project.budgetRange[1])} ICP
                      </div>
                      <Badge variant="outline">Open</Badge>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

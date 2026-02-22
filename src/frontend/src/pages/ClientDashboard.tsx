import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserRole, useGetAllProjects, useGetBidsByProject } from '../hooks/useQueries';
import { Link, useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Briefcase, DollarSign, FileText, MessageSquare, Plus } from 'lucide-react';
import { useEffect } from 'react';
import type { Project } from '../backend';

export default function ClientDashboard() {
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetUserRole();
  const { data: projects = [], isLoading } = useGetAllProjects();
  const navigate = useNavigate();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    } else if (userRole && userRole !== 'client') {
      navigate({ to: '/dashboard/freelancer' });
    }
  }, [identity, userRole, navigate]);

  if (!identity || !userRole) {
    return null;
  }

  const myProjects = projects.filter(p => p.owner.toString() === identity.getPrincipal().toString());
  const activeProjects = myProjects.length;
  const totalSpent = 0; // TODO: Calculate from escrow data

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Client Dashboard</h1>
        <p className="text-muted-foreground">Manage your projects and find the perfect freelancers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myProjects.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSpent} ICP</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <Link to="/projects/new">
          <Button size="lg" className="w-full sm:w-auto">
            <Plus className="mr-2 h-5 w-5" />
            Post New Project
          </Button>
        </Link>
      </div>

      {/* Projects List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Projects</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading projects...</div>
          ) : myProjects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">You haven't posted any projects yet</p>
              <Link to="/projects/new">
                <Button>Post Your First Project</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myProjects.map((project) => (
                <ProjectRow key={project.id.toString()} project={project} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const { data: bids = [] } = useGetBidsByProject(project.id);

  return (
    <Link to="/projects/$id" params={{ id: project.id.toString() }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border hover:border-primary/50 transition-colors gap-4">
        <div className="flex-1">
          <h3 className="font-semibold mb-1">{project.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-1">{project.description}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {project.requiredSkills.slice(0, 3).map((skill: string) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            <span className="font-medium">{bids.length}</span>
            <span className="text-muted-foreground ml-1">bids</span>
          </div>
          <Badge variant="outline">Open</Badge>
        </div>
      </div>
    </Link>
  );
}

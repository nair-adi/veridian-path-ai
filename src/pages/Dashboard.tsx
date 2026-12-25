import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, MessageSquare, FileText, TrendingUp, MapPin, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Veridian Path</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/planner">
              <Button variant="ghost">Career Planner</Button>
            </Link>
            <Link to="/chat">
              <Button variant="ghost">AI Advisor</Button>
            </Link>
            <Link to="/resume">
              <Button variant="ghost">Resume Builder</Button>
            </Link>
            <Link to="/course-mapper">
              <Button variant="ghost">Course Mapper</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Welcome to Veridian Path</h2>
          <p className="text-muted-foreground">Continue your journey toward your dream career</p>
        </div>

        <p className="mb-6 rounded-md border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
          The numbers and progress on this page are sample data, to show the design.
        </p>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-accent">
                <GraduationCap className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Courses Mapped</p>
                <p className="text-2xl font-bold text-foreground">12</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Career Paths</p>
                <p className="text-2xl font-bold text-foreground">3</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary/10">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Skills Gained</p>
                <p className="text-2xl font-bold text-foreground">28</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-accent">
                <FileText className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resume Items</p>
                <p className="text-2xl font-bold text-foreground">15</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Career Trajectory */}
          <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Career Trajectory Planner</h3>
                <p className="text-muted-foreground mb-4">
                  Map your courses and projects to real-world job roles with our semester-by-semester roadmap
                </p>
              </div>
            </div>
            <Link to="/planner">
              <Button className="w-full">Explore Your Path</Button>
            </Link>
          </Card>

          {/* AI Advisor */}
          <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-lg bg-secondary text-secondary-foreground">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">AI Career Advisor</h3>
                <p className="text-muted-foreground mb-4">
                  Demo of a career chat with scripted replies
                </p>
              </div>
            </div>
            <Link to="/chat">
              <Button variant="secondary" className="w-full">Start Conversation</Button>
            </Link>
          </Card>

          {/* Resume Builder */}
          <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-lg bg-accent">
                <FileText className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Smart Resume Builder</h3>
                <p className="text-muted-foreground mb-4">
                  Demo of turning coursework into resume points from a fixed template
                </p>
              </div>
            </div>
            <Link to="/resume">
              <Button variant="outline" className="w-full">Build Resume</Button>
            </Link>
          </Card>

          {/* Course Mapper */}
          <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Course Mapper</h3>
                <p className="text-muted-foreground mb-4">
                  Turn any single course + syllabus into a career map with roles, projects, and resume bullets
                </p>
              </div>
            </div>
            <Link to="/course-mapper">
              <Button variant="outline" className="w-full">Map a Course</Button>
            </Link>
          </Card>

          {/* Progress Tracker */}
          <Card className="p-6 shadow-[var(--shadow-card)] bg-[var(--gradient-hero)]">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-lg bg-primary text-primary-foreground">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Your Progress (sample)</h3>
                <p className="text-muted-foreground mb-4">
                  You're 68% complete on your Software Engineering pathway
                </p>
              </div>
            </div>
            <div className="w-full bg-muted rounded-full h-2 mb-4">
              <div className="bg-primary h-2 rounded-full" style={{ width: '68%' }}></div>
            </div>
            <p className="text-sm text-muted-foreground">Keep going! 3 more skills to unlock Senior Engineer level</p>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

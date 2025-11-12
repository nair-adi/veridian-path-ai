import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, ArrowRight, GraduationCap, TrendingUp, Users, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-bg.jpg";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Veridian Path</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/dashboard">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="relative container mx-auto px-4 py-24 text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Turn Courses into Careers
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Map your university coursework to real-world job roles with AI-powered career guidance
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/dashboard">
              <Button size="lg" className="shadow-lg">
                Start Your Journey <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-primary mb-2">92%</p>
              <p className="text-muted-foreground">Career Match Rate</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-2">10K+</p>
              <p className="text-muted-foreground">Students Helped</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-2">500+</p>
              <p className="text-muted-foreground">Partner Universities</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-2">85%</p>
              <p className="text-muted-foreground">Placement Success</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4">Everything You Need to Succeed</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools to guide your career journey from classroom to boardroom
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Career Trajectory Planner</h4>
              <p className="text-muted-foreground">
                Semester-by-semester roadmap showing exactly how your courses map to job requirements at top companies
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-secondary/10 w-fit mb-4">
                <GraduationCap className="w-6 h-6 text-secondary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">AI Career Advisor</h4>
              <p className="text-muted-foreground">
                24/7 personalized mentorship for career questions, skill development, and strategic planning
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-accent w-fit mb-4">
                <TrendingUp className="w-6 h-6 text-accent-foreground" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Smart Resume Builder</h4>
              <p className="text-muted-foreground">
                Convert academic experiences into ATS-optimized resume points that recruiters actually search for
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Analytics Dashboard</h4>
              <p className="text-muted-foreground">
                Universities track student engagement, career exploration, and placement outcomes with data-driven insights
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-secondary/10 w-fit mb-4">
                <Users className="w-6 h-6 text-secondary" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Scalable Mentorship</h4>
              <p className="text-muted-foreground">
                Support thousands of students simultaneously with personalized guidance without requiring 1:1 advisor time
              </p>
            </Card>

            <Card className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
              <div className="p-3 rounded-lg bg-accent w-fit mb-4">
                <GraduationCap className="w-6 h-6 text-accent-foreground" />
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-2">Industry Alignment</h4>
              <p className="text-muted-foreground">
                Real-time job market data ensures students learn skills that employers actually need right now
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[var(--gradient-hero)]">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-4xl font-bold text-foreground mb-4">
            Ready to Transform Student Outcomes?
          </h3>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join 500+ universities using Veridian Path to improve graduate employability
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/dashboard">
              <Button size="lg">
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-card">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              <span className="font-semibold text-foreground">Veridian Path</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 Veridian Path. Empowering students to achieve their career dreams.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router-dom";

const CareerPlanner = () => {
  const semesters = [
    {
      id: 1,
      name: "Fall 2024",
      courses: [
        { name: "Data Structures & Algorithms", code: "CS 301", skills: ["Problem Solving", "Algorithm Design", "Time Complexity"] },
        { name: "Database Systems", code: "CS 315", skills: ["SQL", "Database Design", "Query Optimization"] },
        { name: "Web Development", code: "CS 340", skills: ["React", "Node.js", "API Design"] }
      ],
      status: "completed"
    },
    {
      id: 2,
      name: "Spring 2025",
      courses: [
        { name: "Software Engineering", code: "CS 401", skills: ["Agile", "Testing", "CI/CD"] },
        { name: "Machine Learning", code: "CS 450", skills: ["Python", "TensorFlow", "Data Analysis"] },
        { name: "Cloud Computing", code: "CS 425", skills: ["AWS", "Docker", "Microservices"] }
      ],
      status: "in-progress"
    },
    {
      id: 3,
      name: "Fall 2025",
      courses: [
        { name: "Advanced AI", code: "CS 520", skills: ["Deep Learning", "NLP", "Computer Vision"] },
        { name: "Distributed Systems", code: "CS 505", skills: ["Scalability", "Consistency", "Fault Tolerance"] },
        { name: "Capstone Project", code: "CS 499", skills: ["Full-Stack", "Project Management", "Presentation"] }
      ],
      status: "upcoming"
    }
  ];

  const careerPaths = [
    {
      title: "Software Engineer",
      company: "Tesla, Google, Meta",
      matchScore: 92,
      requiredSkills: ["Data Structures", "Algorithm Design", "Problem Solving", "API Design"],
      yourSkills: ["Data Structures", "Algorithm Design", "Problem Solving"]
    },
    {
      title: "Machine Learning Engineer",
      company: "OpenAI, DeepMind, NVIDIA",
      matchScore: 85,
      requiredSkills: ["Python", "Machine Learning", "Data Analysis", "Deep Learning"],
      yourSkills: ["Python", "Machine Learning", "Data Analysis"]
    },
    {
      title: "Cloud Solutions Architect",
      company: "AWS, Microsoft, Oracle",
      matchScore: 78,
      requiredSkills: ["AWS", "Microservices", "Distributed Systems", "Docker"],
      yourSkills: ["AWS", "Docker", "Microservices"]
    }
  ];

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
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Your Career Trajectory</h2>
          <p className="text-muted-foreground">See how your courses map to real-world careers</p>
        </div>

        {/* Career Path Matches */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4">Top Career Matches</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {careerPaths.map((path) => (
              <Card key={path.title} className="p-6 shadow-[var(--shadow-card)] transition-[var(--transition-smooth)] hover:shadow-[var(--shadow-elevated)]">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">{path.title}</h4>
                    <p className="text-sm text-muted-foreground">{path.company}</p>
                  </div>
                  <Badge className="bg-primary text-primary-foreground">{path.matchScore}% Match</Badge>
                </div>
                <div className="mb-4">
                  <p className="text-sm font-medium text-foreground mb-2">Your Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {path.yourSkills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Still Need:</p>
                  <div className="flex flex-wrap gap-2">
                    {path.requiredSkills.filter(s => !path.yourSkills.includes(s)).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        <Circle className="w-3 h-3 mr-1" />
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Semester Timeline */}
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-4">Semester-by-Semester Roadmap</h3>
          <div className="space-y-6">
            {semesters.map((semester, idx) => (
              <div key={semester.id} className="relative">
                {idx !== semesters.length - 1 && (
                  <div className="absolute left-6 top-16 w-0.5 h-full bg-border" />
                )}
                <Card className={`p-6 shadow-[var(--shadow-card)] ${semester.status === 'in-progress' ? 'border-primary border-2' : ''}`}>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-full ${
                      semester.status === 'completed' ? 'bg-primary text-primary-foreground' :
                      semester.status === 'in-progress' ? 'bg-secondary text-secondary-foreground' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {semester.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-xl font-semibold text-foreground">{semester.name}</h4>
                          <Badge variant={semester.status === 'completed' ? 'default' : semester.status === 'in-progress' ? 'secondary' : 'outline'}>
                            {semester.status === 'completed' ? 'Completed' : semester.status === 'in-progress' ? 'In Progress' : 'Upcoming'}
                          </Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {semester.courses.map((course) => (
                          <Card key={course.code} className="p-4 bg-accent/50">
                            <h5 className="font-medium text-foreground mb-1">{course.name}</h5>
                            <p className="text-sm text-muted-foreground mb-3">{course.code}</p>
                            <div className="flex flex-wrap gap-1">
                              {course.skills.map((skill) => (
                                <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                              ))}
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Card className="mt-8 p-8 bg-[var(--gradient-hero)] text-center">
          <h3 className="text-2xl font-bold text-foreground mb-2">Ready to optimize your path?</h3>
          <p className="text-muted-foreground mb-6">Get personalized recommendations from our AI Career Advisor</p>
          <Link to="/chat">
            <Button size="lg">
              Talk to AI Advisor <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </Card>
      </main>
    </div>
  );
};

export default CareerPlanner;

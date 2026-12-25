import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Download, Sparkles, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const ResumeBuilder = () => {
  const [resumeItems, setResumeItems] = useState([
    {
      id: 1,
      course: "Data Structures & Algorithms",
      original: "Learned about different data structures and algorithms",
      optimized: "Designed and implemented 15+ efficient algorithms including sorting, searching, and graph traversal with average 40% performance improvement in time complexity"
    },
    {
      id: 2,
      course: "Web Development",
      original: "Built a web application for the final project",
      optimized: "Developed full-stack web application using React and Node.js, serving 500+ users with 99.9% uptime and implementing RESTful APIs with JWT authentication"
    },
    {
      id: 3,
      course: "Database Systems",
      original: "Worked with databases and SQL",
      optimized: "Architected and optimized PostgreSQL database schema supporting 100K+ records, reducing query time by 60% through indexing and query optimization strategies"
    }
  ]);

  const [newItem, setNewItem] = useState({ course: "", description: "" });

  const handleGenerate = () => {
    if (!newItem.course || !newItem.description) return;
    
    // Simulate AI optimization
    const optimized = `Enhanced ${newItem.description} by implementing industry-standard practices and methodologies, resulting in measurable improvements in performance and scalability`;
    
    setResumeItems([...resumeItems, {
      id: Date.now(),
      course: newItem.course,
      original: newItem.description,
      optimized
    }]);
    
    setNewItem({ course: "", description: "" });
  };

  const handleDelete = (id: number) => {
    setResumeItems(resumeItems.filter(item => item.id !== id));
  };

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
          <h2 className="text-3xl font-bold text-foreground mb-2">Smart Resume Builder</h2>
          <p className="text-muted-foreground">Design demo. The examples are made up and new points come from a fixed template, so check every claim before using one.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <Card className="p-6 shadow-[var(--shadow-card)] sticky top-4">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Add New Experience</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="course">Course Name</Label>
                  <Input
                    id="course"
                    value={newItem.course}
                    onChange={(e) => setNewItem({...newItem, course: e.target.value})}
                    placeholder="e.g., Machine Learning"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Your Description</Label>
                  <Textarea
                    id="description"
                    value={newItem.description}
                    onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                    placeholder="Describe what you learned or built..."
                    rows={4}
                  />
                </div>
                
                <Button onClick={handleGenerate} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Generate Resume Point
                </Button>
              </div>

              <div className="mt-6 p-4 bg-accent rounded-lg">
                <p className="text-sm text-accent-foreground">
                  <strong>💡 Tip:</strong> Include specific technologies, metrics, and outcomes for the best results
                </p>
              </div>
            </Card>
          </div>

          {/* Resume Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-foreground">Your Resume Points ({resumeItems.length})</h3>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export to PDF
              </Button>
            </div>

            {resumeItems.map((item) => (
              <Card key={item.id} className="p-6 shadow-[var(--shadow-card)]">
                <div className="flex items-start justify-between mb-4">
                  <Badge className="bg-primary text-primary-foreground">{item.course}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Original Description</Label>
                    <p className="text-sm text-muted-foreground italic mt-1">{item.original}</p>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <Label className="text-xs font-semibold text-primary">Example Rewrite</Label>
                    </div>
                    <p className="text-foreground">{item.optimized}</p>
                  </div>
                </div>
              </Card>
            ))}

            {resumeItems.length === 0 && (
              <Card className="p-12 text-center shadow-[var(--shadow-card)]">
                <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-foreground mb-2">No resume points yet</h4>
                <p className="text-muted-foreground">Start by adding your first course experience on the left</p>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResumeBuilder;

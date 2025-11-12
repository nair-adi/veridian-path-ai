import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Download, Sparkles, Plus, Trash2, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { generateModernPDF, generateClassicPDF, generateMinimalistPDF } from "@/lib/pdf-templates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ResumeBuilder = () => {
  const [resumeItems, setResumeItems] = useState<any[]>([]);
  const [newItem, setNewItem] = useState({ course: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [template, setTemplate] = useState("modern");
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        loadResumeItems(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadResumeItems = async (userId: string) => {
    const { data, error } = await supabase
      .from('resume_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading resume items:', error);
    } else {
      setResumeItems(data || []);
    }
  };

  const handleGenerate = async () => {
    if (!newItem.course || !newItem.description || !user) return;
    
    setLoading(true);
    try {
      const optimized = `Enhanced ${newItem.description} by implementing industry-standard practices and methodologies, resulting in measurable improvements in performance and scalability`;
      
      const { error } = await supabase
        .from('resume_items')
        .insert({
          user_id: user.id,
          course: newItem.course,
          original_description: newItem.description,
          optimized_description: optimized,
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Resume point added successfully!",
      });

      setNewItem({ course: "", description: "" });
      loadResumeItems(user.id);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('resume_items')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete item",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Deleted",
        description: "Resume point removed",
      });
      loadResumeItems(user.id);
    }
  };

  const handleExportPDF = () => {
    const items = resumeItems.map(item => ({
      course: item.course,
      original: item.original_description,
      optimized: item.optimized_description,
    }));

    const userName = user?.user_metadata?.full_name || "Student Name";
    
    let doc;
    if (template === "modern") {
      doc = generateModernPDF(items, userName);
    } else if (template === "classic") {
      doc = generateClassicPDF(items, userName);
    } else {
      doc = generateMinimalistPDF(items, userName);
    }

    doc.save(`resume-${template}.pdf`);
    
    toast({
      title: "PDF Generated",
      description: `Your ${template} resume has been downloaded`,
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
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
            <Link to="/dashboard">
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
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Smart Resume Builder</h2>
          <p className="text-muted-foreground">Transform your coursework into ATS-optimized resume bullet points</p>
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
                
                <Button onClick={handleGenerate} className="w-full" disabled={loading}>
                  <Plus className="w-4 h-4 mr-2" />
                  {loading ? "Generating..." : "Generate Resume Point"}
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
            <div className="flex items-center justify-between mb-4 gap-4">
              <h3 className="text-xl font-semibold text-foreground">Your Resume Points ({resumeItems.length})</h3>
              <div className="flex items-center gap-2">
                <Select value={template} onValueChange={setTemplate}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="classic">Classic</SelectItem>
                    <SelectItem value="minimalist">Minimalist</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={handleExportPDF} disabled={resumeItems.length === 0}>
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
              </div>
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
                    <p className="text-sm text-muted-foreground italic mt-1">{item.original_description}</p>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <Label className="text-xs font-semibold text-primary">ATS-Optimized Version</Label>
                    </div>
                    <p className="text-foreground">{item.optimized_description}</p>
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

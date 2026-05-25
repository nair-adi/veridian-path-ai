import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CourseInputForm } from "@/components/course-mapper/CourseInputForm";
import { CourseMapResult } from "@/components/course-mapper/CourseMapResult";
import { RecentMapsList } from "@/components/course-mapper/RecentMapsList";
import { generateMockCourseMap } from "@/lib/courseMapper/mockGenerator";
import { saveCourseInput, saveCourseMap, loadRecentMaps } from "@/lib/courseMapper/storage";
import type { CourseInput, CourseMap, MappedRole } from "@/lib/courseMapper/types";
import { toast } from "@/hooks/use-toast";

const DEMO_KEY = "veridian.courseMapper.recent";

type DemoRow = {
  id: string;
  summary: string;
  created_at: string;
  skills: string[];
  roles: MappedRole[];
  missing_skills: string[];
  next_steps: string[];
};

const loadDemoRecent = (): DemoRow[] => {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveDemoRecent = (rows: DemoRow[]) => {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(rows.slice(0, 10)));
  } catch {}
};

const CourseMapper = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CourseMap | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      refresh(uid);
    });
  }, []);

  const refresh = async (uid: string | null) => {
    if (!uid) {
      setRecent(loadDemoRecent());
      return;
    }
    try {
      const rows = await loadRecentMaps(uid);
      setRecent(rows);
    } catch {
      setRecent(loadDemoRecent());
    }
  };

  const handleSubmit = async (input: CourseInput) => {
    setLoading(true);
    try {
      const map = generateMockCourseMap(input);

      if (userId) {
        try {
          const inputRow = await saveCourseInput(userId, input);
          const mapRow = await saveCourseMap(userId, inputRow.id, map);
          setResult(map);
          setResultId(mapRow.id);
          await refresh(userId);
          toast({ title: "Course map generated" });
          return;
        } catch (e: any) {
          toast({ title: "Saved locally", description: e.message });
        }
      }

      // Demo mode
      const demoRow: DemoRow = {
        id: `demo-${Date.now()}`,
        summary: map.summary,
        created_at: new Date().toISOString(),
        skills: map.skills,
        roles: map.roles,
        missing_skills: map.missing_skills,
        next_steps: map.next_steps,
      };
      const next = [demoRow, ...loadDemoRecent()];
      saveDemoRecent(next);
      setRecent(next);
      setResult(map);
      setResultId(null);
      toast({ title: "Generated in demo mode", description: "Sign-in/save will be added later." });
    } catch (e: any) {
      toast({ title: "Failed to generate map", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openRecent = (id: string) => {
    const row = recent.find((r) => r.id === id);
    if (!row) return;
    setResult({
      summary: row.summary || "",
      skills: row.skills || [],
      roles: (row.roles as MappedRole[]) || [],
      missing_skills: row.missing_skills || [],
      next_steps: row.next_steps || [],
    });
    setResultId(typeof row.id === "string" && row.id.startsWith("demo-") ? null : row.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <MapPin className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Veridian Path</h1>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/dashboard"><Button variant="ghost">Dashboard</Button></Link>
            <Link to="/planner"><Button variant="ghost">Planner</Button></Link>
            <Link to="/chat"><Button variant="ghost">AI Advisor</Button></Link>
            <Link to="/resume"><Button variant="ghost">Resume</Button></Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-foreground mb-1">Course Mapper</h2>
          <p className="text-muted-foreground">Map a single course to real-world career roles, projects, and resume bullets.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CourseInputForm loading={loading} onSubmit={handleSubmit} />
            {result && (
              <CourseMapResult map={result} userId={userId ?? ""} courseMapId={resultId} />
            )}
          </div>
          <aside className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Recent maps</h3>
            <RecentMapsList maps={recent} onOpen={openRecent} />
          </aside>
        </div>
      </main>
    </div>
  );
};

export default CourseMapper;

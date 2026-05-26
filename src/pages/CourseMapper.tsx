import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CourseInputForm } from "@/components/course-mapper/CourseInputForm";
import { CourseMapResult } from "@/components/course-mapper/CourseMapResult";
import { RecentMapsList } from "@/components/course-mapper/RecentMapsList";
import { SupabaseStatus, type SaveStatus } from "@/components/course-mapper/SupabaseStatus";
import { generateMockCourseMap } from "@/lib/courseMapper/mockGenerator";
import { saveCourseInput, saveCourseMap, loadRecentMaps, COURSE_MAPPER_SUPABASE_URL } from "@/lib/courseMapper/storage";
import { getDemoUserId } from "@/lib/courseMapper/demoSession";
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
  const [authedUserId, setAuthedUserId] = useState<string | null>(null);
  const [effectiveUserId, setEffectiveUserId] = useState<string>(() => getDemoUserId());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CourseMap | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [connected, setConnected] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [lastError, setLastError] = useState<string | null>(null);
  const supabaseUrl = COURSE_MAPPER_SUPABASE_URL;

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log("[CourseMapper] mounted. Supabase URL:", supabaseUrl);
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      setAuthedUserId(uid);
      const eff = uid ?? getDemoUserId();
      setEffectiveUserId(eff);
      refresh(eff);
    });
  }, []);

  const refresh = async (uid: string) => {
    try {
      const rows = await loadRecentMaps(uid);
      setRecent(rows);
      setConnected(true);
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error("[CourseMapper] loadRecentMaps failed:", e);
      setConnected(false);
      setRecent(loadDemoRecent());
    }
  };

  const handleSubmit = async (input: CourseInput) => {
    setLoading(true);
    try {
      const map = generateMockCourseMap(input);
      // Always show the generated map locally, regardless of save outcome
      setResult(map);

      try {
        const inputRow = await saveCourseInput(effectiveUserId, input);
        const mapRow = await saveCourseMap(effectiveUserId, inputRow.id, map);
        // Only treat as success if both inserts returned rows
        setResultId(mapRow.id);
        setConnected(true);
        setSaveStatus("ok");
        setLastError(null);
        await refresh(effectiveUserId);
        toast({
          title: "Saved to Supabase",
          description: `course_inputs ${inputRow.id.slice(0, 8)}… / course_maps ${mapRow.id.slice(0, 8)}…`,
        });
      } catch (e: any) {
        const msg = e?.message ?? "Unknown Supabase error";
        // eslint-disable-next-line no-console
        console.error("[CourseMapper] Supabase save failed:", e);
        setSaveStatus("error");
        setLastError(msg);
        setResultId(null);
        // Local fallback so the user still sees their recent maps list updated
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
        toast({
          title: "Generated locally, but Supabase save failed.",
          description: msg,
          variant: "destructive",
        });
      }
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
        <div className="mb-6 flex flex-col gap-3">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-1">Course Mapper</h2>
            <p className="text-muted-foreground">Map a single course to real-world career roles, projects, and resume bullets.</p>
          </div>
          <SupabaseStatus connected={connected} saveStatus={saveStatus} authed={!!authedUserId} lastError={lastError} supabaseUrl={supabaseUrl} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CourseInputForm loading={loading} onSubmit={handleSubmit} />
            {result && (
              <CourseMapResult map={result} userId={effectiveUserId} courseMapId={resultId} />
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

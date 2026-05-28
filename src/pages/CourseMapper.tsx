import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CourseInputForm, type CourseJourneyMetadata } from "@/components/course-mapper/CourseInputForm";
import { CourseMapResult } from "@/components/course-mapper/CourseMapResult";
import { RecentMapsList } from "@/components/course-mapper/RecentMapsList";
import { SupabaseStatus, type SaveStatus } from "@/components/course-mapper/SupabaseStatus";
import { generateMockCourseMap } from "@/lib/courseMapper/mockGenerator";
import { saveCourseInput, saveCourseMap, loadRecentMaps, COURSE_MAPPER_SUPABASE_URL } from "@/lib/courseMapper/storage";
import { getDemoUserId } from "@/lib/courseMapper/demoSession";
import { upsertStudentCourse } from "@/lib/studentCourses";
import type { CourseInput, CourseMap, MappedRole } from "@/lib/courseMapper/types";
import { toast } from "@/hooks/use-toast";

const DEMO_KEY = "veridian.courseMapper.recent";
const MAX_VISIBLE_RECENT = 10;

type DemoRow = {
  id: string;
  summary: string;
  created_at: string;
  course_inputs?: CourseInput | null;
  skills: string[];
  roles: MappedRole[];
  missing_skills: string[];
  next_steps: string[];
};

type RecentRow = DemoRow & {
  course_input_id?: string | null;
  course_inputs?: CourseInput | CourseInput[] | null;
};

type SavedCourseIds = {
  courseInputId: string | null;
  courseMapId: string | null;
};

type PendingDuplicate = {
  input: CourseInput;
  journey?: CourseJourneyMetadata | null;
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
    localStorage.setItem(DEMO_KEY, JSON.stringify(rows.slice(0, MAX_VISIBLE_RECENT)));
  } catch {}
};

const normalizeIdentityPart = (value?: string | number | null) =>
  String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const courseIdentityFromInput = (input?: Partial<CourseInput> | null) => {
  if (!input) return null;

  const university = normalizeIdentityPart(input.university);
  const program = normalizeIdentityPart(input.program);
  const courseCode = normalizeIdentityPart(input.course_code);
  const courseName = normalizeIdentityPart(input.course_name);

  if (courseCode) return `${university}|${program}|code:${courseCode}`;
  if (courseName) return `${university}|${program}|name:${courseName}`;
  return null;
};

const courseInputSignature = (input: CourseInput) =>
  JSON.stringify({
    university: normalizeIdentityPart(input.university),
    program: normalizeIdentityPart(input.program),
    year_of_study: Number(input.year_of_study || 1),
    course_code: normalizeIdentityPart(input.course_code),
    course_name: normalizeIdentityPart(input.course_name),
    course_description: normalizeIdentityPart(input.course_description),
    syllabus: normalizeIdentityPart(input.syllabus),
    career_interests: [...(input.career_interests || [])].map(normalizeIdentityPart).filter(Boolean).sort(),
  });

const getRecentInput = (row: RecentRow): CourseInput | null => {
  const embeddedInput = Array.isArray(row.course_inputs) ? row.course_inputs[0] : row.course_inputs;
  if (!embeddedInput) return null;

  return {
    university: embeddedInput.university || "",
    program: embeddedInput.program || "",
    year_of_study: Number(embeddedInput.year_of_study || 1),
    course_code: embeddedInput.course_code || "",
    course_name: embeddedInput.course_name || "",
    course_description: embeddedInput.course_description || "",
    syllabus: embeddedInput.syllabus || "",
    career_interests: Array.isArray(embeddedInput.career_interests) ? embeddedInput.career_interests : [],
  };
};

const dedupeRecentMaps = (rows: RecentRow[]) => {
  const seen = new Set<string>();
  const uniqueRows: RecentRow[] = [];

  rows.forEach((row) => {
    const key = courseIdentityFromInput(getRecentInput(row)) || `map:${row.id}`;
    if (seen.has(key)) return;

    seen.add(key);
    uniqueRows.push(row);
  });

  return uniqueRows.slice(0, MAX_VISIBLE_RECENT);
};

const CourseMapper = () => {
  const [authedUserId, setAuthedUserId] = useState<string | null>(null);
  const [effectiveUserId, setEffectiveUserId] = useState<string>(() => getDemoUserId());
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CourseMap | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [selectedInput, setSelectedInput] = useState<CourseInput | null>(null);
  const [selectedInputSignature, setSelectedInputSignature] = useState<string | null>(null);
  const [currentSavedIds, setCurrentSavedIds] = useState<SavedCourseIds | null>(null);
  const [pendingDuplicate, setPendingDuplicate] = useState<PendingDuplicate | null>(null);
  const [connected, setConnected] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [lastError, setLastError] = useState<string | null>(null);
  const supabaseUrl = COURSE_MAPPER_SUPABASE_URL;

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log("[CourseMapper] mounted. Supabase URL:", supabaseUrl);
    const demoUserId = getDemoUserId();
    setEffectiveUserId(demoUserId);
    refresh(demoUserId);

    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      setAuthedUserId(uid);
      if (uid) {
        setEffectiveUserId(uid);
        refresh(uid);
      }
    });
  }, []);

  const refresh = async (uid: string) => {
    try {
      const rows = await loadRecentMaps(uid);
      const uniqueRows = dedupeRecentMaps(rows as RecentRow[]);
      setRecent(uniqueRows);
      saveDemoRecent(uniqueRows as DemoRow[]);
      setConnected(true);
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error("[CourseMapper] loadRecentMaps failed:", e);
      setConnected(false);
      setRecent(dedupeRecentMaps(loadDemoRecent() as RecentRow[]));
    }
  };

  const attachJourneyToSavedMap = async (
    input: CourseInput,
    journey: CourseJourneyMetadata,
    ids: SavedCourseIds,
  ) => {
    if (!ids.courseInputId || !ids.courseMapId) {
      toast({
        title: "Save a course map first",
        description: "Journey attachment requires a saved course map. Generate and save this map before adding it to your journey.",
      });
      return false;
    }

    try {
      await upsertStudentCourse(effectiveUserId, {
        university: input.university,
        program: input.program,
        catalogue_course_code: journey.catalogue_course_code ?? null,
        course_code: input.course_code || input.course_name,
        course_name: input.course_name,
        academic_year: journey.academic_year ?? null,
        term: journey.term ?? null,
        course_status: journey.course_status,
        course_source: journey.course_source ?? null,
        selected_from_catalogue: journey.selected_from_catalogue ?? false,
        course_input_id: ids.courseInputId,
        latest_course_map_id: ids.courseMapId,
      });
      toast({
        title: "Added to journey",
        description: "This saved course map is now attached to your student journey.",
      });
      return true;
    } catch (e: any) {
      const msg = e?.message ?? "Unknown student journey save error";
      // eslint-disable-next-line no-console
      console.error("[CourseMapper] student_courses upsert failed:", e);
      toast({
        title: "Course map saved, but journey update failed.",
        description: msg,
        variant: "destructive",
      });
      return false;
    }
  };

  const handleSubmit = async (input: CourseInput, journey?: CourseJourneyMetadata | null) => {
    if (selectedInputSignature && courseInputSignature(input) === selectedInputSignature) {
      if (journey) {
        await attachJourneyToSavedMap(input, journey, currentSavedIds ?? { courseInputId: null, courseMapId: null });
        return;
      }

      toast({
        title: "No changes detected",
        description: "Edit the course details to update this map, or click New Course to start fresh.",
      });
      return;
    }

    const incomingKey = courseIdentityFromInput(input);
    const existingCourse = incomingKey
      ? recent.some((row) => courseIdentityFromInput(getRecentInput(row as RecentRow)) === incomingKey)
      : false;

    if (existingCourse) {
      setPendingDuplicate({ input, journey });
      return;
    }

    await generateAndSave(input, journey);
  };

  const generateAndSave = async (input: CourseInput, journey?: CourseJourneyMetadata | null) => {
    setLoading(true);
    try {
      const map = generateMockCourseMap(input);
      // Always show the generated map locally, regardless of save outcome
      setResult(map);
      setSelectedInput(input);

      try {
        const inputRow = await saveCourseInput(effectiveUserId, input);
        const mapRow = await saveCourseMap(effectiveUserId, inputRow.id, map);
        const savedIds = { courseInputId: inputRow.id, courseMapId: mapRow.id };
        // Only treat as success if both inserts returned rows
        setResultId(mapRow.id);
        setCurrentSavedIds(savedIds);
        setConnected(true);
        setSaveStatus("ok");
        setLastError(null);
        setSelectedInputSignature(courseInputSignature(input));
        await refresh(effectiveUserId);
        if (journey) {
          await attachJourneyToSavedMap(input, journey, savedIds);
        }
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
        setCurrentSavedIds(null);
        // Local fallback so the user still sees their recent maps list updated
        const demoRow: DemoRow = {
          id: `demo-${Date.now()}`,
          summary: map.summary,
          created_at: new Date().toISOString(),
          course_inputs: input,
          skills: map.skills,
          roles: map.roles,
          missing_skills: map.missing_skills,
          next_steps: map.next_steps,
        };
        const next = dedupeRecentMaps([demoRow, ...(loadDemoRecent() as RecentRow[])]);
        saveDemoRecent(next);
        setRecent(next);
        setSelectedInputSignature(courseInputSignature(input));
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

  const updateDuplicateCourseMap = () => {
    const pending = pendingDuplicate;
    setPendingDuplicate(null);
    if (pending) {
      void generateAndSave(pending.input, pending.journey);
    }
  };

  const openRecent = (id: string) => {
    const row = recent.find((r) => r.id === id);
    if (!row) return;
    const input = getRecentInput(row as RecentRow);
    if (input) {
      setSelectedInput(input);
      setSelectedInputSignature(courseInputSignature(input));
    }
    setResult({
      summary: row.summary || "",
      skills: row.skills || [],
      roles: (row.roles as MappedRole[]) || [],
      missing_skills: row.missing_skills || [],
      next_steps: row.next_steps || [],
    });
    const courseMapId = typeof row.id === "string" && row.id.startsWith("demo-") ? null : row.id;
    setResultId(courseMapId);
    setCurrentSavedIds({
      courseInputId: row.course_input_id ?? null,
      courseMapId,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startNewCourse = () => {
    setSelectedInput(null);
    setSelectedInputSignature(null);
    setResult(null);
    setResultId(null);
    setCurrentSavedIds(null);
    setSaveStatus("idle");
    setLastError(null);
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
          <div className="lg:col-span-2">
            <CourseInputForm loading={loading} onSubmit={handleSubmit} initialInput={selectedInput} onNewCourse={startNewCourse} />
          </div>
          <aside className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Recent maps</h3>
            <RecentMapsList maps={recent} onOpen={openRecent} />
          </aside>
        </div>

        {result && (
          <section className="mt-8">
            <CourseMapResult map={result} userId={effectiveUserId} courseMapId={resultId} />
          </section>
        )}
      </main>

      <AlertDialog open={!!pendingDuplicate} onOpenChange={(open) => !open && setPendingDuplicate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update existing course map?</AlertDialogTitle>
            <AlertDialogDescription>
              A course map already exists for this course. Generating again may replace the currently shown saved map for this course. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDuplicate(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={updateDuplicateCourseMap}>Update course map</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CourseMapper;

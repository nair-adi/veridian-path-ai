#!/usr/bin/env node

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const requiredFiles = [
  "docs/VERIDIAN_DATA_CONTRACT.md",
  "src/lib/constants/studentJourney.ts",
  "src/lib/studentCourses/storage.ts",
  "supabase/migrations/20260528000000_create_student_courses.sql",
];

const constantsPath = "src/lib/constants/studentJourney.ts";
const migrationPath = "supabase/migrations/20260528000000_create_student_courses.sql";
const studentProfilesMigrationPath = "supabase/migrations/20260601000000_create_student_profiles.sql";
const studentProfilesYearMigrationPath = "supabase/migrations/20260602000000_add_year_of_study_to_student_profiles.sql";
const catalogueDir = "src/lib/catalogue";
const eceCataloguePath = "src/lib/catalogue/ualberta/eceCatalog.ts";
const externalClientPath = "src/integrations/supabase/externalClient.ts";
const careerPlannerPath = "src/pages/CareerPlanner.tsx";
const engineeringSourceRegistryPath = "src/lib/programTemplates/ualberta/engineeringSourceRegistry.ts";
const programTemplateCoursesPath = "src/lib/programTemplates/ualberta/computerEngineeringTemplates.ts";

const expected = {
  terms: ["Fall", "Winter", "Spring", "Summer"],
  statuses: ["Completed", "Current", "Planned", "Exploring"],
  sources: ["Required", "Elective", "Added by student"],
};

const expectedProfileYears = ["First Year", "Second Year", "Third Year", "Fourth Year", "Fifth Year"];

const requiredSourceFields = [
  "source_id",
  "university",
  "faculty",
  "department_or_school",
  "program",
  "variant",
  "source_label",
  "source_url",
  "confidence",
];

const allowedSourceHost = "calendar.ualberta.ca";
const allowedSourceConfidences = new Set(["high", "medium", "low"]);
const expectedCalendarYearsByCatoid = new Map([
  ["56", "2025-2026"],
  ["69", "2026-2027"],
]);
const expectedCurrentEngineeringCatoid = "69";
const expectedCurrentEngineeringSourceCount = 43;

const requiredComputerEngineeringSourceIds = [
  "ualberta-engineering-computer-engineering-traditional-catoid-69-poid-110564",
  "ualberta-engineering-computer-engineering-nanoscale-system-design-option-catoid-69-poid-110565",
  "ualberta-engineering-computer-engineering-coop-catoid-69-poid-110567",
  "ualberta-engineering-computer-engineering-coop-nanoscale-system-design-option-catoid-69-poid-110569",
  "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574",
];
const pilotProgramTemplateCourseIds = new Set([
  "ualberta-computer-engineering-software-coop",
  "ualberta-engineering-qualifying-year",
]);
const pilotProgramTemplateCourseRequirementTypes = new Set(["Required", "Co-op Work Term"]);

const results = {
  pass: 0,
  warn: 0,
  fail: 0,
};

const format = {
  PASS: "\u001b[32mPASS\u001b[0m",
  WARN: "\u001b[33mWARN\u001b[0m",
  FAIL: "\u001b[31mFAIL\u001b[0m",
};

const rel = (filePath) => path.join(root, filePath);

const record = (level, message) => {
  results[level.toLowerCase()] += 1;
  console.log(`${format[level]} ${message}`);
};

const pass = (message) => record("PASS", message);
const warn = (message) => record("WARN", message);
const fail = (message) => record("FAIL", message);

const readText = async (filePath) => readFile(rel(filePath), "utf8");

const exists = async (filePath) => {
  try {
    await stat(rel(filePath));
    return true;
  } catch {
    return false;
  }
};

const extractExportedString = (text, exportName) => {
  const pattern = new RegExp(`export\\s+const\\s+${exportName}\\s*=\\s*["']([^"']+)["']`);
  return text.match(pattern)?.[1] ?? null;
};

const looksPlaceholder = (value) => {
  if (!value) return true;
  return /your-|placeholder|example|localhost|127\.0\.0\.1|<|>|\.\.\./i.test(value);
};

const normalize = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const containsAll = (text, values) => values.every((value) => text.includes(value));

const containsPattern = (text, pattern) => pattern.test(text);

const extractSourceRegistryArray = (text) => {
  const match = text.match(/const\s+ENGINEERING_PROGRAM_SOURCES\s*:\s*ProgramTemplateSource\[\]\s*=\s*\[([\s\S]*?)\];\s*\n\s*const\s+dedupeBySourceId/);
  return match?.[1] ?? "";
};

const extractProgramTemplateCourseArray = (text) => {
  const match = text.match(/const\s+PROGRAM_TEMPLATE_COURSES\s*:\s*ProgramTemplateCourse\[\]\s*=\s*\[([\s\S]*?)\];/);
  return match?.[1] ?? null;
};

const stripStaticComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trim();

const extractObjectField = (objectText, fieldName) => {
  const pattern = new RegExp(`${fieldName}:\\s*(null|"((?:\\\\.|[^"])*)")`);
  const match = objectText.match(pattern);
  if (!match) return undefined;
  if (match[1] === "null") return null;
  return match[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
};

const extractObjectNumberField = (objectText, fieldName) => {
  const pattern = new RegExp(`${fieldName}:\\s*(\\d+)`);
  const match = objectText.match(pattern);
  return match ? Number(match[1]) : undefined;
};

const parseProgramTemplateCourseRows = (text) => {
  const arrayBody = extractProgramTemplateCourseArray(text);
  if (arrayBody === null) return null;

  return [...arrayBody.matchAll(/\{\s*template_id:\s*(?:"[^"]+"|null),[\s\S]*?\n\s*\}/g)].map((match, index) => {
    const objectText = match[0];
    return {
      index,
      template_id: extractObjectField(objectText, "template_id"),
      recommended_year: extractObjectNumberField(objectText, "recommended_year"),
      recommended_term: extractObjectField(objectText, "recommended_term"),
      course_code: extractObjectField(objectText, "course_code"),
      course_name: extractObjectField(objectText, "course_name"),
      requirement_type: extractObjectField(objectText, "requirement_type"),
      notes: extractObjectField(objectText, "notes"),
    };
  });
};

const parseEngineeringSourceRows = (text) => {
  const arrayBody = extractSourceRegistryArray(text);
  if (!arrayBody) return [];

  return [...arrayBody.matchAll(/\{\s*source_id:\s*(?:"[^"]+"|null),[\s\S]*?\n\s*\}/g)].map((match, index) => {
    const objectText = match[0];
    const row = { __index: index + 1 };
    for (const field of [
      ...requiredSourceFields,
      "degree_label",
      "calendar_year",
      "catoid",
      "poid",
      "notes",
    ]) {
      row[field] = extractObjectField(objectText, field);
    }
    return row;
  });
};

const findDuplicates = (values) => {
  const seen = new Set();
  const duplicates = new Set();
  for (const value of values) {
    if (!value) continue;
    if (seen.has(value)) duplicates.add(value);
    else seen.add(value);
  }
  return [...duplicates];
};

const checkRequiredFiles = async () => {
  for (const filePath of requiredFiles) {
    if (await exists(filePath)) {
      pass(`Required file exists: ${filePath}`);
    } else {
      fail(`Required file is missing: ${filePath}`);
    }
  }
};

const checkCanonicalConstants = async () => {
  const constants = await readText(constantsPath).catch(() => "");
  const migration = await readText(migrationPath).catch(() => "");

  if (!constants) {
    fail(`Could not read canonical constants: ${constantsPath}`);
    return;
  }

  if (!migration) {
    fail(`Could not read student_courses migration: ${migrationPath}`);
    return;
  }

  for (const [label, values] of Object.entries(expected)) {
    if (containsAll(constants, values)) {
      pass(`Canonical ${label} are present in studentJourney constants.`);
    } else {
      fail(`Canonical ${label} are missing or changed in ${constantsPath}.`);
    }

    if (containsAll(migration, values)) {
      pass(`Canonical ${label} are present in student_courses migration checks.`);
    } else {
      fail(`Canonical ${label} are missing or changed in ${migrationPath}.`);
    }
  }
};

const checkStudentProfilesMigration = async () => {
  const migration = await readText(studentProfilesMigrationPath).catch(() => "");
  if (!migration) {
    fail(`student_profiles migration is missing or unreadable: ${studentProfilesMigrationPath}`);
    return;
  }

  pass(`student_profiles migration exists: ${studentProfilesMigrationPath}`);

  const checks = [
    {
      label: "creates public.student_profiles",
      ok: migration.includes("CREATE TABLE public.student_profiles"),
    },
    {
      label: "requires unique user_id",
      ok: containsPattern(migration, /user_id\s+uuid\s+NOT\s+NULL\s+UNIQUE/i),
    },
    {
      label: "checks engineering_stage values",
      ok: migration.includes("engineering_stage") && containsAll(migration, ["First Year", "Discipline"]),
    },
    {
      label: "checks canonical term values",
      ok: migration.includes("start_term") && migration.includes("current_term") && containsAll(migration, expected.terms),
    },
    {
      label: "stores active_template_id",
      ok: migration.includes("active_template_id"),
    },
    {
      label: "stores onboarding_completed_at",
      ok: migration.includes("onboarding_completed_at"),
    },
    {
      label: "enables RLS",
      ok: migration.includes("ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY"),
    },
    {
      label: "includes auth-owned policy",
      ok:
        migration.includes('CREATE POLICY "Users can manage own student profile"') &&
        migration.includes("auth.uid() = user_id"),
    },
    {
      label: "includes demo-only public policy",
      ok: migration.includes('CREATE POLICY "DEMO ONLY public access student_profiles"'),
    },
    {
      label: "updates updated_at with trigger",
      ok: migration.includes("update_student_profiles_updated_at"),
    },
  ];

  for (const check of checks) {
    if (check.ok) pass(`student_profiles migration ${check.label}.`);
    else fail(`student_profiles migration does not ${check.label}.`);
  }

  const yearMigration = await readText(studentProfilesYearMigrationPath).catch(() => "");
  if (!yearMigration) {
    fail(`student_profiles year_of_study migration is missing or unreadable: ${studentProfilesYearMigrationPath}`);
    return;
  }

  pass(`student_profiles year_of_study migration exists: ${studentProfilesYearMigrationPath}`);

  const yearChecks = [
    {
      label: "adds year_of_study column",
      ok: containsPattern(yearMigration, /ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+year_of_study\s+text/i),
    },
    {
      label: "checks allowed year_of_study values",
      ok: yearMigration.includes("year_of_study") && containsAll(yearMigration, expectedProfileYears),
    },
    {
      label: "backfills First Year from engineering_stage",
      ok:
        yearMigration.includes("engineering_stage = 'First Year'") &&
        yearMigration.includes("THEN 'First Year'"),
    },
    {
      label: "backfills Discipline as Second Year",
      ok:
        yearMigration.includes("engineering_stage = 'Discipline'") &&
        yearMigration.includes("THEN 'Second Year'"),
    },
    {
      label: "preserves engineering_stage",
      ok:
        yearMigration.includes("engineering_stage") &&
        !containsPattern(yearMigration, /DROP\s+COLUMN\s+(IF\s+EXISTS\s+)?engineering_stage/i) &&
        !containsPattern(yearMigration, /RENAME\s+COLUMN\s+engineering_stage/i),
    },
  ];

  for (const check of yearChecks) {
    if (check.ok) pass(`student_profiles year_of_study migration ${check.label}.`);
    else fail(`student_profiles year_of_study migration does not ${check.label}.`);
  }
};

const checkCatalogueSeed = async () => {
  if (await exists(catalogueDir)) {
    pass(`Catalogue directory exists: ${catalogueDir}`);
  } else {
    fail(`Catalogue directory is missing: ${catalogueDir}`);
    return;
  }

  const seed = await readText(eceCataloguePath).catch(() => "");
  if (!seed) {
    fail(`ECE catalogue seed is missing or unreadable: ${eceCataloguePath}`);
    return;
  }

  pass(`ECE catalogue seed exists: ${eceCataloguePath}`);

  const requiredTokens = ["UALBERTA_ECE_COURSES", "sparseEceCourse", "course_code", "source_url"];
  for (const token of requiredTokens) {
    if (seed.includes(token)) {
      pass(`ECE catalogue seed includes ${token}.`);
    } else {
      fail(`ECE catalogue seed is missing ${token}.`);
    }
  }

  if (seed.includes("course_name: null") || seed.includes("description: null")) {
    warn("ECE catalogue seed contains sparse/null facts; this is expected for unverified catalogue rows.");
  }
};

const checkEngineeringSourceRegistry = async () => {
  const registry = await readText(engineeringSourceRegistryPath).catch(() => "");
  if (!registry) {
    fail(`Engineering source registry is missing or unreadable: ${engineeringSourceRegistryPath}`);
    return;
  }

  pass(`Engineering source registry exists: ${engineeringSourceRegistryPath}`);

  const rows = parseEngineeringSourceRows(registry);
  if (rows.length === 0) {
    fail("Engineering source registry has no parseable source rows.");
    return;
  }

  pass(`Engineering source registry parsed ${rows.length} source row(s).`);

  const sourceIds = rows.map((row) => row.source_id).filter(Boolean);
  const sourceUrls = rows.map((row) => row.source_url).filter(Boolean);
  const duplicateSourceIds = findDuplicates(sourceIds);
  const duplicateSourceUrls = findDuplicates(sourceUrls);
  const sourceIdSet = new Set(sourceIds);

  let missingRequiredFields = 0;
  let invalidHosts = 0;
  let invalidUrls = 0;
  let invalidConfidences = 0;
  let previewMissingParams = 0;
  let contentFallbacks = 0;
  let unexplainedContentFallbacks = 0;
  let catoidYearMismatches = 0;
  let archivedCatoid56Rows = 0;
  let currentEngineeringRows = 0;
  let currentEngineeringRowsMissingPoid = 0;
  let currentEngineeringRowsWithNonCalendarHost = 0;

  for (const row of rows) {
    for (const field of requiredSourceFields) {
      const value = row[field];
      if (typeof value !== "string" || value.trim() === "") {
        missingRequiredFields += 1;
      }
    }

    if (!allowedSourceConfidences.has(row.confidence)) {
      invalidConfidences += 1;
    }

    let parsedUrl = null;
    try {
      parsedUrl = new URL(row.source_url);
      if (parsedUrl.hostname !== allowedSourceHost) {
        invalidHosts += 1;
      }
    } catch {
      invalidUrls += 1;
    }

    if (parsedUrl?.pathname.endsWith("/preview_program.php")) {
      if (!parsedUrl.searchParams.get("catoid") || !parsedUrl.searchParams.get("poid")) {
        previewMissingParams += 1;
      }
    }

    if (parsedUrl?.pathname.endsWith("/content.php")) {
      contentFallbacks += 1;
      const notes = normalize(row.notes);
      if (!/(poid|missing|program-list|program list|fallback)/.test(notes)) {
        unexplainedContentFallbacks += 1;
      }
    }

    const expectedCalendarYear = expectedCalendarYearsByCatoid.get(row.catoid);
    if (expectedCalendarYear && row.calendar_year !== null && row.calendar_year !== expectedCalendarYear) {
      catoidYearMismatches += 1;
    }

    if (row.catoid === "56") {
      archivedCatoid56Rows += 1;
    }

    if (row.catoid === expectedCurrentEngineeringCatoid) {
      currentEngineeringRows += 1;
      if (typeof row.poid !== "string" || row.poid.trim() === "") {
        currentEngineeringRowsMissingPoid += 1;
      }
      if (parsedUrl && parsedUrl.hostname !== allowedSourceHost) {
        currentEngineeringRowsWithNonCalendarHost += 1;
      }
    }
  }

  if (missingRequiredFields > 0) fail(`${missingRequiredFields} required engineering source field value(s) are missing.`);
  else pass("Engineering source registry rows include required fields.");

  if (invalidUrls > 0) fail(`${invalidUrls} engineering source URL(s) could not be parsed.`);
  else pass("Engineering source registry URLs are parseable.");

  if (invalidHosts > 0) fail(`${invalidHosts} engineering source URL(s) use a non-official host.`);
  else pass(`Engineering source registry URLs use ${allowedSourceHost}.`);

  if (invalidConfidences > 0) fail(`${invalidConfidences} engineering source confidence value(s) are invalid.`);
  else pass("Engineering source registry confidence values are valid.");

  if (duplicateSourceIds.length > 0) fail(`Duplicate engineering source_id value(s): ${duplicateSourceIds.join(", ")}`);
  else pass("Engineering source registry has no duplicate source_id values.");

  if (duplicateSourceUrls.length > 0) warn(`Duplicate engineering source_url value(s): ${duplicateSourceUrls.join(", ")}`);
  else pass("Engineering source registry has no duplicate source_url values.");

  if (previewMissingParams > 0) fail(`${previewMissingParams} preview_program.php source URL(s) are missing catoid or poid.`);
  else pass("Engineering preview_program.php URLs include catoid and poid.");

  if (contentFallbacks > 0) {
    warn(`${contentFallbacks} engineering source row(s) use content.php program-list fallback URLs.`);
  } else {
    pass("Engineering source registry has no content.php program-list fallback URLs.");
  }

  if (unexplainedContentFallbacks > 0) warn(`${unexplainedContentFallbacks} content.php fallback row(s) need clearer poid-missing/program-list notes.`);
  else if (contentFallbacks > 0) pass("Engineering content.php fallback rows include explanatory notes.");

  if (catoidYearMismatches > 0) warn(`${catoidYearMismatches} engineering source row(s) have obvious catoid/calendar_year mismatches.`);
  else pass("Engineering source catoid/calendar_year pairs look consistent where calendar_year is set.");

  if (archivedCatoid56Rows > 0) {
    warn(`${archivedCatoid56Rows} engineering source row(s) use archived catoid=56 metadata; keep them clearly source-year scoped.`);
  }

  if (currentEngineeringRows === 0) {
    fail(`Engineering source registry has no current catoid=${expectedCurrentEngineeringCatoid} source rows.`);
  } else {
    pass(`Engineering source registry includes ${currentEngineeringRows} current catoid=${expectedCurrentEngineeringCatoid} source row(s).`);
  }

  if (currentEngineeringRows < expectedCurrentEngineeringSourceCount) {
    warn(`Engineering source registry has ${currentEngineeringRows} current catoid=${expectedCurrentEngineeringCatoid} row(s); expected at least ${expectedCurrentEngineeringSourceCount} from the official Engineering programs index.`);
  } else {
    pass(`Engineering source registry meets current catoid=${expectedCurrentEngineeringCatoid} coverage target (${expectedCurrentEngineeringSourceCount}).`);
  }

  if (currentEngineeringRowsMissingPoid > 0) {
    fail(`${currentEngineeringRowsMissingPoid} current engineering source row(s) are missing poid.`);
  } else {
    pass("Current engineering source rows include poid values.");
  }

  if (currentEngineeringRowsWithNonCalendarHost > 0) {
    fail(`${currentEngineeringRowsWithNonCalendarHost} current engineering source row(s) use a non-Calendar host.`);
  } else {
    pass(`Current engineering source rows use ${allowedSourceHost}.`);
  }

  const missingComputerEngineeringSourceIds = requiredComputerEngineeringSourceIds.filter((sourceId) => !sourceIdSet.has(sourceId));
  if (missingComputerEngineeringSourceIds.length > 0) {
    fail(`Missing required catoid=69 Computer Engineering source ID(s): ${missingComputerEngineeringSourceIds.join(", ")}`);
  } else {
    pass("Required catoid=69 Computer Engineering source IDs are present.");
  }

  const programTemplateSeed = await readText(programTemplateCoursesPath).catch(() => "");
  if (!programTemplateSeed) {
    warn(`Could not read ${programTemplateCoursesPath} to verify ProgramTemplateCourse rows.`);
    return;
  }

  const programTemplateCourses = parseProgramTemplateCourseRows(programTemplateSeed);
  if (programTemplateCourses === null) {
    warn("Could not locate PROGRAM_TEMPLATE_COURSES array for static pilot-course checks.");
    return;
  }

  if (programTemplateCourses.length === 0) {
    warn("PROGRAM_TEMPLATE_COURSES is empty; Software Co-op pilot promotion rows are expected once verified.");
    return;
  }

  const nonPilotRows = programTemplateCourses.filter((row) => !pilotProgramTemplateCourseIds.has(row.template_id));
  if (nonPilotRows.length > 0) {
    fail(`${nonPilotRows.length} ProgramTemplateCourse row(s) use non-pilot template IDs.`);
  } else {
    pass("Program template course rows are scoped to allowed pilot template IDs.");
  }

  const missingCourseFields = programTemplateCourses.flatMap((row) => {
    const missing = [];
    if (typeof row.template_id !== "string" || row.template_id.trim() === "") missing.push("template_id");
    if (!Number.isInteger(row.recommended_year)) missing.push("recommended_year");
    if (typeof row.recommended_term !== "string" || row.recommended_term.trim() === "") missing.push("recommended_term");
    if (typeof row.course_code !== "string" || row.course_code.trim() === "") missing.push("course_code");
    if (typeof row.requirement_type !== "string" || row.requirement_type.trim() === "") missing.push("requirement_type");
    return missing.map((field) => `row ${row.index + 1}: ${field}`);
  });
  if (missingCourseFields.length > 0) {
    fail(`ProgramTemplateCourse row(s) are missing required field(s): ${missingCourseFields.join(", ")}`);
  } else {
    pass("Program template course rows include required fields.");
  }

  const invalidPilotRequirementTypes = programTemplateCourses.filter(
    (row) => !pilotProgramTemplateCourseRequirementTypes.has(row.requirement_type),
  );
  if (invalidPilotRequirementTypes.length > 0) {
    fail(
      `${invalidPilotRequirementTypes.length} ProgramTemplateCourse row(s) use non-pilot requirement types; only Required and Co-op Work Term are allowed.`,
    );
  } else {
    pass("Program template course rows use pilot-allowed requirement types.");
  }

  const rowsWithoutSourceNotes = programTemplateCourses.filter((row) => !/verified safe candidate|source excerpt/i.test(row.notes ?? ""));
  if (rowsWithoutSourceNotes.length > 0) {
    warn(`${rowsWithoutSourceNotes.length} ProgramTemplateCourse row(s) lack source/verification notes.`);
  } else {
    pass("Program template course rows include source/verification notes.");
  }
};

const checkSupabaseConfig = async () => {
  const config = await readText(externalClientPath).catch(() => "");
  if (!config) {
    fail(`External Supabase config is missing or unreadable: ${externalClientPath}`);
    return null;
  }

  const url = extractExportedString(config, "EXTERNAL_SUPABASE_URL");
  const anonKey = extractExportedString(config, "EXTERNAL_SUPABASE_ANON_KEY");

  if (!url) {
    fail("EXTERNAL_SUPABASE_URL export is missing.");
  } else if (looksPlaceholder(url)) {
    warn("EXTERNAL_SUPABASE_URL is present but looks placeholder-like.");
  } else {
    pass("EXTERNAL_SUPABASE_URL is configured.");
  }

  if (!anonKey) {
    fail("EXTERNAL_SUPABASE_ANON_KEY export is missing.");
  } else if (looksPlaceholder(anonKey)) {
    warn("EXTERNAL_SUPABASE_ANON_KEY is present but looks placeholder-like.");
  } else {
    pass(`EXTERNAL_SUPABASE_ANON_KEY is configured (${anonKey.slice(0, 4)}...redacted).`);
  }

  return url && anonKey ? { url, anonKey } : null;
};

const checkLiveSupabase = async (config) => {
  if (!config) {
    warn("Skipping live Supabase checks because URL/key config is incomplete.");
    return;
  }

  const supabase = createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: studentRows, error } = await supabase
    .from("student_courses")
    .select("id,user_id,university,program,course_code,course_name,academic_year,term,course_status,course_source,latest_course_map_id")
    .limit(200);

  if (error) {
    warn(`Live student_courses read check skipped/failed: ${error.message}`);
  } else {
    const rows = studentRows ?? [];
    pass(`Live student_courses read returned ${rows.length} row(s).`);

    const validTerms = new Set(expected.terms);
    const validStatuses = new Set(expected.statuses);
    const validSources = new Set(expected.sources);
    const identityCounts = new Map();
    const linkedMapIds = [];
    let missingCourseCode = 0;
    let invalidEnums = 0;
    let noEvidenceLinked = 0;

    for (const row of rows) {
      if (!String(row.course_code ?? "").trim()) missingCourseCode += 1;
      if (row.term !== null && !validTerms.has(row.term)) invalidEnums += 1;
      if (row.course_status !== null && !validStatuses.has(row.course_status)) invalidEnums += 1;
      if (row.course_source !== null && !validSources.has(row.course_source)) invalidEnums += 1;
      if (!row.latest_course_map_id) {
        noEvidenceLinked += 1;
      } else {
        linkedMapIds.push(row.latest_course_map_id);
      }

      const key = [
        row.user_id,
        normalize(row.university),
        normalize(row.program),
        normalize(row.course_code),
        normalize(row.academic_year),
        normalize(row.term),
      ].join("|");
      identityCounts.set(key, (identityCounts.get(key) ?? 0) + 1);
    }

    const duplicateCount = [...identityCounts.values()].filter((count) => count > 1).length;

    if (missingCourseCode > 0) warn(`${missingCourseCode} student_courses row(s) are missing course_code.`);
    else pass("Live student_courses rows have course_code values.");

    if (invalidEnums > 0) warn(`${invalidEnums} student_courses enum value(s) are outside canonical constants.`);
    else pass("Live student_courses enum values match canonical constants.");

    if (duplicateCount > 0) warn(`${duplicateCount} duplicate student_courses identity group(s) detected.`);
    else pass("No duplicate student_courses identity groups detected in sampled rows.");

    if (noEvidenceLinked > 0) {
      warn(`${noEvidenceLinked} student_courses row(s) have no latest_course_map_id; this is allowed but means no evidence is linked.`);
    } else if (rows.length > 0) {
      pass("Sampled student_courses rows have latest_course_map_id values.");
    }

    const uniqueMapIds = [...new Set(linkedMapIds)];
    if (uniqueMapIds.length > 0) {
      const { data: maps, error: mapError } = await supabase
        .from("course_maps")
        .select("id")
        .in("id", uniqueMapIds);

      if (mapError) {
        warn(`Could not verify linked course_maps: ${mapError.message}`);
      } else {
        const foundMapIds = new Set((maps ?? []).map((map) => map.id));
        const orphanedCount = uniqueMapIds.filter((id) => !foundMapIds.has(id)).length;
        if (orphanedCount > 0) warn(`${orphanedCount} linked latest_course_map_id value(s) were not found in course_maps.`);
        else pass("Linked latest_course_map_id values resolve to course_maps in sampled rows.");
      }
    }
  }

  const { data: profileRows, error: profileError } = await supabase
    .from("student_profiles")
    .select("id,user_id,university,faculty,engineering_stage,year_of_study,program,variant,active_template_id,start_academic_year,start_term,current_academic_year,current_term,onboarding_completed_at")
    .limit(200);

  if (profileError) {
    warn(`Live student_profiles read check skipped/failed: ${profileError.message}`);
    return;
  }

  const profiles = profileRows ?? [];
  pass(`Live student_profiles read returned ${profiles.length} row(s).`);

  const validStages = new Set(["First Year", "Discipline"]);
  const validProfileYears = new Set(expectedProfileYears);
  const validProfileTerms = new Set(expected.terms);
  const profileUserIds = new Map();
  let missingRequiredProfileFields = 0;
  let invalidProfileEnums = 0;
  let invalidProfileYears = 0;

  for (const profile of profiles) {
    if (!String(profile.user_id ?? "").trim()) missingRequiredProfileFields += 1;
    if (!String(profile.university ?? "").trim()) missingRequiredProfileFields += 1;
    if (!String(profile.faculty ?? "").trim()) missingRequiredProfileFields += 1;
    if (!String(profile.start_academic_year ?? "").trim()) missingRequiredProfileFields += 1;
    if (!String(profile.current_academic_year ?? "").trim()) missingRequiredProfileFields += 1;
    if (!validStages.has(profile.engineering_stage)) invalidProfileEnums += 1;
    if (profile.year_of_study != null && !validProfileYears.has(profile.year_of_study)) invalidProfileYears += 1;
    if (!validProfileTerms.has(profile.start_term)) invalidProfileEnums += 1;
    if (!validProfileTerms.has(profile.current_term)) invalidProfileEnums += 1;

    const userId = String(profile.user_id ?? "");
    profileUserIds.set(userId, (profileUserIds.get(userId) ?? 0) + 1);
  }

  const duplicateProfileUsers = [...profileUserIds.entries()].filter(([userId, count]) => userId && count > 1).length;

  if (missingRequiredProfileFields > 0) warn(`${missingRequiredProfileFields} required student_profiles field value(s) are missing.`);
  else pass("Live student_profiles rows have required field values.");

  if (invalidProfileEnums > 0) warn(`${invalidProfileEnums} student_profiles stage/term value(s) are outside canonical values.`);
  else pass("Live student_profiles stage and term values match canonical values.");

  if (invalidProfileYears > 0) warn(`${invalidProfileYears} student_profiles year_of_study value(s) are outside allowed values.`);
  else pass("Live student_profiles year_of_study values match allowed values when present.");

  if (duplicateProfileUsers > 0) warn(`${duplicateProfileUsers} duplicate student_profiles user_id group(s) detected.`);
  else pass("No duplicate student_profiles user_id groups detected in sampled rows.");
};

const checkMockLeakage = async () => {
  const planner = await readText(careerPlannerPath).catch(() => "");
  if (!planner) {
    warn(`Could not read ${careerPlannerPath} for mock leakage advisory check.`);
    return;
  }

  const mockCodes = ["STAT 151", "CMPUT 291", "ECON 281"];
  const found = mockCodes.filter((code) => planner.includes(code));
  if (found.length > 0) {
    warn(`CareerPlanner contains fallback/mock course codes (${found.join(", ")}). Confirm they stay out of real student journey mode.`);
  } else {
    pass("No known fallback/mock course codes found in CareerPlanner.");
  }
};

const main = async () => {
  console.log("Veridian Doctor\n");

  await checkRequiredFiles();
  await checkCanonicalConstants();
  await checkCatalogueSeed();
  await checkEngineeringSourceRegistry();
  await checkStudentProfilesMigration();
  const supabaseConfig = await checkSupabaseConfig();
  await checkLiveSupabase(supabaseConfig);
  await checkMockLeakage();

  console.log(`\nSummary: ${results.pass} PASS, ${results.warn} WARN, ${results.fail} FAIL`);
  process.exitCode = results.fail > 0 ? 1 : 0;
};

main().catch((error) => {
  fail(`Doctor crashed: ${error instanceof Error ? error.message : String(error)}`);
  console.log(`\nSummary: ${results.pass} PASS, ${results.warn} WARN, ${results.fail} FAIL`);
  process.exitCode = 1;
});

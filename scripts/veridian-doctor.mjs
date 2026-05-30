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
const catalogueDir = "src/lib/catalogue";
const eceCataloguePath = "src/lib/catalogue/ualberta/eceCatalog.ts";
const externalClientPath = "src/integrations/supabase/externalClient.ts";
const careerPlannerPath = "src/pages/CareerPlanner.tsx";

const expected = {
  terms: ["Fall", "Winter", "Spring", "Summer"],
  statuses: ["Completed", "Current", "Planned", "Exploring"],
  sources: ["Required", "Elective", "Added by student"],
};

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
    return;
  }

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
  if (uniqueMapIds.length === 0) return;

  const { data: maps, error: mapError } = await supabase
    .from("course_maps")
    .select("id")
    .in("id", uniqueMapIds);

  if (mapError) {
    warn(`Could not verify linked course_maps: ${mapError.message}`);
    return;
  }

  const foundMapIds = new Set((maps ?? []).map((map) => map.id));
  const orphanedCount = uniqueMapIds.filter((id) => !foundMapIds.has(id)).length;
  if (orphanedCount > 0) warn(`${orphanedCount} linked latest_course_map_id value(s) were not found in course_maps.`);
  else pass("Linked latest_course_map_id values resolve to course_maps in sampled rows.");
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

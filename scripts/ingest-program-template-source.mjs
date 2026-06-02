#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const RAW_OUTPUT_DIR = "data/program-template-sources/raw";
const DRAFT_OUTPUT_DIR = "data/program-template-sources/drafts";
const ENGINEERING_SOURCE_REGISTRY_PATH = "src/lib/programTemplates/ualberta/engineeringSourceRegistry.ts";

const PILOT_SOURCES = {
  "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574": {
    source_id: "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574",
    template_id: "ualberta-computer-engineering-software-coop",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110574&returnto=20848",
    source_label: "University of Alberta Calendar - Computer Engineering Software Co-op",
  },
};

const LOCAL_TEMPLATE_IDS_BY_SOURCE_ID = {
  "ualberta-engineering-computer-engineering-traditional-catoid-69-poid-110564":
    "ualberta-computer-engineering-traditional",
  "ualberta-engineering-computer-engineering-coop-catoid-69-poid-110567": "ualberta-computer-engineering-coop",
  "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574":
    "ualberta-computer-engineering-software-coop",
  "ualberta-engineering-computer-engineering-coop-nanoscale-system-design-option-catoid-69-poid-110569":
    "ualberta-computer-engineering-nano-coop",
};

const VALID_REQUIREMENT_TYPES = new Set([
  "Required",
  "Elective Slot",
  "Technical Elective",
  "Complementary Studies",
  "Program Option",
  "Co-op Work Term",
]);

const VALID_REVIEW_STATUSES = new Set(["draft", "needs-review"]);

const USAGE = `Usage:
  node scripts/ingest-program-template-source.mjs --source-id <source_id>
  node scripts/ingest-program-template-source.mjs --source-id <source_id> --from-file path/to/official-calendar-text.txt
  node scripts/ingest-program-template-source.mjs --review-draft path/to/draft.json
  node scripts/ingest-program-template-source.mjs --review-drafts path/to/drafts-directory
  node scripts/ingest-program-template-source.mjs --promotion-candidates path/to/drafts-directory
  node scripts/ingest-program-template-source.mjs --all-current-engineering [--dry-run] [--limit <n>]

Supported pilot source:
  ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574`;

const parseArgs = (argv) => {
  const args = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }

    const key = arg.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      index += 1;
    }
  }

  return args;
};

const sha256 = (value) => createHash("sha256").update(value, "utf8").digest("hex");

const decodeHtmlEntities = (value) =>
  value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCharCode(Number.parseInt(code, 16)));

const looksLikeHtml = (text) => /<\/?[a-z][\s\S]*>/i.test(text);

const htmlToText = (html) =>
  decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, "\n")
      .replace(/<style[\s\S]*?<\/style>/gi, "\n")
      .replace(/<!--[\s\S]*?-->/g, "\n")
      .replace(/<(h[1-6]|p|div|section|article|table|thead|tbody|tr|ul|ol|li|br)\b[^>]*>/gi, "\n")
      .replace(/<(td|th)\b[^>]*>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  );

const normalizeExtractedText = (rawText, warnings) => {
  const text = rawText.trim();
  if (!text) return "";

  if (looksLikeHtml(text)) {
    warnings.push("Fetched source looked like HTML; converted it to plain text with a conservative built-in extractor.");
    return htmlToText(text);
  }

  return text.replace(/\r\n?/g, "\n").trim();
};

const fetchSourceText = async (source) => {
  const response = await fetch(source.source_url, {
    headers: {
      "User-Agent": "VeridianPathTemplateIngestion/0.1 (+https://calendar.ualberta.ca)",
      Accept: "text/html,text/plain;q=0.9,*/*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Fetch failed with HTTP ${response.status} ${response.statusText}`);
  }

  return response.text();
};

const extractArrayBody = (text, arrayName) => {
  const startPattern = new RegExp(`const\\s+${arrayName}\\s*:[\\s\\S]*?=\\s*\\[`);
  const startMatch = text.match(startPattern);
  if (!startMatch || startMatch.index === undefined) return null;

  const bodyStart = startMatch.index + startMatch[0].length;
  let depth = 1;
  for (let index = bodyStart; index < text.length; index += 1) {
    const char = text[index];
    if (char === "[") depth += 1;
    if (char === "]") depth -= 1;
    if (depth === 0) return text.slice(bodyStart, index);
  }

  return null;
};

const extractObjectBlocks = (arrayBody) => {
  const blocks = [];
  let depth = 0;
  let start = null;
  let inString = false;
  let escaped = false;

  for (let index = 0; index < arrayBody.length; index += 1) {
    const char = arrayBody[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === "{") {
      if (depth === 0) start = index;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && start !== null) {
        blocks.push(arrayBody.slice(start, index + 1));
        start = null;
      }
    }
  }

  return blocks;
};

const readStringOrNullField = (objectBlock, fieldName) => {
  const match = objectBlock.match(new RegExp(`${fieldName}:\\s*("([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"|null)`));
  if (!match) return undefined;
  if (match[1] === "null") return null;
  return JSON.parse(match[1]);
};

const parseEngineeringSourceRegistry = async () => {
  const registryText = await readFile(ENGINEERING_SOURCE_REGISTRY_PATH, "utf8");
  const arrayBody = extractArrayBody(registryText, "ENGINEERING_PROGRAM_SOURCES");
  if (!arrayBody) {
    throw new Error(`Could not locate ENGINEERING_PROGRAM_SOURCES in ${ENGINEERING_SOURCE_REGISTRY_PATH}`);
  }

  return extractObjectBlocks(arrayBody).map((block) => ({
    source_id: readStringOrNullField(block, "source_id"),
    template_id: null,
    university: readStringOrNullField(block, "university"),
    faculty: readStringOrNullField(block, "faculty"),
    department_or_school: readStringOrNullField(block, "department_or_school"),
    program: readStringOrNullField(block, "program"),
    variant: readStringOrNullField(block, "variant"),
    degree_label: readStringOrNullField(block, "degree_label"),
    calendar_year: readStringOrNullField(block, "calendar_year"),
    catoid: readStringOrNullField(block, "catoid"),
    poid: readStringOrNullField(block, "poid"),
    source_label: readStringOrNullField(block, "source_label"),
    source_url: readStringOrNullField(block, "source_url"),
    confidence: readStringOrNullField(block, "confidence"),
    notes: readStringOrNullField(block, "notes"),
  }));
};

const isOfficialCalendarUrl = (value) => {
  if (!value) return false;

  try {
    return new URL(value).hostname === "calendar.ualberta.ca";
  } catch {
    return false;
  }
};

const templateIdForSource = (source) => LOCAL_TEMPLATE_IDS_BY_SOURCE_ID[source.source_id] ?? `draft:${source.source_id}`;

const currentEngineeringSourceSelection = (sources) => {
  const included = [];
  const skipped = [];

  sources.forEach((source) => {
    const reasons = [];
    const isCurrent = source.catoid === "69" || source.calendar_year === "2026-2027";

    if (!isCurrent) reasons.push("not current catoid/calendar year");
    if (!source.poid) reasons.push("missing poid");
    if (!source.source_url) reasons.push("missing source_url");
    else if (!isOfficialCalendarUrl(source.source_url)) reasons.push("source_url is not calendar.ualberta.ca");
    if (!source.source_id) reasons.push("missing source_id");

    if (reasons.length > 0) {
      skipped.push({
        source_id: source.source_id ?? "missing",
        reasons,
      });
      return;
    }

    included.push({
      ...source,
      template_id: templateIdForSource(source),
    });
  });

  return { included, skipped };
};

const cleanLine = (line) => line.replace(/\s+/g, " ").trim();

const parseYearHeading = (line) => {
  const match = line.match(/(?:^|\b)year\s+([1-9]\d?)(?:\b|$)/i);
  return match ? Number(match[1]) : null;
};

const parseTermHeading = (line) => {
  const match = line.match(/\b(Fall|Winter|Spring|Summer)\b/i);
  if (!match) return null;

  const term = match[1].toLowerCase();
  return term.charAt(0).toUpperCase() + term.slice(1);
};

const parseNumberedEngineeringTerm = (line) => {
  const match = cleanLine(line).match(/^Term\s+([1-8])$/i);
  if (!match) return null;

  const termNumber = Number(match[1]);
  return {
    recommended_year: Math.ceil(termNumber / 2),
    recommended_term: termNumber % 2 === 1 ? "Fall" : "Winter",
  };
};

const isSequenceBoundaryLine = (line) => {
  const normalized = cleanLine(line).toLowerCase();

  return (
    normalized === "notes" ||
    normalized === "program and technical electives" ||
    normalized.startsWith("see program and technical electives") ||
    normalized.startsWith("complementary studies and impact of technology") ||
    normalized.startsWith("impact of technology on society") ||
    normalized.startsWith("see complementary studies")
  );
};

const normalizeCourseCode = (subject, number) => `${subject.toUpperCase()} ${number.toUpperCase()}`;

const inferRequirementType = (line, courseCode) => {
  const upperCode = courseCode.toUpperCase();

  if (/\b(co-?op|work\s+(term|experience)|wkexp)\b/i.test(line) || upperCode.startsWith("WKEXP")) {
    return "Co-op Work Term";
  }

  if (/\b(complementary\s+studies|its\s+elective|impact\s+of\s+technology)\b/i.test(line)) {
    return "Complementary Studies";
  }

  if (/\btechnical\s+elective\b/i.test(line)) {
    return "Technical Elective";
  }

  return "Required";
};

const inferCourseName = (line, matchEnd) => {
  const tail = line
    .slice(matchEnd)
    .replace(/^[\s:–—-]+/, "")
    .replace(/\s*\(\s*\d+(?:\.\d+)?\s*(?:units?|credits?)?\s*\).*$/i, "")
    .replace(/\s+\d+(?:\.\d+)?\s*(?:units?|credits?)?\b.*$/i, "")
    .trim();

  if (!tail || tail.length < 3) return null;
  if (/^(and|or|to|of|in|for|with)\b/i.test(tail)) return null;
  if (/^(fall|winter|spring|summer|year)\b/i.test(tail)) return null;
  if (!/[a-z]/i.test(tail)) return null;

  return tail;
};

const officialSlotPatterns = [
  { pattern: /\btechnical\s+elective\b/i, requirement_type: "Technical Elective", course_code: "Technical Elective" },
  {
    pattern: /\bcomplementary\s+studies\s+elective\b/i,
    requirement_type: "Complementary Studies",
    course_code: "Complementary Studies Elective",
  },
  {
    pattern: /\bimpact\s+of\s+technology\s+on\s+society\b/i,
    requirement_type: "Complementary Studies",
    course_code: "Impact of Technology on Society",
  },
  { pattern: /\bprogram\s+elective\b/i, requirement_type: "Program Option", course_code: "Program Elective" },
  { pattern: /\boption\b/i, requirement_type: "Program Option", course_code: "Program Option" },
  { pattern: /\belective\b/i, requirement_type: "Elective Slot", course_code: "Elective Slot" },
];

const parseOfficialSlot = (line, templateId, currentYear, currentTerm) => {
  for (const slot of officialSlotPatterns) {
    if (slot.pattern.test(line) && !/\b[A-Z]{2,5}\s*\d{3}[A-Z]?\b/.test(line)) {
      return {
        template_id: templateId,
        recommended_year: currentYear,
        recommended_term: currentTerm,
        course_code: slot.course_code,
        course_name: null,
        requirement_type: slot.requirement_type,
        notes: "Draft slot parsed from official Calendar text; requires human review before promotion.",
        source_excerpt: line,
        review_status: "needs-review",
      };
    }
  }

  return null;
};

const validateDraftRow = (row) =>
  row.template_id &&
  Number.isInteger(row.recommended_year) &&
  row.recommended_year > 0 &&
  ["Fall", "Winter", "Spring", "Summer"].includes(row.recommended_term) &&
  row.course_code &&
  VALID_REQUIREMENT_TYPES.has(row.requirement_type) &&
  VALID_REVIEW_STATUSES.has(row.review_status);

const parseDraftRows = (text, source, warnings) => {
  const rows = [];
  const seen = new Set();
  let currentYear = null;
  let currentTerm = null;
  let hasParsedSequenceRow = false;

  const lines = text
    .split("\n")
    .map(cleanLine)
    .filter(Boolean);

  for (const line of lines) {
    const year = parseYearHeading(line);
    if (year !== null) {
      currentYear = year;
    }

    const numberedTerm = parseNumberedEngineeringTerm(line);
    if (numberedTerm !== null) {
      currentYear = numberedTerm.recommended_year;
      currentTerm = numberedTerm.recommended_term;
    } else {
      const term = parseTermHeading(line);
      if (term !== null) {
        currentTerm = term;
      }
    }

    if (currentYear === null || currentTerm === null) {
      continue;
    }

    if (hasParsedSequenceRow && isSequenceBoundaryLine(line)) {
      warnings.push(`Stopped main sequence parsing at reference section boundary: ${line}`);
      break;
    }

    const slot = parseOfficialSlot(line, source.template_id, currentYear, currentTerm);
    if (slot) {
      const key = `${slot.recommended_year}|${slot.recommended_term}|${slot.course_code}|${slot.source_excerpt}`;
      if (!seen.has(key)) {
        rows.push(slot);
        seen.add(key);
        hasParsedSequenceRow = true;
      }
      continue;
    }

    const matches = Array.from(line.matchAll(/\b([A-Z]{2,5})\s*([0-9]{3}[A-Z]?)\b/g));
    if (matches.length === 0) {
      if (/\b(elective|option|co-?op|work\s+(term|experience))\b/i.test(line)) {
        warnings.push(`Needs review: possible requirement without an obvious course code in ${currentYear} ${currentTerm}: ${line}`);
      }
      continue;
    }

    for (const match of matches) {
      const courseCode = normalizeCourseCode(match[1], match[2]);
      const row = {
        template_id: source.template_id,
        recommended_year: currentYear,
        recommended_term: currentTerm,
        course_code: courseCode,
        course_name: inferCourseName(line, match.index + match[0].length),
        requirement_type: inferRequirementType(line, courseCode),
        notes: `Draft parsed from official Calendar source ${source.source_id}; requires human review before promotion.`,
        source_excerpt: line,
        review_status: "draft",
      };

      const key = `${row.recommended_year}|${row.recommended_term}|${row.course_code}|${row.source_excerpt}`;
      if (!seen.has(key) && validateDraftRow(row)) {
        rows.push(row);
        seen.add(key);
        hasParsedSequenceRow = true;
      }
    }
  }

  if (rows.length === 0) {
    warnings.push("No draft rows were parsed. Confirm the source text includes visible Year and term headings plus course codes.");
  }

  return rows;
};

const rawMarkdown = ({ source, extractionMethod, extractedAt, sourceHash, text }) => `---
source_id: ${source.source_id}
template_id: ${source.template_id}
source_url: ${source.source_url}
source_label: ${source.source_label}
extraction_method: ${extractionMethod}
extracted_at: ${extractedAt}
source_hash: ${sourceHash}
---

# Raw Program Template Source

${text}
`;

const outputPathsForSource = (source) => ({
  rawPath: path.join(RAW_OUTPUT_DIR, `${source.source_id}.md`),
  draftPath: path.join(DRAFT_OUTPUT_DIR, `${source.source_id}.json`),
});

const writeDraftArtifacts = async ({ source, extractionMethod, extractedText, warnings }) => {
  await mkdir(RAW_OUTPUT_DIR, { recursive: true });
  await mkdir(DRAFT_OUTPUT_DIR, { recursive: true });

  const extractedAt = new Date().toISOString();
  const sourceHash = sha256(extractedText);
  const { rawPath, draftPath } = outputPathsForSource(source);
  const rows = parseDraftRows(extractedText, source, warnings);

  const draft = {
    source_id: source.source_id,
    template_id: source.template_id,
    source_url: source.source_url,
    source_label: source.source_label,
    extraction_method: extractionMethod,
    extracted_at: extractedAt,
    raw_source_path: rawPath,
    source_hash: sourceHash,
    review_status: "draft",
    warnings,
    rows,
  };

  await writeFile(rawPath, rawMarkdown({ source, extractionMethod, extractedAt, sourceHash, text: extractedText }), "utf8");
  await writeFile(draftPath, `${JSON.stringify(draft, null, 2)}\n`, "utf8");

  return {
    rawPath,
    draftPath,
    sourceHash,
    rows,
    warnings,
  };
};

const ingestSourceFromText = async ({ source, extractionMethod, rawInput }) => {
  const warnings = [];
  const extractedText = normalizeExtractedText(rawInput, warnings);
  if (extractedText.length < 80) {
    throw new Error("Extracted source text is empty or too short. No raw/draft files were written.");
  }

  return writeDraftArtifacts({ source, extractionMethod, extractedText, warnings });
};

const ingestSourceFromFetch = async (source) => {
  const rawInput = await fetchSourceText(source);
  return ingestSourceFromText({ source, extractionMethod: "direct-fetch", rawInput });
};

const printSummary = ({ source, extractionMethod, rawPath, draftPath, sourceHash, rows, warnings }) => {
  console.log(`Source ID: ${source.source_id}`);
  console.log(`Extraction method: ${extractionMethod}`);
  console.log(`Raw path: ${rawPath}`);
  console.log(`Draft path: ${draftPath}`);
  console.log(`Source hash: ${sourceHash}`);
  console.log(`Draft row count: ${rows.length}`);

  if (warnings.length > 0) {
    console.log("Warnings:");
    warnings.forEach((warning) => console.log(`- ${warning}`));
  } else {
    console.log("Warnings: none");
  }
};

const countBy = (items, getKey) => {
  const counts = new Map();
  items.forEach((item) => {
    const key = getKey(item) || "missing";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return counts;
};

const termOrder = new Map([
  ["Fall", 0],
  ["Winter", 1],
  ["Spring", 2],
  ["Summer", 3],
]);

const termSortKey = (year, term) => {
  const numericYear = Number.isInteger(year) ? year : Number.MAX_SAFE_INTEGER;
  const termIndex = termOrder.has(term) ? termOrder.get(term) : 99;
  return numericYear * 100 + termIndex;
};

const groupRowsByYearTerm = (rows) => {
  const groups = new Map();

  rows.forEach((row) => {
    const key = `${row.recommended_year ?? "missing"}|${row.recommended_term ?? "missing"}`;
    if (!groups.has(key)) {
      groups.set(key, {
        recommended_year: row.recommended_year,
        recommended_term: row.recommended_term,
        rows: [],
      });
    }

    groups.get(key).rows.push(row);
  });

  return Array.from(groups.values()).sort(
    (left, right) =>
      termSortKey(left.recommended_year, left.recommended_term) -
      termSortKey(right.recommended_year, right.recommended_term),
  );
};

const missingRowFields = (row) => {
  const requiredFields = [
    "template_id",
    "recommended_year",
    "recommended_term",
    "course_code",
    "requirement_type",
    "source_excerpt",
    "review_status",
  ];

  return requiredFields.filter((field) => row[field] === null || row[field] === undefined || row[field] === "");
};

const findSuspiciousDraftSigns = (draft) => {
  const rows = Array.isArray(draft.rows) ? draft.rows : [];
  const suspicious = [];

  groupRowsByYearTerm(rows).forEach((group) => {
    if (group.rows.length > 8) {
      suspicious.push(
        `Unusually high row count in Year ${group.recommended_year ?? "missing"} ${group.recommended_term ?? "missing"}: ${group.rows.length}`,
      );
    }
  });

  rows.forEach((row, index) => {
    const missing = missingRowFields(row);
    if (missing.length > 0) {
      suspicious.push(`Row ${index + 1} is missing required field(s): ${missing.join(", ")}`);
    }

    if (row.review_status && !VALID_REVIEW_STATUSES.has(row.review_status)) {
      suspicious.push(`Row ${index + 1} has unknown review_status: ${row.review_status}`);
    }

    if (row.requirement_type && !VALID_REQUIREMENT_TYPES.has(row.requirement_type)) {
      suspicious.push(`Row ${index + 1} has unknown requirement_type: ${row.requirement_type}`);
    }

    if (!row.source_excerpt) {
      suspicious.push(`Row ${index + 1} has no source_excerpt.`);
    }
  });

  return suspicious;
};

const printCounts = (title, counts) => {
  console.log(`\n${title}`);
  if (counts.size === 0) {
    console.log("- none");
    return;
  }

  Array.from(counts.entries())
    .sort(([left], [right]) => String(left).localeCompare(String(right)))
    .forEach(([key, count]) => console.log(`- ${key}: ${count}`));
};

const printDraftReviewReport = (draft) => {
  const rows = Array.isArray(draft.rows) ? draft.rows : [];
  const warnings = Array.isArray(draft.warnings) ? draft.warnings : [];
  const needsReviewRows = rows.filter((row) => row.review_status === "needs-review");
  const suspiciousSigns = findSuspiciousDraftSigns(draft);

  console.log("Program Template Draft Review");
  console.log("");
  console.log(`Source ID: ${draft.source_id ?? "missing"}`);
  console.log(`Template ID: ${draft.template_id ?? "missing"}`);
  console.log(`Source URL: ${draft.source_url ?? "missing"}`);
  console.log(`Extraction method: ${draft.extraction_method ?? "missing"}`);
  console.log(`Source hash: ${draft.source_hash ?? "missing"}`);
  console.log(`Total rows: ${rows.length}`);

  console.log("\nWarnings");
  if (warnings.length === 0) {
    console.log("- none");
  } else {
    warnings.forEach((warning) => console.log(`- ${warning}`));
  }

  printCounts("Counts by review_status", countBy(rows, (row) => row.review_status));
  printCounts("Counts by requirement_type", countBy(rows, (row) => row.requirement_type));

  console.log("\nRows by year/term");
  const groups = groupRowsByYearTerm(rows);
  if (groups.length === 0) {
    console.log("- none");
  } else {
    groups.forEach((group) => {
      console.log(`\nYear ${group.recommended_year ?? "missing"} ${group.recommended_term ?? "missing"} (${group.rows.length})`);
      group.rows.forEach((row) => {
        const reviewMarker = row.review_status === "needs-review" ? " [needs-review]" : "";
        const courseName = row.course_name ? ` — ${row.course_name}` : "";
        console.log(`- ${row.course_code ?? "missing"}${courseName} (${row.requirement_type ?? "missing"}, ${row.review_status ?? "missing"})${reviewMarker}`);
      });
    });
  }

  console.log("\nNeeds-review rows");
  if (needsReviewRows.length === 0) {
    console.log("- none");
  } else {
    needsReviewRows.forEach((row) => {
      console.log(
        `- Year ${row.recommended_year ?? "missing"} ${row.recommended_term ?? "missing"} | ${row.course_code ?? "missing"} | ${row.requirement_type ?? "missing"}`,
      );
      console.log(`  source_excerpt: ${row.source_excerpt ?? "missing"}`);
      console.log(`  notes: ${row.notes ?? "missing"}`);
    });
  }

  console.log("\nSuspicious signs");
  if (suspiciousSigns.length === 0) {
    console.log("- none");
  } else {
    suspiciousSigns.forEach((sign) => console.log(`- ${sign}`));
  }
};

const readDraftJson = async (draftPath) => {
  const rawDraft = await readFile(path.resolve(draftPath), "utf8");
  let draft;

  try {
    draft = JSON.parse(rawDraft);
  } catch (error) {
    throw new Error(`Could not parse draft JSON at ${draftPath}: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    throw new Error(`Draft JSON must be an object: ${draftPath}`);
  }

  if (!Array.isArray(draft.rows)) {
    throw new Error(`Draft JSON must include a rows array: ${draftPath}`);
  }

  return draft;
};

const reviewDraft = async (draftPath) => {
  const draft = await readDraftJson(draftPath);
  printDraftReviewReport(draft);
};

const hasMajorSuspiciousSign = (sign) =>
  /zero rows|unknown review_status|unknown requirement_type|missing required field|no source_excerpt|extreme row count/i.test(sign);

const confidenceForDraftSummary = ({ rows, warnings, needsReviewRows, suspiciousSigns }) => {
  if (rows.length === 0) return "low";
  if (rows.length > 60) return "low";
  if (suspiciousSigns.some(hasMajorSuspiciousSign)) return "low";
  if (needsReviewRows.length > 0) return "medium";
  if (warnings.length > 1) return "medium";
  if (suspiciousSigns.length > 0) return "medium";
  return "high";
};

const summarizeDraft = ({ filePath, draft }) => {
  const rows = Array.isArray(draft.rows) ? draft.rows : [];
  const warnings = Array.isArray(draft.warnings) ? draft.warnings : [];
  const needsReviewRows = rows.filter((row) => row.review_status === "needs-review");
  const suspiciousSigns = findSuspiciousDraftSigns(draft);

  if (rows.length === 0) {
    suspiciousSigns.unshift("Zero rows parsed.");
  }

  if (rows.length > 60) {
    suspiciousSigns.unshift(`Extreme row count: ${rows.length}`);
  }

  if (warnings.length > 3) {
    suspiciousSigns.push(`High warning count: ${warnings.length}`);
  }

  const confidence = confidenceForDraftSummary({
    rows,
    warnings,
    needsReviewRows,
    suspiciousSigns,
  });

  return {
    filePath,
    source_id: draft.source_id ?? "missing",
    template_id: draft.template_id ?? "missing",
    extraction_method: draft.extraction_method ?? "missing",
    rowCount: rows.length,
    warningCount: warnings.length,
    needsReviewCount: needsReviewRows.length,
    requirementTypeCounts: countBy(rows, (row) => row.requirement_type),
    suspiciousSigns,
    confidence,
  };
};

const confidenceRank = new Map([
  ["low", 0],
  ["medium", 1],
  ["high", 2],
]);

const formatCountEntries = (counts) => {
  if (counts.size === 0) return "none";

  return Array.from(counts.entries())
    .sort(([left], [right]) => String(left).localeCompare(String(right)))
    .map(([key, count]) => `${key}: ${count}`)
    .join(", ");
};

const printActionSummary = (summaries) => {
  const high = summaries.filter((summary) => summary.confidence === "high");
  const medium = summaries.filter((summary) => summary.confidence === "medium");
  const low = summaries.filter((summary) => summary.confidence === "low");

  console.log("\nAction summary");
  console.log(`Likely safe for sampled review (${high.length})`);
  if (high.length === 0) console.log("- none");
  else high.forEach((summary) => console.log(`- ${summary.source_id}`));

  console.log(`\nNeeds human review (${medium.length})`);
  if (medium.length === 0) console.log("- none");
  else medium.forEach((summary) => console.log(`- ${summary.source_id}`));

  console.log(`\nShould not be promoted (${low.length})`);
  if (low.length === 0) console.log("- none");
  else low.forEach((summary) => console.log(`- ${summary.source_id}`));
};

const reviewDraftDirectory = async (draftDirectory) => {
  const resolvedDirectory = path.resolve(draftDirectory);
  const entries = await readdir(resolvedDirectory, { withFileTypes: true });
  const draftPaths = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => path.join(resolvedDirectory, entry.name))
    .sort();

  const summaries = [];
  for (const draftPath of draftPaths) {
    const draft = await readDraftJson(draftPath);
    summaries.push(summarizeDraft({ filePath: draftPath, draft }));
  }

  summaries.sort((left, right) => {
    const confidenceDelta = confidenceRank.get(left.confidence) - confidenceRank.get(right.confidence);
    if (confidenceDelta !== 0) return confidenceDelta;
    return left.source_id.localeCompare(right.source_id);
  });

  const totalRows = summaries.reduce((sum, summary) => sum + summary.rowCount, 0);
  const totalWarnings = summaries.reduce((sum, summary) => sum + summary.warningCount, 0);
  const totalNeedsReview = summaries.reduce((sum, summary) => sum + summary.needsReviewCount, 0);
  const totalSuspiciousSigns = summaries.reduce((sum, summary) => sum + summary.suspiciousSigns.length, 0);

  console.log("Program Template Draft Batch Review");
  console.log("");
  console.log(`Draft files reviewed: ${summaries.length}`);
  console.log(`Total rows: ${totalRows}`);
  console.log(`Total warnings: ${totalWarnings}`);
  console.log(`Total needs-review rows: ${totalNeedsReview}`);
  console.log(`Total suspicious signs: ${totalSuspiciousSigns}`);

  console.log("\nPer-draft summary");
  if (summaries.length === 0) {
    console.log("- none");
  } else {
    summaries.forEach((summary) => {
      console.log(`\n[${summary.confidence.toUpperCase()}] ${summary.source_id}`);
      console.log(`Template ID: ${summary.template_id}`);
      console.log(`Extraction method: ${summary.extraction_method}`);
      console.log(`Rows: ${summary.rowCount}`);
      console.log(`Warnings: ${summary.warningCount}`);
      console.log(`Needs-review rows: ${summary.needsReviewCount}`);
      console.log(`Requirement types: ${formatCountEntries(summary.requirementTypeCounts)}`);
      console.log("Suspicious signs:");
      if (summary.suspiciousSigns.length === 0) {
        console.log("- none");
      } else {
        summary.suspiciousSigns.forEach((sign) => console.log(`- ${sign}`));
      }
    });
  }

  printActionSummary(summaries);
};

const PROMOTION_SAFE_REQUIREMENT_TYPES = new Set(["Required", "Co-op Work Term"]);
const PROMOTION_REVIEW_REQUIREMENT_TYPES = new Set([
  "Technical Elective",
  "Complementary Studies",
  "Elective Slot",
  "Program Option",
]);

const looksAmbiguousSourceExcerpt = (sourceExcerpt) => {
  if (typeof sourceExcerpt !== "string" || sourceExcerpt.trim() === "") return true;
  return /\b(select|choose|approved|elective|option|one of|see|list|restriction|permission|consult|below)\b/i.test(
    sourceExcerpt,
  );
};

const classifyPromotionRow = ({ row, draftHasSuspiciousSigns }) => {
  const blockedReasons = [];
  const reviewReasons = [];

  if (draftHasSuspiciousSigns) {
    blockedReasons.push("draft has suspicious signs");
  }

  const missing = missingRowFields(row);
  if (missing.length > 0) {
    blockedReasons.push(`missing required field(s): ${missing.join(", ")}`);
  }

  if (typeof row.template_id !== "string" || row.template_id.startsWith("draft:")) {
    blockedReasons.push("draft-only template_id");
  }

  if (!VALID_REVIEW_STATUSES.has(row.review_status)) {
    blockedReasons.push(`unknown review_status: ${row.review_status ?? "missing"}`);
  }

  if (!VALID_REQUIREMENT_TYPES.has(row.requirement_type)) {
    blockedReasons.push(`unknown requirement_type: ${row.requirement_type ?? "missing"}`);
  }

  if (blockedReasons.length > 0) {
    return { bucket: "blocked", reasons: blockedReasons };
  }

  if (row.review_status === "needs-review") {
    reviewReasons.push("row is marked needs-review");
  }

  if (PROMOTION_REVIEW_REQUIREMENT_TYPES.has(row.requirement_type)) {
    reviewReasons.push(`human-review requirement type: ${row.requirement_type}`);
  }

  if (!row.course_name) {
    reviewReasons.push("missing course_name");
  }

  if (looksAmbiguousSourceExcerpt(row.source_excerpt)) {
    reviewReasons.push("ambiguous source_excerpt");
  }

  if (!PROMOTION_SAFE_REQUIREMENT_TYPES.has(row.requirement_type)) {
    reviewReasons.push(`not a safe promotion requirement type: ${row.requirement_type}`);
  }

  if (reviewReasons.length > 0) {
    return { bucket: "needs-review", reasons: reviewReasons };
  }

  return { bucket: "safe", reasons: [] };
};

const summarizePromotionDraft = ({ filePath, draft }) => {
  const rows = Array.isArray(draft.rows) ? draft.rows : [];
  const suspiciousSigns = findSuspiciousDraftSigns(draft);
  const draftBlockedReasons = [];

  if (rows.length === 0) {
    draftBlockedReasons.push("zero-row draft");
  }

  if (typeof draft.template_id !== "string" || draft.template_id.startsWith("draft:")) {
    draftBlockedReasons.push("template_id starts with draft:");
  }

  if (suspiciousSigns.length > 0) {
    draftBlockedReasons.push(...suspiciousSigns);
  }

  const classifiedRows = rows.map((row) => ({
    row,
    ...classifyPromotionRow({
      row,
      draftHasSuspiciousSigns: suspiciousSigns.length > 0,
    }),
  }));

  const safeRows = classifiedRows.filter((item) => item.bucket === "safe").map((item) => item.row);
  const needsReviewRows = classifiedRows.filter((item) => item.bucket === "needs-review").map((item) => item.row);
  const blockedRows = classifiedRows.filter((item) => item.bucket === "blocked");
  const blockedReasons = new Set(draftBlockedReasons);
  blockedRows.forEach((item) => item.reasons.forEach((reason) => blockedReasons.add(reason)));

  return {
    filePath,
    source_id: draft.source_id ?? "missing",
    template_id: draft.template_id ?? "missing",
    rowCount: rows.length,
    safeRows,
    needsReviewRows,
    blockedRows: blockedRows.map((item) => item.row),
    blockedReasons: Array.from(blockedReasons),
  };
};

const printPromotionSafeRowsForLocalTemplates = (summaries) => {
  const localSummaries = summaries.filter((summary) => !String(summary.template_id).startsWith("draft:") && summary.safeRows.length > 0);

  console.log("\nLocal Computer Engineering safe candidate rows");
  if (localSummaries.length === 0) {
    console.log("- none");
    return;
  }

  localSummaries.forEach((summary) => {
    console.log(`\n${summary.template_id} (${summary.safeRows.length})`);
    groupRowsByYearTerm(summary.safeRows).forEach((group) => {
      console.log(`Year ${group.recommended_year ?? "missing"} ${group.recommended_term ?? "missing"}`);
      group.rows.forEach((row) => {
        const courseName = row.course_name ? ` — ${row.course_name}` : "";
        console.log(`- ${row.course_code}${courseName} (${row.requirement_type})`);
      });
    });
  });
};

const printPromotionActionBuckets = (summaries) => {
  const safeLocal = summaries.filter((summary) => !String(summary.template_id).startsWith("draft:") && summary.safeRows.length > 0);
  const draftTemplateBlocked = summaries.filter((summary) => String(summary.template_id).startsWith("draft:"));
  const needsHumanReview = summaries.filter((summary) => summary.needsReviewRows.length > 0 || summary.blockedReasons.length > 0);

  console.log("\nAction buckets");
  console.log(`Drafts with safe candidates and local template IDs (${safeLocal.length})`);
  if (safeLocal.length === 0) console.log("- none");
  else safeLocal.forEach((summary) => console.log(`- ${summary.source_id}: ${summary.safeRows.length} safe candidate row(s)`));

  console.log(`\nDrafts blocked because template_id starts with draft: (${draftTemplateBlocked.length})`);
  if (draftTemplateBlocked.length === 0) console.log("- none");
  else draftTemplateBlocked.forEach((summary) => console.log(`- ${summary.source_id}`));

  console.log(`\nDrafts needing human review (${needsHumanReview.length})`);
  if (needsHumanReview.length === 0) console.log("- none");
  else needsHumanReview.forEach((summary) => console.log(`- ${summary.source_id}`));
};

const reportPromotionCandidates = async (draftDirectory) => {
  const resolvedDirectory = path.resolve(draftDirectory);
  const entries = await readdir(resolvedDirectory, { withFileTypes: true });
  const draftPaths = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => path.join(resolvedDirectory, entry.name))
    .sort();

  const summaries = [];
  for (const draftPath of draftPaths) {
    const draft = await readDraftJson(draftPath);
    summaries.push(summarizePromotionDraft({ filePath: draftPath, draft }));
  }

  const totalRows = summaries.reduce((sum, summary) => sum + summary.rowCount, 0);
  const totalSafeRows = summaries.reduce((sum, summary) => sum + summary.safeRows.length, 0);
  const totalNeedsReviewRows = summaries.reduce((sum, summary) => sum + summary.needsReviewRows.length, 0);
  const totalBlockedRows = summaries.reduce((sum, summary) => sum + summary.blockedRows.length, 0);

  console.log("Program Template Promotion Candidates");
  console.log("");
  console.log(`Draft files reviewed: ${summaries.length}`);
  console.log(`Total rows: ${totalRows}`);
  console.log(`Safe candidate rows: ${totalSafeRows}`);
  console.log(`Needs-review rows: ${totalNeedsReviewRows}`);
  console.log(`Blocked rows: ${totalBlockedRows}`);

  console.log("\nPer-draft summary");
  if (summaries.length === 0) {
    console.log("- none");
  } else {
    summaries.forEach((summary) => {
      console.log(`\n${summary.source_id}`);
      console.log(`Template ID: ${summary.template_id}`);
      console.log(`Rows: ${summary.rowCount}`);
      console.log(`Safe candidates: ${summary.safeRows.length}`);
      console.log(`Needs-review: ${summary.needsReviewRows.length}`);
      console.log(`Blocked: ${summary.blockedRows.length}`);
      console.log("Blocked reasons:");
      if (summary.blockedReasons.length === 0) {
        console.log("- none");
      } else {
        summary.blockedReasons.slice(0, 6).forEach((reason) => console.log(`- ${reason}`));
        if (summary.blockedReasons.length > 6) {
          console.log(`- ... ${summary.blockedReasons.length - 6} more`);
        }
      }
    });
  }

  printPromotionActionBuckets(summaries);
  printPromotionSafeRowsForLocalTemplates(summaries);
};

const parseLimit = (value) => {
  if (value === undefined) return null;
  if (typeof value !== "string") {
    throw new Error("--limit requires a positive integer value.");
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error("--limit requires a positive integer value.");
  }

  return parsed;
};

const printBatchDryRun = ({ considered, included, skipped, limitedSources }) => {
  console.log("Current Engineering Batch Dry Run");
  console.log("");
  console.log(`Total sources considered: ${considered}`);
  console.log(`Included current sources: ${included.length}`);
  console.log(`Skipped sources: ${skipped.length}`);
  console.log(`Would process: ${limitedSources.length}`);

  console.log("\nPlanned sources");
  if (limitedSources.length === 0) {
    console.log("- none");
  } else {
    limitedSources.forEach((source) => {
      const { rawPath, draftPath } = outputPathsForSource(source);
      console.log(`- ${source.source_id}`);
      console.log(`  template_id: ${source.template_id}`);
      console.log(`  source_url: ${source.source_url}`);
      console.log(`  raw: ${rawPath}`);
      console.log(`  draft: ${draftPath}`);
    });
  }

  console.log("\nSkipped sources");
  if (skipped.length === 0) {
    console.log("- none");
  } else {
    skipped.forEach((item) => console.log(`- ${item.source_id}: ${item.reasons.join("; ")}`));
  }
};

const printBatchSummary = ({ considered, processed, succeeded, failed, skipped, totalDraftRows, totalWarnings }) => {
  console.log("\nCurrent Engineering Batch Summary");
  console.log("");
  console.log(`Total sources considered: ${considered}`);
  console.log(`Processed: ${processed}`);
  console.log(`Succeeded: ${succeeded.length}`);
  console.log(`Failed: ${failed.length}`);
  console.log(`Skipped: ${skipped.length}`);
  console.log(`Total draft rows: ${totalDraftRows}`);
  console.log(`Total warnings: ${totalWarnings}`);

  console.log("\nFailures");
  if (failed.length === 0) {
    console.log("- none");
  } else {
    failed.forEach((item) => console.log(`- ${item.source_id}: ${item.reason}`));
  }

  console.log("\nSkipped sources");
  if (skipped.length === 0) {
    console.log("- none");
  } else {
    skipped.forEach((item) => console.log(`- ${item.source_id}: ${item.reasons.join("; ")}`));
  }
};

const runCurrentEngineeringBatch = async ({ dryRun, limit }) => {
  const registrySources = await parseEngineeringSourceRegistry();
  const { included, skipped } = currentEngineeringSourceSelection(registrySources);
  const limitedSources = limit === null ? included : included.slice(0, limit);

  if (dryRun) {
    printBatchDryRun({
      considered: registrySources.length,
      included,
      skipped,
      limitedSources,
    });
    return;
  }

  const succeeded = [];
  const failed = [];
  let totalDraftRows = 0;
  let totalWarnings = 0;

  for (const source of limitedSources) {
    console.log(`\nProcessing ${source.source_id}`);
    try {
      const result = await ingestSourceFromFetch(source);
      succeeded.push(source.source_id);
      totalDraftRows += result.rows.length;
      totalWarnings += result.warnings.length;
      printSummary({
        source,
        extractionMethod: "direct-fetch",
        rawPath: result.rawPath,
        draftPath: result.draftPath,
        sourceHash: result.sourceHash,
        rows: result.rows,
        warnings: result.warnings,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      failed.push({
        source_id: source.source_id,
        reason,
      });
      console.log(`FAILED ${source.source_id}: ${reason}`);
    }
  }

  printBatchSummary({
    considered: registrySources.length,
    processed: limitedSources.length,
    succeeded,
    failed,
    skipped,
    totalDraftRows,
    totalWarnings,
  });
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  const reviewDraftPath = args["review-draft"];
  const reviewDraftsPath = args["review-drafts"];
  const promotionCandidatesPath = args["promotion-candidates"];
  const allCurrentEngineering = args["all-current-engineering"];
  const dryRun = Boolean(args["dry-run"]);
  const limit = parseLimit(args.limit);
  const sourceId = args["source-id"];
  const fromFile = args["from-file"];

  if (reviewDraftPath) {
    if (typeof reviewDraftPath !== "string") {
      throw new Error("--review-draft requires a path value.");
    }

    await reviewDraft(reviewDraftPath);
    return;
  }

  if (reviewDraftsPath) {
    if (typeof reviewDraftsPath !== "string") {
      throw new Error("--review-drafts requires a directory path value.");
    }

    await reviewDraftDirectory(reviewDraftsPath);
    return;
  }

  if (promotionCandidatesPath) {
    if (typeof promotionCandidatesPath !== "string") {
      throw new Error("--promotion-candidates requires a directory path value.");
    }

    await reportPromotionCandidates(promotionCandidatesPath);
    return;
  }

  if (allCurrentEngineering) {
    if (allCurrentEngineering !== true) {
      throw new Error("--all-current-engineering does not accept a value.");
    }

    await runCurrentEngineeringBatch({ dryRun, limit });
    return;
  }

  if (!sourceId || args.help) {
    console.error(USAGE);
    process.exit(sourceId ? 0 : 1);
  }

  if (typeof sourceId !== "string") {
    throw new Error("--source-id requires a value.");
  }

  if (fromFile && typeof fromFile !== "string") {
    throw new Error("--from-file requires a path value.");
  }

  const source = PILOT_SOURCES[sourceId];
  if (!source) {
    throw new Error(`Unsupported source_id: ${sourceId}\n\n${USAGE}`);
  }

  const extractionMethod = fromFile ? "manual" : "direct-fetch";
  let result;

  if (fromFile) {
    result = await ingestSourceFromText({
      source,
      extractionMethod,
      rawInput: await readFile(path.resolve(fromFile), "utf8"),
    });
  } else {
    try {
      result = await ingestSourceFromFetch(source);
    } catch (error) {
      console.error(`Direct fetch failed for ${source.source_url}`);
      console.error(error instanceof Error ? error.message : String(error));
      console.error("Retry with --from-file path/to/official-calendar-text.txt using official Calendar text.");
      process.exit(1);
    }
  }

  printSummary({
    source,
    extractionMethod,
    rawPath: result.rawPath,
    draftPath: result.draftPath,
    sourceHash: result.sourceHash,
    rows: result.rows,
    warnings: result.warnings,
  });
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

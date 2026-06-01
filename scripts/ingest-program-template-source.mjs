#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const RAW_OUTPUT_DIR = "data/program-template-sources/raw";
const DRAFT_OUTPUT_DIR = "data/program-template-sources/drafts";

const PILOT_SOURCES = {
  "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574": {
    source_id: "ualberta-engineering-computer-engineering-software-coop-catoid-69-poid-110574",
    template_id: "ualberta-computer-engineering-software-coop",
    source_url: "https://calendar.ualberta.ca/preview_program.php?catoid=69&poid=110574&returnto=20848",
    source_label: "University of Alberta Calendar - Computer Engineering Software Co-op",
  },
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

    const term = parseTermHeading(line);
    if (term !== null) {
      currentTerm = term;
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

const reviewDraft = async (draftPath) => {
  const rawDraft = await readFile(path.resolve(draftPath), "utf8");
  let draft;

  try {
    draft = JSON.parse(rawDraft);
  } catch (error) {
    throw new Error(`Could not parse draft JSON: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    throw new Error("Draft JSON must be an object.");
  }

  if (!Array.isArray(draft.rows)) {
    throw new Error("Draft JSON must include a rows array.");
  }

  printDraftReviewReport(draft);
};

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  const reviewDraftPath = args["review-draft"];
  const sourceId = args["source-id"];
  const fromFile = args["from-file"];

  if (reviewDraftPath) {
    if (typeof reviewDraftPath !== "string") {
      throw new Error("--review-draft requires a path value.");
    }

    await reviewDraft(reviewDraftPath);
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
  const warnings = [];
  let rawInput;

  if (fromFile) {
    rawInput = await readFile(path.resolve(fromFile), "utf8");
  } else {
    try {
      rawInput = await fetchSourceText(source);
    } catch (error) {
      console.error(`Direct fetch failed for ${source.source_url}`);
      console.error(error instanceof Error ? error.message : String(error));
      console.error("Retry with --from-file path/to/official-calendar-text.txt using official Calendar text.");
      process.exit(1);
    }
  }

  const extractedText = normalizeExtractedText(rawInput, warnings);
  if (extractedText.length < 80) {
    console.error("Extracted source text is empty or too short. No raw/draft files were written.");
    console.error("Retry with --from-file path/to/official-calendar-text.txt using official Calendar text.");
    process.exit(1);
  }

  await mkdir(RAW_OUTPUT_DIR, { recursive: true });
  await mkdir(DRAFT_OUTPUT_DIR, { recursive: true });

  const extractedAt = new Date().toISOString();
  const sourceHash = sha256(extractedText);
  const rawPath = path.join(RAW_OUTPUT_DIR, `${source.source_id}.md`);
  const draftPath = path.join(DRAFT_OUTPUT_DIR, `${source.source_id}.json`);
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

  printSummary({ source, extractionMethod, rawPath, draftPath, sourceHash, rows, warnings });
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

#!/usr/bin/env node
import { readFileSync } from "node:fs";

const REQUIRED = [
  { heading: "Why", minChars: 30 },
  { heading: "What changed", minChars: 30 },
  { heading: "Risk", minChars: 0 },
  { heading: "How I tested this", minChars: 30 },
  { heading: "Notes for reviewers", minChars: 20 },
  { heading: "AI involvement", minChars: 0 },
];

const PLACEHOLDERS = [
  [
    "Please explain your changes here",
    "This is the old template. Use the sections in .github/pull_request_template.md.",
  ],
  ["Level: Low | Medium | High", 'Pick one level under "## Risk".'],
  ["DEV-XXXX", 'Replace with the ticket id, for example "Jira: DEV-1234".'],
];

const TICKET = /\b[A-Z][A-Z0-9]+-\d+\b/;
const TITLE_TICKET = /\[([A-Z][A-Z0-9]+-\d+)\]/;

function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "");
}

function sections(text) {
  const out = new Map();
  const lines = text.split(/\r?\n/);
  let current = null;
  for (const line of lines) {
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      current = match[1].trim().toLowerCase();
      if (!out.has(current)) out.set(current, []);
      continue;
    }
    if (current) out.get(current).push(line);
  }
  return out;
}

function prose(lines) {
  return lines
    .filter((l) => !/^\s*-\s*\[[ xX]\]/.test(l))
    .filter(
      (l) => !/^\s*(Jira|Level|-\s*Blast radius|-\s*Rollback)\s*:\s*$/i.test(l),
    )
    .join("\n")
    .replace(/\s+/g, "");
}

function labelValue(lines, label) {
  const re = new RegExp(`^\\s*-?\\s*${label}\\s*:\\s*(.*)$`, "i");
  for (const l of lines) {
    const m = re.exec(l);
    if (m) return m[1].trim();
  }
  return null;
}

function validate(rawBody, title) {
  const errors = [];
  const body = stripComments(rawBody ?? "");

  const jiraLine = labelValue(body.split(/\r?\n/), "Jira");
  const bodyTicket = jiraLine ? TICKET.exec(jiraLine)?.[0] : null;
  if (!bodyTicket) {
    errors.push(
      `Missing ticket: add a "Jira: <PROJECT>-<number>" line under "## Why", for example "Jira: DEV-1234".`,
    );
  }
  const titleTicket = TITLE_TICKET.exec(title ?? "")?.[1];
  if (bodyTicket && titleTicket && bodyTicket !== titleTicket) {
    errors.push(
      `Ticket mismatch: the body says ${bodyTicket} but the title says ${titleTicket}.`,
    );
  }
  const bodyWithoutCode = body
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]*`/g, "");

  for (const [text, hint] of PLACEHOLDERS) {
    if (bodyWithoutCode.includes(text)) {
      errors.push(`Template placeholder still present: "${text}". ${hint}`);
    }
  }

  const found = sections(body);
  for (const { heading, minChars } of REQUIRED) {
    const key = heading.toLowerCase();
    if (!found.has(key)) {
      errors.push(`Missing section "## ${heading}".`);
      continue;
    }
    const lines = found.get(key);
    if (minChars > 0 && prose(lines).length < minChars) {
      errors.push(
        `Section "## ${heading}" is empty or too short. Write it for a reviewer with zero context.`,
      );
    }
  }

  const risk = found.get("risk");
  if (risk) {
    const level = labelValue(risk, "Level");
    if (!level || !/^(Low|Medium|High)\b/i.test(level) || /\|/.test(level)) {
      errors.push(
        `"## Risk" must state exactly one level: "Level: Low", "Level: Medium" or "Level: High".`,
      );
    }
    for (const label of ["Blast radius", "Rollback"]) {
      const value = labelValue(risk, label);
      if (value === null) {
        errors.push(`"## Risk" is missing the "- ${label}:" line.`);
      } else if (value.replace(/\s+/g, "").length < 8) {
        errors.push(`"## Risk" needs a real answer after "- ${label}:".`);
      }
    }
  }

  const ai = found.get("ai involvement");
  if (ai) {
    const ticked = ai.filter((l) => /^\s*-\s*\[[xX]\]/.test(l)).length;
    if (ticked !== 1) {
      errors.push(
        `"## AI involvement" must have exactly one box ticked (found ${ticked}).`,
      );
    }
  }

  return errors;
}

const body =
  process.argv[2] !== undefined
    ? readFileSync(process.argv[2], "utf8")
    : process.env.PR_BODY ?? "";

const errors = validate(body, process.env.PR_TITLE);

if (errors.length === 0) {
  console.log("PR description: all required sections present.");
  process.exit(0);
}

for (const e of errors) console.log(`::error title=PR description::${e}`);
console.log(
  `\n${errors.length} problem(s). Fill in every section of .github/pull_request_template.md, then the check re-runs on edit.`,
);
process.exit(1);

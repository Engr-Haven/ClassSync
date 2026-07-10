/**
 * Timetable parser — extracts structured class data from raw text
 * extracted from PDF or DOCX documents.
 *
 * Supports multiple formats:
 *   - Table with day-name columns (Mon–Fri headers, time rows)
 *   - List with day name:   "MONDAY 9:00-11:00 CSC101 ..."
 *   - List with date:       "Sep 1  9:00-11:00  CSC101  Room 204"
 *   - List with week+date:  "Week 1  Mon 1/9  9:00-11:00  CSC101"
 */

/* ── Day normalization ── */
const DAY_NAMES = {
  MON: 'MONDAY', MONDAY: 'MONDAY',
  TUE: 'TUESDAY', TUES: 'TUESDAY', TUESDAY: 'TUESDAY', T: 'TUESDAY',
  WED: 'WEDNESDAY', WEDS: 'WEDNESDAY', WEDNESDAY: 'WEDNESDAY', W: 'WEDNESDAY',
  THU: 'THURSDAY', THUR: 'THURSDAY', THURS: 'THURSDAY', THURSDAY: 'THURSDAY', TH: 'THURSDAY', R: 'THURSDAY',
  FRI: 'FRIDAY', FRIDAY: 'FRIDAY',
  SAT: 'SATURDAY', SATURDAY: 'SATURDAY',
  SUN: 'SUNDAY', SUNDAY: 'SUNDAY',
};

function normalizeDay(token) {
  const cleaned = token.replace(/[^a-zA-Z]/g, '').toUpperCase();
  return DAY_NAMES[cleaned] || null;
}

/* ── Date parsing ── */
const MONTH_NAMES = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, SEPT: 8, OCT: 9, NOV: 10, DEC: 11,
};

function parseDateFromText(text) {
  // Patterns ordered by specificity. Returns { day, month, year } or null.

  // "Sep 1", "Sept 1", "September 1"  or  "1 Sep", "1 Sept", "1 September"
  const monthDay = text.match(
    /(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC|JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)(?:\s+(\d{4}))?\b/i
  );
  if (monthDay) {
    const month = MONTH_NAMES[monthDay[2].toUpperCase().slice(0, 4)];
    const day = parseInt(monthDay[1], 10);
    const year = monthDay[3] ? parseInt(monthDay[3], 10) : null;
    if (month !== undefined && day >= 1 && day <= 31) return { day, month, year };
  }

  // "Sep 1", "Sept 1, 2026"  or  "1 September 2026"
  // Same as above but with month first
  // Actually let me be more explicit
  const dayMonth = text.match(
    /(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC|JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+(\d{1,2})(?:,?\s*(\d{4}))?\b/i
  );
  if (dayMonth) {
    const month = MONTH_NAMES[dayMonth[1].toUpperCase().slice(0, 4)];
    const day = parseInt(dayMonth[2], 10);
    const year = dayMonth[3] ? parseInt(dayMonth[3], 10) : null;
    if (month !== undefined && day >= 1 && day <= 31) return { day, month, year };
  }

  // "1/9" or "1/9/2026" or "01/09/2026" (ambiguous DD/MM or MM/DD)
  const slashDate = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  if (slashDate) {
    const a = parseInt(slashDate[1], 10);
    const b = parseInt(slashDate[2], 10);
    const year = slashDate[3] ? parseInt(slashDate[3], 10) : null;
    // If first > 12, it must be DD/MM
    if (a > 12) return { day: a, month: b - 1, year };
    // If second > 12, it must be MM/DD
    if (b > 12) return { day: b, month: a - 1, year };
    // Both ≤ 12 — ambiguous. Default to DD/MM (common in university timetables)
    return { day: a, month: b - 1, year };
  }

  // "2026-09-01" (ISO)
  const isoDate = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoDate) {
    return { day: parseInt(isoDate[3], 10), month: parseInt(isoDate[2], 10) - 1, year: parseInt(isoDate[1], 10) };
  }

  // "1.9" or "1.9.2026"
  const dotDate = text.match(/\b(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?\b/);
  if (dotDate) {
    const a = parseInt(dotDate[1], 10);
    const b = parseInt(dotDate[2], 10);
    const year = dotDate[3] ? parseInt(dotDate[3], 10) : null;
    if (a > 12) return { day: a, month: b - 1, year };
    if (b > 12) return { day: b, month: a - 1, year };
    return { day: a, month: b - 1, year };
  }

  return null;
}

function dateToDayOfWeek(dateObj) {
  // Use current year if not specified
  const y = dateObj.year || new Date().getFullYear();
  const d = new Date(y, dateObj.month, dateObj.day);
  return d.getDay(); // 0=Sunday, 1=Monday, ...
}

const DAY_NUM_TO_NAME = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

function dayIndexToName(idx) {
  return DAY_NUM_TO_NAME[idx] || null;
}

/* ── Time helpers ── */
const TIME_RE = /(\d{1,2})[.:]?(\d{2})?\s*(am|pm)?/i;

function parseTimeToken(token) {
  const m = token.match(TIME_RE);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  let min = m[2] ? parseInt(m[2], 10) : 0;
  const suf = (m[3] || '').toLowerCase();
  if (suf === 'pm' && h < 12) h += 12;
  if (suf === 'am' && h === 12) h = 0;
  return { h, min };
}

function formatTime24(obj) {
  if (!obj) return null;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(obj.h)}:${pad(obj.min)}`;
}

/* ── Time-range regex (handles "6:00 PM - 8:00 PM" and "09:00-11:00") ── */
const TIME_RANGE_RE = /(\d{1,2}[.:]\d{2}\s*(?:am|pm)?)\s*[-–]\s*(\d{1,2}[.:]\d{2}\s*(?:am|pm)?)/i;

/* ── Pre-compiled regexes ── */
const DATE_PATTERN_RE = (() => {
  const T = '\\d{1,2}[.:]\\d{2}\\s*(?:am|pm)?';
  return new RegExp('^(.+?)\\s+(' + T + ')\\s*[-–]\\s*(' + T + ')(?:\\s+(.+))?$', 'i');
})();

/* ── Colour helpers ── */
const CLASS_COLORS_HEX = [
  '#6366f1', '#06b6d4', '#10b981', '#f59e0b',
  '#f43f5e', '#a855f7', '#f97316', '#14b8a6',
];

/* ── Cell content parser ── */
function parseCellContent(text, nextColor) {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean || /^(free|break|lunch|–|-)$/i.test(clean)) return null;

  let code = '';
  let name = clean;
  let location = '';

  const codeMatch = clean.match(/^([A-Z]{2,4}\s*\d{3,4})\s*[—–\-–]\s*(.+)/);
  if (codeMatch) {
    code = codeMatch[1].replace(/\s/g, '');
    name = codeMatch[2].trim();
  } else {
    const codeMatch2 = clean.match(/^([A-Z]{2,4}\s*\d{3,4})\s+(.+)/);
    if (codeMatch2) {
      code = codeMatch2[1].replace(/\s/g, '');
      name = codeMatch2[2].trim();
    }
  }

  const parenMatch = name.match(/\(([^)]+)\)/);
  if (parenMatch) {
    location = parenMatch[1].trim();
    name = name.replace(/\([^)]+\)/g, '').trim();
  }

  const lecturerMatch = name.match(/(?:Lecturer|Dr\.?|Prof\.?)\s*:?\s*[\w.\s]+$/i);
  if (lecturerMatch) {
    const lecturer = lecturerMatch[0].trim();
    location = location ? `${location} · ${lecturer}` : lecturer;
    name = name.replace(lecturerMatch[0], '').trim();
  }

  name = name.replace(/[•·,;:]+$/, '').trim();

  if (!name || name.length < 2) return null;
  if (/^(free|break|lunch|–|-)$/i.test(name)) return null;

  const locationPattern = /^(Room|LT|Lab|Lecture Theatre|Hall|Studio|Workshop)\s/i;
  if (locationPattern.test(name)) {
    location = name;
    name = code || 'Class';
  }

  return { name: name || code || 'Untitled Class', code, location, color: nextColor() };
}

/* ── Format detection ── */
function countDayHeaders(lines) {
  let count = 0;
  for (const line of lines) {
    const tokens = line.trim().split(/\s{2,}|\t+/);
    const dayTokens = tokens.filter(t => normalizeDay(t));
    if (dayTokens.length >= 3) count++;
  }
  return count;
}

function countTimePatterns(lines) {
  let count = 0;
  for (const line of lines) {
    if (TIME_RANGE_RE.test(line)) count++;
  }
  return count;
}

function detectFormat(text) {
  const lines = text.split('\n').filter(l => l.trim());
  const dayHeaderCount = countDayHeaders(lines);
  const timeCount = countTimePatterns(lines);
  if (dayHeaderCount >= 1 && timeCount >= 2) return 'table';
  return 'list';
}

/* ── Try to extract a day name or derive one from a date in any part of the text ── */
function extractDayFromText(text) {
  // First try direct day name
  const tokens = text.split(/\s+/);
  for (const t of tokens) {
    const d = normalizeDay(t);
    if (d) return d;
  }

  // Try to find a date and get its day-of-week
  const dateObj = parseDateFromText(text);
  if (dateObj) {
    const dow = dateToDayOfWeek(dateObj);
    return dayIndexToName(dow);
  }

  return null;
}

/* ── Table format parser ── */
function parseTableFormat(text, nextColor) {
  const lines = text.split('\n').filter(l => l.trim());
  const result = [];

  let dayLineIdx = -1;
  let dayColumns = [];
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const tokens = lines[i].trim().split(/\s{2,}|\t+/);
    const days = tokens.map(t => normalizeDay(t)).filter(Boolean);
    if (days.length >= 2) {
      dayLineIdx = i;
      dayColumns = tokens.map(t => ({ raw: t, day: normalizeDay(t) }));
      break;
    }
    // Also try date headers: "Sep 1", "1/9" etc.
    const dateDays = tokens.map(t => {
      const d = parseDateFromText(t);
      return d ? { raw: t, day: dayIndexToName(dateToDayOfWeek(d)) } : null;
    }).filter(Boolean);
    if (dateDays.length >= 2) {
      dayLineIdx = i;
      dayColumns = dateDays;
      break;
    }
  }
  if (dayLineIdx === -1) return parseListFormat(text, nextColor);

  const dataLines = lines.slice(dayLineIdx + 1);
  let currentCells = {};

  for (const line of dataLines) {
    const timeMatch = line.match(new RegExp('^(\\d{1,2}[.:]\\d{2}\\s*(?:am|pm)?)\\s*[-–]\\s*(\\d{1,2}[.:]\\d{2}\\s*(?:am|pm)?)', 'i'));
    if (timeMatch) {
      for (const [, cls] of Object.entries(currentCells)) {
        if (cls) result.push(cls);
      }
      currentCells = {};

      const startT = parseTimeToken(timeMatch[1]);
      const endT = parseTimeToken(timeMatch[2]);
      if (!startT || !endT) continue;

      const startTime = formatTime24(startT);
      const endTime = formatTime24(endT);
      const rest = line.slice(timeMatch[0].length).trim();
      const cells = rest.split(/\s{3,}|\t+/);

      for (let ci = 0; ci < dayColumns.length && ci < cells.length; ci++) {
        if (!dayColumns[ci].day) continue;
        const day = dayColumns[ci].day;
        const cellContent = cells[ci].trim();
        if (!cellContent || /^(free|break|lunch|–|-)$/i.test(cellContent)) continue;

        const parsed = parseCellContent(cellContent, nextColor);
        if (parsed) {
          currentCells[day] = { ...parsed, dayOfWeek: day, startTime, endTime };
        }
      }
    } else if (line.trim()) {
      const parts = line.trim().split(/\s{3,}|\t+/);
      let ci = 0;
      for (let di = 0; di < dayColumns.length && ci < parts.length; di++) {
        if (!dayColumns[di].day) continue;
        const d = dayColumns[di].day;
        const part = parts[ci]?.trim();
        if (part && currentCells[d] && !currentCells[d].location) {
          currentCells[d].location = part;
        }
        if (part) ci++;
      }
    }
  }

  for (const [, cls] of Object.entries(currentCells)) {
    if (cls) result.push(cls);
  }

  return result;
}

/* ── List format parser ── */
function parseListFormat(text, nextColor) {
  const lines = text.split('\n').filter(l => l.trim());
  const result = [];

  // Primary patterns (day-name or date based)
  const T = '\\d{1,2}[.:]\\d{2}\\s*(?:am|pm)?';
  const D = '(MON|TUE|WED|THU|FRI|SAT|SUN|MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY)';
  const LINE_PATTERNS = [
    // "MONDAY 9:00-11:00 CSC101 ..."
    new RegExp('^' + D + '\\s+(' + T + ')\\s*[-–]\\s*(' + T + ')\\s+(.+)$', 'i'),

    // "CSC101 Monday 9:00-11:00 Room 204"
    new RegExp('^([A-Z]{2,4}\\s*\\d{3,4})\\s+' + D + '\\s+(' + T + ')\\s*[-–]\\s*(' + T + ')(?:\\s+(.+))?$', 'i'),

    // "9:00-11:00 MONDAY CSC101"
    new RegExp('^(' + T + ')\\s*[-–]\\s*(' + T + ')\\s+' + D + '(?:\\s+(.+))?$', 'i'),
  ];

  // Date-based pattern:  "Sep 1  9:00-11:00  CSC101  Room 204"

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip pure "Week X" headers and "Week X BREAK/HOLIDAY" lines
    if (/^(?:Week|Wk|Semester|Sem)\s*\.?\s*\d+\s*$/i.test(trimmed)) continue;
    if (/^(?:Week|Wk|Semester|Sem)\s*\.?\s*\d+\s+(?:BREAK|HOLIDAY|MID.?SEM|EXAM|READING|RECESS)/i.test(trimmed)) continue;

    let matched = false;

    // Try primary day-name patterns
    for (const pattern of LINE_PATTERNS) {
      const m = trimmed.match(pattern);
      if (!m) continue;
      const groups = m.slice(1);
      let day, startTime, endTime, name, code;

      if (pattern === LINE_PATTERNS[0]) {
        day = normalizeDay(groups[0]);
        startTime = formatTime24(parseTimeToken(groups[1]));
        endTime = formatTime24(parseTimeToken(groups[2]));
        const cell = parseCellContent(groups[3], nextColor);
        name = cell?.name || groups[3];
        code = cell?.code || '';
      } else if (pattern === LINE_PATTERNS[1]) {
        code = groups[0].replace(/\s/g, '');
        day = normalizeDay(groups[1]);
        startTime = formatTime24(parseTimeToken(groups[2]));
        endTime = formatTime24(parseTimeToken(groups[3]));
        name = groups[4]?.trim() || code;
      } else {
        startTime = formatTime24(parseTimeToken(groups[0]));
        endTime = formatTime24(parseTimeToken(groups[1]));
        day = normalizeDay(groups[2]);
        const cell = parseCellContent(groups[3]?.trim() || '', nextColor);
        name = cell?.name || groups[3]?.trim() || 'Class';
        code = cell?.code || '';
      }

      if (day && startTime && endTime) {
        result.push({ name, code: code || '', dayOfWeek: day, startTime, endTime, location: '', lecturer: '', color: nextColor() });
      }
      matched = true;
      break;
    }

    if (!matched) {
      // Try date-based pattern:  "Sep 1  9:00-11:00  CSC101  Room 204"
      const dm = trimmed.match(DATE_PATTERN_RE);
      if (dm) {
        const datePart = dm[1].trim();
        const startT = parseTimeToken(dm[2]);
        const endT = parseTimeToken(dm[3]);
        const coursePart = dm[4].trim();

        const day = extractDayFromText(datePart);
        if (day && startT && endT) {
          const cell = parseCellContent(coursePart, nextColor);
          result.push({
            name: cell?.name || coursePart || 'Class',
            code: cell?.code || '',
            dayOfWeek: day,
            startTime: formatTime24(startT),
            endTime: formatTime24(endT),
            location: cell?.location || '',
            lecturer: '',
            color: nextColor(),
          });
          matched = true;
        }
      }
    }

    if (!matched) {
      // Fallback: find a time range and try to derive day from surrounding text
      const timeRange = trimmed.match(TIME_RANGE_RE);
      if (timeRange) {
        const startT = parseTimeToken(timeRange[1]);
        const endT = parseTimeToken(timeRange[2]);
        const before = trimmed.slice(0, timeRange.index).trim();
        const after = trimmed.slice(timeRange.index + timeRange[0].length).trim();

        const day = extractDayFromText(before) || extractDayFromText(after);
        if (day && startT && endT) {
          const rest = (before + ' ' + after).trim();
          // Strip day/date-only rest to avoid using them as a course name
          const restClean = rest.replace(/(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*,\s*)?(?:\w+\s+\d{1,2}(?:,?\s*\d{4})?)/gi, '').trim();
          const cell = restClean ? parseCellContent(restClean, nextColor) : null;
          const hasCourseInfo = cell && cell.name && !/^(class|untitled)/i.test(cell.name);
          result.push({
            name: hasCourseInfo ? cell.name : 'Class',
            code: hasCourseInfo ? (cell.code || '') : '',
            dayOfWeek: day,
            startTime: formatTime24(startT),
            endTime: formatTime24(endT),
            location: cell?.location || '',
            lecturer: '',
            color: nextColor(),
          });
        }
      }
    }
  }

  return result;
}

function createColorSequence() {
  let idx = 0;
  return () => {
    const c = CLASS_COLORS_HEX[idx % CLASS_COLORS_HEX.length];
    idx += 1;
    return c;
  };
}

/* ── Merge duplicate/adjacent slots ── */
function mergeClasses(classes) {
  const merged = [];
  const map = {};

  for (const cls of classes) {
    const key = `${cls.dayOfWeek}|${cls.startTime}|${cls.endTime}`;
    if (map[key]) {
      const existing = map[key];
      if (cls.name && !existing.name) existing.name = cls.name;
      if (cls.code && !existing.code) existing.code = cls.code;
      if (cls.location && !existing.location) existing.location = cls.location;
    } else {
      map[key] = { ...cls };
      merged.push(map[key]);
    }
  }

  return merged;
}

/* ── Main entry point ── */
export function parseTimetableText(text) {
  const nextColor = createColorSequence();
  const format = detectFormat(text);
  const raw = format === 'table' ? parseTableFormat(text, nextColor) : parseListFormat(text, nextColor);
  const merged = mergeClasses(raw);
  return merged;
}

/* ── File reader — extracts raw text from File object ── */
export async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'pdf') {
    const [pdfjs, workerUrl] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url').then(m => m.default),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // Group items by Y position to reconstruct lines, then join with tabs
      // to preserve column boundaries for the table parser
      const items = content.items;
      const rows = [];
      let curRow = null;
      let prevY = null;
      for (const item of items) {
        const y = Math.round(/** @type {any} */ (item).transform[5]);
        if (prevY === null || Math.abs(y - prevY) > 3) {
          curRow = [];
          rows.push(curRow);
        }
        curRow.push(item);
        prevY = y;
      }
      for (const row of rows) {
        row.sort((a, b) => a.transform[4] - b.transform[4]);
        text += row.map(item => item.str).join('\t') + '\n';
      }
    }

    return text;
  }

  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  throw new Error(`Unsupported file type: .${ext}. Please upload a PDF or DOCX file.`);
}

// Builds SAD-Part2.docx from SAD-Part2.md
// Format: Arial 12 pt, 1.5 line spacing, 1-inch margins, US Letter (short bond paper).
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  AlignmentType, HeadingLevel, ShadingType, BorderStyle, PageBreak, TableOfContents,
  LevelFormat, Footer, PageNumber,
} = require("docx");

const SRC = path.join(__dirname, "SAD-Part2.md");
const OUT = path.join(__dirname, "GROUP 4 SAD-Part2 Draft.docx");
const FONT = "Arial";
const BODY = 24; // half-points (12 pt)
const LINE = 360; // 1.5 spacing
const CONTENT_W = 9360; // 6.5 in in DXA

// Inline **bold** and *italic*
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, font: FONT, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return out;
}

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };

function makeTable(rows) {
  const cols = rows[0].length;
  const w = Math.floor(CONTENT_W / cols);
  const widths = Array(cols).fill(w);
  widths[cols - 1] = CONTENT_W - w * (cols - 1);
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      children: widths.map((cw, ci) => new TableCell({
        borders,
        width: { size: cw, type: WidthType.DXA },
        shading: ri === 0 ? { fill: "D9E2F3", type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({
          spacing: { line: 240, before: 0, after: 0 },
          children: runs((r[ci] || "").replace(/\\\|/g, "|"), { size: 20, bold: ri === 0 ? true : undefined }),
        })],
      })),
    })),
  });
}

function splitRow(line) {
  // split on | not preceded by backslash
  const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/);
  return cells.map((c) => c.trim());
}

function cover() {
  const c = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60, line: 276 }, children: [new TextRun({ text: t, font: FONT, size: o.size || 22, bold: o.bold })] });
  const meta = [
    ["System Title", "__________"],
    ["Client / Organization", "Office of Student Affairs and Services"],
    ["Group Name / Number", "Group 4"],
    ["Members", "Bojelador, Chad Laurence M.; Fajarda, Dan Froilan M.; Ricohermoso, Benson R."],
    ["Course, Year & Section", "Bachelor of Science in Information Technology, 3rd Year – IT-3105"],
    ["Instructor", "Dr. Rowell M. Hernandez"],
    ["Date Submitted", "__________"],
  ];
  return [
    c("Republic of the Philippines"),
    c("BATANGAS STATE UNIVERSITY", { bold: true, size: 26 }),
    c("The National Engineering University"),
    c("Alangilan Campus"),
    c("Golden Country Homes, Alangilan Batangas City, Batangas, Philippines 4200"),
    c("College of Informatics and Computing Sciences", { bold: true }),
    new Paragraph({ spacing: { after: 400 }, children: [] }),
    c("SYSTEM ANALYSIS AND DESIGN", { bold: true, size: 32 }),
    c("Final Project Documentation", { size: 26 }),
    c("PART 2", { bold: true, size: 28 }),
    c("System Analysis and Design Documentation", { size: 24 }),
    new Paragraph({ spacing: { after: 300 }, children: [] }),
    makeTable([["Field", "Entry"], ...meta]),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: "Table of Contents", font: FONT })] }),
    new Paragraph({ spacing: { line: 240 }, children: runs("Right-click the table of contents and choose Update Field to show headings and page numbers.", { italics: true, size: 20 }) }),
    new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function build() {
  const lines = fs.readFileSync(SRC, "utf8").split(/\r?\n/);
  const body = [];
  let i = 0, firstH1 = true;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      code.forEach((cl, k) => body.push(new Paragraph({
        spacing: { line: 240, before: 0, after: k === code.length - 1 ? 160 : 0 },
        shading: { fill: "F2F2F2", type: ShadingType.CLEAR, color: "auto" },
        children: [new TextRun({ text: cl.length ? cl : " ", font: "Courier New", size: 18 })],
      })));
      continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|\s*-/.test(lines[i])) rows.push(splitRow(lines[i]));
        i++;
      }
      body.push(makeTable(rows));
      body.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
      continue;
    }
    if (line.startsWith("# ")) {
      const t = line.slice(2);
      if (!firstH1) body.push(new Paragraph({ children: [new PageBreak()] }));
      firstH1 = false;
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: FONT })] }));
    } else if (line.startsWith("## ")) {
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: line.slice(3), font: FONT })] }));
    } else if (line.startsWith("### ")) {
      body.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: line.slice(4), font: FONT })] }));
    } else if (line.startsWith("> ")) {
      body.push(new Paragraph({
        spacing: { line: 276, before: 60, after: 160 },
        shading: { fill: "FFF4CE", type: ShadingType.CLEAR, color: "auto" },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: "C9A227", space: 6 } },
        children: runs(line.slice(2), { size: 22 }),
      }));
    } else if (line.startsWith("- ")) {
      body.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { line: LINE, after: 60 }, children: runs(line.slice(2)) }));
    } else if (/^Table \d+[a-z]?\. /.test(line)) {
      body.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 80, line: 276 }, children: runs(line, { bold: true, size: 22 }) }));
    } else if (/^Figure \d+\. /.test(line)) {
      // placeholder box for the diagram exported from Miro, then the caption
      body.push(new Paragraph({
        alignment: AlignmentType.CENTER, keepNext: true,
        spacing: { before: 120, after: 0, line: 276 },
        border: { top: border, bottom: border, left: border, right: border },
        children: [new TextRun({ text: "[Insert diagram exported from Miro here]", font: FONT, size: 20, italics: true, color: "7F7F7F" })],
      }));
      body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 200, line: 276 }, children: runs(line, { italics: true, size: 22 }) }));
    } else if (line.trim() === "") {
      // skip blank lines
    } else {
      body.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: LINE, after: 120 }, children: runs(line) }));
    }
    i++;
  }

  const heading = (size) => ({ run: { font: FONT, size, bold: true }, paragraph: { spacing: { before: 240, after: 120, line: 276 }, keepNext: true } });
  const doc = new Document({
    creator: "Group 4",
    title: "SAD Part 2 Documentation (Draft)",
    styles: {
      default: { document: { run: { font: FONT, size: BODY } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 32, bold: true }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 2 } },
      ],
    },
    numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
    features: { updateFields: true },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
      children: [...cover(), ...body],
    }],
  });
  void heading;
  return Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT, buf.length, "bytes"); });
}

build().catch((e) => { console.error(e); process.exit(1); });

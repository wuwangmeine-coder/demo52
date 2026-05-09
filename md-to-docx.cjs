const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
        AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
        LevelFormat } = require('docx');
const fs = require('fs');

const md = fs.readFileSync('Summary.md', 'utf-8');
const lines = md.split('\n');

const numberingConfig = [];
let bulletRef = 0;
let numRef = 0;

const children = [];
let inTable = false;
let tableRows = [];
let tableAligns = [];

function parseInline(text) {
  const runs = [];
  let remaining = text;
  while (remaining.length > 0) {
    let match = remaining.match(/\*\*(.+?)\*\*/);
    if (match) {
      if (match.index > 0) runs.push(new TextRun(remaining.slice(0, match.index)));
      runs.push(new TextRun({ text: match[1], bold: true }));
      remaining = remaining.slice(match.index + match[0].length);
      continue;
    }
    match = remaining.match(/\*(.+?)\*/);
    if (match) {
      if (match.index > 0) runs.push(new TextRun(remaining.slice(0, match.index)));
      runs.push(new TextRun({ text: match[1], italics: true }));
      remaining = remaining.slice(match.index + match[0].length);
      continue;
    }
    match = remaining.match(/~~(.+?)~~/);
    if (match) {
      if (match.index > 0) runs.push(new TextRun(remaining.slice(0, match.index)));
      runs.push(new TextRun({ text: match[1], strike: true }));
      remaining = remaining.slice(match.index + match[0].length);
      continue;
    }
    match = remaining.match(/`([^`]+)`/);
    if (match) {
      if (match.index > 0) runs.push(new TextRun(remaining.slice(0, match.index)));
      runs.push(new TextRun({ text: match[1], font: "Consolas", shading: { fill: "E8E8E8" } }));
      remaining = remaining.slice(match.index + match[0].length);
      continue;
    }
    runs.push(new TextRun(remaining));
    break;
  }
  return runs;
}

function createTableCell(text, isHeader, align) {
  const alignMap = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT };
  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  return new TableCell({
    borders: { top: border, bottom: border, left: border, right: border },
    shading: isHeader ? { fill: "F0F0F0", type: ShadingType.CLEAR } : undefined,
    children: [new Paragraph({ alignment: alignMap[align] || AlignmentType.LEFT, children: parseInline(text) })]
  });
}

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.startsWith('|') && line.endsWith('|')) {
    if (!inTable) {
      inTable = true;
      tableRows = [];
      tableAligns = [];
    }
    const cells = line.slice(1, -1).split('|').map(c => c.trim());
    if (cells.every(c => /^[-:]+$/.test(c))) {
      tableAligns = cells.map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left');
    } else {
      tableRows.push(cells);
    }
    continue;
  } else if (inTable) {
    const colCount = tableRows[0]?.length || 1;
    const colWidth = Math.floor(9360 / colCount);
    children.push(new Table({
      columnWidths: Array(colCount).fill(colWidth),
      rows: tableRows.map((row, idx) => new TableRow({
        children: row.map((cell, cidx) => createTableCell(cell, idx === 0, tableAligns[cidx]))
      }))
    }));
    children.push(new Paragraph({ children: [] }));
    inTable = false;
    tableRows = [];
    tableAligns = [];
  }

  if (line.startsWith('# ')) {
    children.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(line.slice(2))] }));
  } else if (line.startsWith('## ')) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(line.slice(3))] }));
  } else if (line.startsWith('### ')) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(line.slice(4))] }));
  } else if (line.startsWith('#### ')) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(line.slice(5))] }));
  } else if (line.startsWith('##### ')) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_4, children: [new TextRun(line.slice(6))] }));
  } else if (line.startsWith('- ') || line.startsWith('* ')) {
    const ref = `bullet-${bulletRef}`;
    if (!numberingConfig.find(c => c.reference === ref)) {
      numberingConfig.push({
        reference: ref,
        levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
      });
    }
    children.push(new Paragraph({ numbering: { reference: ref, level: 0 }, children: parseInline(line.slice(2)) }));
  } else if (/^\d+\.\s/.test(line)) {
    const ref = `num-${numRef}`;
    if (!numberingConfig.find(c => c.reference === ref)) {
      numberingConfig.push({
        reference: ref,
        levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
      });
    }
    children.push(new Paragraph({ numbering: { reference: ref, level: 0 }, children: parseInline(line.replace(/^\d+\.\s/, '')) }));
    numRef++;
  } else if (line.startsWith('```')) {
    const codeLines = [];
    i++;
    while (i < lines.length && !lines[i].startsWith('```')) {
      codeLines.push(lines[i]);
      i++;
    }
    children.push(new Paragraph({
      shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
      children: [new TextRun({ text: codeLines.join('\n'), font: "Consolas", size: 20 })]
    }));
  } else if (line.startsWith('> ')) {
    children.push(new Paragraph({
      indent: { left: 720 },
      shading: { fill: "F9F9F9", type: ShadingType.CLEAR },
      children: parseInline(line.slice(2))
    }));
  } else if (line.trim() === '---') {
    children.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC" } }, children: [] }));
  } else if (line.trim() !== '') {
    children.push(new Paragraph({ children: parseInline(line) }));
  } else {
    children.push(new Paragraph({ children: [] }));
  }
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal",
        run: { size: 56, bold: true, color: "2E74B5" },
        paragraph: { spacing: { before: 240, after: 240 }, alignment: AlignmentType.CENTER } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, color: "2E74B5" },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, color: "404040" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, color: "404040" },
        paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 2 } },
      { id: "Heading4", name: "Heading 4", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, color: "595959" },
        paragraph: { spacing: { before: 120, after: 80 }, outlineLevel: 3 } }
    ]
  },
  numbering: { config: numberingConfig },
  sections: [{ properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('Summary.docx', buffer);
  console.log('Word document created: Summary.docx');
});

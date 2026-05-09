const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, 
        AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
        LevelFormat, Header, Footer, PageNumber } = require('docx');
const fs = require('fs');

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const cellBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder };

function createHeaderCell(text, width = 2340) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new Paragraph({ 
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, bold: true, size: 22 })]
    })]
  });
}

function createCell(text, width = 2340, align = AlignmentType.LEFT) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    children: [new Paragraph({ 
      alignment: align,
      children: [new TextRun({ text, size: 22 })]
    })]
  });
}

function createColorCell(colorCode, width = 2340) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    children: [new Paragraph({ 
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: colorCode, size: 22 })]
    })]
  });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 24 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal",
        run: { size: 56, bold: true, color: "A87BFF" },
        paragraph: { spacing: { before: 240, after: 240 }, alignment: AlignmentType.CENTER } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 36, bold: true, color: "A87BFF" },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, color: "333333" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, color: "666666" },
        paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 2 } },
    ]
  },
  numbering: {
    config: [
      { reference: "bullet-list",
        levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-list-1",
        levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ]
  },
  sections: [{
    properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    headers: {
      default: new Header({ children: [new Paragraph({ 
        alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: "Epitome UI Style Guide", italics: true, color: "999999", size: 20 })]
      })] })
    },
    footers: {
      default: new Footer({ children: [new Paragraph({ 
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Page ", size: 20 }), new TextRun({ children: [PageNumber.CURRENT], size: 20 }), new TextRun({ text: " of ", size: 20 }), new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 20 })]
      })] })
    },
    children: [
      // Title
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("Epitome UI Style Guide")] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: "Comprehensive Design System Documentation", color: "666666", size: 24 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Version 1.0 | Last Updated: 2026-04-06", color: "999999", size: 20 })] }),

      // 1. Overview
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("1. Overview")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("Epitome is a modern e-commerce platform featuring a dual-role system (Consumer & Merchant) with a sophisticated, minimalist design approach. The UI emphasizes clean aesthetics, smooth animations, and intuitive user interactions.")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Design Philosophy")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Minimalist & Clean: Focus on content with uncluttered interfaces")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Modern Aesthetics: Contemporary design with subtle gradients and shadows")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("User-Centric: Intuitive navigation and clear visual hierarchy")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Responsive: Adaptive layouts for all screen sizes")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Accessible: High contrast ratios and clear typography")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Technology Stack")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Framework: Vue 3 with Composition API")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Styling: Tailwind CSS + Scoped CSS")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Animation: GSAP (GreenSock Animation Platform)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("3D Graphics: Three.js for immersive product displays")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("UI Components: Naive UI component library")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 2. Color Palette
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("2. Color Palette")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("The color system is built around a primary purple accent (#A87BFF) that conveys creativity and premium quality, complemented by neutral tones for balance and readability.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Primary Colors")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Color Name", 2340), createHeaderCell("Hex Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createColorCell("#A87BFF", 2340), createCell("Primary Purple", 2340, AlignmentType.CENTER), createCell("Primary buttons, links, active states, highlights", 4680)] }),
          new TableRow({ children: [createColorCell("#9668F0", 2340), createCell("Primary Hover", 2340, AlignmentType.CENTER), createCell("Button hover states, emphasis elements", 4680)] }),
          new TableRow({ children: [createColorCell("#000000", 2340), createCell("Pure Black", 2340, AlignmentType.CENTER), createCell("Primary text, headings, high contrast elements", 4680)] }),
          new TableRow({ children: [createColorCell("#FFFFFF", 2340), createCell("Pure White", 2340, AlignmentType.CENTER), createCell("Backgrounds, cards, input fields", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Neutral Colors")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Color Name", 2340), createHeaderCell("Hex Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createColorCell("#333333", 2340), createCell("Dark Gray", 2340, AlignmentType.CENTER), createCell("Primary body text, card values", 4680)] }),
          new TableRow({ children: [createColorCell("#666666", 2340), createCell("Medium Gray", 2340, AlignmentType.CENTER), createCell("Secondary text, navigation items", 4680)] }),
          new TableRow({ children: [createColorCell("#999999", 2340), createCell("Light Gray", 2340, AlignmentType.CENTER), createCell("Labels, subtitles, disabled text", 4680)] }),
          new TableRow({ children: [createColorCell("#F5F5F5", 2340), createCell("Background Gray", 2340, AlignmentType.CENTER), createCell("Page backgrounds, input backgrounds", 4680)] }),
          new TableRow({ children: [createColorCell("#F0F2F5", 2340), createCell("Merchant BG", 2340, AlignmentType.CENTER), createCell("Merchant dashboard background", 4680)] }),
          new TableRow({ children: [createColorCell("#FAFAFA", 2340), createCell("Consumer BG", 2340, AlignmentType.CENTER), createCell("Consumer pages background", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Semantic Colors")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Color Name", 2340), createHeaderCell("Hex Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createColorCell("#EF4444", 2340), createCell("Error Red", 2340, AlignmentType.CENTER), createCell("Error messages, delete actions, logout buttons", 4680)] }),
          new TableRow({ children: [createColorCell("#DC2626", 2340), createCell("Error Hover", 2340, AlignmentType.CENTER), createCell("Error state hover", 4680)] }),
          new TableRow({ children: [createColorCell("#FEF2F2", 2340), createCell("Error Background", 2340, AlignmentType.CENTER), createCell("Error message backgrounds, delete hover states", 4680)] }),
          new TableRow({ children: [createColorCell("#27AE60", 2340), createCell("Success Green", 2340, AlignmentType.CENTER), createCell("Positive trends, success indicators", 4680)] }),
          new TableRow({ children: [createColorCell("#3498DB", 2340), createCell("Info Blue", 2340, AlignmentType.CENTER), createCell("Secondary charts, info elements", 4680)] }),
          new TableRow({ children: [createColorCell("#E74C3C", 2340), createCell("Heart Red", 2340, AlignmentType.CENTER), createCell("Favorites, love icons", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Dark Theme Colors (Footer & Special Sections)")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Color Name", 2340), createHeaderCell("Hex Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createColorCell("#0A0A0A", 2340), createCell("Dark Background", 2340, AlignmentType.CENTER), createCell("Footer background, dark sections", 4680)] }),
          new TableRow({ children: [createColorCell("#1A1A1A", 2340), createCell("Dark Card", 2340, AlignmentType.CENTER), createCell("Dark cards, 3D model containers", 4680)] }),
          new TableRow({ children: [createColorCell("#222222", 2340), createCell("Dark Border", 2340, AlignmentType.CENTER), createCell("Dividers in dark sections", 4680)] }),
          new TableRow({ children: [createColorCell("#888888", 2340), createCell("Dark Muted", 2340, AlignmentType.CENTER), createCell("Muted text in dark sections", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 3. Typography
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("3. Typography")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("The typography system uses a system font stack for optimal performance and native feel across platforms.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Font Family Stack")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("This stack ensures consistent rendering across macOS, Windows, and Linux while maintaining excellent readability.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Font Sizes")] }),
      new Table({
        columnWidths: [2340, 2340, 2340, 2340],
        rows: [
          new TableRow({ children: [createHeaderCell("Size Name", 2340), createHeaderCell("Value", 2340), createHeaderCell("Rem Value", 2340), createHeaderCell("Usage", 2340)] }),
          new TableRow({ children: [createCell("Hero Title", 2340), createCell("clamp(3.5rem, 10vw, 6rem)", 2340), createCell("56-96px", 2340), createCell("Landing page hero", 2340)] }),
          new TableRow({ children: [createCell("H1 / Title", 2340), createCell("2.5rem", 2340), createCell("40px", 2340), createCell("Page titles, CTA titles", 2340)] }),
          new TableRow({ children: [createCell("H2 / Section", 2340), createCell("1.5rem", 2340), createCell("24px", 2340), createCell("Section headers", 2340)] }),
          new TableRow({ children: [createCell("H3 / Subsection", 2340), createCell("1.125rem", 2340), createCell("18px", 2340), createCell("Card titles, subsections", 2340)] }),
          new TableRow({ children: [createCell("Body Large", 2340), createCell("1.125rem", 2340), createCell("18px", 2340), createCell("Important body text", 2340)] }),
          new TableRow({ children: [createCell("Body Regular", 2340), createCell("1rem", 2340), createCell("16px", 2340), createCell("Default body text", 2340)] }),
          new TableRow({ children: [createCell("Body Small", 2340), createCell("0.875rem", 2340), createCell("14px", 2340), createCell("Secondary text, labels", 2340)] }),
          new TableRow({ children: [createCell("Caption", 2340), createCell("0.75rem", 2340), createCell("12px", 2340), createCell("Helper text, captions", 2340)] }),
          new TableRow({ children: [createCell("Micro", 2340), createCell("0.6875rem", 2340), createCell("11px", 2340), createCell("Section titles, badges", 2340)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Font Weights")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Weight Name", 2340), createHeaderCell("Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createCell("Regular", 2340), createCell("400", 2340, AlignmentType.CENTER), createCell("Body text, descriptions, navigation", 4680)] }),
          new TableRow({ children: [createCell("Medium", 2340), createCell("500", 2340, AlignmentType.CENTER), createCell("Labels, links, emphasized text", 4680)] }),
          new TableRow({ children: [createCell("Semi-Bold", 2340), createCell("600", 2340, AlignmentType.CENTER), createCell("Subheadings, card titles, buttons", 4680)] }),
          new TableRow({ children: [createCell("Bold", 2340), createCell("700", 2340, AlignmentType.CENTER), createCell("Section titles, important headings", 4680)] }),
          new TableRow({ children: [createCell("Extra Bold", 2340), createCell("800", 2340, AlignmentType.CENTER), createCell("Hero titles, major headings", 4680)] }),
          new TableRow({ children: [createCell("Black", 2340), createCell("900", 2340, AlignmentType.CENTER), createCell("Hero titles, display text", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Line Heights")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Headings: 1.2 - Tight for visual impact")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Body Text: 1.5 - Comfortable reading")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Dense Text: 1.4 - For compact layouts")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 4. Spacing System
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("4. Spacing System")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("The spacing system follows an 8px base unit, providing consistent rhythm throughout the interface.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Spacing Scale")] }),
      new Table({
        columnWidths: [2340, 2340, 2340, 2340],
        rows: [
          new TableRow({ children: [createHeaderCell("Name", 2340), createHeaderCell("Pixels", 2340), createHeaderCell("Rem", 2340), createHeaderCell("Usage", 2340)] }),
          new TableRow({ children: [createCell("xs", 2340), createCell("4px", 2340, AlignmentType.CENTER), createCell("0.25rem", 2340, AlignmentType.CENTER), createCell("Tight gaps, icon spacing", 2340)] }),
          new TableRow({ children: [createCell("sm", 2340), createCell("8px", 2340, AlignmentType.CENTER), createCell("0.5rem", 2340, AlignmentType.CENTER), createCell("Small gaps, inline spacing", 2340)] }),
          new TableRow({ children: [createCell("md", 2340), createCell("12px", 2340, AlignmentType.CENTER), createCell("0.75rem", 2340, AlignmentType.CENTER), createCell("Default component gaps", 2340)] }),
          new TableRow({ children: [createCell("lg", 2340), createCell("16px", 2340, AlignmentType.CENTER), createCell("1rem", 2340, AlignmentType.CENTER), createCell("Section padding, card padding", 2340)] }),
          new TableRow({ children: [createCell("xl", 2340), createCell("24px", 2340, AlignmentType.CENTER), createCell("1.5rem", 2340, AlignmentType.CENTER), createCell("Major section gaps", 2340)] }),
          new TableRow({ children: [createCell("2xl", 2340), createCell("32px", 2340, AlignmentType.CENTER), createCell("2rem", 2340, AlignmentType.CENTER), createCell("Large section spacing", 2340)] }),
          new TableRow({ children: [createCell("3xl", 2340), createCell("48px", 2340, AlignmentType.CENTER), createCell("3rem", 2340, AlignmentType.CENTER), createCell("Page section dividers", 2340)] }),
          new TableRow({ children: [createCell("4xl", 2340), createCell("64px", 2340, AlignmentType.CENTER), createCell("4rem", 2340, AlignmentType.CENTER), createCell("Major layout sections", 2340)] }),
          new TableRow({ children: [createCell("5xl", 2340), createCell("80px", 2340, AlignmentType.CENTER), createCell("5rem", 2340, AlignmentType.CENTER), createCell("Footer padding, hero spacing", 2340)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Layout Spacing")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Sidebar Width: 260px (expanded) / 72-80px (collapsed)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Header Height: 64px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Content Max Width: 1400px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Content Padding: 24px (desktop) / 16px (mobile)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Card Padding: 16-24px")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 5. Component Styles
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("5. Component Styles")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Buttons")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Button Variants")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Variant", 2340), createHeaderCell("Style", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createCell("Primary", 2340), createCell("BG: #A87BFF, Text: #FFFFFF", 2340), createCell("Main CTAs, form submissions", 4680)] }),
          new TableRow({ children: [createCell("Secondary", 2340), createCell("BG: #F3F4F6, Text: #333333", 2340), createCell("Secondary actions, cancel buttons", 4680)] }),
          new TableRow({ children: [createCell("Outline", 2340), createCell("Border: 2px #A87BFF, BG: transparent", 2340), createCell("Tertiary actions, ghost buttons", 4680)] }),
          new TableRow({ children: [createCell("Text", 2340), createCell("BG: transparent, Text: #333333", 2340), createCell("Navigation links, subtle actions", 4680)] }),
          new TableRow({ children: [createCell("Dark", 2340), createCell("BG: #000000, Text: #FFFFFF", 2340), createCell("Landing page, high contrast", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Button Sizes")] }),
      new Table({
        columnWidths: [2340, 2340, 2340, 2340],
        rows: [
          new TableRow({ children: [createHeaderCell("Size", 2340), createHeaderCell("Padding", 2340), createHeaderCell("Font Size", 2340), createHeaderCell("Usage", 2340)] }),
          new TableRow({ children: [createCell("Small (sm)", 2340), createCell("0.5rem 1rem", 2340, AlignmentType.CENTER), createCell("0.875rem", 2340, AlignmentType.CENTER), createCell("Card actions, inline buttons", 2340)] }),
          new TableRow({ children: [createCell("Medium (md)", 2340), createCell("0.75rem 1.5rem", 2340, AlignmentType.CENTER), createCell("1rem", 2340, AlignmentType.CENTER), createCell("Default button size", 2340)] }),
          new TableRow({ children: [createCell("Large (lg)", 2340), createCell("1rem 2rem", 2340, AlignmentType.CENTER), createCell("1.125rem", 2340, AlignmentType.CENTER), createCell("Hero CTAs, prominent actions", 2340)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Cards")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Background: #FFFFFF")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Border Radius: 8px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Shadow: 0 2px 4px rgba(0, 0, 0, 0.05)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Hover Shadow: 0 8px 24px rgba(0, 0, 0, 0.12)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Hover Transform: translateY(-4px)")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Input Fields")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Standard Input")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Background: #FFFFFF")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Border: 1.5px solid #D1D5DB")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Border Radius: 8px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Focus Border: #A87BFF")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Focus Shadow: 0 0 0 3px rgba(168, 123, 255, 0.15)")] }),
      new Paragraph({ spacing: { after: 100 }, children: [] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Floating Label Input")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Label floats on focus/filled state")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Label Font Size: 0.75rem (floating)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Label Background: #FFFFFF (for overlap effect)")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Navigation")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Sidebar Navigation")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Item Padding: 10px 12px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Border Radius: 8px")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Active Background: rgba(168, 123, 255, 0.12)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Hover Background: rgba(168, 123, 255, 0.08)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Active Text Color: #A87BFF")] }),
      new Paragraph({ spacing: { after: 100 }, children: [] }),
      new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun("Top Navigation Bar")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Background: rgba(255, 255, 255, 0.85)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Backdrop Filter: blur(12px)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Border Bottom: 1px solid rgba(0, 0, 0, 0.06)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Height: 64px")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 6. Shadows & Elevation
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("6. Shadows & Elevation")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("Shadows create depth and hierarchy, helping users understand the relationship between elements.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Shadow Scale")] }),
      new Table({
        columnWidths: [2340, 4680, 2340],
        rows: [
          new TableRow({ children: [createHeaderCell("Level", 2340), createHeaderCell("CSS Value", 4680), createHeaderCell("Usage", 2340)] }),
          new TableRow({ children: [createCell("Elevation 1", 2340), createCell("0 1px 3px rgba(0, 0, 0, 0.04)", 4680), createCell("Cards, inputs", 2340)] }),
          new TableRow({ children: [createCell("Elevation 2", 2340), createCell("0 2px 4px rgba(0, 0, 0, 0.05)", 4680), createCell("Default cards", 2340)] }),
          new TableRow({ children: [createCell("Elevation 3", 2340), createCell("0 4px 12px rgba(0, 0, 0, 0.08)", 4680), createCell("Hover states", 2340)] }),
          new TableRow({ children: [createCell("Elevation 4", 2340), createCell("0 8px 24px rgba(0, 0, 0, 0.12)", 4680), createCell("Dropdowns, modals", 2340)] }),
          new TableRow({ children: [createCell("Elevation 5", 2340), createCell("0 10px 40px rgba(0, 0, 0, 0.12)", 4680), createCell("Large dropdowns", 2340)] }),
          new TableRow({ children: [createCell("Button Focus", 2340), createCell("0 0 0 3px rgba(168, 123, 255, 0.4)", 4680), createCell("Focus rings", 2340)] }),
          new TableRow({ children: [createCell("Primary Button", 2340), createCell("0 4px 12px rgba(168, 123, 255, 0.3)", 4680), createCell("CTA buttons", 2340)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 7. Animations & Transitions
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("7. Animations & Transitions")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("Animations enhance user experience by providing visual feedback and guiding attention. The project uses GSAP for complex animations and CSS transitions for simple interactions.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Transition Timing")] }),
      new Table({
        columnWidths: [3120, 3120, 3120],
        rows: [
          new TableRow({ children: [createHeaderCell("Duration", 3120), createHeaderCell("Easing", 3120), createHeaderCell("Usage", 3120)] }),
          new TableRow({ children: [createCell("150ms", 3120, AlignmentType.CENTER), createCell("ease", 3120, AlignmentType.CENTER), createCell("Quick interactions, label transitions", 3120)] }),
          new TableRow({ children: [createCell("200ms", 3120, AlignmentType.CENTER), createCell("ease", 3120, AlignmentType.CENTER), createCell("Standard hover states, buttons", 3120)] }),
          new TableRow({ children: [createCell("300ms", 3120, AlignmentType.CENTER), createCell("ease", 3120, AlignmentType.CENTER), createCell("Card hover, sidebar collapse", 3120)] }),
          new TableRow({ children: [createCell("400ms", 3120, AlignmentType.CENTER), createCell("cubic-bezier(0.4, 0, 0.2, 1)", 3120, AlignmentType.CENTER), createCell("Navbar hide/show", 3120)] }),
          new TableRow({ children: [createCell("500ms", 3120, AlignmentType.CENTER), createCell("ease", 3120, AlignmentType.CENTER), createCell("Page transitions, fade effects", 3120)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("GSAP Easing Functions")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("back.out(1.7) - Bouncy entrance for badges")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("power3.out - Smooth entrance for titles")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("power2.out - Wheel rotation animations")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("cubic-bezier(0.68, -0.55, 0.265, 1.55) - Elastic controller morphing")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Vue Transition Classes")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("fade - Simple opacity transitions")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("dropdown - Opacity + translateY for menus")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("error-slide - Error message animations")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("error-fade - Error fade transitions")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Keyframe Animations")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("spin - Loading spinner rotation (0.75s linear infinite)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("slideUp - Modal entrance (0.4s ease-out)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("smoothScale / smoothScaleBack - Button hover effects")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 8. Border Radius
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("8. Border Radius")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("Consistent border radius creates visual harmony and softness throughout the interface.")] }),

      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Name", 2340), createHeaderCell("Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createCell("Small", 2340), createCell("4px / 0.25rem", 2340, AlignmentType.CENTER), createCell("Tags, small badges, progress bars", 4680)] }),
          new TableRow({ children: [createCell("Default", 2340), createCell("8px / 0.5rem", 2340, AlignmentType.CENTER), createCell("Buttons, inputs, cards, nav items", 4680)] }),
          new TableRow({ children: [createCell("Medium", 2340), createCell("12px / 0.75rem", 2340, AlignmentType.CENTER), createCell("Dropdowns, larger cards, modals", 4680)] }),
          new TableRow({ children: [createCell("Large", 2340), createCell("16px / 1rem", 2340, AlignmentType.CENTER), createCell("Form containers, large cards", 4680)] }),
          new TableRow({ children: [createCell("Full", 2340), createCell("9999px", 2340, AlignmentType.CENTER), createCell("Pills, avatars, badges, rounded buttons", 4680)] }),
          new TableRow({ children: [createCell("Circle", 2340), createCell("50%", 2340, AlignmentType.CENTER), createCell("Circular avatars, icons", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 9. Opacity & Transparency
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("9. Opacity & Transparency")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("Opacity values create depth and visual hierarchy while maintaining accessibility.")] }),

      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Opacity Level", 2340), createHeaderCell("Value", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createCell("Disabled", 2340), createCell("0.6", 2340, AlignmentType.CENTER), createCell("Disabled buttons, inactive states", 4680)] }),
          new TableRow({ children: [createCell("Muted", 2340), createCell("0.7", 2340, AlignmentType.CENTER), createCell("Secondary elements, placeholders", 4680)] }),
          new TableRow({ children: [createCell("Subtle", 2340), createCell("0.85", 2340, AlignmentType.CENTER), createCell("Header backgrounds with blur", 4680)] }),
          new TableRow({ children: [createCell("Light", 2340), createCell("0.9", 2340, AlignmentType.CENTER), createCell("Hover overlays, tooltips", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Common RGBA Values")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.04) - Subtle grid lines")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.05) - Card shadows")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.06) - Borders, dividers")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.08) - Hover shadows")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.12) - Dropdown shadows")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(0, 0, 0, 0.15) - Background grid pattern")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(168, 123, 255, 0.08) - Primary hover background")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(168, 123, 255, 0.12) - Primary active background")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("rgba(168, 123, 255, 0.15) - Focus ring")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 10. Common Tailwind CSS Usage
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("10. Common Tailwind CSS Usage")] }),
      new Paragraph({ spacing: { after: 200 }, children: [new TextRun("The project uses Tailwind CSS utility classes alongside custom scoped CSS for component styling.")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Layout Utilities")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "flex flex-col flex-1 items-center justify-center gap-4", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-16", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "w-full h-full min-h-screen max-w-7xl", font: "Consolas", size: 20 })] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Spacing Utilities")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "p-4 px-6 py-2 m-0 mt-4 mb-8", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "gap-2 space-x-4 space-y-2", font: "Consolas", size: 20 })] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Typography Utilities")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "text-sm text-base text-lg text-xl text-2xl", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "font-medium font-semibold font-bold", font: "Consolas", size: 20 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "text-center text-gray-500 text-primary", font: "Consolas", size: 20 })] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Responsive Breakpoints")] }),
      new Table({
        columnWidths: [2340, 2340, 4680],
        rows: [
          new TableRow({ children: [createHeaderCell("Breakpoint", 2340), createHeaderCell("Min Width", 2340), createHeaderCell("Usage", 4680)] }),
          new TableRow({ children: [createCell("sm", 2340), createCell("640px", 2340, AlignmentType.CENTER), createCell("Small devices, phones", 4680)] }),
          new TableRow({ children: [createCell("md", 2340), createCell("768px", 2340, AlignmentType.CENTER), createCell("Tablets, responsive grid changes", 4680)] }),
          new TableRow({ children: [createCell("lg", 2340), createCell("1024px", 2340, AlignmentType.CENTER), createCell("Laptops, desktop sidebar changes", 4680)] }),
          new TableRow({ children: [createCell("xl", 2340), createCell("1280px", 2340, AlignmentType.CENTER), createCell("Large desktops", 4680)] }),
          new TableRow({ children: [createCell("2xl", 2340), createCell("1536px", 2340, AlignmentType.CENTER), createCell("Extra large screens", 4680)] }),
        ]
      }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // 11. Example Component Code
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("11. Example Component Reference")] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Primary Button Component")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".base-button--primary {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  background-color: #A87BFF;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  color: #ffffff;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  border-radius: 8px;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  transition: all 0.2s ease;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".base-button--primary:hover {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  background-color: #9668f0;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  transform: translateY(-2px);", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Navigation Item Component")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".nav-item {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  display: flex;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  align-items: center;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  gap: 12px;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  padding: 10px 12px;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  font-size: 0.875rem;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  font-weight: 500;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  color: #666;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  border-radius: 8px;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  transition: all 0.2s ease;", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".nav-item:hover {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  background: rgba(168, 123, 255, 0.08);", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  color: #A87BFF;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".nav-item.active {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  background: rgba(168, 123, 255, 0.12);", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  color: #A87BFF;", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Card Component")] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".base-card {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  background-color: #ffffff;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  border-radius: 8px;", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  transition: all 0.3s ease;", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 100 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: ".base-card--hoverable:hover {", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);", font: "Consolas", size: 18 })] }),
      new Paragraph({ shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "  transform: translateY(-4px);", font: "Consolas", size: 18 })] }),
      new Paragraph({ spacing: { after: 200 }, shading: { fill: "F5F5F5", type: ShadingType.CLEAR }, children: [new TextRun({ text: "}", font: "Consolas", size: 18 })] }),

      // 12. Best Practices
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("12. Best Practices")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Accessibility")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Maintain minimum contrast ratio of 4.5:1 for normal text")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Use focus-visible states for keyboard navigation")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Provide alt text for all images")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Ensure interactive elements have minimum 44x44px touch targets")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Performance")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Use CSS transitions over JavaScript animations when possible")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Leverage GSAP for complex animations with will-change optimization")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Use scoped CSS to prevent style leakage")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Optimize 3D model loading with lazy loading strategies")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Responsive Design")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Mobile-first approach with progressive enhancement")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Use clamp() for fluid typography")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Test on multiple screen sizes (320px to 2560px)")] }),
      new Paragraph({ numbering: { reference: "bullet-list", level: 0 }, children: [new TextRun("Consider touch interactions on mobile devices")] }),
      new Paragraph({ spacing: { after: 200 }, children: [] }),

      // Footer
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400 }, children: [new TextRun({ text: "— End of Document —", color: "999999", italics: true })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('UI-Style-Guide.docx', buffer);
  console.log('UI Style Guide created: UI-Style-Guide.docx');
});

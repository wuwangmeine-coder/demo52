const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat, HeadingLevel, BorderStyle,
  WidthType, ShadingType, VerticalAlign, PageNumber, PageBreak
} = require("docx");

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const cellBorders = { top: tableBorder, bottom: tableBorder, left: tableBorder, right: tableBorder };
const headerShading = { fill: "2B5797", type: ShadingType.CLEAR };
const headerTextProps = { bold: true, size: 20, color: "FFFFFF", font: "Arial" };
const bodyTextProps = { size: 20, font: "Arial" };

function headerCell(text, width) {
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    shading: headerShading,
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, ...headerTextProps })] })]
  });
}

function bodyCell(text, width, opts = {}) {
  const children = typeof text === "string"
    ? [new Paragraph({ children: [new TextRun({ text, ...bodyTextProps, ...opts })] })]
    : text;
  return new TableCell({
    borders: cellBorders,
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    children
  });
}

function makeTable(headers, rows, colWidths) {
  return new Table({
    columnWidths: colWidths,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => headerCell(h, colWidths[i])) }),
      ...rows.map(row => new TableRow({ children: row.map((cell, i) => bodyCell(cell, colWidths[i])) }))
    ]
  });
}

function heading1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 }, children: [new TextRun(text)] });
}

function heading2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 160 }, children: [new TextRun(text)] });
}

function heading3(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 120 }, children: [new TextRun(text)] });
}

function para(text, opts = {}) {
  return new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text, font: "Arial", size: 22, ...opts })] });
}

function bulletItem(text, ref = "bullet-list") {
  return new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 80 }, children: [new TextRun({ text, font: "Arial", size: 22 })] });
}

function numberedItem(text, ref) {
  return new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 80 }, children: [new TextRun({ text, font: "Arial", size: 22 })] });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    indent: { left: 360 },
    shading: { fill: "F2F2F2", type: ShadingType.CLEAR },
    children: [new TextRun({ text, font: "Consolas", size: 18, color: "333333" })]
  });
}

function emptyLine() {
  return new Paragraph({ spacing: { after: 60 }, children: [] });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { size: 56, bold: true, color: "1F3864", font: "Arial" }, paragraph: { spacing: { before: 240, after: 120 }, alignment: AlignmentType.CENTER } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 32, bold: true, color: "1F3864", font: "Arial" }, paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 28, bold: true, color: "2B5797", font: "Arial" }, paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 24, bold: true, color: "404040", font: "Arial" }, paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 } }
    ]
  },
  numbering: {
    config: [
      { reference: "bullet-list", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-1", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-3", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-4", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "num-5", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-2", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-3", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-4", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-5", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-6", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-7", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "bullet-8", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ]
  },
  sections: [
    {
      properties: {
        page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
      },
      headers: {
        default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Epitome \u7535\u5546\u5e73\u53f0 - \u6570\u636e\u5e93\u8bbe\u8ba1\u5206\u6790\u62a5\u544a", font: "Arial", size: 18, color: "999999" })] })] })
      },
      footers: {
        default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "\u7b2c ", font: "Arial", size: 18, color: "999999" }), new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 18, color: "999999" }), new TextRun({ text: " \u9875 / \u5171 ", font: "Arial", size: 18, color: "999999" }), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: "Arial", size: 18, color: "999999" }), new TextRun({ text: " \u9875", font: "Arial", size: 18, color: "999999" })] })] })
      },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun("Epitome \u7535\u5546\u5e73\u53f0\u6570\u636e\u5e93\u8bbe\u8ba1\u5206\u6790\u62a5\u544a")] }),
        para("\u9879\u76ee\u540d\u79f0\uff1aEpitome \u9c9c\u82b1\u5b9a\u5236\u7535\u5546\u5e73\u53f0", { color: "666666" }),
        para("\u6280\u672f\u67b6\u6784\uff1aMySQL + Spring Boot JPA + Vue 3", { color: "666666" }),
        para("\u62a5\u544a\u65e5\u671f\uff1a2026\u5e745\u67088\u65e5", { color: "666666" }),
        emptyLine(),

        heading1("\u4e00\u3001\u9879\u76ee\u6982\u8ff0"),
        para("Epitome \u662f\u4e00\u4e2a\u4ee5\u9c9c\u82b1\u5b9a\u5236\u4e3a\u6838\u5fc3\u7279\u8272\u7684\u7535\u5546\u5e73\u53f0\uff0c\u91c7\u7528 MySQL \u5173\u7cfb\u578b\u6570\u636e\u5e93\u5b58\u50a8\u7ed3\u6784\u5316\u7684\u4e1a\u52a1\u6570\u636e\uff0c\u901a\u8fc7 Spring Boot JPA \u6846\u67b6\u5b9e\u73b0\u6570\u636e\u8bbf\u95ee\u5c42\u3002\u5e73\u53f0\u652f\u6301\u6d88\u8d39\u8005\u6d4f\u89c8\u5546\u54c1\u3001\u5728\u7ebf3D\u5b9a\u5236\u3001\u4e0b\u5355\u8d2d\u4e70\u3001\u5546\u5bb6\u7ba1\u7406\u7b49\u5b8c\u6574\u7535\u5546\u95ed\u73af\u3002\u6570\u636e\u5e93\u8bbe\u8ba1\u5171\u5305\u542b 24 \u5f20\u6570\u636e\u8868\uff0c\u8986\u76d6\u7528\u6237\u7cfb\u7edf\u3001\u5546\u54c1\u7ba1\u7406\u3001\u4ea4\u6613\u7cfb\u7edf\u3001\u5b9a\u5236\u670d\u52a1\u3001\u8425\u9500\u4f18\u60e0\u3001\u8bc4\u4ef7\u4e92\u52a8\u3001\u6d88\u606f\u901a\u77e5\u3001\u552e\u540e\u8d22\u52a1\u7b49 8 \u5927\u4e1a\u52a1\u6a21\u5757\u3002"),
        emptyLine(),

        heading1("\u4e8c\u3001\u6838\u5fc3\u6570\u636e\u8868\u603b\u89c8"),
        makeTable(
          ["\u6a21\u5757", "\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u652f\u6491"],
          [
            ["\u7528\u6237\u4e0e\u6743\u9650", "users", "email, passwordHash, role, avatar", "\u7528\u6237\u6ce8\u518c\u767b\u5f55\u3001\u89d2\u8272\u533a\u5206"],
            ["\u7528\u6237\u4e0e\u6743\u9650", "addresses", "userId, recipientName, phone, city, isDefault", "\u6536\u8d27\u5730\u5740\u7ba1\u7406"],
            ["\u5e97\u94fa\u4e0e\u5546\u54c1", "stores", "merchantId, name, logoUrl, subdomain, themeColor", "\u5546\u5bb6\u5e97\u94fa\u521b\u5efa\u3001\u4e3b\u9898\u5b9a\u5236"],
            ["\u5e97\u94fa\u4e0e\u5546\u54c1", "products", "storeId, categoryId, basePrice, modelUrl, status", "\u5546\u54c1\u53d1\u5e03\u3001\u591a\u72b6\u6001\u7ba1\u7406"],
            ["\u5e97\u94fa\u4e0e\u5546\u54c1", "categories", "name, parentId(\u81ea\u5173\u8054)", "\u6811\u5f62\u5206\u7c7b\u7ed3\u6784"],
            ["\u5e97\u94fa\u4e0e\u5546\u54c1", "brands", "-", "\u54c1\u724c\u7ba1\u7406"],
            ["\u5e97\u94fa\u4e0e\u5546\u54c1", "skus", "productId, attributes(JSON), price, stock", "\u5546\u54c1\u89c4\u683c\u53d8\u4f53"],
            ["\u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355", "cart_items", "userId, skuId, quantity", "\u8d2d\u7269\u8f66\u7ba1\u7406"],
            ["\u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355", "orders", "userId, storeId, status, totalAmount, discountAmount", "\u8ba2\u5355\u5168\u751f\u547d\u5468\u671f\u7ba1\u7406"],
            ["\u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355", "order_items", "orderId, skuId, quantity, unitPrice", "\u8ba2\u5355\u5546\u54c1\u5feb\u7167"],
            ["\u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355", "order_timeline", "orderId, status, message", "\u8ba2\u5355\u72b6\u6001\u65f6\u95f4\u7ebf\u8ffd\u8e2a"],
            ["\u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355", "transactions", "-", "\u652f\u4ed8\u6d41\u6c34\u8bb0\u5f55"],
            ["3D\u5b9a\u5236\u670d\u52a1", "customization_schemes", "userId, productId, configuration(JSON), calculatedPrice, shareCode", "\u5b9a\u5236\u65b9\u6848\u4fdd\u5b58\u3001\u5206\u4eab"],
            ["3D\u5b9a\u5236\u670d\u52a1", "material_library", "category, textureUrl, colorHex, properties(JSON)", "\u6750\u8d28\u5e93\u7ba1\u7406\u30013D\u6e32\u67d3\u53c2\u6570"],
            ["3D\u5b9a\u5236\u670d\u52a1", "color_schemes", "primaryColor, secondaryColor, schemeType", "\u914d\u8272\u65b9\u6848\u9884\u8bbe"],
            ["3D\u5b9a\u5236\u670d\u52a1", "packaging_styles", "modelUrl, basePrice, availableColors(JSON)", "\u5305\u88c5\u6837\u5f0f\u5e93\u3001\u4ef7\u683c\u8ba1\u7b97"],
            ["\u8425\u9500\u4f18\u60e0", "coupons", "storeId, code, discountType, value, minPurchase, validFrom, validUntil", "\u4f18\u60e0\u5238\u521b\u5efa\u3001\u4f7f\u7528\u89c4\u5219"],
            ["\u8425\u9500\u4f18\u60e0", "user_coupons", "userId, couponId, status", "\u7528\u6237\u9886\u5238\u8bb0\u5f55"],
            ["\u8bc4\u4ef7\u4e0e\u793e\u4ea4", "reviews", "productId, userId, rating, content, images", "\u5546\u54c1\u8bc4\u4ef7\u3001\u56fe\u6587\u8bc4\u4ef7"],
            ["\u8bc4\u4ef7\u4e0e\u793e\u4ea4", "review_likes", "reviewId, userId(\u8054\u5408\u552f\u4e00)", "\u8bc4\u4ef7\u70b9\u8d5e\u3001\u9632\u91cd\u590d"],
            ["\u6d88\u606f\u901a\u77e5", "consumer_messages", "consumerId, merchantId, orderId, sender, isRead", "\u4e70\u5bb6\u5356\u5bb6\u5373\u65f6\u901a\u8baf"],
            ["\u6d88\u606f\u901a\u77e5", "merchant_notifications", "merchantId, orderId, type, isRead", "\u5546\u5bb6\u901a\u77e5\u4e2d\u5fc3"],
            ["\u552e\u540e\u4e0e\u8d22\u52a1", "after_sales", "orderId, type, status, refundAmount", "\u9000\u6362\u8d27\u7533\u8bf7\u3001\u552e\u540e\u6d41\u7a0b"],
          ],
          [1400, 2200, 3200, 2560]
        ),
        emptyLine(),

        heading1("\u4e09\u3001\u5404\u6a21\u5757\u8be6\u7ec6\u5206\u6790"),

        heading2("3.1 \u7528\u6237\u4e0e\u6743\u9650\u6a21\u5757"),
        para("\u7528\u6237\u7cfb\u7edf\u662f\u6574\u4e2a\u5e73\u53f0\u7684\u57fa\u7840\uff0c\u901a\u8fc7 Role \u679a\u4e3e\u5b9e\u73b0 CONSUMER/MERCHANT \u53cc\u89d2\u8272\u8bbe\u8ba1\uff0c\u5355\u4e00\u7528\u6237\u53ef\u540c\u65f6\u62e5\u6709\u6d88\u8d39\u8005\u548c\u5546\u5bb6\u8eab\u4efd\u3002"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["users", "email, passwordHash, nickname, role, avatar, storeName, contactPhone", "\u7528\u6237\u6ce8\u518c\u767b\u5f55\u3001\u89d2\u8272\u533a\u5206\uff08CONSUMER/MERCHANT\uff09\u3001\u4e2a\u4eba\u8d44\u6599\u7ba1\u7406"],
            ["addresses", "userId, recipientName, phone, addressLine, city, state, zipCode, isDefault", "\u6536\u8d27\u5730\u5740\u7ba1\u7406\u3001\u8ba2\u5355\u914d\u9001\u5730\u5740\u9009\u62e9\u3001\u9ed8\u8ba4\u5730\u5740\u8bbe\u7f6e"],
            ["roles", "Role\u679a\u4e3e", "RBAC\u6743\u9650\u63a7\u5236\u57fa\u7840"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("\u7528\u6237\u6ce8\u518c/\u767b\u5f55\uff08AuthController\uff09", "bullet-2"),
        bulletItem("\u4e2a\u4eba\u4e2d\u5fc3\u8bbe\u7f6e\uff08UserSettings.vue\uff09", "bullet-2"),
        bulletItem("\u5730\u5740\u7c3f\u7ba1\u7406\uff08AddressManage.vue\uff09", "bullet-2"),
        emptyLine(),

        heading2("3.2 \u5e97\u94fa\u4e0e\u5546\u54c1\u7ba1\u7406\u6a21\u5757"),
        para("\u5e97\u94fa\u4e0e\u5546\u54c1\u6a21\u5757\u662f\u5e73\u53f0\u7684\u6838\u5fc3\u4e1a\u52a1\u57fa\u7840\uff0c\u652f\u6301\u591a\u5e97\u94fa\u3001\u591a\u5206\u7c7b\u3001\u591a\u89c4\u683c\u7684\u5546\u54c1\u7ba1\u7406\u4f53\u7cfb\u3002\u5546\u54c1\u8868\u7279\u522b\u652f\u6301 3D \u6a21\u578b\u5b58\u50a8\uff08modelUrl\uff09\uff0c\u4e3a\u5b9a\u5236\u670d\u52a1\u63d0\u4f9b\u6570\u636e\u57fa\u7840\u3002"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["stores", "merchantId, name, description, logoUrl, bannerUrl, subdomain, category, themeColor, themeLayout, verificationUrl, status", "\u5546\u5bb6\u5e97\u94fa\u521b\u5efa\u3001\u5e97\u94fa\u4e3b\u9898\u5b9a\u5236\u3001\u5b50\u57df\u540d\u8bbf\u95ee\u3001\u5e97\u94fa\u5ba1\u6838"],
            ["products", "storeId, categoryId, brandId, name, basePrice, status(DRAFT/ONLINE/OFFLINE), thumbnail, images, modelUrl(3D), tags, seo(JSON), visibility", "\u5546\u54c1\u53d1\u5e03\u3001\u591a\u72b6\u6001\u7ba1\u7406\u30013D\u6a21\u578b\u5c55\u793a\u3001SEO\u4f18\u5316"],
            ["categories", "name, parentId(\u81ea\u5173\u8054)", "\u6811\u5f62\u5206\u7c7b\u7ed3\u6784\uff0c\u652f\u6301\u591a\u7ea7\u5206\u7c7b"],
            ["brands", "-", "\u54c1\u724c\u7ba1\u7406"],
            ["skus", "productId, attributes(JSON), price, stock, isActive", "\u5546\u54c1\u89c4\u683c\u53d8\u4f53\uff08\u4e0d\u540c\u989c\u8272/\u5c3a\u5bf8\uff09\u3001\u5e93\u5b58\u7ba1\u7406"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("\u5e97\u94fa\u521b\u5efa\u6d41\u7a0b\uff08StoreCreation.vue\uff09", "bullet-3"),
        bulletItem("\u5546\u54c1 CRUD \u7ba1\u7406\uff08MerchantProducts.vue\uff09", "bullet-3"),
        bulletItem("\u5546\u54c1\u5217\u8868\u5c55\u793a\uff08ProductListing.vue\uff09", "bullet-3"),
        bulletItem("\u5546\u54c1\u8be6\u60c5\u9875 3D \u5c55\u793a\uff08ProductDetail.vue\uff09", "bullet-3"),
        bulletItem("\u5206\u7c7b\u7b5b\u9009\u5bfc\u822a", "bullet-3"),
        emptyLine(),

        heading2("3.3 \u8d2d\u7269\u8f66\u4e0e\u8ba2\u5355\u4ea4\u6613\u6a21\u5757"),
        para("\u8ba2\u5355\u4ea4\u6613\u662f\u7535\u5546\u5e73\u53f0\u7684\u6838\u5fc3\u4e1a\u52a1\u6d41\uff0c\u8986\u76d6\u4ece\u8d2d\u7269\u8f66\u5230\u4e0b\u5355\u3001\u652f\u4ed8\u3001\u53d1\u8d27\u3001\u786e\u8ba4\u6536\u8d27\u7684\u5168\u6d41\u7a0b\u3002\u8ba2\u5355\u91c7\u7528\u201cORD-2024-XXX\u201d\u683c\u5f0f\u7684\u552f\u4e00\u7f16\u53f7\uff0c\u91d1\u989d\u660e\u7ec6\u62c6\u5206\u4e3a\u5546\u54c1\u5c0f\u8ba1\u3001\u8fd0\u8d39\u3001\u4f18\u60e0\u6298\u6263\u3001\u7a0e\u8d39\u7b49\u3002"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["cart_items", "userId, skuId, quantity", "\u8d2d\u7269\u8f66\u6dfb\u52a0/\u5220\u9664/\u6570\u91cf\u4fee\u6539"],
            ["orders", "id(ORD-2024-XXX), userId, storeId, status, paymentStatus, shippingAddress(JSON), billingAddress(JSON), totalAmount, subtotal, shippingAmount, discountAmount, taxAmount", "\u8ba2\u5355\u5168\u751f\u547d\u5468\u671f\u7ba1\u7406\u3001\u91d1\u989d\u660e\u7ec6\u8ba1\u7b97"],
            ["order_items", "orderId, skuId, quantity, unitPrice, name, image", "\u8ba2\u5355\u5546\u54c1\u5feb\u7167\uff08\u9632\u6b62\u540e\u7eed\u4ef7\u683c\u53d8\u52a8\u5f71\u54cd\uff09"],
            ["order_timeline", "orderId, status, message", "\u8ba2\u5355\u72b6\u6001\u65f6\u95f4\u7ebf\u8ffd\u8e2a"],
            ["transactions", "-", "\u652f\u4ed8\u6d41\u6c34\u8bb0\u5f55"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u8ba2\u5355\u72b6\u6001\u673a\uff1a", { bold: true }),
        codeBlock("PENDING_PAYMENT \u2192 PAID \u2192 PROCESSING \u2192 SHIPPED \u2192 DELIVERED \u2192 COMPLETED / CANCELLED"),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("\u8d2d\u7269\u8f66\u7ba1\u7406\uff08ShoppingCart.vue\uff09", "bullet-4"),
        bulletItem("\u7ed3\u8d26\u4e0b\u5355\u6d41\u7a0b\uff08Checkout.vue\uff09", "bullet-4"),
        bulletItem("\u8ba2\u5355\u5217\u8868\u67e5\u770b\uff08MyOrders.vue\uff09", "bullet-4"),
        bulletItem("\u8ba2\u5355\u8be6\u60c5\u8ffd\u8e2a\uff08OrderDetail.vue\uff09", "bullet-4"),
        bulletItem("\u5546\u5bb6\u8ba2\u5355\u7ba1\u7406\uff08MerchantOrders.vue\uff09", "bullet-4"),
        emptyLine(),

        heading2("3.4 3D\u5b9a\u5236\u670d\u52a1\u6a21\u5757\uff08\u9879\u76ee\u6838\u5fc3\u7279\u8272\uff09"),
        para("3D\u5b9a\u5236\u670d\u52a1\u662f\u672c\u5e73\u53f0\u7684\u6838\u5fc3\u7ade\u4e89\u529b\uff0c\u5141\u8bb8\u7528\u6237\u5728\u7ebf\u9009\u62e9\u82b1\u6750\u3001\u914d\u8272\u3001\u5305\u88c5\u7b49\u5143\u7d20\uff0c\u5b9e\u65f6\u9884\u89c8 3D \u6548\u679c\u5e76\u52a8\u6001\u8ba1\u7b97\u4ef7\u683c\u3002\u5b9a\u5236\u65b9\u6848\u91c7\u7528 JSON \u5b57\u6bb5\u5b58\u50a8\u590d\u6742\u914d\u7f6e\uff0c\u517c\u987e\u7075\u6d3b\u6027\u4e0e\u67e5\u8be2\u4fbf\u5229\u6027\u3002"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["customization_schemes", "userId, productId, name, description, configuration(JSON), previewImageUrl, calculatedPrice, status(DRAFT/SAVED/SHARED/ORDERED), shareCode(\u552f\u4e00), shareExpiresAt", "\u5b9a\u5236\u65b9\u6848\u4fdd\u5b58\u3001JSON\u7075\u6d3b\u914d\u7f6e\u3001\u793e\u4ea4\u5206\u4eab\u3001\u4ef7\u683c\u8ba1\u7b97"],
            ["material_library", "name, category(FLOWER_TEXTURE/PACKAGING/DECORATION), textureUrl, thumbnailUrl, colorHex, materialType, properties(JSON: roughness/metalness)", "\u6750\u8d28\u5e93\u7ba1\u7406\uff08\u82b1\u6750\u7eb9\u7406/\u5305\u88c5\u7eb8/\u88c5\u9970\u54c1\uff09\u30013D\u6e32\u67d3\u53c2\u6570\u5b58\u50a8"],
            ["color_schemes", "name, primaryColor, secondaryColor, accentColor, schemeType(WARM/COOL/NEUTRAL/PASTEL/VIBRANT), isPreset", "\u914d\u8272\u65b9\u6848\u9884\u8bbe\u3001\u8272\u5f69\u642d\u914d\u63a8\u8350"],
            ["packaging_styles", "name, modelUrl(3D\u6a21\u578b), textureUrl, thumbnailUrl, basePrice, materialType, availableColors(JSON), dimensions", "\u5305\u88c5\u6837\u5f0f\u5e93\u3001\u4ef7\u683c\u8ba1\u7b97\u57fa\u51c6\u3001\u53ef\u9009\u989c\u8272\u914d\u7f6e"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u5b9a\u5236\u65b9\u6848\u72b6\u6001\u673a\uff1a", { bold: true }),
        codeBlock("DRAFT \u2192 SAVED \u2192 SHARED \u2192 ORDERED"),
        para("JSON \u914d\u7f6e\u793a\u4f8b\uff1a", { bold: true }),
        codeBlock('configuration: {"flowers":[{"type":"rose","color":"#E74C3C","count":12}], "packaging":"classic_wrap", "colors":{"primary":"#E74C3C"}}'),
        codeBlock('properties: {"roughness": 0.6, "metalness": 0.1}'),
        para("\u5206\u4eab\u529f\u80fd\u8bbe\u8ba1\uff1a", { bold: true }),
        bulletItem("\u751f\u6210\u552f\u4e00 shareCode\uff0864\u4f4d\u5b57\u7b26\u4e32\uff09", "bullet-5"),
        bulletItem("\u8bbe\u7f6e\u5206\u4eab\u8fc7\u671f\u65f6\u95f4\uff08\u9ed8\u8ba47\u5929\uff09", "bullet-5"),
        bulletItem("\u652f\u6301\u6309\u5206\u4eab\u7801\u67e5\u8be2\u65b9\u6848", "bullet-5"),
        bulletItem("\u589e\u5f3a\u5e73\u53f0\u793e\u4ea4\u5c5e\u6027\u548c\u7528\u6237\u7c98\u6027", "bullet-5"),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("3D\u5b9a\u5236\u5de5\u4f5c\u5ba4\uff08CustomizationStudio.vue\uff09", "bullet-6"),
        bulletItem("\u5b9e\u65f6\u6750\u8d28\u5207\u6362\uff08MaterialSelector.vue\uff09", "bullet-6"),
        bulletItem("\u914d\u8272\u65b9\u6848\u9009\u62e9\uff08ColorPalette.vue\uff09", "bullet-6"),
        bulletItem("\u5b9a\u5236\u65b9\u6848\u4fdd\u5b58\u4e0e\u7ba1\u7406\uff08CustomizationSchemeController\uff09", "bullet-6"),
        bulletItem("\u6211\u7684\u5b9a\u5236\u8d44\u4ea7\uff08MyAssets.vue\uff09", "bullet-6"),
        bulletItem("\u4ef7\u683c\u52a8\u6001\u8ba1\u7b97\uff08priceCalculator.js\uff09", "bullet-6"),
        emptyLine(),

        heading2("3.5 \u8425\u9500\u4f18\u60e0\u6a21\u5757"),
        para("\u4f18\u60e0\u5238\u7cfb\u7edf\u652f\u6301\u767e\u5206\u6bd4\u6298\u6263\u548c\u56fa\u5b9a\u91d1\u989d\u4e24\u79cd\u7c7b\u578b\uff0c\u901a\u8fc7\u6700\u4f4e\u6d88\u8d39\u989d\u3001\u6700\u5927\u4f18\u60e0\u989d\u3001\u6709\u6548\u671f\u7b49\u5b57\u6bb5\u5b9e\u73b0\u7cbe\u7ec6\u5316\u7684\u4f18\u60e0\u89c4\u5219\u63a7\u5236\u3002"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["coupons", "storeId, productId, code(\u552f\u4e0064\u4f4d), discountType(PERCENTAGE/FIXED), value, minPurchase, maxDiscount, status, validFrom, validUntil, usedBy, usedOrderId", "\u4f18\u60e0\u5238\u521b\u5efa\u3001\u4f7f\u7528\u89c4\u5219\u3001\u6709\u6548\u671f\u63a7\u5236"],
            ["user_coupons", "userId, couponId, status", "\u7528\u6237\u9886\u5238\u8bb0\u5f55\u3001\u9632\u6b62\u91cd\u590d\u9886\u53d6"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("\u5546\u5bb6\u4f18\u60e0\u5238\u7ba1\u7406\uff08Coupons.vue\uff09", "bullet-7"),
        bulletItem("\u6d88\u8d39\u8005\u9886\u5238\u4e2d\u5fc3", "bullet-7"),
        bulletItem("\u7ed3\u7b97\u65f6\u81ea\u52a8\u5e94\u7528\u4f18\u60e0", "bullet-7"),
        emptyLine(),

        heading2("3.6 \u8bc4\u4ef7\u4e0e\u793e\u4ea4\u4e92\u52a8\u6a21\u5757"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["reviews", "productId, userId, rating(1-5\u661f), title, content, images, likeCount", "\u5546\u54c1\u8bc4\u4ef7\u3001\u56fe\u6587\u8bc4\u4ef7\u3001\u8bc4\u5206\u7edf\u8ba1"],
            ["review_likes", "reviewId, userId(\u8054\u5408\u552f\u4e00\u7ea6\u675f)", "\u8bc4\u4ef7\u70b9\u8d5e\u3001\u9632\u6b62\u91cd\u590d\u70b9\u8d5e"]
          ],
          [1800, 4200, 3360]
        ),
        para("\u6302\u94a9\u529f\u80fd\uff1a", { bold: true }),
        bulletItem("\u5546\u54c1\u8bc4\u4ef7\u63d0\u4ea4\uff08FeedbackRating.vue\uff09", "bullet-8"),
        bulletItem("\u8bc4\u4ef7\u70b9\u8d5e\u4e92\u52a8", "bullet-8"),
        bulletItem("\u5546\u54c1\u8be6\u60c5\u9875\u5c55\u793a\u8bc4\u4ef7", "bullet-8"),
        emptyLine(),

        heading2("3.7 \u6d88\u606f\u901a\u77e5\u6a21\u5757"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["consumer_messages", "consumerId, merchantId, orderId, content, sender(consumer/merchant), isRead, type(text/image)", "\u4e70\u5bb6\u5356\u5bb6\u5373\u65f6\u901a\u8baf\u3001\u8ba2\u5355\u76f8\u5173\u54a8\u8be2"],
            ["merchant_notifications", "merchantId, orderId, type, message, isRead", "\u5546\u5bb6\u901a\u77e5\u4e2d\u5fc3\uff08\u65b0\u8ba2\u5355/\u9000\u6b3e\u7533\u8bf7\u7b49\uff09"]
          ],
          [2200, 3800, 3360]
        ),
        emptyLine(),

        heading2("3.8 \u552e\u540e\u4e0e\u8d22\u52a1\u6a21\u5757"),
        makeTable(
          ["\u6570\u636e\u8868", "\u6838\u5fc3\u5b57\u6bb5", "\u529f\u80fd\u8bf4\u660e"],
          [
            ["after_sales", "orderId, type(REFUND/RETURN/EXCHANGE), status, reason, refundAmount", "\u9000\u6362\u8d27\u7533\u8bf7\u3001\u552e\u540e\u6d41\u7a0b\u8ddf\u8e2a"]
          ],
          [2200, 3800, 3360]
        ),
        emptyLine(),

        new Paragraph({ children: [new PageBreak()] }),

        heading1("\u56db\u3001\u6570\u636e\u5e93\u8bbe\u8ba1\u7279\u70b9\u603b\u7ed3"),

        heading2("4.1 JSON\u5b57\u6bb5\u7684\u7075\u6d3b\u8fd0\u7528"),
        para("\u9879\u76ee\u4e2d\u591a\u5904\u4f7f\u7528 JSON \u5b57\u6bb5\u5b58\u50a8\u975e\u7ed3\u6784\u5316\u6570\u636e\uff0c\u517c\u987e\u4e86\u5173\u7cfb\u578b\u6570\u636e\u5e93\u7684\u5b8c\u6574\u6027\u548c\u975e\u5173\u7cfb\u578b\u6570\u636e\u5e93\u7684\u7075\u6d3b\u6027\uff1a"),
        numberedItem("customization_schemes.configuration - \u5b58\u50a8\u590d\u6742\u5b9a\u5236\u53c2\u6570\uff08\u82b1\u6750\u3001\u914d\u8272\u3001\u5305\u88c5\u7ec4\u5408\uff09", "num-1"),
        numberedItem("material_library.properties - \u5b58\u50a8 3D \u6e32\u67d3\u7269\u7406\u5c5e\u6027\uff08roughness/metalness\uff09", "num-1"),
        numberedItem("product.tags / product.seo - \u6269\u5c55\u5c5e\u6027\u5b58\u50a8", "num-1"),
        numberedItem("packaging_styles.available_colors - \u53ef\u9009\u989c\u8272\u6570\u7ec4", "num-1"),
        numberedItem("order.shippingAddress / billingAddress - \u7ed3\u6784\u5316\u5730\u5740\u6570\u636e", "num-1"),
        emptyLine(),

        heading2("4.2 \u5b8c\u5584\u7684\u7d22\u5f15\u7b56\u7565"),
        codeBlock("INDEX idx_review_product (product_id)"),
        codeBlock("INDEX idx_consumer_merchant (consumer_id, merchant_id)"),
        codeBlock("UNIQUE KEY uk_review_user (review_id, user_id)"),
        codeBlock("INDEX idx_review_product_created (product_id, created_at)"),
        codeBlock("INDEX idx_order_id (order_id)"),
        emptyLine(),

        heading2("4.3 \u72b6\u6001\u673a\u8bbe\u8ba1"),
        para("\u7cfb\u7edf\u91c7\u7528\u679a\u4e3e\u72b6\u6001\u673a\u6a21\u5f0f\uff0c\u786e\u4fdd\u4e1a\u52a1\u6d41\u7a0b\u7684\u89c4\u8303\u6027\u548c\u53ef\u8ffd\u6eaf\u6027\uff1a"),
        numberedItem("\u8ba2\u5355\u72b6\u6001\uff1aPENDING_PAYMENT \u2192 PAID \u2192 PROCESSING \u2192 SHIPPED \u2192 DELIVERED \u2192 COMPLETED / CANCELLED", "num-2"),
        numberedItem("\u5b9a\u5236\u65b9\u6848\u72b6\u6001\uff1aDRAFT \u2192 SAVED \u2192 SHARED \u2192 ORDERED", "num-2"),
        numberedItem("\u5546\u54c1\u72b6\u6001\uff1aDRAFT \u2192 ONLINE / OFFLINE", "num-2"),
        numberedItem("\u652f\u4ed8\u72b6\u6001\uff1aUNPAID \u2192 PAID / REFUNDED", "num-2"),
        emptyLine(),

        heading2("4.4 \u793e\u4ea4\u5316\u5206\u4eab\u673a\u5236"),
        para("\u5b9a\u5236\u65b9\u6848\u7684\u5206\u4eab\u529f\u80fd\u662f\u5e73\u53f0\u793e\u4ea4\u5c5e\u6027\u7684\u91cd\u8981\u4f53\u73b0\uff1a"),
        numberedItem("share_code\uff1a\u552f\u4e00\u6807\u8bc6\uff0864\u4f4d\u5b57\u7b26\u4e32\uff09\uff0c\u652f\u6301\u6309\u5206\u4eab\u7801\u67e5\u8be2\u65b9\u6848", "num-3"),
        numberedItem("share_expires_at\uff1a\u5206\u4eab\u8fc7\u671f\u65f6\u95f4\uff0c\u9ed8\u8ba47\u5929\u6709\u6548\u671f", "num-3"),
        numberedItem("\u589e\u5f3a\u5e73\u53f0\u793e\u4ea4\u4f20\u64ad\u548c\u7528\u6237\u7c98\u6027", "num-3"),
        emptyLine(),

        heading2("4.5 \u6570\u636e\u5b8c\u6574\u6027\u4fdd\u969c"),
        numberedItem("\u5916\u952e\u7ea6\u675f\uff1a\u7528\u6237-\u8ba2\u5355-\u5546\u54c1\u7ea7\u8054\u5220\u9664", "num-4"),
        numberedItem("\u8054\u5408\u552f\u4e00\u7ea6\u675f\uff1a\u9632\u6b62\u91cd\u590d\u64cd\u4f5c\uff08\u5982\u91cd\u590d\u70b9\u8d5e\uff09", "num-4"),
        numberedItem("\u7ea7\u8054\u5220\u9664\u7b56\u7565\uff1a\u4e3b\u8868\u5220\u9664\u65f6\u81ea\u52a8\u6e05\u7406\u5173\u8054\u6570\u636e", "num-4"),
        emptyLine(),

        heading1("\u4e94\u3001\u529f\u80fd\u8986\u76d6\u5ea6\u8bc4\u4f30"),
        makeTable(
          ["\u4e1a\u52a1\u57df", "\u6570\u636e\u8868\u6570\u91cf", "\u529f\u80fd\u5b8c\u6574\u5ea6", "\u8bc4\u4ef7"],
          [
            ["\u7528\u6237\u7cfb\u7edf", "3\u5f20\u8868", "\u5b8c\u6574", "\u652f\u6301\u53cc\u89d2\u8272\u3001\u5730\u5740\u7ba1\u7406"],
            ["\u5546\u54c1\u7ba1\u7406", "5\u5f20\u8868", "\u5b8c\u6574", "\u652f\u6301SKU/3D/SEO/\u591a\u72b6\u6001"],
            ["\u4ea4\u6613\u7cfb\u7edf", "6\u5f20\u8868", "\u5b8c\u6574", "\u5168\u6d41\u7a0b\u8986\u76d6\u3001\u91d1\u989d\u660e\u7ec6\u62c6\u5206"],
            ["3D\u5b9a\u5236\u670d\u52a1", "4\u5f20\u8868", "\u5b8c\u6574", "\u6838\u5fc3\u7279\u8272\u7a81\u51fa\u3001JSON\u7075\u6d3b\u914d\u7f6e"],
            ["\u8425\u9500\u7cfb\u7edf", "2\u5f20\u8868", "\u57fa\u7840\u5b8c\u5584", "\u652f\u6301\u591a\u7c7b\u578b\u4f18\u60e0\u5238"],
            ["\u793e\u4ea4\u4e92\u52a8", "2\u5f20\u8868", "\u57fa\u7840\u5b8c\u5584", "\u8bc4\u4ef7+\u6d88\u606f\u901a\u8baf"],
            ["\u552e\u540e\u8d22\u52a1", "2\u5f20\u8868", "\u57fa\u7840\u529f\u80fd", "\u652f\u6301\u9000\u6362\u8d27\u6d41\u7a0b"]
          ],
          [2000, 1800, 1800, 3760]
        ),
        emptyLine(),

        heading1("\u516d\u3001\u5173\u952e\u4ee3\u7801\u4f4d\u7f6e\u901f\u67e5"),
        makeTable(
          ["\u529f\u80fd\u6a21\u5757", "\u540e\u7aef\u63a7\u5236\u5668", "\u524d\u7aef\u9875\u9762/\u7ec4\u4ef6"],
          [
            ["\u5b9a\u5236\u65b9\u6848API", "CustomizationSchemeController.java", "CustomizationStudio.vue"],
            ["\u6750\u8d28\u5e93API", "MaterialLibraryController.java", "MaterialSelector.vue"],
            ["\u914d\u8272\u65b9\u6848API", "ColorSchemeController.java", "ColorPalette.vue"],
            ["\u5305\u88c5\u6837\u5f0fAPI", "PackagingStyleController.java", "-"],
            ["\u8ba2\u5355\u7ba1\u7406API", "OrderController.java", "MyOrders.vue / MerchantOrders.vue"],
            ["\u8d2d\u7269\u8f66API", "CartController.java", "ShoppingCart.vue"],
            ["\u4f18\u60e0\u5238API", "CouponController.java / MerchantCouponController.java", "Coupons.vue"],
            ["\u8bc4\u4ef7API", "ReviewController.java", "FeedbackRating.vue"],
            ["\u6d88\u606fAPI", "ConsumerMessageController.java", "NotificationCenter.vue"],
            ["\u7528\u6237\u8ba4\u8bc1API", "AuthController.java", "LoginForm.vue / RegisterForm.vue"],
            ["\u5e97\u94fa\u7ba1\u7406API", "MerchantStoreController.java / StoreController.java", "StoreCreation.vue"],
            ["\u5546\u54c1\u7ba1\u7406API", "ProductController.java / MerchantProductController.java", "MerchantProducts.vue / ProductDetail.vue"],
            ["\u5e93\u5b58\u7ba1\u7406API", "MerchantInventoryController.java", "Inventory.vue"],
            ["\u552e\u540eAPI", "AfterSaleController.java", "-"],
            ["\u6570\u636e\u5206\u6790API", "AnalyticsController.java", "Analytics.vue"]
          ],
          [2200, 3800, 3360]
        ),
        emptyLine(),

        heading1("\u4e03\u3001\u603b\u7ed3"),
        para("Epitome \u7535\u5546\u5e73\u53f0\u7684\u6570\u636e\u5e93\u8bbe\u8ba1\u4e13\u4e1a\u4e14\u5b8c\u5584\uff0c\u7279\u522b\u662f 3D \u5b9a\u5236\u670d\u52a1\u6a21\u5757\u7684\u8bbe\u8ba1\u5f88\u6709\u7279\u8272\u3002\u901a\u8fc7 JSON \u5b57\u6bb5\u5b9e\u73b0\u4e86\u9ad8\u5ea6\u7684\u7075\u6d3b\u6027\uff0c\u540c\u65f6\u4fdd\u6301\u4e86\u5173\u7cfb\u578b\u6570\u636e\u5e93\u7684\u6570\u636e\u5b8c\u6574\u6027\u4f18\u52bf\u3002\u6574\u4e2a\u8bbe\u8ba1\u5f88\u597d\u5730\u652f\u6491\u4e86\u4ece\u5546\u54c1\u6d4f\u89c8\u2192 3D\u5b9a\u5236 \u2192 \u4e0b\u5355\u8d2d\u4e70 \u2192 \u552e\u540e\u670d\u52a1\u7684\u5b8c\u6574\u7535\u5546\u95ed\u73af\u3002\u6838\u5fc3\u4eae\u70b9\u5305\u62ec\uff1a"),
        numberedItem("JSON \u5b57\u6bb5\u7075\u6d3b\u8fd0\u7528\uff0c\u517c\u987e\u7ed3\u6784\u5316\u4e0e\u7075\u6d3b\u6027", "num-5"),
        numberedItem("\u5b8c\u5584\u7684\u72b6\u6001\u673a\u8bbe\u8ba1\uff0c\u786e\u4fdd\u4e1a\u52a1\u6d41\u7a0b\u89c4\u8303\u6027", "num-5"),
        numberedItem("\u793e\u4ea4\u5316\u5206\u4eab\u673a\u5236\uff0c\u589e\u5f3a\u7528\u6237\u7c98\u6027\u548c\u5e73\u53f0\u4f20\u64ad\u529b", "num-5"),
        numberedItem("\u8ba2\u5355\u5546\u54c1\u5feb\u7167\u8bbe\u8ba1\uff0c\u9632\u6b62\u4ef7\u683c\u53d8\u52a8\u5f71\u54cd\u5386\u53f2\u8ba2\u5355", "num-5"),
        numberedItem("3D\u6e32\u67d3\u53c2\u6570\u6301\u4e45\u5316\u5b58\u50a8\uff0c\u652f\u6491\u5b9e\u65f6\u9884\u89c8\u4f53\u9a8c", "num-5"),
      ]
    }
  ]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("d:\\demo5\\Epitome\u6570\u636e\u5e93\u8bbe\u8ba1\u5206\u6790\u62a5\u544a.docx", buffer);
  console.log("Document created successfully!");
});

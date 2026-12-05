// Pure client-side valid PDF 1.4 generator with byte-accurate xref table

function sanitizePdfText(text) {
  return String(text ?? "")
    .replace(/₹/g, "Rs. ")
    .replace(/•/g, "-")
    .replace(/–|—/g, "-")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildPdfBytes(contentStream) {
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(contentStream);

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  ];

  const header = "%PDF-1.4\n";
  let currentOffset = encoder.encode(header).length;
  const offsets = [0]; // Object 0

  const parts = [header];
  for (const obj of objects) {
    offsets.push(currentOffset);
    parts.push(obj);
    currentOffset += encoder.encode(obj).length;
  }

  const xrefStart = currentOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  parts.push(xref, trailer);

  return encoder.encode(parts.join(""));
}

function triggerPdfDownload(pdfBytes, filename) {
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1500);
}

export function createPayslipPdfBytes(user = {}) {
  const empName = sanitizePdfText(user.name || "Employee");
  const empId = sanitizePdfText(user.id || "EMP001");
  const empEmail = sanitizePdfText(user.email || "employee@bgtpeople.com");
  const empDept = sanitizePdfText(user.dept || "Engineering");
  const empRole = sanitizePdfText(user.designation || "Software Engineer");
  const grossSalary = sanitizePdfText(user.salary || "Rs. 85,500.00");

  const cmds = [];

  // Purple top header banner (#5B21B6 -> 0.357 0.129 0.714)
  cmds.push("0.357 0.129 0.714 rg 0 735 595 107 re f");
  // Header Title
  cmds.push("BT /F2 22 Tf 1 1 1 rg 42 798 Td (BGT People Technologies) Tj ET");
  cmds.push("BT /F1 11 Tf 0.90 0.85 1 rg 42 778 Td (Smart HR - Official Monthly Salary Payslip) Tj ET");
  cmds.push("BT /F2 12 Tf 1 1 1 rg 420 795 Td (PAYSLIP: NOV 2026) Tj ET");
  cmds.push("BT /F1 9 Tf 0.90 0.85 1 rg 420 778 Td (Status: Disbursed) Tj ET");

  // Employee Info Card Box
  cmds.push("0.96 0.95 1 rg 42 620 511 95 re f");
  cmds.push("0.85 0.80 0.95 RG 1 w 42 620 511 95 re S");

  cmds.push("BT /F2 11 Tf 0.09 0.03 0.22 rg 58 693 Td (EMPLOYEE DETAILS) Tj ET");
  cmds.push(`BT /F1 10 Tf 0.25 0.25 0.35 rg 58 672 Td (Employee Name: ${empName}) Tj ET`);
  cmds.push(`BT /F1 10 Tf 0.25 0.25 0.35 rg 58 654 Td (Employee ID:   ${empId}) Tj ET`);
  cmds.push(`BT /F1 10 Tf 0.25 0.25 0.35 rg 58 636 Td (Email:         ${empEmail}) Tj ET`);

  cmds.push(`BT /F1 10 Tf 0.25 0.25 0.35 rg 320 672 Td (Department:  ${empDept}) Tj ET`);
  cmds.push(`BT /F1 10 Tf 0.25 0.25 0.35 rg 320 654 Td (Designation: ${empRole}) Tj ET`);
  cmds.push("BT /F1 10 Tf 0.25 0.25 0.35 rg 320 636 Td (Pay Date:    Nov 30, 2026) Tj ET");

  // Earnings Table Header
  cmds.push("0.92 0.97 0.94 rg 42 565 245 30 re f");
  cmds.push("BT /F2 11 Tf 0.02 0.37 0.27 rg 55 576 Td (EARNINGS) Tj ET");
  cmds.push("BT /F2 11 Tf 0.02 0.37 0.27 rg 215 576 Td (AMOUNT) Tj ET");

  const earnings = [
    ["Basic Salary", "Rs. 45,000.00"],
    ["House Rent Allowance (HRA)", "Rs. 22,500.00"],
    ["Special Allowance", "Rs. 18,000.00"],
  ];
  earnings.forEach(([label, amt], idx) => {
    const y = 538 - idx * 24;
    cmds.push(`BT /F1 10 Tf 0.20 0.22 0.30 rg 55 ${y} Td (${label}) Tj ET`);
    cmds.push(`BT /F2 10 Tf 0.10 0.12 0.20 rg 205 ${y} Td (${amt}) Tj ET`);
    cmds.push(`0.92 0.92 0.95 RG 0.5 w 42 ${y - 8} m 287 ${y - 8} l S`);
  });
  cmds.push("0.88 0.97 0.92 rg 42 448 245 28 re f");
  cmds.push("BT /F2 10 Tf 0.02 0.37 0.27 rg 55 458 Td (Total Gross Earnings) Tj ET");
  cmds.push(`BT /F2 10 Tf 0.02 0.37 0.27 rg 200 458 Td (${grossSalary}) Tj ET`);

  // Deductions Table Header
  cmds.push("1 0.94 0.95 rg 308 565 245 30 re f");
  cmds.push("BT /F2 11 Tf 0.75 0.12 0.28 rg 321 576 Td (DEDUCTIONS) Tj ET");
  cmds.push("BT /F2 11 Tf 0.75 0.12 0.28 rg 480 576 Td (AMOUNT) Tj ET");

  const deductions = [
    ["Provident Fund (PF)", "Rs. 3,600.00"],
    ["Professional Tax", "Rs. 200.00"],
    ["TDS / Income Tax", "Rs. 1,500.00"],
  ];
  deductions.forEach(([label, amt], idx) => {
    const y = 538 - idx * 24;
    cmds.push(`BT /F1 10 Tf 0.20 0.22 0.30 rg 321 ${y} Td (${label}) Tj ET`);
    cmds.push(`BT /F2 10 Tf 0.75 0.12 0.28 rg 475 ${y} Td (-${amt}) Tj ET`);
    cmds.push(`0.92 0.92 0.95 RG 0.5 w 308 ${y - 8} m 553 ${y - 8} l S`);
  });
  cmds.push("1 0.91 0.93 rg 308 448 245 28 re f");
  cmds.push("BT /F2 10 Tf 0.75 0.12 0.28 rg 321 458 Td (Total Deductions) Tj ET");
  cmds.push("BT /F2 10 Tf 0.75 0.12 0.28 rg 470 458 Td (-Rs. 5,300.00) Tj ET");

  // Net Take-Home Pay Highlight Card
  cmds.push("0.357 0.129 0.714 rg 42 335 511 82 re f");
  cmds.push("BT /F2 11 Tf 0.88 0.84 1 rg 60 392 Td (NET TAKE-HOME SALARY (DISBURSED)) Tj ET");
  cmds.push("BT /F2 22 Tf 1 1 1 rg 60 358 Td (Rs. 80,200.00) Tj ET");
  cmds.push("BT /F1 10 Tf 0.92 0.88 1 rg 320 375 Td (Bank Account: HDFC Bank (****4829)) Tj ET");
  cmds.push("BT /F1 10 Tf 0.92 0.88 1 rg 320 356 Td (Transaction Ref: UTR BGT98217361) Tj ET");

  // Footer
  cmds.push("0.88 0.88 0.92 RG 0.8 w 42 120 m 553 120 l S");
  cmds.push("BT /F1 9 Tf 0.45 0.47 0.55 rg 42 100 Td (This is a computer-generated payslip from BGT People HRMS and does not require a physical signature.) Tj ET");
  cmds.push("BT /F1 9 Tf 0.45 0.47 0.55 rg 42 84 Td (Generated on Dec 01, 2026 - BGT People Technologies) Tj ET");

  return buildPdfBytes(cmds.join("\n"));
}

export function downloadPayslipPdf(user = {}) {
  const safeName = (user.name || "Employee").replace(/[^a-zA-Z0-9_-]+/g, "_");
  const filename = `BGT_People_Payslip_${safeName}_Nov_2026.pdf`;
  const pdfBytes = createPayslipPdfBytes(user);
  triggerPdfDownload(pdfBytes, filename);
  return filename;
}

export function downloadDocumentPdf(docName, user = {}) {
  if (docName.toLowerCase().includes("payslip")) {
    return downloadPayslipPdf(user);
  }
  const title = sanitizePdfText(docName.replace(/\.pdf$/i, ""));
  const empName = sanitizePdfText(user.name || "Employee");
  const empId = sanitizePdfText(user.id || "EMP001");
  const empEmail = sanitizePdfText(user.email || "employee@bgtpeople.com");

  const cmds = [
    "0.357 0.129 0.714 rg 0 745 595 97 re f",
    "BT /F2 20 Tf 1 1 1 rg 42 798 Td (BGT People Technologies) Tj ET",
    `BT /F1 12 Tf 0.92 0.88 1 rg 42 772 Td (Official HR Document: ${title}) Tj ET`,
    `BT /F2 13 Tf 0.09 0.03 0.22 rg 42 695 Td (${title}) Tj ET`,
    `BT /F1 11 Tf 0.25 0.27 0.35 rg 42 665 Td (Issued To: ${empName} (${empId})) Tj ET`,
    `BT /F1 11 Tf 0.25 0.27 0.35 rg 42 645 Td (Work Email: ${empEmail}) Tj ET`,
    "BT /F1 11 Tf 0.25 0.27 0.35 rg 42 615 Td (This verified document record is stored securely in your BGT People Employee Portal.) Tj ET",
    "BT /F1 9 Tf 0.45 0.47 0.55 rg 42 90 Td (BGT People Technologies - Confidential HR Record) Tj ET",
  ];
  const pdfBytes = buildPdfBytes(cmds.join("\n"));
  const safeFilename = docName.replace(/[^a-zA-Z0-9._-]+/g, "_");
  triggerPdfDownload(pdfBytes, safeFilename);
  return safeFilename;
}

/**
 * OMVIK Realcon — Google Apps Script Bridge
 * Google Sheet ID: 1iOJeiX6PvBo9hqs6NGyHGQfOTXuhPskUt0gTyQf_OPo
 *
 * Existing Sheet1 Columns (A–K) — preserved without modification:
 *   A: FULL NAME
 *   B: CONTACT NO.
 *   C: GMAIL ID
 *   D: CITY
 *   E: INTRESTED LOCATION
 *   F: YOU LOCATION
 *   G: INTRESETED IN
 *   H: BUDGET
 *   I: PURCHASE TIMELINE
 *   J: REQUREMENT MESSAGE.
 *   K: BOOK A CONSULTATION
 *
 * Deploy Steps on script.google.com (or Extensions -> Apps Script):
 *   1. Open your Google Sheet -> Extensions -> Apps Script
 *   2. Paste this entire code into Code.gs and Save (Ctrl+S)
 *   3. Click Deploy -> New deployment -> Select type: Web app
 *   4. Execute as: Me
 *   5. Who has access: Anyone
 *   6. Click Deploy, authorize access, and copy the /exec Web App URL
 */

const SHEET_ID = "1iOJeiX6PvBo9hqs6NGyHGQfOTXuhPskUt0gTyQf_OPo";
const LEADS_TAB = "Sheet1";
const PROPERTIES_TAB = "Property Registrations";
const PROJECTS_TAB = "Projects";

const PROPERTIES_HEADERS = [
  "Timestamp",
  "Record ID",
  "Full Name",
  "Phone",
  "Email",
  "Property Type",
  "Location",
  "Land Size",
  "Ownership Type",
  "Expected Price",
  "Urgency",
  "Description",
  "WhatsApp Link",
  "Status",
];

function getOrCreateSheet(ss, tabName, headers) {
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function formatWhatsAppFormula(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.length === 10 ? "91" + digits : digits;
  return '=HYPERLINK("https://wa.me/' + normalized + '", "Chat on WhatsApp")';
}

function isDuplicateLead(sheet, phone, email, message, bookConsultation) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;

  const startRow = Math.max(2, lastRow - 49);
  const numRows = lastRow - startRow + 1;
  // Columns B (2: CONTACT NO.), C (3: GMAIL ID), J (10: REQUREMENT MESSAGE.), K (11: BOOK A CONSULTATION)
  const rows = sheet.getRange(startRow, 1, numRows, 11).getValues();

  const normPhone = String(phone || "").replace(/\D/g, "");
  const normEmail = String(email || "").trim().toLowerCase();
  const normMsg = String(message || "").trim().toLowerCase();
  const normBook = String(bookConsultation || "").trim().toLowerCase();

  for (let i = 0; i < rows.length; i++) {
    const rowPhone = String(rows[i][1] || "").replace(/\D/g, "");
    const rowEmail = String(rows[i][2] || "").trim().toLowerCase();
    const rowMsg = String(rows[i][9] || "").trim().toLowerCase();
    const rowBook = String(rows[i][10] || "").trim().toLowerCase();

    if (
      normPhone &&
      rowPhone === normPhone &&
      rowMsg === normMsg &&
      rowBook === normBook
    ) {
      return true;
    }
    if (
      !normPhone &&
      normEmail &&
      rowEmail === normEmail &&
      rowMsg === normMsg
    ) {
      return true;
    }
  }
  return false;
}

function isDuplicateProperty(sheet, recordId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1 || !recordId) return false;

  const startRow = Math.max(2, lastRow - 99);
  const numRows = lastRow - startRow + 1;
  const recentIds = sheet.getRange(startRow, 2, numRows, 1).getValues();

  for (let i = 0; i < recentIds.length; i++) {
    if (String(recentIds[i][0]).trim() === String(recordId).trim()) {
      return true;
    }
  }
  return false;
}

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "";
    const ss = SpreadsheetApp.openById(SHEET_ID);

    if (action === "projects") {
      const sheet = ss.getSheetByName(PROJECTS_TAB);
      if (!sheet || sheet.getLastRow() <= 1) {
        return jsonResponse({ ok: true, projects: [] });
      }
      const data = sheet.getDataRange().getValues();
      const headers = data[0].map((h) => String(h).trim());
      const projects = data.slice(1).map((row) => {
        const obj = {};
        headers.forEach((h, idx) => {
          obj[h] = row[idx];
        });
        return obj;
      });
      return jsonResponse({ ok: true, projects: projects });
    }

    return jsonResponse({
      ok: true,
      service: "OMVIK Google Sheet Bridge",
      sheetId: SHEET_ID,
      leadsTab: LEADS_TAB,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const raw =
      e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const payload = JSON.parse(raw);
    const type = payload.type || "lead";
    const ss = SpreadsheetApp.openById(SHEET_ID);

    if (type === "property") {
      const propSheet = getOrCreateSheet(
        ss,
        PROPERTIES_TAB,
        PROPERTIES_HEADERS
      );
      if (isDuplicateProperty(propSheet, payload.recordId)) {
        return jsonResponse({ ok: true, duplicate: true });
      }

      propSheet.appendRow([
        new Date(),
        payload.recordId || "",
        payload.fullName || "",
        payload.phone || "",
        payload.email || "",
        payload.propertyType || "Plot",
        payload.location || "",
        payload.landSize || "",
        payload.ownershipType || "Owner",
        payload.expectedPrice || "",
        payload.urgency || "Normal",
        payload.description || "",
        formatWhatsAppFormula(payload.phone),
        "New",
      ]);

      return jsonResponse({ ok: true, tab: PROPERTIES_TAB });
    }

    // Default: Append directly to Sheet1 matching columns A-K
    const sheet = ss.getSheetByName(LEADS_TAB) || ss.getSheets()[0];
    const name = payload.name || payload.fullName || "";
    const phone = payload.phone || payload.contactNo || "";
    const email = payload.email || payload.gmailId || "";
    const city = payload.city || "";
    const interestedLocation = payload.interestedLocation || "";
    const yourLocation = payload.yourLocation || "";
    const interestedIn = payload.interestedIn || "";
    const budget = payload.budgetRange || payload.budget || "";
    const purchaseTimeline = payload.purchaseTimeline || "";
    const message = payload.message || payload.requirementMessage || "";
    const bookConsultation =
      payload.bookConsultation || payload.subject || "Consultation Request";

    if (isDuplicateLead(sheet, phone, email, message, bookConsultation)) {
      return jsonResponse({ ok: true, duplicate: true });
    }

    sheet.appendRow([
      name,               // A: FULL NAME
      phone,              // B: CONTACT NO.
      email,              // C: GMAIL ID
      city,               // D: CITY
      interestedLocation, // E: INTRESTED LOCATION
      yourLocation,       // F: YOU LOCATION
      interestedIn,       // G: INTRESETED IN
      budget,             // H: BUDGET
      purchaseTimeline,   // I: PURCHASE TIMELINE
      message,            // J: REQUREMENT MESSAGE.
      bookConsultation,   // K: BOOK A CONSULTATION
    ]);

    return jsonResponse({ ok: true, tab: sheet.getName() });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}

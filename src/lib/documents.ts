import type { Appointment, Prescription, Transaction } from "@/types";
import { formatCurrency, formatDate, formatDateTime, formatTime } from "@/lib/utils";

function escapeHtml(value: string | number | null | undefined) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeFilename(value: string) {
  return value.replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "document";
}

function openPrintWindow(title: string, bodyHtml: string) {
  const win = window.open("", "_blank", "width=880,height=920");
  if (!win) return false;
  win.document.write(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px; line-height: 1.5; }
  .doc { max-width: 760px; margin: 0 auto; }
  .brand { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f766e; padding-bottom: 14px; margin-bottom: 22px; }
  .brand h1 { margin: 0; font-size: 22px; color: #0f766e; }
  .brand p { margin: 2px 0 0; font-size: 12px; color: #64748b; }
  .meta { text-align: right; font-size: 12px; color: #475569; }
  h2 { font-size: 15px; margin: 22px 0 8px; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #475569; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; font-size: 13px; }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .value { font-weight: 600; }
  .note { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 10px; padding: 12px; font-size: 13px; margin-top: 8px; white-space: pre-wrap; }
  .disclaimer { margin-top: 28px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  @media print { body { padding: 8px; } }
</style>
</head>
<body><div class="doc">${bodyHtml}</div></body>
</html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
  return true;
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function header(title: string, subtitle: string, metaLines: string[]) {
  return `<div class="brand">
    <div><h1>CareSync</h1><p>${escapeHtml(title)} · ${escapeHtml(subtitle)}</p></div>
    <div class="meta">${metaLines.map((line) => `<div>${escapeHtml(line)}</div>`).join("")}</div>
  </div>`;
}

export function prescriptionFileName(prescription: Prescription) {
  return `caresync-prescription-${safeFilename(prescription.id.slice(-8))}.txt`;
}

export function prescriptionToText(prescription: Prescription) {
  const lines = [
    "CARESYNC DIGITAL PRESCRIPTION",
    "=============================",
    `Prescription ID: ${prescription.id}`,
    `Issued: ${formatDateTime(prescription.createdAt)}`,
    "",
    `Doctor: Dr. ${prescription.doctor?.fullName ?? "CareSync specialist"}`,
    prescription.doctor?.specialization ? `Specialization: ${prescription.doctor.specialization}` : "",
    `Patient: ${prescription.patient?.name ?? "Patient"}`,
    prescription.appointment
      ? `Appointment: ${formatDate(prescription.appointment.appointmentDate)} ${formatTime(prescription.appointment.startTime)} - ${formatTime(prescription.appointment.endTime)}`
      : "",
    "",
    `Diagnosis: ${prescription.diagnosis}`,
    "",
    "Medications:",
    ...prescription.medications.map(
      (medication, index) =>
        `${index + 1}. ${medication.name} — ${medication.dosage}, ${medication.frequency}, for ${medication.duration}${medication.notes ? ` (${medication.notes})` : ""}`,
    ),
    "",
    prescription.instructions ? `Instructions:\n${prescription.instructions}` : "",
    prescription.consultationNotes ? `\nConsultation notes:\n${prescription.consultationNotes}` : "",
    "",
    "This digital prescription was issued through CareSync after a completed consultation.",
  ];
  return lines.filter((line) => line !== "").join("\n");
}

export function printPrescription(prescription: Prescription) {
  const medications = prescription.medications
    .map(
      (medication) => `<tr>
        <td><strong>${escapeHtml(medication.name)}</strong></td>
        <td>${escapeHtml(medication.dosage)}</td>
        <td>${escapeHtml(medication.frequency)}</td>
        <td>${escapeHtml(medication.duration)}</td>
        <td>${escapeHtml(medication.notes ?? "—")}</td>
      </tr>`,
    )
    .join("");

  const body = `
    ${header("Digital Prescription", `Rx ${prescription.id.slice(-8).toUpperCase()}`, [
      `Issued ${formatDateTime(prescription.createdAt)}`,
      prescription.appointment
        ? `Visit ${formatDate(prescription.appointment.appointmentDate)}`
        : `Prescription ${prescription.id}`,
    ])}
    <div class="grid">
      <div><div class="label">Doctor</div><div class="value">Dr. ${escapeHtml(prescription.doctor?.fullName ?? "CareSync specialist")}</div><div>${escapeHtml(prescription.doctor?.specialization ?? "")}</div></div>
      <div><div class="label">Patient</div><div class="value">${escapeHtml(prescription.patient?.name ?? "Patient")}</div><div>${escapeHtml(prescription.patient?.email ?? "")}</div></div>
    </div>
    <h2>Diagnosis</h2>
    <div class="note">${escapeHtml(prescription.diagnosis)}</div>
    <h2>Medications</h2>
    <table>
      <thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Notes</th></tr></thead>
      <tbody>${medications}</tbody>
    </table>
    ${prescription.instructions ? `<h2>Instructions</h2><div class="note">${escapeHtml(prescription.instructions)}</div>` : ""}
    ${prescription.consultationNotes ? `<h2>Consultation notes</h2><div class="note">${escapeHtml(prescription.consultationNotes)}</div>` : ""}
    <div class="disclaimer">This prescription was issued via CareSync following a completed consultation. Follow the prescribed dosage and contact your doctor or pharmacist with any questions.</div>
  `;
  return openPrintWindow("CareSync Prescription", body);
}

export function downloadPrescription(prescription: Prescription) {
  downloadBlob(prescriptionFileName(prescription), prescriptionToText(prescription), "text/plain;charset=utf-8");
}

export function receiptToText(transaction: Transaction, appointment: Appointment | null) {
  const lines = [
    "CARESYNC PAYMENT RECEIPT",
    "========================",
    `Receipt date: ${formatDateTime(transaction.createdAt)}`,
    `Transaction ID: ${transaction.id}`,
    `Status: ${transaction.paymentStatus}`,
    `Amount: ${formatCurrency(transaction.amount, transaction.currency)}`,
    transaction.paymentMethod ? `Payment method: ${transaction.paymentMethod.replace(/_/g, " ")}` : "",
    transaction.stripePaymentIntentId ? `Stripe PaymentIntent: ${transaction.stripePaymentIntentId}` : "",
    transaction.stripeSessionId ? `Stripe Checkout Session: ${transaction.stripeSessionId}` : "",
    appointment
      ? `\nAppointment: ${formatDate(appointment.appointmentDate)} ${formatTime(appointment.startTime)} - ${formatTime(appointment.endTime)}`
      : "",
    appointment?.doctor ? `Doctor: Dr. ${appointment.doctor.fullName} (${appointment.doctor.specialization})` : "",
    appointment?.doctor?.licenseNumber ? `Doctor registration: ${appointment.doctor.licenseNumber}` : "",
    appointment ? `Appointment ID: ${appointment.id}` : "",
    appointment ? `Consultation fee: ${formatCurrency(appointment.consultationFee, transaction.currency)}` : "",
    appointment ? `Consultation mode: ${appointment.consultationMode}` : "",
    appointment?.patient ? `Patient: ${appointment.patient.name} (${appointment.patient.email})` : "",
    appointment?.clinic ? `Clinic: ${appointment.clinic.name}, ${appointment.clinic.address}` : "",
    "",
    "Thank you for using CareSync.",
  ];
  return lines.filter((line) => line !== "").join("\n");
}

export function printReceipt(transaction: Transaction, appointment: Appointment | null) {
  const body = `
    ${header("Payment Receipt", `TXN ${transaction.id.slice(-8).toUpperCase()}`, [
      formatDateTime(transaction.createdAt),
      `Status: ${transaction.paymentStatus}`,
    ])}
    <div class="grid">
      <div><div class="label">Amount</div><div class="value" style="font-size:20px">${escapeHtml(formatCurrency(transaction.amount, transaction.currency))}</div></div>
      <div><div class="label">Payment status</div><div class="value">${escapeHtml(transaction.paymentStatus)}</div></div>
      <div><div class="label">Patient</div><div class="value">${escapeHtml(appointment?.patient?.name ?? "Patient")}</div><div>${escapeHtml(appointment?.patient?.email ?? "")}</div></div>
      <div><div class="label">Doctor</div><div class="value">${appointment?.doctor ? `Dr. ${escapeHtml(appointment.doctor.fullName)}` : "—"}</div><div>${escapeHtml(appointment?.doctor?.specialization ?? "")}</div></div>
      <div><div class="label">Doctor registration</div><div class="value">${escapeHtml(appointment?.doctor?.licenseNumber ?? "Not provided")}</div></div>
    </div>
    ${
      appointment
        ? `<h2>Appointment</h2>
    <div class="grid">
      <div><div class="label">Date</div><div class="value">${escapeHtml(formatDate(appointment.appointmentDate))}</div></div>
      <div><div class="label">Time</div><div class="value">${escapeHtml(formatTime(appointment.startTime))} – ${escapeHtml(formatTime(appointment.endTime))}</div></div>
      <div><div class="label">Mode</div><div class="value">${escapeHtml(appointment.consultationMode)}</div></div>
      <div><div class="label">Clinic</div><div class="value">${escapeHtml(appointment.clinic?.name ?? "—")}</div><div>${escapeHtml(appointment.clinic?.address ?? "")}</div></div>
    </div>`
        : ""
    }
    <h2>Transaction details</h2>
    <table>
      <tbody>
        <tr><th>Consultation fee</th><td>${escapeHtml(formatCurrency(appointment?.consultationFee ?? transaction.amount, transaction.currency))}</td></tr>
        <tr><th>Transaction ID</th><td>${escapeHtml(transaction.id)}</td></tr>
        <tr><th>Stripe session</th><td>${escapeHtml(transaction.stripeSessionId ?? "—")}</td></tr>
        <tr><th>Payment intent</th><td>${escapeHtml(transaction.stripePaymentIntentId ?? "—")}</td></tr>
        <tr><th>Payment method</th><td>${escapeHtml(transaction.paymentMethod?.replace(/_/g, " ") ?? "—")}</td></tr>
        <tr><th>Currency</th><td>${escapeHtml(transaction.currency.toUpperCase())}</td></tr>
      </tbody>
    </table>
    <div class="disclaimer">This receipt reflects the payment state recorded by the CareSync server. Refunds are processed back to the original payment method.</div>
  `;
  return openPrintWindow("CareSync Receipt", body);
}

export async function downloadReceipt(transaction: Transaction, appointment: Appointment | null) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pdf.setProperties({ title: "CareSync consultation receipt" });
  pdf.setTextColor(15, 118, 110);
  pdf.setFontSize(22);
  pdf.text("CareSync", 18, 22);
  pdf.setFontSize(13);
  pdf.text("Consultation payment receipt", 18, 30);
  pdf.setDrawColor(15, 118, 110);
  pdf.line(18, 35, 192, 35);
  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(11);
  let y = 45;
  for (const line of receiptToText(transaction, appointment).split("\n").slice(2)) {
    const wrapped: string[] = pdf.splitTextToSize(line, 174);
    for (const text of wrapped) {
      if (y > 278) { pdf.addPage(); y = 20; }
      pdf.text(text, 18, y);
      y += 6;
    }
  }
  pdf.save(`caresync-receipt-${safeFilename(transaction.id.slice(-8))}.pdf`);
}

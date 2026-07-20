import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { getCrmDashboardData } from "@/lib/crm-store";

function escapeCsvValue(value: string) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export async function GET(request: Request) {
  const session = await getCrmSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);

  const { searchParams } = new URL(request.url);
  const submissionType =
    (searchParams.get("submissionType") as "contact_request" | "intake_submission" | "all" | null) ||
    undefined;

  if (
    (submissionType === "contact_request" && !hasCrmFeature(accessProfile, "contacts")) ||
    (submissionType === "intake_submission" && !hasCrmFeature(accessProfile, "intakes")) ||
    ((!submissionType || submissionType === "all") &&
      !hasCrmFeature(accessProfile, "contacts") &&
      !hasCrmFeature(accessProfile, "intakes"))
  ) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const data = await getCrmDashboardData({
    q: searchParams.get("q") || undefined,
    status: searchParams.get("status") || undefined,
    priority: searchParams.get("priority") || undefined,
    source: searchParams.get("source") || undefined,
    category: searchParams.get("category") || undefined,
    subcategory: searchParams.get("subcategory") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    submissionType,
    assigned: searchParams.get("assigned") || undefined,
    sort: (searchParams.get("sort") as "newest" | "oldest" | null) || undefined,
  }, accessProfile);

  const rows = [
    ...data.contactRequests.map((record) => ({
      recordType: "Contact Request",
      recordId: record.recordId,
      submittedAt: record.submittedAt,
      status: record.crmStatus,
      priority: record.priorityLevel,
      source: record.leadSource,
      category: record.categoryTag || "",
      diagnosisDate: "",
      serviceLine: "",
      topicOrComplaint: record.topic,
      fullName: record.fullName,
      email: record.email,
      phone: record.phone,
      owner: record.ownerStaffName || "",
      assignedStaff: record.assignedStaffName || "",
      dueDate: record.dueDate || "",
      nextAction: record.nextAction || "",
      closedReason: record.closedReason || "",
    })),
    ...data.intakeSubmissions.map((record) => ({
      recordType: "Intake Submission",
      recordId: record.recordId,
      submittedAt: record.submittedAt,
      status: record.crmStatus,
      priority: record.priorityLevel,
      source: record.leadSource,
      category: record.categoryTag || "",
      diagnosisDate: record.diagnosisDate || "",
      serviceLine: record.serviceLine,
      topicOrComplaint: record.complaintCategory,
      fullName: record.fullName,
      email: record.email,
      phone: record.phone,
      owner: record.ownerStaffName || "",
      assignedStaff: record.assignedStaffName || "",
      dueDate: record.dueDate || "",
      nextAction: record.nextAction || "",
      closedReason: record.closedReason || "",
    })),
  ];

  const headers = [
    "Record Type",
    "Record ID",
    "Submitted At",
    "Status",
    "Priority",
    "Source",
    "Category",
    "Diagnosis Date",
    "Service Line",
    "Topic Or Complaint",
    "Full Name",
    "Email",
    "Phone",
    "Owner",
    "Assigned Staff",
    "Due Date",
    "Next Action",
    "Closed Reason",
  ];

  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      [
        row.recordType,
        row.recordId,
        row.submittedAt,
        row.status,
        row.priority,
        row.source,
        row.category,
        row.diagnosisDate,
        row.serviceLine,
        row.topicOrComplaint,
        row.fullName,
        row.email,
        row.phone,
        row.owner,
        row.assignedStaff,
        row.dueDate,
        row.nextAction,
        row.closedReason,
      ]
        .map((value) => escapeCsvValue(String(value)))
        .join(","),
    ),
  ].join("\n");

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="syri-crm-export-${timestamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

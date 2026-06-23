"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { centsFromDollars } from "@/lib/format";
import {
  floatFromForm,
  intFromForm,
  optionalDate,
  optionalDateTime,
  optionalString,
  requiredString,
} from "@/lib/forms";
import { getPrisma } from "@/lib/prisma";
import { deleteStoredDocument, storeDocumentUpload } from "@/lib/uploads";

const priorities = new Set(["low", "medium", "high"]);
const offerStatuses = new Set([
  "draft",
  "received",
  "countered",
  "accepted",
  "rejected",
  "withdrawn",
]);

function idFrom(formData: FormData) {
  return intFromForm(formData, "id");
}

async function logActivity(
  message: string,
  entityType: string,
  entityId?: number,
) {
  await getPrisma().activityLog.create({
    data: { message, entityType, entityId },
  });
}

function refresh(hash?: string) {
  revalidatePath("/");
  if (hash) redirect(`/${hash}`);
}

export async function updateProperty(formData: FormData) {
  const id = idFrom(formData);
  await getPrisma().property.update({
    where: { id },
    data: {
      address: requiredString(formData, "address"),
      city: requiredString(formData, "city"),
      state: requiredString(formData, "state"),
      zip: requiredString(formData, "zip"),
      beds: intFromForm(formData, "beds"),
      baths: floatFromForm(formData, "baths"),
      squareFeet: intFromForm(formData, "squareFeet"),
      yearBuilt: intFromForm(formData, "yearBuilt"),
      listPriceCents: centsFromDollars(formData.get("listPrice")),
      mortgagePayoffCents: centsFromDollars(formData.get("mortgagePayoff")),
      targetCloseDate: optionalDate(formData, "targetCloseDate"),
      valuationNotes: optionalString(formData, "valuationNotes"),
    },
  });
  await logActivity("Updated property profile and pricing details.", "Property", id);
  refresh("#property");
}

export async function createTask(formData: FormData) {
  const priority = optionalString(formData, "priority");
  const task = await getPrisma().task.create({
    data: {
      title: requiredString(formData, "title"),
      category: requiredString(formData, "category"),
      priority: priorities.has(priority) ? priority : "medium",
      dueDate: optionalDate(formData, "dueDate"),
      completed: formData.get("completed") === "on",
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Added task: ${task.title}.`, "Task", task.id);
  refresh("#tasks");
}

export async function updateTask(formData: FormData) {
  const id = idFrom(formData);
  const priority = optionalString(formData, "priority");
  const task = await getPrisma().task.update({
    where: { id },
    data: {
      title: requiredString(formData, "title"),
      category: requiredString(formData, "category"),
      priority: priorities.has(priority) ? priority : "medium",
      dueDate: optionalDate(formData, "dueDate"),
      completed: formData.get("completed") === "on",
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Updated task: ${task.title}.`, "Task", id);
  refresh("#tasks");
}

export async function deleteTask(formData: FormData) {
  const id = idFrom(formData);
  await getPrisma().task.delete({ where: { id } });
  await logActivity("Deleted a task.", "Task", id);
  refresh("#tasks");
}

export async function createImprovement(formData: FormData) {
  const improvement = await getPrisma().improvement.create({
    data: {
      title: requiredString(formData, "title"),
      vendor: optionalString(formData, "vendor"),
      costCents: centsFromDollars(formData.get("cost")),
      completedAt: optionalDate(formData, "completedAt"),
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Added improvement: ${improvement.title}.`, "Improvement", improvement.id);
  refresh("#improvements");
}

export async function updateImprovement(formData: FormData) {
  const id = idFrom(formData);
  const improvement = await getPrisma().improvement.update({
    where: { id },
    data: {
      title: requiredString(formData, "title"),
      vendor: optionalString(formData, "vendor"),
      costCents: centsFromDollars(formData.get("cost")),
      completedAt: optionalDate(formData, "completedAt"),
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Updated improvement: ${improvement.title}.`, "Improvement", id);
  refresh("#improvements");
}

export async function deleteImprovement(formData: FormData) {
  const id = idFrom(formData);
  await getPrisma().improvement.delete({ where: { id } });
  await logActivity("Deleted an improvement.", "Improvement", id);
  refresh("#improvements");
}

export async function createShowing(formData: FormData) {
  const showing = await getPrisma().showing.create({
    data: {
      buyerName: requiredString(formData, "buyerName"),
      agentName: optionalString(formData, "agentName"),
      scheduledAt: optionalDateTime(formData, "scheduledAt"),
      feedback: optionalString(formData, "feedback"),
      followUp: optionalString(formData, "followUp"),
    },
  });
  await logActivity(`Added showing for ${showing.buyerName}.`, "Showing", showing.id);
  refresh("#showings");
}

export async function updateShowing(formData: FormData) {
  const id = idFrom(formData);
  const showing = await getPrisma().showing.update({
    where: { id },
    data: {
      buyerName: requiredString(formData, "buyerName"),
      agentName: optionalString(formData, "agentName"),
      scheduledAt: optionalDateTime(formData, "scheduledAt"),
      feedback: optionalString(formData, "feedback"),
      followUp: optionalString(formData, "followUp"),
    },
  });
  await logActivity(`Updated showing for ${showing.buyerName}.`, "Showing", id);
  refresh("#showings");
}

export async function deleteShowing(formData: FormData) {
  const id = idFrom(formData);
  await getPrisma().showing.delete({ where: { id } });
  await logActivity("Deleted a showing.", "Showing", id);
  refresh("#showings");
}

export async function createOffer(formData: FormData) {
  const status = optionalString(formData, "status");
  const offer = await getPrisma().offer.create({
    data: {
      buyerName: requiredString(formData, "buyerName"),
      amountCents: centsFromDollars(formData.get("amount")),
      financingType: requiredString(formData, "financingType"),
      contingencies: optionalString(formData, "contingencies"),
      closeDate: optionalDate(formData, "closeDate"),
      status: offerStatuses.has(status) ? status : "received",
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Added offer from ${offer.buyerName}.`, "Offer", offer.id);
  refresh("#offers");
}

export async function updateOffer(formData: FormData) {
  const id = idFrom(formData);
  const status = optionalString(formData, "status");
  const offer = await getPrisma().offer.update({
    where: { id },
    data: {
      buyerName: requiredString(formData, "buyerName"),
      amountCents: centsFromDollars(formData.get("amount")),
      financingType: requiredString(formData, "financingType"),
      contingencies: optionalString(formData, "contingencies"),
      closeDate: optionalDate(formData, "closeDate"),
      status: offerStatuses.has(status) ? status : "received",
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Updated offer from ${offer.buyerName}.`, "Offer", id);
  refresh("#offers");
}

export async function deleteOffer(formData: FormData) {
  const id = idFrom(formData);
  await getPrisma().offer.delete({ where: { id } });
  await logActivity("Deleted an offer.", "Offer", id);
  refresh("#offers");
}

export async function createDocument(formData: FormData) {
  const uploadedFile = await storeDocumentUpload(formData.get("file"));
  const document = await getPrisma().document.create({
    data: {
      name: requiredString(formData, "name"),
      category: requiredString(formData, "category"),
      fileRef: uploadedFile?.fileRef ?? optionalString(formData, "fileRef"),
      fileName: uploadedFile?.fileName ?? "",
      mimeType: uploadedFile?.mimeType ?? "",
      fileSize: uploadedFile?.fileSize ?? 0,
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Added document: ${document.name}.`, "Document", document.id);
  refresh("#documents");
}

export async function updateDocument(formData: FormData) {
  const id = idFrom(formData);
  const existingDocument = await getPrisma().document.findUniqueOrThrow({
    where: { id },
  });
  const uploadedFile = await storeDocumentUpload(formData.get("file"));

  if (uploadedFile) {
    await deleteStoredDocument(existingDocument.fileRef);
  }

  const document = await getPrisma().document.update({
    where: { id },
    data: {
      name: requiredString(formData, "name"),
      category: requiredString(formData, "category"),
      fileRef: uploadedFile?.fileRef ?? optionalString(formData, "fileRef"),
      fileName: uploadedFile?.fileName ?? existingDocument.fileName,
      mimeType: uploadedFile?.mimeType ?? existingDocument.mimeType,
      fileSize: uploadedFile?.fileSize ?? existingDocument.fileSize,
      notes: optionalString(formData, "notes"),
    },
  });
  await logActivity(`Updated document: ${document.name}.`, "Document", id);
  refresh("#documents");
}

export async function deleteDocument(formData: FormData) {
  const id = idFrom(formData);
  const document = await getPrisma().document.delete({ where: { id } });
  await deleteStoredDocument(document.fileRef);
  await logActivity("Deleted a document.", "Document", id);
  refresh("#documents");
}

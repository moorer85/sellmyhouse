const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.activityLog.deleteMany();
  await prisma.document.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.showing.deleteMany();
  await prisma.improvement.deleteMany();
  await prisma.task.deleteMany();
  await prisma.property.deleteMany();

  await prisma.property.create({
    data: {
      address: "1248 Maple Ridge Lane",
      city: "Charlotte",
      state: "NC",
      zip: "28210",
      beds: 4,
      baths: 2.5,
      squareFeet: 2480,
      yearBuilt: 2008,
      listPriceCents: 58500000,
      mortgagePayoffCents: 31200000,
      targetCloseDate: new Date("2026-08-15"),
      valuationNotes:
        "Comparable homes nearby are listing between $560k and $610k. Kitchen updates and fenced yard should support the top half of the range.",
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Book pre-listing inspection",
        category: "Prep",
        priority: "high",
        dueDate: new Date("2026-07-01"),
        notes: "Ask for roof, HVAC, and crawlspace notes.",
      },
      {
        title: "Touch up hallway paint",
        category: "Repairs",
        priority: "medium",
        dueDate: new Date("2026-07-05"),
      },
      {
        title: "Collect utility bills",
        category: "Documents",
        priority: "low",
        completed: true,
      },
      {
        title: "Schedule listing photography",
        category: "Marketing",
        priority: "high",
        dueDate: new Date("2026-07-08"),
      },
    ],
  });

  await prisma.improvement.createMany({
    data: [
      {
        title: "Kitchen cabinet hardware refresh",
        vendor: "Self",
        costCents: 32000,
        completedAt: new Date("2026-06-12"),
        notes: "Matte black pulls installed throughout kitchen.",
      },
      {
        title: "HVAC spring service",
        vendor: "ComfortPro",
        costCents: 18900,
        completedAt: new Date("2026-05-30"),
        notes: "Service receipt ready for buyers.",
      },
    ],
  });

  await prisma.showing.createMany({
    data: [
      {
        buyerName: "Taylor Morgan",
        agentName: "Renee Davis",
        scheduledAt: new Date("2026-07-12T14:00:00"),
        feedback: "Loved the backyard. Asked about school commute.",
        followUp: "Send neighborhood amenities sheet.",
      },
      {
        buyerName: "Jordan Lee",
        agentName: "Marcus Brown",
        scheduledAt: new Date("2026-07-13T11:30:00"),
        feedback: "Wanted more information on roof age.",
      },
    ],
  });

  await prisma.offer.createMany({
    data: [
      {
        buyerName: "Taylor Morgan",
        amountCents: 57500000,
        financingType: "Conventional",
        contingencies: "Inspection, appraisal",
        closeDate: new Date("2026-08-20"),
        status: "received",
        notes: "Strong earnest money, asks for washer and dryer.",
      },
      {
        buyerName: "Jordan Lee",
        amountCents: 59000000,
        financingType: "Cash",
        contingencies: "Inspection only",
        closeDate: new Date("2026-08-05"),
        status: "countered",
      },
    ],
  });

  await prisma.document.createMany({
    data: [
      {
        name: "Seller disclosure worksheet",
        category: "Disclosure",
        fileRef: "local-folder/seller-disclosure.pdf",
        fileName: "seller-disclosure.pdf",
        mimeType: "application/pdf",
        notes: "Ready for final agent review.",
      },
      {
        name: "HVAC service receipt",
        category: "Receipts",
        fileRef: "local-folder/hvac-service.pdf",
        fileName: "hvac-service.pdf",
        mimeType: "application/pdf",
      },
      {
        name: "HOA rules and fees",
        category: "HOA",
        fileRef: "local-folder/hoa-package.pdf",
        fileName: "hoa-package.pdf",
        mimeType: "application/pdf",
      },
    ],
  });

  await prisma.activityLog.createMany({
    data: [
      {
        message: "Seeded home sale workspace with sample property details.",
        entityType: "Property",
      },
      {
        message: "Added two active buyer offers for comparison.",
        entityType: "Offer",
      },
      {
        message: "Created initial prep checklist.",
        entityType: "Task",
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

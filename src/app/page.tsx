import {
  Banknote,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Hammer,
  Home,
  LayoutDashboard,
  Plus,
  Save,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  createDocument,
  createImprovement,
  createOffer,
  createShowing,
  createTask,
  deleteDocument,
  deleteImprovement,
  deleteOffer,
  deleteShowing,
  deleteTask,
  updateDocument,
  updateImprovement,
  updateOffer,
  updateProperty,
  updateShowing,
  updateTask,
} from "@/app/actions";
import { dollarsFromCents, formatCurrency, formatDate, formatDateTime, formatFileSize } from "@/lib/format";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "#dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "#property", label: "Property", icon: Home },
  { href: "#tasks", label: "Tasks", icon: ClipboardList },
  { href: "#offers", label: "Offers", icon: Banknote },
  { href: "#showings", label: "Showings", icon: Users },
  { href: "#documents", label: "Docs", icon: FileText },
];

const taskCategories = ["Prep", "Repairs", "Documents", "Marketing", "Closing"];
const documentCategories = ["Disclosure", "Receipts", "HOA", "Inspection", "Title", "Other"];
const offerStatuses = ["draft", "received", "countered", "accepted", "rejected", "withdrawn"];
const priorities = ["low", "medium", "high"];

function inputClass() {
  return "min-h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
}

function labelClass() {
  return "grid gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500";
}

function dateInputValue(date: Date | null | undefined) {
  return date ? date.toISOString().slice(0, 10) : "";
}

function dateTimeInputValue(date: Date | null | undefined) {
  return date ? date.toISOString().slice(0, 16) : "";
}

function SubmitButton({ children = "Save" }: { children?: React.ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
    >
      <Save size={16} aria-hidden="true" />
      {children}
    </button>
  );
}

function DeleteButton() {
  return (
    <button
      type="submit"
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
    >
      <Trash2 size={16} aria-hidden="true" />
      Delete
    </button>
  );
}

function Section({
  id,
  title,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  icon: typeof Home;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-zinc-200 bg-stone-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-emerald-900 text-white">
            <Icon size={20} aria-hidden="true" />
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950">{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className={labelClass()}>
      {label}
      <input className={inputClass()} name={name} type={type} defaultValue={defaultValue} required={required} />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue?: string;
}) {
  return (
    <label className={labelClass()}>
      {label}
      <textarea className={`${inputClass()} min-h-24 resize-y`} name={name} defaultValue={defaultValue} />
    </label>
  );
}

function FileInput({ label, name }: { label: string; name: string }) {
  return (
    <label className={labelClass()}>
      {label}
      <span className="flex min-h-10 w-full items-center gap-2 rounded-md border border-dashed border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-600 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100">
        <Upload size={16} aria-hidden="true" />
        <input
          className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-emerald-800 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white"
          name={name}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.rtf,.jpg,.jpeg,.png,.webp"
        />
      </span>
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  defaultValue,
}: {
  label: string;
  name: string;
  options: string[];
  defaultValue?: string;
}) {
  return (
    <label className={labelClass()}>
      {label}
      <select className={inputClass()} name={name} defaultValue={defaultValue}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default async function HomePage() {
  const prisma = getPrisma();
  const [property, tasks, improvements, showings, offers, documents, activities] = await Promise.all([
    prisma.property.findFirst(),
    prisma.task.findMany({ orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }] }),
    prisma.improvement.findMany({ orderBy: { completedAt: "desc" } }),
    prisma.showing.findMany({ orderBy: { scheduledAt: "asc" } }),
    prisma.offer.findMany({ orderBy: [{ status: "asc" }, { amountCents: "desc" }] }),
    prisma.document.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const activeTasks = tasks.filter((task) => !task.completed);
  const highPriorityTasks = activeTasks.filter((task) => task.priority === "high").length;
  const bestOffer = offers.reduce((best, offer) => (offer.amountCents > (best?.amountCents ?? 0) ? offer : best), offers[0]);
  const acceptedOffer = offers.find((offer) => offer.status === "accepted");
  const readinessItems = [
    tasks.some((task) => task.category === "Repairs" && task.completed),
    documents.length >= 3,
    improvements.length >= 2,
    offers.length > 0 || showings.length > 0,
  ];
  const readiness = Math.round((readinessItems.filter(Boolean).length / readinessItems.length) * 100);

  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-zinc-200 bg-white px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-emerald-900 text-white">
            <Home size={21} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-zinc-950">Sell My Home</p>
            <p className="text-xs text-zinc-500">Seller workspace</p>
          </div>
        </div>
        <nav className="grid gap-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-zinc-700 hover:bg-stone-100 hover:text-zinc-950"
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-zinc-200 bg-white lg:hidden">
        {navItems.map(({ href, label, icon: Icon }) => (
          <a key={href} href={href} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-zinc-600">
            <Icon size={19} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <main className="lg:pl-64">
        <section id="dashboard" className="bg-white px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">Home sale command center</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                  {property ? `${property.address}, ${property.city}` : "Sell My Home"}
                </h1>
              </div>
              <div className="rounded-md border border-zinc-200 bg-stone-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Target list price</p>
                <p className="text-2xl font-semibold text-zinc-950">{formatCurrency(property?.listPriceCents)}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Metric title="Sale readiness" value={`${readiness}%`} detail={`${activeTasks.length} open tasks`} />
              <Metric title="Best offer" value={bestOffer ? formatCurrency(bestOffer.amountCents) : "$0"} detail={bestOffer?.buyerName ?? "No offers yet"} />
              <Metric title="Showings" value={showings.length.toString()} detail={`${showings.filter((showing) => showing.scheduledAt >= new Date()).length} upcoming`} />
              <Metric title="High priority" value={highPriorityTasks.toString()} detail={acceptedOffer ? "Offer accepted" : "Needs attention"} />
            </div>

            <div className="mt-8 grid gap-5 xl:grid-cols-[1fr_420px]">
              <div className="rounded-md border border-zinc-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-zinc-950">Upcoming Work</h2>
                <div className="mt-4 grid gap-3">
                  {activeTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 bg-stone-50 p-3">
                      <div>
                        <p className="font-medium text-zinc-950">{task.title}</p>
                        <p className="text-sm text-zinc-500">{task.category} · Due {formatDate(task.dueDate)}</p>
                      </div>
                      <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold uppercase text-emerald-800">{task.priority}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-md border border-zinc-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-zinc-950">Recent Activity</h2>
                <div className="mt-4 grid gap-3">
                  {activities.map((activity) => (
                    <div key={activity.id} className="border-l-2 border-emerald-800 pl-3">
                      <p className="text-sm font-medium text-zinc-900">{activity.message}</p>
                      <p className="text-xs text-zinc-500">{formatDateTime(activity.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {property && (
          <Section id="property" title="Property Profile" icon={Home}>
            <form action={updateProperty} className="grid gap-4 rounded-md border border-zinc-200 bg-white p-5">
              <input type="hidden" name="id" value={property.id} />
              <div className="grid gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                  <Field label="Address" name="address" defaultValue={property.address} required />
                </div>
                <Field label="City" name="city" defaultValue={property.city} required />
                <Field label="State" name="state" defaultValue={property.state} required />
                <Field label="ZIP" name="zip" defaultValue={property.zip} required />
                <Field label="Beds" name="beds" type="number" defaultValue={property.beds} />
                <Field label="Baths" name="baths" type="number" defaultValue={property.baths} />
                <Field label="Square feet" name="squareFeet" type="number" defaultValue={property.squareFeet} />
                <Field label="Year built" name="yearBuilt" type="number" defaultValue={property.yearBuilt} />
                <Field label="List price" name="listPrice" defaultValue={dollarsFromCents(property.listPriceCents)} />
                <Field label="Mortgage payoff" name="mortgagePayoff" defaultValue={dollarsFromCents(property.mortgagePayoffCents)} />
                <Field label="Target close" name="targetCloseDate" type="date" defaultValue={dateInputValue(property.targetCloseDate)} />
              </div>
              <TextArea label="Valuation notes" name="valuationNotes" defaultValue={property.valuationNotes} />
              <div>
                <SubmitButton>Save Property</SubmitButton>
              </div>
            </form>
          </Section>
        )}

        <Section id="tasks" title="Prep Checklist And Tasks" icon={ClipboardList}>
          <CreatePanel title="Add Task" action={createTask}>
            <Field label="Title" name="title" required />
            <SelectField label="Category" name="category" options={taskCategories} defaultValue="Prep" />
            <SelectField label="Priority" name="priority" options={priorities} defaultValue="medium" />
            <Field label="Due date" name="dueDate" type="date" />
            <TextArea label="Notes" name="notes" />
          </CreatePanel>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {tasks.map((task) => (
              <article key={task.id} className="rounded-md border border-zinc-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-zinc-950">{task.title}</p>
                    <p className="text-sm text-zinc-500">{task.category} · {formatDate(task.dueDate)}</p>
                  </div>
                  {task.completed ? <CheckCircle2 className="text-emerald-700" size={22} /> : <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-semibold uppercase">{task.priority}</span>}
                </div>
                <EditableForm action={updateTask} deleteAction={deleteTask} id={task.id}>
                  <Field label="Title" name="title" defaultValue={task.title} required />
                  <SelectField label="Category" name="category" options={taskCategories} defaultValue={task.category} />
                  <SelectField label="Priority" name="priority" options={priorities} defaultValue={task.priority} />
                  <Field label="Due date" name="dueDate" type="date" defaultValue={dateInputValue(task.dueDate)} />
                  <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                    <input name="completed" type="checkbox" defaultChecked={task.completed} className="size-4 accent-emerald-800" />
                    Complete
                  </label>
                  <TextArea label="Notes" name="notes" defaultValue={task.notes} />
                </EditableForm>
              </article>
            ))}
          </div>
        </Section>

        <Section id="improvements" title="Improvements" icon={Hammer}>
          <CreatePanel title="Add Improvement" action={createImprovement}>
            <Field label="Title" name="title" required />
            <Field label="Vendor" name="vendor" />
            <Field label="Cost" name="cost" />
            <Field label="Completed" name="completedAt" type="date" />
            <TextArea label="Notes" name="notes" />
          </CreatePanel>
          <RecordGrid>
            {improvements.map((item) => (
              <article key={item.id} className="rounded-md border border-zinc-200 bg-white p-4">
                <p className="font-semibold text-zinc-950">{item.title}</p>
                <p className="text-sm text-zinc-500">{item.vendor || "No vendor"} · {formatCurrency(item.costCents)}</p>
                <p className="mt-2 text-sm text-zinc-600">{item.notes}</p>
                <EditableForm action={updateImprovement} deleteAction={deleteImprovement} id={item.id}>
                  <Field label="Title" name="title" defaultValue={item.title} required />
                  <Field label="Vendor" name="vendor" defaultValue={item.vendor} />
                  <Field label="Cost" name="cost" defaultValue={dollarsFromCents(item.costCents)} />
                  <Field label="Completed" name="completedAt" type="date" defaultValue={dateInputValue(item.completedAt)} />
                  <TextArea label="Notes" name="notes" defaultValue={item.notes} />
                </EditableForm>
              </article>
            ))}
          </RecordGrid>
        </Section>

        <Section id="showings" title="Showings" icon={Users}>
          <CreatePanel title="Add Showing" action={createShowing}>
            <Field label="Buyer" name="buyerName" required />
            <Field label="Agent" name="agentName" />
            <Field label="Scheduled" name="scheduledAt" type="datetime-local" required />
            <TextArea label="Feedback" name="feedback" />
            <TextArea label="Follow up" name="followUp" />
          </CreatePanel>
          <RecordGrid>
            {showings.map((showing) => (
              <article key={showing.id} className="rounded-md border border-zinc-200 bg-white p-4">
                <p className="font-semibold text-zinc-950">{showing.buyerName}</p>
                <p className="text-sm text-zinc-500">{showing.agentName || "No agent"} · {formatDateTime(showing.scheduledAt)}</p>
                <p className="mt-2 text-sm text-zinc-600">{showing.feedback || "No feedback yet."}</p>
                <EditableForm action={updateShowing} deleteAction={deleteShowing} id={showing.id}>
                  <Field label="Buyer" name="buyerName" defaultValue={showing.buyerName} required />
                  <Field label="Agent" name="agentName" defaultValue={showing.agentName} />
                  <Field label="Scheduled" name="scheduledAt" type="datetime-local" defaultValue={dateTimeInputValue(showing.scheduledAt)} required />
                  <TextArea label="Feedback" name="feedback" defaultValue={showing.feedback} />
                  <TextArea label="Follow up" name="followUp" defaultValue={showing.followUp} />
                </EditableForm>
              </article>
            ))}
          </RecordGrid>
        </Section>

        <Section id="offers" title="Offers" icon={Banknote}>
          <CreatePanel title="Add Offer" action={createOffer}>
            <Field label="Buyer" name="buyerName" required />
            <Field label="Amount" name="amount" required />
            <Field label="Financing" name="financingType" defaultValue="Conventional" required />
            <SelectField label="Status" name="status" options={offerStatuses} defaultValue="received" />
            <Field label="Close date" name="closeDate" type="date" />
            <TextArea label="Contingencies" name="contingencies" />
            <TextArea label="Notes" name="notes" />
          </CreatePanel>
          <RecordGrid>
            {offers.map((offer) => (
              <article key={offer.id} className="rounded-md border border-zinc-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-zinc-950">{offer.buyerName}</p>
                    <p className="text-2xl font-semibold text-emerald-800">{formatCurrency(offer.amountCents)}</p>
                    <p className="text-sm text-zinc-500">{offer.financingType} · Close {formatDate(offer.closeDate)}</p>
                  </div>
                  <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-semibold uppercase">{offer.status}</span>
                </div>
                <EditableForm action={updateOffer} deleteAction={deleteOffer} id={offer.id}>
                  <Field label="Buyer" name="buyerName" defaultValue={offer.buyerName} required />
                  <Field label="Amount" name="amount" defaultValue={dollarsFromCents(offer.amountCents)} required />
                  <Field label="Financing" name="financingType" defaultValue={offer.financingType} required />
                  <SelectField label="Status" name="status" options={offerStatuses} defaultValue={offer.status} />
                  <Field label="Close date" name="closeDate" type="date" defaultValue={dateInputValue(offer.closeDate)} />
                  <TextArea label="Contingencies" name="contingencies" defaultValue={offer.contingencies} />
                  <TextArea label="Notes" name="notes" defaultValue={offer.notes} />
                </EditableForm>
              </article>
            ))}
          </RecordGrid>
        </Section>

        <Section id="documents" title="Documents" icon={FileText}>
          <CreatePanel title="Add Document" action={createDocument}>
            <Field label="Name" name="name" required />
            <SelectField label="Category" name="category" options={documentCategories} defaultValue="Disclosure" />
            <FileInput label="Upload file" name="file" />
            <Field label="External reference" name="fileRef" />
            <TextArea label="Notes" name="notes" />
          </CreatePanel>
          <RecordGrid>
            {documents.map((doc) => (
              <article key={doc.id} className="rounded-md border border-zinc-200 bg-white p-4">
                <p className="font-semibold text-zinc-950">{doc.name}</p>
                <p className="text-sm text-zinc-500">{doc.category}</p>
                <div className="mt-3 rounded-md border border-zinc-200 bg-stone-50 p-3">
                  {doc.fileRef ? (
                    <a
                      href={doc.fileRef}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
                    >
                      <Download size={16} aria-hidden="true" />
                      {doc.fileName || "Open document"}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-zinc-600">No file uploaded</p>
                  )}
                  <p className="mt-1 break-words font-mono text-xs text-zinc-500">{doc.fileRef || "No file reference"}</p>
                  {doc.fileSize > 0 && (
                    <p className="mt-1 text-xs text-zinc-500">
                      {formatFileSize(doc.fileSize)}
                      {doc.mimeType ? ` · ${doc.mimeType}` : ""}
                    </p>
                  )}
                </div>
                <EditableForm action={updateDocument} deleteAction={deleteDocument} id={doc.id}>
                  <Field label="Name" name="name" defaultValue={doc.name} required />
                  <SelectField label="Category" name="category" options={documentCategories} defaultValue={doc.category} />
                  <FileInput label="Replace uploaded file" name="file" />
                  <Field label="External reference" name="fileRef" defaultValue={doc.fileRef} />
                  <TextArea label="Notes" name="notes" defaultValue={doc.notes} />
                </EditableForm>
              </article>
            ))}
          </RecordGrid>
        </Section>
      </main>
    </div>
  );
}

function Metric({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="rounded-md border border-zinc-200 bg-stone-50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">{value}</p>
      <p className="mt-1 text-sm text-zinc-500">{detail}</p>
    </div>
  );
}

function CreatePanel({
  title,
  action,
  children,
}: {
  title: string;
  action: (formData: FormData) => void | Promise<void>;
  children: React.ReactNode;
}) {
  return (
    <details className="rounded-md border border-zinc-200 bg-white p-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-zinc-950">
        <Plus size={17} aria-hidden="true" />
        {title}
      </summary>
      <form action={action} className="mt-4 grid gap-4 md:grid-cols-2">
        {children}
        <div className="md:col-span-2">
          <SubmitButton>Add</SubmitButton>
        </div>
      </form>
    </details>
  );
}

function EditableForm({
  action,
  deleteAction,
  id,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  deleteAction: (formData: FormData) => void | Promise<void>;
  id: number;
  children: React.ReactNode;
}) {
  return (
    <details className="mt-4 border-t border-zinc-200 pt-3">
      <summary className="cursor-pointer list-none text-sm font-semibold text-emerald-800">Edit</summary>
      <form action={action} className="mt-4 grid gap-4">
        <input type="hidden" name="id" value={id} />
        {children}
        <div className="flex flex-wrap gap-2">
          <SubmitButton />
        </div>
      </form>
      <form action={deleteAction} className="mt-3">
        <input type="hidden" name="id" value={id} />
        <DeleteButton />
      </form>
    </details>
  );
}

function RecordGrid({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

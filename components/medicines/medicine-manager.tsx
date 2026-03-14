"use client";

import type { ChangeEvent, FormEvent } from "react";
import { startTransition, useEffect, useState } from "react";
import {
  ImagePlus,
  LoaderCircle,
  PencilLine,
  Plus,
  Trash2,
  Upload
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ScheduleType = "DAILY" | "WEEKLY" | "INTERVAL" | "AS_NEEDED";
type MedicineStatus = "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
type PrescriptionImage = { id?: string; fileName: string; contentType: string; sizeBytes: number; dataUrl: string };
type MedicineSchedule = {
  id?: string;
  type: ScheduleType;
  frequencyPerDay?: number | null;
  intervalHours?: number | null;
  daysOfWeek: number[];
  timesOfDay: string[];
  startDate: string;
  endDate?: string | null;
  timezone: string;
  isActive: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  confirmationRequired: boolean;
  caregiverConfirmationSms: boolean;
  snoozeMinutes: number;
};
type MedicineRecord = {
  id: string;
  name: string;
  genericName?: string | null;
  dosage: string;
  instructions?: string | null;
  notes?: string | null;
  startDate: string;
  endDate?: string | null;
  status: MedicineStatus;
  schedules: MedicineSchedule[];
  prescriptionImages: PrescriptionImage[];
};
type FormState = {
  id?: string;
  name: string;
  genericName: string;
  dosage: string;
  instructions: string;
  notes: string;
  startDate: string;
  endDate: string;
  status: MedicineStatus;
  scheduleType: ScheduleType;
  frequencyPerDay: string;
  intervalHours: string;
  daysOfWeek: number[];
  timesOfDay: string[];
  timezone: string;
  pushEnabled: boolean;
  smsEnabled: boolean;
  confirmationRequired: boolean;
  caregiverConfirmationSms: boolean;
  snoozeMinutes: string;
  prescriptionImages: PrescriptionImage[];
};

const days = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 }
];

function tz() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function emptyForm(): FormState {
  return {
    name: "",
    genericName: "",
    dosage: "",
    instructions: "",
    notes: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    status: "ACTIVE",
    scheduleType: "DAILY",
    frequencyPerDay: "1",
    intervalHours: "",
    daysOfWeek: [1, 2, 3, 4, 5],
    timesOfDay: ["09:00"],
    timezone: tz(),
    pushEnabled: true,
    smsEnabled: true,
    confirmationRequired: true,
    caregiverConfirmationSms: true,
    snoozeMinutes: "10",
    prescriptionImages: []
  };
}

function formatSchedule(schedule?: MedicineSchedule) {
  if (!schedule) return "No schedule";
  if (schedule.type === "INTERVAL") return `Every ${schedule.intervalHours ?? "?"} hour(s)`;
  if (schedule.type === "WEEKLY") return `Weekly | ${schedule.daysOfWeek.length} day(s) | ${schedule.timesOfDay.join(", ")}`;
  if (schedule.type === "AS_NEEDED") return `As needed | ${schedule.timesOfDay.join(", ")}`;
  return `${schedule.frequencyPerDay ?? 1} time(s) daily | ${schedule.timesOfDay.join(", ")}`;
}

function toFormState(medicine: MedicineRecord): FormState {
  const schedule = medicine.schedules[0];
  return {
    id: medicine.id,
    name: medicine.name,
    genericName: medicine.genericName ?? "",
    dosage: medicine.dosage,
    instructions: medicine.instructions ?? "",
    notes: medicine.notes ?? "",
    startDate: medicine.startDate.slice(0, 10),
    endDate: medicine.endDate?.slice(0, 10) ?? "",
    status: medicine.status,
    scheduleType: schedule?.type ?? "DAILY",
    frequencyPerDay: String(schedule?.frequencyPerDay ?? 1),
    intervalHours: schedule?.intervalHours ? String(schedule.intervalHours) : "",
    daysOfWeek: schedule?.daysOfWeek ?? [1, 2, 3, 4, 5],
    timesOfDay: schedule?.timesOfDay?.length ? schedule.timesOfDay : ["09:00"],
    timezone: schedule?.timezone ?? tz(),
    pushEnabled: schedule?.pushEnabled ?? true,
    smsEnabled: schedule?.smsEnabled ?? true,
    confirmationRequired: schedule?.confirmationRequired ?? true,
    caregiverConfirmationSms: schedule?.caregiverConfirmationSms ?? true,
    snoozeMinutes: String(schedule?.snoozeMinutes ?? 10),
    prescriptionImages: medicine.prescriptionImages ?? []
  };
}

async function readImages(files: FileList) {
  return Promise.all(
    Array.from(files).map(
      (file) =>
        new Promise<PrescriptionImage>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({ fileName: file.name, contentType: file.type, sizeBytes: file.size, dataUrl: String(reader.result) });
          reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
          reader.readAsDataURL(file);
        })
    )
  );
}

function channelTone(enabled: boolean, tone: "info" | "warning" | "success" | "danger") {
  return enabled ? tone : "neutral";
}

export function MedicineManager() {
  const [items, setItems] = useState<MedicineRecord[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/medicines", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Failed to load medicines");
      setItems(payload.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load medicines");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function serialize() {
    return {
      name: form.name,
      genericName: form.genericName || undefined,
      dosage: form.dosage,
      instructions: form.instructions || undefined,
      notes: form.notes || undefined,
      startDate: new Date(form.startDate).toISOString(),
      endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
      status: form.status,
      schedule: {
        type: form.scheduleType,
        frequencyPerDay: form.frequencyPerDay ? Number(form.frequencyPerDay) : undefined,
        intervalHours: form.intervalHours ? Number(form.intervalHours) : undefined,
        daysOfWeek: form.daysOfWeek,
        timesOfDay: form.timesOfDay,
        startDate: new Date(form.startDate).toISOString(),
        endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
        timezone: form.timezone,
        isActive: true,
        pushEnabled: form.pushEnabled,
        smsEnabled: form.smsEnabled,
        confirmationRequired: form.confirmationRequired,
        caregiverConfirmationSms: form.caregiverConfirmationSms,
        snoozeMinutes: form.snoozeMinutes ? Number(form.snoozeMinutes) : 10
      },
      prescriptionImages: form.prescriptionImages
    };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(form.id ? `/api/medicines/${form.id}` : "/api/medicines", {
        method: form.id ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(serialize())
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Failed to save medicine");
      startTransition(() => {
        setOpen(false);
        setForm(emptyForm());
      });
      setMessage(form.id ? "Medication updated" : "Medication created");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to save medicine");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this medication plan?")) return;
    setDeletingId(id);
    setMessage(null);
    try {
      const response = await fetch(`/api/medicines/${id}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Failed to delete medicine");
      setMessage("Medication deleted");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to delete medicine");
    } finally {
      setDeletingId(null);
    }
  }

  async function onImages(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files?.length) return;
    try {
      const images = await readImages(files);
      setForm((current) => ({
        ...current,
        prescriptionImages: [...current.prescriptionImages, ...images].slice(0, 5)
      }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to upload images");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <>
      <section className="space-y-4">
        <div className="flex flex-col gap-4 rounded-[28px] border border-white/80 bg-white/85 p-5 shadow-panel sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">Medication plans</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">Current medicines</h2>
            <p className="mt-2 text-sm leading-6 text-ink/70">Add medication, edit plans, delete medication, attach prescription notes, upload prescription images, and configure reminder channels.</p>
          </div>
          <Button className="gap-2 self-start sm:self-auto" onClick={() => { setForm(emptyForm()); setOpen(true); }}>
            <Plus className="h-4 w-4" />
            Add medicine
          </Button>
        </div>

        {message ? (
          <Card className="border-pine/15 bg-white/85">
            <CardContent className="p-4 text-sm text-ink/75">{message}</CardContent>
          </Card>
        ) : null}

        {loading ? (
          <Card><CardContent className="flex items-center gap-3 p-6 text-sm text-ink/70"><LoaderCircle className="h-4 w-4 animate-spin" />Loading medicine plans...</CardContent></Card>
        ) : items.length === 0 ? (
          <Card><CardContent className="p-6 text-sm text-ink/70">No medicines yet.</CardContent></Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => {
              const schedule = item.schedules[0];
              return (
                <Card key={item.id}>
                  <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-gold/10 via-white to-sage/15">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-xl">{item.name}</CardTitle>
                        <p className="mt-1 text-sm text-ink/65">{item.genericName || "Prescription"} | {item.dosage}</p>
                      </div>
                      <Badge tone={item.status === "ACTIVE" ? "success" : item.status === "PAUSED" ? "warning" : "info"}>{item.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 p-5">
                    <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{formatSchedule(schedule)}</div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={channelTone(schedule?.pushEnabled ?? false, "info")}>Push</Badge>
                      <Badge tone={channelTone(schedule?.smsEnabled ?? false, "warning")}>SMS</Badge>
                      <Badge tone={channelTone(schedule?.confirmationRequired ?? false, "success")}>Dose confirmation</Badge>
                      <Badge tone={channelTone(schedule?.caregiverConfirmationSms ?? false, "danger")}>Caregiver SMS</Badge>
                    </div>
                    <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">Default snooze: {schedule?.snoozeMinutes ?? 10} minute(s)</div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.instructions || "No instructions"}</div>
                      <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.notes || "No prescription notes"}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {item.prescriptionImages.length ? item.prescriptionImages.map((image, index) => (
                        <img key={image.id ?? `${image.fileName}-${index}`} alt={image.fileName} className="h-24 w-full rounded-[18px] object-cover" src={image.dataUrl} />
                      )) : <div className="col-span-full rounded-[20px] border border-dashed border-ink/10 p-4 text-sm text-ink/60">No prescription images</div>}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Button className="gap-2" onClick={() => { setForm(toFormState(item)); setOpen(true); }}>
                        <PencilLine className="h-4 w-4" />
                        Edit plan
                      </Button>
                      <Button variant="ghost" className="gap-2 bg-alert/8 text-alert hover:bg-alert/12" disabled={deletingId === item.id} onClick={() => void remove(item.id)}>
                        <Trash2 className="h-4 w-4" />
                        Delete medication
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
      {open ? (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-ink/45 px-4 py-6 backdrop-blur-sm">
          <div className="mx-auto max-w-4xl">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">{form.id ? "Edit medication" : "Add medication"}</p>
                    <CardTitle className="mt-2 text-2xl">{form.id ? "Update medication plan" : "Create medication plan"}</CardTitle>
                  </div>
                  <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 p-5 sm:p-6">
                <form className="space-y-6" onSubmit={submit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">Medication Name</span><Input required value={form.name} onChange={(event) => patch("name", event.target.value)} /></label>
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">Dosage</span><Input required value={form.dosage} onChange={(event) => patch("dosage", event.target.value)} /></label>
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">Instructions</span><Textarea value={form.instructions} onChange={(event) => patch("instructions", event.target.value)} /></label>
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">Prescription notes</span><Textarea value={form.notes} onChange={(event) => patch("notes", event.target.value)} /></label>
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">Start date</span><Input required type="date" value={form.startDate} onChange={(event) => patch("startDate", event.target.value)} /></label>
                    <label className="space-y-2"><span className="text-sm font-semibold text-ink">End date</span><Input type="date" value={form.endDate} onChange={(event) => patch("endDate", event.target.value)} /></label>
                  </div>

                  <div className="rounded-[24px] border border-ink/8 bg-mist/80 p-4 sm:p-5">
                    <p className="text-sm font-semibold text-ink">Reminder Scheduling</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="space-y-2"><span className="text-sm font-semibold text-ink">Frequency</span><select className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-pine" value={form.scheduleType} onChange={(event) => patch("scheduleType", event.target.value as ScheduleType)}><option value="DAILY">Daily</option><option value="WEEKLY">Weekly</option><option value="INTERVAL">Interval</option><option value="AS_NEEDED">As needed</option></select></label>
                      <label className="space-y-2"><span className="text-sm font-semibold text-ink">Times per day</span><Input min={1} type="number" value={form.frequencyPerDay} onChange={(event) => patch("frequencyPerDay", event.target.value)} /></label>
                      <label className="space-y-2"><span className="text-sm font-semibold text-ink">Interval hours</span><Input min={1} type="number" value={form.intervalHours} onChange={(event) => patch("intervalHours", event.target.value)} /></label>
                      <label className="space-y-2"><span className="text-sm font-semibold text-ink">Timezone</span><Input value={form.timezone} onChange={(event) => patch("timezone", event.target.value)} /></label>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="flex items-center gap-3 rounded-[20px] bg-white p-4 text-sm text-ink"><input checked={form.pushEnabled} type="checkbox" onChange={(event) => patch("pushEnabled", event.target.checked)} /><span>Push notification</span></label>
                      <label className="flex items-center gap-3 rounded-[20px] bg-white p-4 text-sm text-ink"><input checked={form.smsEnabled} type="checkbox" onChange={(event) => patch("smsEnabled", event.target.checked)} /><span>SMS alert</span></label>
                      <label className="flex items-center gap-3 rounded-[20px] bg-white p-4 text-sm text-ink"><input checked={form.confirmationRequired} type="checkbox" onChange={(event) => patch("confirmationRequired", event.target.checked)} /><span>Dose confirmation</span></label>
                      <label className="flex items-center gap-3 rounded-[20px] bg-white p-4 text-sm text-ink"><input checked={form.caregiverConfirmationSms} type="checkbox" onChange={(event) => patch("caregiverConfirmationSms", event.target.checked)} /><span>Caregiver SMS on confirm</span></label>
                    </div>
                    <div className="mt-4 max-w-xs">
                      <label className="space-y-2"><span className="text-sm font-semibold text-ink">Default snooze minutes</span><Input max={240} min={5} type="number" value={form.snoozeMinutes} onChange={(event) => patch("snoozeMinutes", event.target.value)} /></label>
                    </div>
                    {form.scheduleType === "WEEKLY" ? <div className="mt-4 flex flex-wrap gap-2">{days.map((day) => <button key={day.value} className={`rounded-full px-4 py-2 text-sm font-semibold ${form.daysOfWeek.includes(day.value) ? "bg-ink text-white" : "bg-white text-ink shadow-panel"}`} type="button" onClick={() => patch("daysOfWeek", form.daysOfWeek.includes(day.value) ? form.daysOfWeek.filter((value) => value !== day.value) : [...form.daysOfWeek, day.value].sort())}>{day.label}</button>)}</div> : null}
                    <div className="mt-4 space-y-2">
                      {form.timesOfDay.map((time, index) => (
                        <div key={`${time}-${index}`} className="flex items-center gap-3">
                          <Input type="time" value={time} onChange={(event) => patch("timesOfDay", form.timesOfDay.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
                          <Button type="button" variant="ghost" disabled={form.timesOfDay.length === 1} onClick={() => patch("timesOfDay", form.timesOfDay.filter((_, itemIndex) => itemIndex !== index))}>Remove</Button>
                        </div>
                      ))}
                      <Button type="button" variant="secondary" onClick={() => patch("timesOfDay", [...form.timesOfDay, "21:00"])}>Add time</Button>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-ink/8 bg-white/75 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-ink">Upload prescription images</p>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white">
                        <Upload className="h-4 w-4" />
                        Add files
                        <input accept="image/*" className="hidden" multiple type="file" onChange={(event) => void onImages(event)} />
                      </label>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {form.prescriptionImages.length ? form.prescriptionImages.map((image, index) => (
                        <div key={`${image.fileName}-${index}`} className="overflow-hidden rounded-[22px] border border-ink/8 bg-white">
                          <img alt={image.fileName} className="h-32 w-full object-cover" src={image.dataUrl} />
                          <div className="flex items-center justify-between p-3 text-xs"><span className="truncate">{image.fileName}</span><button className="font-semibold text-alert" type="button" onClick={() => patch("prescriptionImages", form.prescriptionImages.filter((_, imageIndex) => imageIndex !== index))}>Remove</button></div>
                        </div>
                      )) : <div className="col-span-full flex items-center gap-3 rounded-[22px] border border-dashed border-ink/10 bg-mist p-4 text-sm text-ink/60"><ImagePlus className="h-4 w-4 text-pine" />No images uploaded yet.</div>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button className="gap-2" disabled={saving} type="submit">
                      {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {form.id ? "Save changes" : "Add medicine"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </>
  );
}

export const overviewMetrics = [
  { label: "Adherence rate", value: "94%", delta: "+3.2%", tone: "success" as const },
  { label: "Due today", value: "12", delta: "4 urgent", tone: "warning" as const },
  { label: "Caregivers live", value: "08", delta: "2 new", tone: "info" as const },
  { label: "Missed this week", value: "03", delta: "-1 from last", tone: "danger" as const }
];

export const medicines = [
  {
    name: "Metformin XR",
    dosage: "500 mg",
    instructions: "After breakfast and dinner",
    status: "Active",
    cadence: "8:00 AM · 8:00 PM"
  },
  {
    name: "Amlodipine",
    dosage: "5 mg",
    instructions: "Morning, with water",
    status: "Active",
    cadence: "7:30 AM"
  },
  {
    name: "Vitamin D3",
    dosage: "1 capsule",
    instructions: "Weekly schedule",
    status: "Paused",
    cadence: "Sunday · 9:00 AM"
  }
];

export const reminders = [
  {
    medicine: "Metformin XR",
    time: "08:00 AM",
    status: "Taken",
    caregiver: "Daughter alerted"
  },
  {
    medicine: "Amlodipine",
    time: "07:30 PM",
    status: "Due in 18 min",
    caregiver: "Escalates at 08:00 PM"
  },
  {
    medicine: "Vitamin D3",
    time: "09:00 AM",
    status: "Snoozed",
    caregiver: "Next ping in 10 min"
  }
];

export const caregivers = [
  {
    name: "Nisha Patel",
    role: "Primary daughter",
    status: "Active",
    access: "Alerts, history, daily dashboard"
  },
  {
    name: "Rahul Patel",
    role: "Son",
    status: "Pending",
    access: "Invite sent, awaiting acceptance"
  }
];

export const historyItems = [
  {
    medicine: "Metformin XR",
    time: "Today · 08:04 AM",
    action: "Taken on first prompt"
  },
  {
    medicine: "Amlodipine",
    time: "Yesterday · 07:48 PM",
    action: "Snoozed once, then taken"
  },
  {
    medicine: "Vitamin D3",
    time: "Sunday · 09:31 AM",
    action: "Missed and escalated to caregiver"
  }
];

export const billingPlans = [
  {
    name: "Free",
    price: "$0",
    description: "Basic reminders with one caregiver and a simplified dashboard."
  },
  {
    name: "Premium",
    price: "$3.99",
    description: "Multiple caregivers, history analytics, and SMS escalations."
  },
  {
    name: "Institution",
    price: "$39.99",
    description: "Facility-wide oversight, API access, and shared care operations."
  }
];

export const adminStats = [
  { label: "Patients onboarded", value: "1,284", delta: "+12%" },
  { label: "Reminder jobs", value: "48k", delta: "99.2% sent" },
  { label: "Active subscriptions", value: "618", delta: "+41 this month" },
  { label: "Provider health", value: "Green", delta: "No incidents" }
];

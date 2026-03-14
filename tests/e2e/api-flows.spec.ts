import { expect, test } from "@playwright/test";

import {
  cleanupUserByEmail,
  disconnectTestDb
} from "./helpers/db";

const createdEmails: string[] = [];

test.describe.configure({ mode: "serial", timeout: 120_000 });

test.afterEach(async () => {
  for (const email of createdEmails.splice(0)) {
    await cleanupUserByEmail(email);
  }
});

test.afterAll(async () => {
  await disconnectTestDb();
});

test("authentication endpoints work end to end", async ({ playwright }) => {
  const api = await playwright.request.newContext({
    baseURL: "http://localhost:3000",
    extraHTTPHeaders: {
      origin: "http://localhost:3000"
    }
  });

  const email = `pw-auth-${Date.now()}@example.com`;
  createdEmails.push(email);

  const registerResponse = await api.post("/api/auth/register", {
    data: {
      fullName: "Playwright Auth",
      email,
      password: "Password123!",
      timezone: "UTC",
      role: "PATIENT"
    }
  });
  expect(registerResponse.status()).toBe(201);

  const loginResponse = await api.post("/api/auth/login", {
    data: {
      email,
      password: "Password123!"
    }
  });
  expect(loginResponse.status()).toBe(200);

  const profileResponse = await api.get("/api/users/profile");
  expect(profileResponse.status()).toBe(200);
  await expect(profileResponse.json()).resolves.toMatchObject({
    data: {
      email
    }
  });

  await api.dispose();
});

test("medication CRUD, reminders, logs, and read endpoints work end to end", async ({
  playwright
}) => {
  const api = await playwright.request.newContext({
    baseURL: "http://localhost:3000",
    extraHTTPHeaders: {
      origin: "http://localhost:3000"
    }
  });

  const email = `pw-flow-${Date.now()}@example.com`;
  createdEmails.push(email);

  const registerResponse = await api.post("/api/auth/register", {
    data: {
      fullName: "Playwright Flow",
      email,
      password: "Password123!",
      timezone: "UTC",
      role: "PATIENT"
    }
  });
  expect(registerResponse.status()).toBe(201);

  const createMedicationResponse = await api.post("/api/medicines", {
    data: {
      name: "Metformin",
      genericName: "Metformin",
      dosage: "500mg",
      instructions: "After breakfast",
      startDate: new Date("2026-03-14T10:00:00.000Z").toISOString(),
      status: "ACTIVE",
      schedule: {
        type: "DAILY",
        frequencyPerDay: 1,
        daysOfWeek: [],
        timesOfDay: ["09:00"],
        startDate: new Date("2026-03-14T10:00:00.000Z").toISOString(),
        timezone: "UTC"
      },
      prescriptionImages: []
    }
  });
  expect(createMedicationResponse.status()).toBe(201);
  const createdMedication = (await createMedicationResponse.json()).data;

  const listMedicationResponse = await api.get("/api/medicines");
  expect(listMedicationResponse.status()).toBe(200);
  await expect(listMedicationResponse.json()).resolves.toMatchObject({
    data: expect.arrayContaining([
      expect.objectContaining({
        id: createdMedication.id,
        name: "Metformin"
      })
    ])
  });

  const createReminderResponse = await api.post("/api/reminders", {
    data: {
      medicineId: createdMedication.id,
      scheduleId: createdMedication.schedules[0].id,
      scheduledFor: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      status: "PENDING"
    }
  });
  expect(createReminderResponse.status()).toBe(201);
  const createdReminder = (await createReminderResponse.json()).data;

  const listReminderResponse = await api.get("/api/reminders");
  expect(listReminderResponse.status()).toBe(200);
  await expect(listReminderResponse.json()).resolves.toMatchObject({
    data: expect.arrayContaining([
      expect.objectContaining({
        id: createdReminder.id,
        medicineId: createdMedication.id
      })
    ])
  });

  const createLogResponse = await api.post("/api/logs", {
    data: {
      reminderId: createdReminder.id,
      medicineId: createdMedication.id,
      status: "TAKEN",
      takenAt: new Date().toISOString()
    }
  });
  expect(createLogResponse.status()).toBe(201);

  const listLogsResponse = await api.get("/api/logs");
  expect(listLogsResponse.status()).toBe(200);
  await expect(listLogsResponse.json()).resolves.toMatchObject({
    data: expect.arrayContaining([
      expect.objectContaining({
        medicineId: createdMedication.id,
        reminderId: createdReminder.id,
        status: "TAKEN"
      })
    ])
  });

  const updateMedicationResponse = await api.put(
    `/api/medicines/${createdMedication.id}`,
    {
      data: {
        dosage: "850mg"
      }
    }
  );
  expect(updateMedicationResponse.status()).toBe(200);
  await expect(updateMedicationResponse.json()).resolves.toMatchObject({
    data: expect.objectContaining({
      dosage: "850mg"
    })
  });

  const deleteMedicationResponse = await api.delete(
    `/api/medicines/${createdMedication.id}`
  );
  expect(deleteMedicationResponse.status()).toBe(200);
  await expect(deleteMedicationResponse.json()).resolves.toMatchObject({
    data: {
      deleted: true
    }
  });

  await api.dispose();
});

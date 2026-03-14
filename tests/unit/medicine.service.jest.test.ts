const mockListByUser = jest.fn();
const mockFindById = jest.fn();
const mockMedicineCreate = jest.fn();
const mockMedicineUpdate = jest.fn();
const mockMedicineDelete = jest.fn();
const mockScheduleDeleteMany = jest.fn();
const mockPrescriptionImageDeleteMany = jest.fn();
const mockTransaction = jest.fn();

jest.mock("@/modules/medicines/medicine.repository", () => ({
  medicineRepository: {
    listByUser: mockListByUser,
    findById: mockFindById
  }
}));

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    $transaction: mockTransaction,
    medicine: {
      create: mockMedicineCreate,
      update: mockMedicineUpdate,
      delete: mockMedicineDelete
    },
    medicineSchedule: {
      deleteMany: mockScheduleDeleteMany
    },
    prescriptionImage: {
      deleteMany: mockPrescriptionImageDeleteMany
    }
  }
}));

import { medicineService } from "@/modules/medicines/medicine.service";

describe("medicineService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTransaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        medicine: {
          update: mockMedicineUpdate
        },
        medicineSchedule: {
          deleteMany: mockScheduleDeleteMany
        },
        prescriptionImage: {
          deleteMany: mockPrescriptionImageDeleteMany
        }
      })
    );
  });

  it("creates a medication for the authenticated user", async () => {
    mockMedicineCreate.mockResolvedValue({ id: "med-1" });

    await medicineService.create("user-1", {
      name: "Metformin",
      genericName: "Metformin",
      dosage: "500mg",
      instructions: "After breakfast",
      notes: "Monitor sugar",
      startDate: new Date("2026-03-14T10:00:00.000Z"),
      endDate: new Date("2026-04-14T10:00:00.000Z"),
      status: "ACTIVE",
      schedule: {
        type: "DAILY",
        frequencyPerDay: 1,
        daysOfWeek: [],
        timesOfDay: ["09:00"],
        startDate: new Date("2026-03-14T10:00:00.000Z"),
        timezone: "UTC"
      },
      prescriptionImages: [
        {
          fileName: "rx.png",
          contentType: "image/png",
          sizeBytes: 1024,
          dataUrl: "data:image/png;base64,abc"
        }
      ]
    });

    expect(mockMedicineCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "user-1",
        name: "Metformin",
        dosage: "500mg",
        status: "ACTIVE",
        prescriptionImageUrl: "data:image/png;base64,abc"
      }),
      include: {
        schedules: true,
        prescriptionImages: true
      }
    });
  });

  it("updates a medication only when it belongs to the user", async () => {
    mockFindById.mockResolvedValue({ id: "med-1", userId: "user-1" });
    mockMedicineUpdate.mockResolvedValue({ id: "med-1", dosage: "850mg" });

    await medicineService.update("med-1", "user-1", { dosage: "850mg" });

    expect(mockTransaction).toHaveBeenCalled();
    expect(mockMedicineUpdate).toHaveBeenCalledWith({
      where: { id: "med-1" },
      data: expect.objectContaining({ dosage: "850mg" }),
      include: {
        schedules: true,
        prescriptionImages: true
      }
    });
  });

  it("deletes a medication only when it belongs to the user", async () => {
    mockFindById.mockResolvedValue({ id: "med-1", userId: "user-1" });

    await medicineService.remove("med-1", "user-1");

    expect(mockMedicineDelete).toHaveBeenCalledWith({
      where: { id: "med-1" }
    });
  });
});

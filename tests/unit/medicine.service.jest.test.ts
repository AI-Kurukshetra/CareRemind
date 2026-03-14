const mockListByUser = jest.fn();
const mockFindById = jest.fn();
const mockMedicineCreate = jest.fn();
const mockMedicineUpdate = jest.fn();
const mockMedicineDelete = jest.fn();

jest.mock("@/modules/medicines/medicine.repository", () => ({
  medicineRepository: {
    listByUser: mockListByUser,
    findById: mockFindById
  }
}));

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    medicine: {
      create: mockMedicineCreate,
      update: mockMedicineUpdate,
      delete: mockMedicineDelete
    }
  }
}));

import { medicineService } from "@/modules/medicines/medicine.service";

describe("medicineService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates a medication for the authenticated user", async () => {
    mockMedicineCreate.mockResolvedValue({ id: "med-1" });

    await medicineService.create("user-1", {
      name: "Metformin",
      genericName: "Metformin",
      dosage: "500mg",
      instructions: "After breakfast",
      notes: "Monitor sugar",
      prescriptionImageUrl: "https://example.com/rx.png",
      startDate: new Date("2026-03-14T10:00:00.000Z"),
      endDate: new Date("2026-04-14T10:00:00.000Z"),
      status: "ACTIVE"
    });

    expect(mockMedicineCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "user-1",
        name: "Metformin",
        dosage: "500mg",
        status: "ACTIVE"
      })
    });
  });

  it("updates a medication only when it belongs to the user", async () => {
    mockFindById.mockResolvedValue({ id: "med-1", userId: "user-1" });
    mockMedicineUpdate.mockResolvedValue({ id: "med-1", dosage: "850mg" });

    await medicineService.update("med-1", "user-1", { dosage: "850mg" });

    expect(mockMedicineUpdate).toHaveBeenCalledWith({
      where: { id: "med-1" },
      data: { dosage: "850mg" }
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

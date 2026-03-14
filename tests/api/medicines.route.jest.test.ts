const mockRequireApiUser = jest.fn();
const mockList = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();
const mockAssertTrustedOrigin = jest.fn();

jest.mock("@/lib/auth/api-auth", () => ({
  requireApiUser: mockRequireApiUser
}));

jest.mock("@/modules/medicines/medicine.service", () => ({
  medicineService: {
    list: mockList,
    create: mockCreate,
    update: mockUpdate,
    remove: mockRemove
  }
}));

jest.mock("@/lib/security/csrf", () => ({
  assertTrustedOrigin: mockAssertTrustedOrigin
}));

import { GET, POST } from "@/app/api/medicines/route";
import {
  DELETE as deleteMedication,
  PUT
} from "@/app/api/medicines/[id]/route";

describe("medicine routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRequireApiUser.mockResolvedValue({ id: "user-1", status: "ACTIVE" });
  });

  it("lists medications for the authenticated user", async () => {
    mockList.mockResolvedValue([{ id: "med-1" }]);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(1);
    expect(mockList).toHaveBeenCalledWith("user-1");
  });

  it("creates a medication through the POST handler", async () => {
    mockCreate.mockResolvedValue({ id: "med-1" });

    const request = new Request("http://localhost:3000/api/medicines", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://localhost:3000"
      },
      body: JSON.stringify({
        name: "Metformin",
        dosage: "500mg",
        startDate: "2026-03-14T10:00:00.000Z",
        status: "ACTIVE",
        schedule: {
          type: "DAILY",
          frequencyPerDay: 1,
          daysOfWeek: [],
          timesOfDay: ["09:00"],
          startDate: "2026-03-14T10:00:00.000Z",
          timezone: "UTC"
        },
        prescriptionImages: []
      })
    });

    const response = await POST(request);

    expect(response.status).toBe(201);
    expect(mockCreate).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ name: "Metformin" })
    );
  });

  it("updates and deletes a medication through the id handler", async () => {
    mockUpdate.mockResolvedValue({ id: "med-1", dosage: "850mg" });

    const putRequest = new Request(
      "http://localhost:3000/api/medicines/550e8400-e29b-41d4-a716-446655440000",
      {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3000"
        },
        body: JSON.stringify({ dosage: "850mg" })
      }
    );

    const putResponse = await PUT(putRequest, {
      params: { id: "550e8400-e29b-41d4-a716-446655440000" }
    });

    expect(putResponse.status).toBe(200);
    expect(mockUpdate).toHaveBeenCalledWith(
      "550e8400-e29b-41d4-a716-446655440000",
      "user-1",
      { dosage: "850mg" }
    );

    const deleteRequest = new Request(
      "http://localhost:3000/api/medicines/550e8400-e29b-41d4-a716-446655440000",
      {
        method: "DELETE",
        headers: {
          origin: "http://localhost:3000"
        }
      }
    );

    const deleteResponse = await deleteMedication(deleteRequest, {
      params: { id: "550e8400-e29b-41d4-a716-446655440000" }
    });

    expect(deleteResponse.status).toBe(200);
    expect(mockRemove).toHaveBeenCalledWith(
      "550e8400-e29b-41d4-a716-446655440000",
      "user-1"
    );
  });
});

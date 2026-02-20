import { db } from "./db";
import {
  patients,
  type CreatePatientRequest,
  type UpdatePatientRequest,
  type PatientResponse
} from "@shared/schema";
import { eq, ilike, or } from "drizzle-orm";

export interface IStorage {
  getPatients(search?: string): Promise<PatientResponse[]>;
  getPatient(id: number): Promise<PatientResponse | undefined>;
  createPatient(patient: CreatePatientRequest): Promise<PatientResponse>;
  updatePatient(id: number, updates: UpdatePatientRequest): Promise<PatientResponse>;
  deletePatient(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPatients(search?: string): Promise<PatientResponse[]> {
    if (search) {
      const query = `%${search}%`;
      return await db.select().from(patients).where(
        or(
          ilike(patients.firstName, query),
          ilike(patients.lastName, query),
          ilike(patients.email, query),
          ilike(patients.phone, query)
        )
      );
    }
    return await db.select().from(patients);
  }

  async getPatient(id: number): Promise<PatientResponse | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async createPatient(insertPatient: CreatePatientRequest): Promise<PatientResponse> {
    const [patient] = await db.insert(patients).values(insertPatient).returning();
    return patient;
  }

  async updatePatient(id: number, updates: UpdatePatientRequest): Promise<PatientResponse> {
    const [updated] = await db.update(patients)
      .set(updates)
      .where(eq(patients.id, id))
      .returning();
    return updated;
  }

  async deletePatient(id: number): Promise<void> {
    await db.delete(patients).where(eq(patients.id, id));
  }
}

export const storage = new DatabaseStorage();

import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { queryAzureSql, testAzureConnection, isAzureSqlConfigured, getAzureTables } from "./azure-sql";
import { queryAzureSql2, testAzure2Connection, isAzureSql2Configured, getAzure2Tables } from "./azure-sql2";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.patients.list.path, async (req, res) => {
    try {
      const search = req.query.search as string | undefined;
      const patientsList = await storage.getPatients(search);
      res.json(patientsList);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.patients.get.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      const patient = await storage.getPatient(id);
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      res.json(patient);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = api.patients.create.input.parse(req.body);
      const patient = await storage.createPatient(input);
      res.status(201).json(patient);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.patients.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      const input = api.patients.update.input.parse(req.body);
      const patient = await storage.updatePatient(id, input);
      if (!patient) {
         return res.status(404).json({ message: 'Patient not found' });
      }
      res.json(patient);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.patients.delete.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      await storage.deletePatient(id);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get('/api/azure/status', async (_req, res) => {
    try {
      const status = await testAzureConnection();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ connected: false, message: err.message });
    }
  });

  app.get('/api/azure/tables', async (_req, res) => {
    try {
      if (!isAzureSqlConfigured()) {
        return res.status(400).json({ message: "Azure SQL not configured" });
      }
      const tables = await getAzureTables();
      res.json(tables);
    } catch (err: any) {
      console.error('Azure SQL tables error:', err);
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/azure/patients', async (_req, res) => {
    try {
      if (!isAzureSqlConfigured()) {
        return res.status(400).json({ message: "Azure SQL not configured" });
      }
      const results = await queryAzureSql(
        'SELECT TOP 100 * FROM Patients'
      );
      res.json(results);
    } catch (err: any) {
      console.error('Azure SQL error:', err);
      res.status(500).json({ 
        message: "Failed to query Azure SQL", 
        error: err.message 
      });
    }
  });

  app.get('/api/azure2/status', async (_req, res) => {
    try {
      const status = await testAzure2Connection();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ connected: false, message: err.message });
    }
  });

  app.get('/api/azure2/tables', async (_req, res) => {
    try {
      if (!isAzureSql2Configured()) {
        return res.status(400).json({ message: "Azure SQL2 not configured" });
      }
      const tables = await getAzure2Tables();
      res.json(tables);
    } catch (err: any) {
      console.error('Azure SQL2 tables error:', err);
      res.status(500).json({ message: err.message });
    }
  });

  app.get('/api/azure2/query', async (req, res) => {
    try {
      if (!isAzureSql2Configured()) {
        return res.status(400).json({ message: "Azure SQL2 not configured" });
      }
      const table = req.query.table as string;
      if (!table || !/^[a-zA-Z0-9_\[\]\.]+$/.test(table)) {
        return res.status(400).json({ message: "Invalid table name" });
      }
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize as string) || 10));
      const offset = (page - 1) * pageSize;
      const sanitizedTable = table.replace(/[\[\]]/g, '');

      const countResult = await queryAzureSql2(`SELECT COUNT(*) AS total FROM [${sanitizedTable}]`);
      const totalRecords = countResult[0]?.total ?? 0;

      const results = await queryAzureSql2(
        `SELECT * FROM [${sanitizedTable}] ORDER BY (SELECT NULL) OFFSET ${offset} ROWS FETCH NEXT ${pageSize} ROWS ONLY`
      );

      res.json({
        data: results,
        pagination: {
          page,
          pageSize,
          totalRecords,
          totalPages: Math.ceil(totalRecords / pageSize),
        },
      });
    } catch (err: any) {
      console.error('Azure SQL2 query error:', err);
      res.status(500).json({ message: err.message });
    }
  });

  // Call seed on startup
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existingItems = await storage.getPatients();
  if (existingItems.length === 0) {
    await storage.createPatient({ 
      firstName: "John", 
      lastName: "Doe", 
      dateOfBirth: "1980-05-15", 
      gender: "Male",
      phone: "555-0100",
      email: "john.doe@example.com",
      address: "123 Main St, Anytown, AN 12345",
      medicalNotes: "No known allergies. History of hypertension."
    });
    await storage.createPatient({ 
      firstName: "Jane", 
      lastName: "Smith", 
      dateOfBirth: "1992-10-22", 
      gender: "Female",
      phone: "555-0101",
      email: "jane.smith@example.com",
      address: "456 Oak Ave, Somewhere, SM 67890",
      medicalNotes: "Allergic to penicillin."
    });
    await storage.createPatient({ 
      firstName: "Robert", 
      lastName: "Johnson", 
      dateOfBirth: "1975-03-08", 
      gender: "Male",
      phone: "555-0102",
      email: "robert.j@example.com",
      address: "789 Pine Rd, Nowhere, NW 13579",
      medicalNotes: "Regular checkups."
    });
  }
}

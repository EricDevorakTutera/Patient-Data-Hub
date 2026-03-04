# MedCore - Patient Demographics Management

## Overview
A patient demographics management web application that collects patient information (name, DOB, gender, contact info, address, medical notes), saves it to a database, and allows searching and viewing of patient records.

## Architecture
- **Frontend**: React + Vite + TypeScript, using shadcn/ui components
- **Backend**: Express.js + TypeScript
- **Primary Database**: PostgreSQL (Replit-hosted) via Drizzle ORM
- **External Database 1**: Azure SQL Server (direct connection via AZURE_SQL_* secrets)
- **External Database 2**: Azure SQL Server on VM, connected via Cloudflare Tunnel (AZURE_SQL2_* secrets)
- **Routing**: wouter (frontend), Express (backend)
- **State Management**: TanStack Query v5

## Key Files
- `shared/schema.ts` - Drizzle schema and Zod validation
- `shared/routes.ts` - Shared API route definitions
- `server/routes.ts` - Express API routes (CRUD + Azure SQL endpoints)
- `server/storage.ts` - Storage interface for PostgreSQL
- `server/azure-sql.ts` - Azure SQL Server 1 connection (direct)
- `server/azure-sql2.ts` - Azure SQL Server 2 connection (via Cloudflare Tunnel)
- `server/db.ts` - PostgreSQL connection via Drizzle
- `client/src/App.tsx` - Frontend routing
- `client/src/components/Sidebar.tsx` - Navigation sidebar
- `client/src/pages/dashboard.tsx` - Patient list with search
- `client/src/pages/patient-details.tsx` - Individual patient view
- `client/src/pages/azure-data.tsx` - Azure SQL 1 data browser
- `client/src/pages/azure-data2.tsx` - Azure SQL 2 data browser (dropdown table selector + server-side pagination)

## Azure SQL Connections

### SQL Server 1 (Direct)
- `AZURE_SQL_SERVER` - Server hostname/IP
- `AZURE_SQL_DATABASE` - Database name
- `AZURE_SQL_USER` - SQL login
- `AZURE_SQL_PASSWORD` - SQL password
- Status: Credentials set but connection timing out

### SQL Server 2 (Cloudflare Tunnel)
- `AZURE_SQL2_SERVER` - Server hostname (used as fallback)
- `AZURE_SQL2_DATABASE` - Database name (MasterSecurity)
- `AZURE_SQL2_USER` - SQL login
- `AZURE_SQL2_PASSWORD` - SQL password
- `CLOUDFLARE_TUNNEL_HOSTNAME` - Tunnel hostname (connection.ltcdata.com)
- Status: **Connected** — 62 tables accessible
- VM tunnel: ReplitTutera, SQL Server on port 60000

### Workflows
- `Start application` - Main app (npm run dev on port 5000)
- `Cloudflare Tunnel` - Runs cloudflared TCP proxy (localhost:11433 → connection.ltcdata.com)

## Dependencies
- mssql - Azure SQL Server driver
- cloudflared binary at `/home/runner/workspace/cloudflared`

# MedCore - Patient Demographics Management

## Overview
A patient demographics management web application that collects patient information (name, DOB, gender, contact info, address, medical notes), saves it to a database, and allows searching and viewing of patient records.

## Architecture
- **Frontend**: React + Vite + TypeScript, using shadcn/ui components
- **Backend**: Express.js + TypeScript
- **Primary Database**: PostgreSQL (Replit-hosted) via Drizzle ORM
- **External Database**: Azure SQL Server on VM, connected via Cloudflare Tunnel
- **Routing**: wouter (frontend), Express (backend)
- **State Management**: TanStack Query v5

## Key Files
- `shared/schema.ts` - Drizzle schema and Zod validation
- `shared/routes.ts` - Shared API route definitions
- `server/routes.ts` - Express API routes (CRUD + Azure SQL endpoints)
- `server/storage.ts` - Storage interface for PostgreSQL
- `server/azure-sql.ts` - Azure SQL Server connection (supports direct + Cloudflare Tunnel)
- `server/db.ts` - PostgreSQL connection via Drizzle
- `client/src/App.tsx` - Frontend routing
- `client/src/components/Sidebar.tsx` - Navigation sidebar
- `client/src/pages/dashboard.tsx` - Patient list with search
- `client/src/pages/patient-details.tsx` - Individual patient view
- `client/src/pages/azure-data.tsx` - Azure SQL data browser

## Azure SQL Connection
Two connection modes supported:
1. **Direct** - Connects directly to VM IP on port 1433 (requires open NSG/firewall)
2. **Cloudflare Tunnel** - Uses `cloudflared` to tunnel TCP through Cloudflare (set `CLOUDFLARE_TUNNEL_HOSTNAME`)

### Required Secrets
- `AZURE_SQL_SERVER` - VM IP or hostname
- `AZURE_SQL_DATABASE` - Database name
- `AZURE_SQL_USER` - SQL login
- `AZURE_SQL_PASSWORD` - SQL password
- `CLOUDFLARE_TUNNEL_HOSTNAME` - (optional) Tunnel hostname for TCP proxy

### Workflows
- `Start application` - Main app (npm run dev on port 5000)
- `Cloudflare Tunnel` - Runs cloudflared TCP proxy (when configured)

## Dependencies
- mssql - Azure SQL Server driver
- cloudflared binary at `/home/runner/workspace/cloudflared`

# SYRI Research

Production-focused website, patient intake flow, patient portal, and internal CRM for SYRI Clinical Research Center.

This project is built with Next.js, React, Sequelize, and MySQL, with packaging support for cPanel shared hosting deployments.

## Overview

The system combines:

- A modern public-facing research website
- A structured patient intake workflow
- Internal CRM workflows for staff review, assignment, notes, and follow-up
- A patient login/dashboard experience
- cPanel packaging for Node.js shared-server deployment

The project was designed to support real clinical inquiry handling, patient enrollment, intake review, and staff collaboration while keeping the public experience polished and conversion-oriented.

## Core Features

### Public website

- Homepage with animated research-focused hero and branded public UI
- About, Services, Experts, Contact, Compliance & Privacy, and Terms pages
- Therapeutic focus areas presented across home and services pages
- SEO-friendly public routing with `sitemap.xml` and `robots.txt`
- Open Graph metadata and branded favicon assets

### Intake flow

- Multi-step intake form for prospective patients/participants
- Diagnosis date support
- Flexible disease/category capture including `Other` paths
- File-name capture for supporting documents
- Safe submission flow that records the intake even if outbound email delivery fails

### CRM

- Internal dashboard for contact requests, intake submissions, patients, and staff
- Search, filtering, pagination, export, and workflow updates
- Notes, assignment, status, and priority management
- Flexible staff access control by CRM feature and intake category
- Selected-patient intake submission support from inside the CRM

### Authentication

- Login flows for CRM users and patients
- Password setup, forgot password, reset password, and password change flows
- Default admin seeding from environment configuration
- Session-based role-aware routing between CRM and patient views

### Deployment

- Local build workflow for deployment to cPanel shared hosting
- Standalone packaging support through `npm run package:cpanel`
- Runtime-friendly structure for Node.js App deployment

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Sequelize
- MySQL / MariaDB via `mysql2`

## Repository Structure

```text
app/                 Next.js App Router pages, API routes, metadata assets
components/          Shared UI and workflow components
data/                Local structured data files
docs/                Deployment and implementation documentation
lib/                 Business logic, DB models, auth, CRM store, shared content
public/              Static assets, logos, images, sitemap, robots
references/          Project reference materials and captured legacy screenshots
scripts/             Build and deployment helper scripts
server.js            Node entrypoint for standalone/cPanel runtime
```

## Main Scripts

```bash
npm install
npm run dev
npm run build
npm run generate:sitemap
npm run package:cpanel
npm run lint
```

### Script notes

- `npm run dev` starts local development
- `npm run build` creates the production build
- `npm run generate:sitemap` regenerates the public sitemap
- `npm run package:cpanel` prepares a deployment package for cPanel Node.js hosting

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create your environment file

Copy `.env.example` to `.env` and update the values for your environment.

### 3. Start development

```bash
npm run dev
```

Default local URL:

```text
http://localhost:3000
```

## Environment Variables

The project uses the following environment variables:

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public base URL used for links, email actions, and metadata |
| `MYSQL_HOST` | MySQL host |
| `MYSQL_PORT` | MySQL port |
| `MYSQL_DATABASE` | Database name |
| `MYSQL_USER` | Database user |
| `MYSQL_PASSWORD` | Database password |
| `MYSQL_MANAGE_DATABASE` | Enables automatic schema management/sync behavior |
| `CRM_SESSION_SECRET` | Session signing/encryption secret |
| `CRM_DEFAULT_ADMIN_NAME` | Seeded admin display name |
| `CRM_DEFAULT_ADMIN_EMAIL` | Seeded admin email |
| `CRM_DEFAULT_ADMIN_PASSWORD` | Seeded admin password |
| `MAILGUN_API_KEY` | Mailgun API key |
| `MAILGUN_DOMAIN` | Mailgun domain |
| `MAILGUN_FROM_EMAIL` | Outbound sender address |
| `MAILGUN_FROM_NAME` | Outbound sender name |
| `MAILGUN_INTERNAL_RECIPIENTS` | Comma-separated internal recipients for notifications |
| `MAILGUN_API_BASE_URL` | Mailgun API endpoint override if needed |

## Database Behavior

The application uses Sequelize and MySQL.

Important notes:

- The schema is created/managed from the application layer
- Default admin seeding is performed at runtime
- Patient portal access can be provisioned as intake records are created
- Historical records remain in the database when taxonomy labels change unless explicitly migrated

If `MYSQL_MANAGE_DATABASE=false`, automatic schema management may be skipped depending on the deployment path. For a fresh deployment, make sure your intended database creation/sync flow is enabled.

## Email Behavior

Mail delivery is designed to fail safely:

- Intake/contact records should still be stored even if outbound email fails
- The user-facing submission success path should still complete
- Mailgun is the intended outbound email gateway

## Clinical Categories / Focus Areas

The system currently uses this shared focus-area taxonomy across the public site, intake flow, CRM filters, and staff access configuration:

- Oncology
- Cardiology / Vascular Disease
- Neurology
- Endocrinology
- Gastroenterology
- Hematology
- Immunology & Infectious Diseases
- Musculoskeletal
- Nephrology / Urology
- Ophthalmology
- Orthopedics / Podiatry
- Otolaryngology
- Pediatrics / Neonatology
- Pharmacology / Toxicology
- Psychiatry / Psychology
- Pulmonary / Respiratory Diseases
- Rheumatology
- Trauma / Emergency Medicine

## cPanel Deployment

This project supports local build + upload deployment for cPanel shared hosting.

Typical flow:

1. Build locally
2. Generate the cPanel package
3. Upload the packaged runtime to the server
4. Point the Node.js App to the packaged entrypoint
5. Install runtime dependencies on the server if required by the hosting environment

See:

- [docs/cpanel-deployment.md](docs/cpanel-deployment.md)

## SEO / Public Assets

Public SEO assets are exposed at the site root:

- `/sitemap.xml`
- `/robots.txt`

The project also includes:

- Open Graph image metadata
- Branded `icon.png`
- Branded `apple-icon.png`

## Default Admin

The default admin account is seeded from environment variables.

For security:

- Do not commit real production credentials
- Change the default password immediately in production
- Use a strong `CRM_SESSION_SECRET`

## Documentation

- [docs/implementation-plan.md](docs/implementation-plan.md)
- [docs/cpanel-deployment.md](docs/cpanel-deployment.md)

## Notes

- `dist-cpanel/`, `.next/`, and `node_modules/` are ignored from git
- Runtime/build artifacts should be generated locally and deployed separately
- Reference materials in `references/` are kept for project continuity and redesign traceability

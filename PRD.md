CareRemind — Technical Product Requirements Document (PRD)
1. Product Overview

CareRemind is a digital health platform designed to help elderly individuals adhere to medication schedules while keeping family members informed about medication intake.

The system enables:

Medication reminders

Dose confirmation

Family notifications

Missed dose alerts

Medication history tracking

This creates a care loop between patients and caregivers.

2. Objectives

Primary objectives:

Reduce missed medication doses.

Provide caregivers real-time visibility.

Maintain medication history for compliance tracking.

Offer a scalable SaaS solution for individuals and institutions.

3. Target Users
Primary Users

Elderly individuals

Chronic illness patients

Secondary Users

Family members

Caregivers

Nursing homes

Institutional Users

Assisted living facilities

Healthcare providers

4. System Architecture
Technology Stack

Frontend

Next.js 14 (App Router)

TypeScript

TailwindCSS

Shadcn UI

Backend

Next.js API routes

Supabase Edge Functions

Database

Supabase PostgreSQL

Authentication

Supabase Auth

Notifications

Push notifications

SMS

Email

Deployment

Vercel

5. High Level Architecture
Users (Web / Mobile)

        │
        ▼

Next.js Frontend (Vercel)

        │
        ▼

API Layer (Next.js API routes)

        │
        ▼

Supabase Backend

   ├ PostgreSQL
   ├ Auth
   ├ Storage
   ├ Realtime
   └ Edge Functions

        │
        ▼

Notification Services

   ├ Push notifications
   ├ SMS alerts
   └ Email alerts
6. Core Modules
6.1 Authentication Module

Features

Email signup

Email login

Password reset

Caregiver invitation

Roles

elderly
caregiver
admin
institution
6.2 Medication Management

Users can

Add medication

Edit medication

Delete medication

Add prescription notes

Upload prescription images

Fields

Medication Name
Dosage
Instructions
Start date
End date
Frequency
6.3 Reminder Scheduling

Schedules supported:

Daily
Multiple times daily
Weekly
Custom intervals

Example

Metformin
8:00 AM
8:00 PM

Reminder triggers:

push notification

SMS alert

6.4 Dose Confirmation

User confirms medication intake.

Actions:

Taken
Skipped
Snooze reminder

When confirmed:

notification sent to caregivers.

Example message

John has taken his 8 AM medication.
6.5 Missed Dose Alerts

If user does not confirm intake:

Reminder + 30 minutes

System sends alert to caregiver.

6.6 Family Linking

Caregivers can monitor medication adherence.

Features:

Invite family members

Accept invite

Shared dashboard

Family dashboard shows:

Today's medications
Missed doses
Medication history
6.7 Medication History

Logs every medication action.

Stored data

date
medication
status
time taken

Used for:

analytics

compliance reports

7. Database Schema
Users
id (uuid)
name
email
role
created_at
Families
id
family_name
owner_id
created_at
Family Members
id
family_id
user_id
role
Medications
id
user_id
name
dosage
instructions
prescription_notes
created_at
Medication Schedule
id
medication_id
time_of_day
frequency
start_date
end_date
Reminders
id
schedule_id
reminder_time
status
Medication Logs
id
reminder_id
taken
taken_at
confirmed_by
8. API Endpoints
Authentication
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
Medications
GET /api/medications
POST /api/medications
PUT /api/medications/:id
DELETE /api/medications/:id
Schedules
POST /api/schedule
GET /api/schedule
DELETE /api/schedule/:id
Reminders
GET /api/reminders/today
POST /api/reminders/confirm
Family
POST /api/family/invite
POST /api/family/accept
GET /api/family/dashboard
9. Notification System

Channels

Push
SMS
Email

Providers

Firebase (Push)
Twilio (SMS)
SendGrid (Email)

Notification triggers:

Event	Notification
Medication reminder	User
Medication taken	Caregiver
Missed medication	Caregiver
10. Security

Use Supabase Row Level Security (RLS).

Policies

users can access only their own medications
caregivers can view linked users

Other protections:

JWT authentication

API rate limiting

encrypted storage

11. Scalability Strategy

System designed to support

100k+ users

Scaling methods

serverless APIs

CDN caching

database indexing

Supabase managed scaling

Vercel edge network

12. Monetization

Free Plan

basic reminders
1 caregiver

Premium Plan ($3.99/month)

multiple caregivers
SMS alerts
advanced analytics

Institution Plan

multi-patient dashboard
facility management
API access
13. Analytics Dashboard

Metrics

medication adherence rate
missed dose percentage
daily reminder activity
14. Deployment Architecture

Deployment pipeline

Codex CLI
     ↓
GitHub
     ↓
Vercel
     ↓
Supabase

Steps

Generate code with Codex CLI

Push to GitHub

Deploy on Vercel

Connect Supabase project

15. Environment Variables
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

TWILIO_API_KEY=
SENDGRID_API_KEY=

NEXT_PUBLIC_APP_URL=
16. Folder Structure
careremind/

app/
  dashboard/
  medications/
  reminders/
  family/
  auth/

components/
  medication/
  reminders/
  family/

services/
  medicationService.ts
  reminderService.ts
  familyService.ts

lib/
  supabase/

database/
  schema.sql
  policies.sql

types/
  medication.ts
  user.ts
17. Testing Strategy

Test types

unit tests
API tests
UI tests

Tools

Jest
Playwright
Cypress
18. Future Features

Planned enhancements

AI medication assistant

voice reminders

smartwatch integration

doctor portal

pharmacy integration

19. Development Roadmap

Phase 1

authentication
medication CRUD
basic reminders

Phase 2

family dashboard
SMS alerts
history tracking

Phase 3

analytics
institution support
AI reminders
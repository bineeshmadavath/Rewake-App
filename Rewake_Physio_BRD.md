# Business Requirements Document (BRD)

## Project
Rewake Physio and Rehab Appointment Management Application

## Version and Date
- Version: 1.0
- Date: April 23, 2026

## 1. Executive Summary
Rewake Physio and Rehab is a web-based application for managing physiotherapy appointments. The platform supports two primary user roles:
- Public users (patients): browse information, view physios, and book appointments.
- Admin users (clinic staff): authenticate with Google, manage bookings, view physio roster, add physios, export records, and send WhatsApp confirmations.

The solution is built using React + Vite with Firebase Authentication and Firestore as backend services.

## 2. Business Objectives
- Increase appointment booking efficiency through a guided self-service workflow.
- Reduce manual coordination by automating slot generation and capacity updates.
- Improve visibility of daily bookings for admins with filtering and quick actions.
- Enable communication and operational reporting through WhatsApp links and Excel export.
- Maintain low-friction access for patients (no patient login required).

## 3. In-Scope Features (Implemented)

### 3.1 Public Website and Navigation
- Responsive web app with desktop top navigation and mobile bottom navigation.
- Core pages: Home, About, Physios, Book Appointment, Contact.
- Shared branding elements (logo, footer, consistent theme).

### 3.2 Public Content Experience
- Home page with service value proposition and call-to-action to booking.
- About page with clinic story, values, and key metrics section.
- Contact page with contact details and interactive contact form UI.

### 3.3 Physio Directory
- Loads active physiotherapists from Firestore (physios collection).
- Displays specialization, working days, and working hours.
- Shows loading and empty states.

### 3.4 Appointment Booking (Patient Flow)
- Three-step booking journey:
1. Select date (next 7 days excluding Sundays) and preferred physio (or any available).
2. Select available slot.
3. Enter patient details and confirm.
- If no slots exist for selected date, slots are generated automatically using default clinic hours and slot duration.
- On confirmation:
1. Booking record is created in Firestore.
2. Slot available capacity is decremented (or new slot persisted with reduced capacity when generated client-side).
- Booking success page includes appointment summary and print option.

### 3.5 Admin Authentication and Access
- Admin login via Google popup authentication.
- User profile persisted in users collection with role and login metadata.
- Designated primary admin email automatically receives admin role.
- Admin routes are guarded at app routing level (redirect to login if unauthenticated).

### 3.6 Admin Dashboard - Booking Operations
- Live booking list via Firestore realtime listener.
- Search by patient name, phone, ailment.
- Date filter for bookings.
- Status updates (confirmed, completed, cancelled).
- Edit booking patient details (name, phone, ailment, notes).
- Delete booking.
- Duplicate booking indicator logic by same phone + date (excluding cancelled).

### 3.7 Admin Dashboard - Communication and Reporting
- Send WhatsApp message per booking with prefilled confirmation template.
- Bulk send WhatsApp confirmations for today’s confirmed bookings.
- Export filtered booking list to Excel (.xlsx).

### 3.8 Admin Dashboard - Physio Operations
- Realtime physio listing.
- Add new physio with:
1. Name, specialization, phone.
2. Working hours.
3. Daily or weekly schedule pattern.
- Active/inactive visual status display.

### 3.9 Technical and Operational Features
- Global error boundary with user-friendly recovery actions.
- Toast notifications for major actions and outcomes.
- Firestore connectivity check on app load.
- Initial physio seeding when physios collection is empty.

## 4. Functional Requirements

### FR-01: Public Navigation
System shall provide routable pages for Home, About, Physios, Booking, Contact, and Admin Login.

### FR-02: Physio Read Model
System shall retrieve active physios from Firestore and render their availability details.

### FR-03: Appointment Date Handling
System shall offer booking dates for the next seven valid working days excluding Sundays.

### FR-04: Slot Availability
System shall display available slots for selected date and support selecting a non-full, non-blocked slot.

### FR-05: Slot Auto Generation
If slots do not exist for a selected date, system shall generate slots using standard clinic defaults and active physio count.

### FR-06: Booking Capture
System shall persist booking records with patient details, slot info, selected physio preference, status, and timestamp.

### FR-07: Capacity Update
System shall reduce available slot capacity by one when booking is confirmed.

### FR-08: Booking Confirmation View
System shall show a success summary and allow printing details.

### FR-09: Admin Login
System shall support Google sign-in and create/update user profile records.

### FR-10: Admin Access Control
System shall restrict admin dashboard route to authenticated users.

### FR-11: Realtime Booking Management
System shall stream bookings in realtime for dashboard operations.

### FR-12: Booking Search and Filter
System shall support filtering bookings by date and searching with free text.

### FR-13: Booking Status Management
System shall allow admin to mark bookings completed or cancelled.

### FR-14: Booking Edit and Delete
System shall allow admin to edit patient details and delete booking records.

### FR-15: WhatsApp Notification Initiation
System shall generate WhatsApp web links with prefilled appointment details for single and bulk sends.

### FR-16: Excel Export
System shall export visible/filtered bookings to an Excel file.

### FR-17: Physio Creation
System shall allow admin to create new physio profiles with schedule configuration.

### FR-18: Error Recovery
System shall present a fallback error page with retry and return-home actions.

## 5. Non-Functional Requirements
- NFR-01: Responsive UI for desktop and mobile navigation contexts.
- NFR-02: Near-realtime admin booking updates via Firestore listeners.
- NFR-03: User-facing actions should provide clear success/error feedback.
- NFR-04: Basic role-based access through Firebase Auth and Firestore rules.
- NFR-05: Maintainability through modular React pages/components and typed models.

## 6. Data Model (Implemented Collections)
- physios: physiotherapist profiles, schedule, active status.
- slots: date/time slots with capacity and block flag.
- bookings: patient booking records with status and slot context.
- users: authenticated user profiles with role metadata.

## 7. Security and Access Behavior
- Public users can create bookings without login.
- Public users can read physios and slots.
- Admin-level operations depend on Firestore role checks and designated admin email logic.
- Users collection supports profile ownership access and admin overrides in rules.

## 8. Current Gaps and Deferred Scope
The following are visible in UI or architecture but not fully implemented end-to-end:
- Slot Management tab indicates future admin overrides (manual block/unblock and manual slot administration not yet delivered).
- Physio card edit/delete buttons are currently UI placeholders without wired backend actions.
- Contact form is currently simulated (success state after timeout) and does not persist or send data to backend/email service.
- Booking transaction (create booking + decrement slot) is not atomic; there is no Firestore transaction/locking for concurrency conflict avoidance.
- No explicit patient-side booking modification or cancellation workflow.
- No automated reminder scheduling; WhatsApp dispatch is manual through admin actions.

## 9. Assumptions and Constraints
- Clinic operates with default slot generation assumptions when pre-configured slots are absent.
- Primary admin identity is tied to configured email value in source logic.
- Firebase project configuration and Firestore database are pre-provisioned.
- Browser popup permissions may impact Google login and bulk WhatsApp tab opening.

## 10. Acceptance Criteria (Implemented Baseline)
- A user can complete booking in 3 steps and see confirmation summary.
- Admin can log in with Google and reach dashboard.
- Admin can search/filter bookings and perform status update/edit/delete actions.
- Admin can export booking data to Excel.
- Admin can open WhatsApp message drafts from booking records.
- Admin can add new physio profiles from dashboard modal.

## 11. Feature Inventory Summary

### Public Features
- Responsive site navigation
- Home/About/Contact informational pages
- Physio listing from Firestore
- Guided booking wizard
- Booking success summary and print

### Admin Features
- Google login and role profile handling
- Realtime bookings dashboard
- Search/filter/status workflows
- Edit/delete booking workflows
- WhatsApp messaging shortcuts (single + bulk)
- Excel export
- Add physio workflow

### Platform Features
- Firebase Auth + Firestore integration
- Tailwind-based UI with motion animations
- Global error boundary and toast notifications

## 12. Recommended Next Phase Priorities
1. Implement complete slot management (block/unblock/manual create/edit/delete).
2. Wire physio edit/delete actions with confirmation and validation.
3. Replace contact form simulation with actual backend submission pipeline.
4. Use Firestore transactions for booking-capacity consistency under concurrent bookings.
5. Add role management UI and policy-hardening for non-primary admin users.
6. Add audit logging for sensitive admin operations.

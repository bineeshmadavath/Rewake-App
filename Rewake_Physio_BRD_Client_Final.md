# Final Business Requirements Document (Client Version)

## Project Name
Rewake Physio and Rehab Appointment Management Platform

## Document Details
- Version: Final 1.0
- Date: April 23, 2026
- Prepared For: Rewake Physio and Rehab Stakeholders

## 1. Executive Overview
Rewake Physio and Rehab requires a modern digital platform to simplify patient appointment booking and improve day-to-day clinic operations. This solution provides:
- A patient-friendly website experience
- A structured appointment booking journey
- An admin portal for managing appointments and clinic staff

The platform is designed to reduce manual coordination, improve booking accuracy, and support better communication with patients.

## 2. Business Goals
- Improve appointment conversion through an easy online booking process.
- Reduce front-desk workload for scheduling and follow-ups.
- Provide staff with a centralized dashboard for daily booking operations.
- Improve patient communication using quick confirmation workflows.
- Enable operational reporting through downloadable booking data.

## 3. Stakeholders
- Clinic Owner / Management
- Front Desk and Admin Staff
- Physiotherapists
- Patients and Caregivers

## 4. Scope of Delivery

### 4.1 Patient-Facing Experience
- Responsive website for desktop and mobile users.
- Public pages: Home, About, Physios, Contact.
- Physio listing page showing available practitioners and schedules.
- Guided appointment booking flow in three steps.
- Booking confirmation screen with printable details.

### 4.2 Admin Experience
- Secure admin sign-in.
- Booking dashboard with real-time records.
- Search and date filters for faster booking lookup.
- Booking actions: update status, edit details, delete record.
- WhatsApp confirmation initiation for individual and same-day bookings.
- Export booking data to Excel.
- Add new physiotherapist profiles with schedule setup.

### 4.3 Operational Platform Capabilities
- Centralized storage for patients, bookings, slots, and staff records.
- Error handling and user feedback to improve reliability and usability.

## 5. Key User Journeys

### 5.1 Patient Booking Journey
1. Patient selects preferred date and physiotherapist (or any available provider).
2. Patient chooses an available time slot.
3. Patient enters details and confirms appointment.
4. Patient receives on-screen confirmation with full appointment summary.

### 5.2 Admin Booking Management Journey
1. Admin signs into the portal.
2. Admin reviews bookings in real time.
3. Admin filters/searches records as needed.
4. Admin updates statuses, edits details, or removes invalid records.
5. Admin sends WhatsApp confirmations and exports data when required.

## 6. Functional Requirements

### FR-01 Public Website Access
The system shall provide a responsive public website with navigation to all core information pages.

### FR-02 Physiotherapist Visibility
The system shall display active physiotherapists and their availability details.

### FR-03 Appointment Booking Flow
The system shall provide a guided three-step appointment booking process.

### FR-04 Slot Availability
The system shall show only valid, available slots for the selected date.

### FR-05 Booking Confirmation
The system shall provide a confirmation view after successful booking.

### FR-06 Admin Authentication
The system shall support secure admin login to access management tools.

### FR-07 Booking Dashboard
The system shall provide a live booking list with search and date filtering.

### FR-08 Booking Actions
The system shall allow admin users to update status, edit details, and delete bookings.

### FR-09 Patient Communication Support
The system shall support WhatsApp-based appointment confirmation initiation.

### FR-10 Reporting
The system shall enable export of booking data in Excel format.

### FR-11 Staff Profile Management
The system shall allow admin users to add physiotherapist profiles with working schedule details.

## 7. Non-Functional Requirements
- The application shall be mobile-responsive and easy to use.
- The dashboard shall reflect booking updates in near real time.
- The system shall provide clear success and error feedback for critical user actions.
- Access to management features shall be restricted to authenticated admin users.
- The solution shall remain maintainable for future feature expansion.

## 8. Business Benefits
- Faster appointment booking for patients.
- Lower dependency on manual booking coordination.
- Better daily planning visibility for admin staff.
- Improved communication readiness through quick confirmation workflows.
- Better decision support through downloadable booking records.

## 9. Success Criteria
The solution will be considered successful when:
- Patients can complete end-to-end booking without staff intervention.
- Admin staff can manage daily bookings from a single dashboard.
- Booking records can be filtered, updated, and exported reliably.
- The clinic can initiate patient confirmations quickly via WhatsApp workflows.

## 10. Assumptions
- The clinic team provides accurate staff schedules and contact details.
- Admin users maintain booking statuses consistently.
- Patients provide valid phone numbers during booking.

## 11. Dependencies
- Active hosting and domain environment.
- Secure backend data services and authentication setup.
- Stable internet access for staff and patients.

## 12. Future Enhancement Opportunities
- Full slot management controls (manual block/unblock and custom slot operations).
- Extended physiotherapist management actions (full edit and remove workflows).
- Integrated contact form submission backend.
- Automated reminders and follow-up notifications.
- Enhanced role and permission management for larger teams.

## 13. Final Sign-Off Statement
This BRD defines the current delivered scope and expected business outcomes for the Rewake Physio and Rehab Appointment Management Platform. It serves as the client-facing baseline for ongoing adoption, operational use, and future enhancement planning.

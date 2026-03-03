# Nanotic Platform

## Current State

Full-stack ICP app (Motoko + React) with:
- Auth via Internet Identity + role-based access (admin/user)
- Companies, Products, Orders (place + view)
- Vehicles (add/book with image upload)
- Technicians (EV + Solar specialty, book/availability)
- Spare Parts (category filter, stock)
- Franchise applications (apply, admin approve/reject)
- Rentals, Payment (simulated), Tracking (simulated), AI Advisor (simulated)
- Admin Panel: stats, all orders (status update), users, franchise manage
- Dashboard with bar charts

## Requested Changes (Diff)

### Add

**Backend - New Data Models:**
- `Worker`: id, name, specialty, location, rating, available, franchiseId, role (worker/technician), earnings
- `Job`: id, customerId, workerId (optional), type (EV/Solar/SparePart/Rental), description, status (Pending/Assigned/InProgress/Completed/Verified), amount, paymentHeld, createdAt
- `HierarchyNode`: id, name, level (National/State/District/Franchise/Worker), parentId, region
- `PaymentSplit`: jobId, workerAmount, franchiseAmount, companyAmount, status
- `CollegeMoU`: id, collegeName, city, studentsEnrolled, status (Active/Pending)
- `Student`: id, name, collegeId, stage (Training/Internship/Job), workerId (if converted)
- `WorkforceApplication`: id, name, skill, experience, location, status (Pending/Approved/Rejected)
- `SupportTicket`: id, userId, subject, message, status (Open/Resolved)
- `Notification`: id, userId, message, read, createdAt

**Backend - New Functions:**
- `addWorker`, `getAllWorkers`, `getWorkersByLocation` (auto-assign logic)
- `createJob`, `autoAssignWorker` (find nearest available rated worker), `updateJobStatus`, `verifyJobCompletion`
- `holdPayment`, `releasePaymentSplit` (auto split: 70% worker, 20% franchise, 10% company)
- `addHierarchyNode`, `getHierarchyTree`
- `applyCollegeMoU`, `getAllCollegeMoUs`, `enrollStudent`, `updateStudentStage`
- `applyWorkforce`, `getAllWorkforceApplications`, `updateWorkforceStatus`
- `createSupportTicket`, `getAllSupportTickets`, `resolveTicket`
- `getNotifications`, `markNotificationRead`
- Enhanced `getStats`: include jobs, workers, revenue by region

**Frontend - New Sections:**
- `WorkersSection`: worker list, add worker (admin), filter by specialty/location
- `JobsSection`: create job request (customer), view assigned worker, status tracker
- `HierarchySection`: tree view of National > State > District > Franchise > Worker
- `CollegeMoUSection`: college partnerships, student enrollment stages
- `WorkforceSection`: job application form, admin review
- `SupportSection`: raise ticket, admin resolve
- `NotificationsSection`: bell icon in header, notification list

**Frontend - Role-based App Views:**
- Customer view: Job request, My Jobs, Payments, Support
- Worker view: Assigned jobs, Status update, Earnings
- Franchise view: Workers under franchise, Local jobs, Revenue
- Admin view: All of above + hierarchy management

### Modify

- `AdminSection`: add tabs for Workers, Jobs, Hierarchy, College MoU, Workforce, Support
- `DashboardSection`: add job stats, worker count, revenue split chart
- Sidebar: add new nav items (Workers, Jobs, Hierarchy, College MoU, Workforce, Support, Notifications)
- Header: add notification bell with unread count badge

### Remove

Nothing removed — all existing features retained.

## Implementation Plan

1. Generate new Motoko backend with Worker, Job, HierarchyNode, PaymentSplit, CollegeMoU, Student, WorkforceApplication, SupportTicket, Notification types and all associated CRUD + business logic functions
2. Build frontend sections: WorkersSection, JobsSection, HierarchySection, CollegeMoUSection, WorkforceSection, SupportSection, NotificationsSection
3. Update App.tsx: add new nav items, notification bell in header, role-based section visibility
4. Update AdminSection: new tabs for all new management areas
5. Update DashboardSection: job + worker stats, payment split chart

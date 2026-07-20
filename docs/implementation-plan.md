# SYRI Research Website Redesign + CRM Implementation Plan

## 1. Project Overview

SYRI Research wants to evolve from a largely informational website into a modern patient acquisition platform backed by an internal CRM. The attached proposal defines the core scope as a redesigned website, interactive medical intake and complaint forms, a patient dashboard, an admin dashboard, notifications, and a lightweight internal operations system.

This implementation plan translates that proposal into an execution guide that product, design, engineering, and operations can use during delivery.

## 2. Primary Goals

1. Redesign the public-facing website so it looks credible, modern, mobile-friendly, and conversion-focused.
2. Capture patient inquiries from ads, landing pages, and organic traffic through structured forms.
3. Centralize complaint and lead management inside an internal CRM.
4. Give patients a secure way to submit information, track requests, and manage their profiles.
5. Equip staff with an efficient workflow for review, follow-up, status changes, and communication.
6. Build a foundation that can expand later into broader booking, scheduling, and healthcare operations.

## 3. Current-State Observations From The Existing Website

The screenshots show a functional but dated website with several UX and product limitations:

- The visual design feels generic and inconsistent for a medical research brand.
- Navigation is shallow and content-heavy, but not clearly structured for conversion.
- Core actions are weak. The site mostly presents information instead of guiding users into a clear inquiry funnel.
- The "Meet Our Experts" section is long and visually repetitive, which makes scanning difficult.
- Contact and legal pages are readable but not designed for trust, clarity, or engagement.
- Cookie notices and floating chat elements dominate the screen and distract from key actions.
- The current experience looks more like a brochure website than a lead and patient intake system.

These observations confirm that the redesign should not be cosmetic only. The information architecture, conversion flow, and internal workflow all need to be improved together.

## 4. Product Vision

The new platform should operate as two connected products:

### A. Public Website

A polished, high-trust, conversion-oriented website that explains SYRI Research services, focus areas, experts, and intake pathways while making it easy for visitors to submit complaints, request help, or begin a booking or intake journey.

### B. Internal CRM

A secure staff-facing system where SYRI Research can receive, review, assign, update, and track all incoming inquiries, complaints, patient records, uploaded files, and follow-up actions from one place.

## 5. Recommended Scope Breakdown

### 5.1 Public Website Scope

- Homepage with strong positioning, trust markers, and clear calls to action
- About page
- Services page
- Focus areas or conditions pages
- Experts directory and detail pages
- Contact page
- Complaint and medical intake landing pages
- Compliance and privacy page
- Terms and conditions page
- Optional ad-specific landing pages for campaigns
- Authentication pages for patient access

### 5.2 Patient Portal Scope

- Secure sign-up and login
- Profile management
- Complaint and inquiry history
- Submission status tracking
- Uploaded file visibility
- Notification center
- Password reset and account recovery

### 5.3 Internal CRM Scope

- Admin login
- Lead and patient list
- Complaint management queue
- Detail view for each inquiry or patient
- Status workflow management
- Staff notes and internal comments
- File and document access
- Assignment to staff members
- Communication log
- Dashboard analytics
- Search and filtering
- Basic role-based permissions

## 6. Key User Types

### External Users

- Prospective patient from ad campaign
- Returning patient checking submission status
- General visitor researching SYRI Research
- Referring partner or stakeholder

### Internal Users

- Admin or operations manager
- Intake or support staff
- Clinical coordinator
- Super admin or owner

## 7. Functional Requirements

## 7.1 Public Website Requirements

### Brand and UX

- Clean healthcare-focused visual identity
- Strong responsive behavior on mobile, tablet, and desktop
- Consistent typography, spacing, colors, and components
- Faster page load and better readability than the current site

### Conversion Funnel

- Primary CTA: Start intake or submit complaint
- Secondary CTA: Contact an expert or request consultation
- Campaign-specific landing pages tied to paid ads
- Sticky or repeated CTAs through long pages

### Content Structure

- Clear explanation of services and focus areas
- Strong trust elements such as team credibility, process clarity, and compliance statements
- Better-structured expert directory with filters or categories
- Legal and compliance pages separated from core marketing journeys

### Forms

- Multi-step intake form
- Complaint categorization
- File upload support
- Form save and resume if possible
- Validation and confirmation states

## 7.2 Patient Portal Requirements

- Patients can create accounts after submitting an inquiry or through invitation
- Patients can view their submissions and status timeline
- Patients can update contact and profile details
- Patients receive email notifications when status changes occur

## 7.3 CRM Requirements

### Inquiry Intake

- Every form submission creates a CRM record
- Uploaded files link to the correct patient or complaint record
- Source tracking captures whether the lead came from Google Ads, Facebook, Instagram, direct, or referral

### Workflow Management

- Statuses such as New, In Review, Awaiting Patient Info, Contacted, Qualified, Closed, and Archived
- Assigned owner for each case
- Internal notes and activity timeline
- Priority tags and category tags

### Operations

- Search by patient name, phone, email, status, source, and date
- Filter by complaint type, assigned staff, and campaign source
- Export basic reports if needed
- Audit trail for important changes

### Communication

- Automatic email confirmation after submission
- Internal admin alert on new submissions
- Manual follow-up notes inside the record
- Optional future SMS or WhatsApp integration

## 8. Suggested Information Architecture

### Public Site

- Home
- About
- Services
- Focus Areas
- Experts
- Patient Intake
- Complaint Submission
- Contact
- Compliance & Privacy
- Terms & Conditions
- Login
- Sign Up

### CRM

- Dashboard
- Leads / Inquiries
- Patients
- Complaints
- Tasks or Follow-Ups
- Staff Users
- Reports
- Settings

## 9. Recommended Technical Architecture

The proposal suggests React, Tailwind CSS, Node.js, Express.js, and MySQL. That stack is suitable. For execution, the following structure is recommended:

### Frontend

- Next.js or React-based frontend
- Tailwind CSS for consistent design system
- Component-driven UI architecture
- Form handling with strong validation

### Backend

- Node.js with Express.js
- REST API for public site, patient portal, and CRM
- Authentication and authorization middleware
- File upload service for intake attachments

### Database

- MySQL
- Relational schema for users, patients, inquiries, complaints, files, notes, statuses, and notifications

### Infrastructure

- Reuse existing domain where technically feasible
- Deploy frontend and backend separately or as a unified app depending hosting constraints
- Managed database if possible
- Secure object storage for uploaded files

## 10. High-Level Data Model

Core entities should include:

- Users
- Roles
- Patients
- Inquiries
- Complaints
- Intake Form Responses
- Uploaded Files
- Complaint Status History
- Notes
- Notifications
- Campaign Sources
- Staff Assignments

Relationship summary:

- A patient can have multiple inquiries or complaints.
- A complaint belongs to a patient and has one current status plus many historical status updates.
- A complaint can have multiple uploaded files and internal notes.
- A staff user can be assigned to many complaints.

## 11. Security, Privacy, And Compliance Requirements

Because this platform may handle health-related and personally identifiable information, security cannot be treated as an afterthought.

- Enforce HTTPS and secure cookies
- Hash passwords with a strong password hashing algorithm
- Use role-based access control
- Encrypt sensitive data at rest where appropriate
- Store uploads securely and restrict access by role
- Maintain audit logs for status changes and staff actions
- Add consent language to intake forms
- Confirm whether HIPAA obligations apply to the exact operating model before launch
- Define data retention and deletion procedures

Important note:
The current proposal references compliance and secure handling, but legal and regulatory requirements should be validated with the client before final implementation decisions are locked.

## 12. Design Direction For The Redesign

The redesign should move away from the current generic layout toward a clearer healthcare brand system.

Recommended design principles:

- Use a modern medical visual language with stronger hierarchy and whitespace
- Present expertise and trust early on the homepage
- Reduce overly long single-page content sections
- Turn expert listings into a structured directory, not just stacked portraits
- Make the main conversion paths unmistakable
- Separate marketing content from legal content
- Use branded illustrations, high-quality photography, or a refined visual system instead of mixed-quality assets

## 13. Delivery Phases

The PDF proposes a 4-week timeline. For a polished website plus CRM plus portal, that estimate is aggressive. A more realistic execution plan is 8 to 10 weeks if quality, QA, and security are taken seriously.

### Phase 1: Discovery And Planning

Duration: 4 to 5 business days

- Confirm business goals and target patient journeys
- Audit current website content
- Finalize sitemap and CRM workflow
- Define user roles and permissions
- Confirm hosting, domain, email, and storage constraints
- Clarify whether "booking" means scheduling appointments now or structured intake only in phase one

### Phase 2: Brand And UX Design

Duration: 1.5 to 2 weeks

- Create brand direction and UI moodboard
- Define typography, colors, buttons, forms, and layout system
- Produce wireframes for key pages
- Produce high-fidelity UI for website and CRM dashboards
- Review and sign off on clickable flows

### Phase 3: Frontend Foundation

Duration: 1 week

- Set up project architecture
- Build design system components
- Implement global layout, navigation, footer, and responsive grid
- Build core public pages

### Phase 4: Backend And CRM Foundation

Duration: 1.5 to 2 weeks

- Set up backend project structure
- Create database schema
- Implement authentication and authorization
- Build inquiry, complaint, patient, and file APIs
- Implement CRM list and detail workflows

### Phase 5: Portal, Forms, And Integrations

Duration: 1 to 1.5 weeks

- Build patient sign-up and login
- Build intake and complaint submission flows
- Connect forms to CRM
- Implement email notifications
- Add source tracking and campaign attribution

### Phase 6: QA, Security Review, And Content Population

Duration: 1 week

- Cross-browser and responsive QA
- Role and permission testing
- Form validation testing
- Email and file upload testing
- Performance pass
- Security checklist review
- Content cleanup and proofreading

### Phase 7: Deployment And Launch

Duration: 3 to 5 business days

- Production deployment
- Domain and SSL setup
- Monitoring and backups
- Admin onboarding
- Soft launch and post-launch fixes

## 14. Milestones And Acceptance Criteria

### Milestone 1: Discovery Sign-Off

- Approved sitemap
- Approved user roles
- Approved CRM workflow states
- Approved feature priorities

### Milestone 2: Design Sign-Off

- Approved branding direction
- Approved homepage and form flows
- Approved CRM dashboard designs

### Milestone 3: Core Build Complete

- Public website pages implemented
- Backend APIs functional
- CRM records created from form submissions

### Milestone 4: UAT Ready

- Patient portal functional
- Staff can review and update complaints
- Notifications are working
- Responsive QA completed

### Milestone 5: Launch Ready

- Production environment configured
- Content approved
- Security checklist completed
- Staff handoff delivered

## 15. Recommended MVP Scope

To reduce delivery risk, the first production release should focus on the following:

- Redesigned public website
- Complaint and intake forms
- CRM for submission review and status updates
- Patient account creation and complaint history
- Email notifications
- Basic analytics dashboard

Items better treated as phase two unless required immediately:

- Full appointment scheduling calendar
- Advanced reporting
- SMS automation
- Deep third-party EHR integrations
- Multi-location scheduling logic
- Full live chat integration

## 16. Risks And Dependencies

### Risks

- Scope creep between "booking platform" and "intake + complaint portal"
- Unclear compliance requirements for protected health information
- Existing hosting may not suit the new architecture
- Delays in content, imagery, expert bios, or approvals
- Overly compressed timeline causing weak QA

### Dependencies

- Final logo and brand direction
- Copy and legal content approval
- Staff workflow definitions
- Access to domain, hosting, and email systems
- Clarification on analytics, chat, and ad platforms

## 17. Suggested Build Order

1. Confirm scope, especially around booking versus inquiry intake.
2. Approve brand direction and sitemap.
3. Build the public website shell and design system.
4. Build intake flows and backend record creation.
5. Build CRM dashboard and record detail management.
6. Build patient portal and notifications.
7. Run QA, launch prep, and onboarding.

## 18. Immediate Next Steps

1. Approve this implementation plan as the working guide.
2. Decide whether phase one includes true appointment booking or only structured patient intake.
3. Define the initial CRM statuses and staff roles.
4. Produce the design system and homepage direction first.
5. Set up the engineering repository structure and start UI/UX exploration.

## 19. Proposed Repository Use

This repository can now be used as the delivery workspace with:

- `references/screenshots/` for the existing website screenshots
- `references/scope/project-scope.pdf` for the proposal
- `docs/implementation-plan.md` for the execution guide

## 20. Final Recommendation

The best way to execute this project is to treat it as a focused healthcare lead and intake platform, not just a website refresh. If we keep the first release centered on trust, conversion, structured intake, and efficient internal handling, SYRI Research will get a product that looks stronger immediately and is also much easier to grow into a fuller booking and patient operations platform later.

# Overview

Parto is a comprehensive telemedicine platform specializing in online psychological consultation services. It connects clients seeking mental health support with professional consultants, offering features like video consultations, appointment management, and secure medical record keeping. The platform aims to provide accessible and specialized mental healthcare, supporting both Persian and Arabic content with right-to-left (RTL) language support.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript using Vite. It features a component-based architecture with Radix UI and shadcn/ui for UI, Tailwind CSS for styling, TanStack Query for server state management, and Wouter for routing. It supports RTL languages. File uploads, such as consultant registration documents, are encoded to Base64 on the client-side and stored directly in the database, eliminating external storage dependencies for these specific uploads.

## Backend Architecture
The backend is an Express.js application built with Node.js and TypeScript, following RESTful API patterns. It uses Drizzle ORM for type-safe database operations and includes WebSocket support for real-time communication.

## Authentication System
The platform employs a multi-step authentication flow starting with user type selection (client/consultant) and mobile number verification via OTP. Admin access is restricted to a specific phone number (09375063632) with a special OTP code (13547). The system includes:
- **Rate Limiting**: Maximum 3 OTP requests per 10 minutes per phone number to prevent abuse
- **Admin Special Code**: Phone number 09375063632 receives code 13547 without SMS
- **Test Mode**: Code 12345 for development/testing (no SMS sent)
- **Real Mode**: Random 5-digit code sent via Melipayamak SMS service

Consultant registration requires a comprehensive form submission, and different dashboards are accessible based on user type and registration status. Authentication for general users is session-based, specifically for critical flows like checkout.

## Database Schema
A PostgreSQL database models comprehensive psychological consultation data, including user management, consultant profiles, consultation scheduling (video, audio, chat), real-time messaging, and medical records. It also includes dedicated tables for session storage.

## User Type System
The system supports distinct experiences for clients, consultants, and administrators. Clients have access to booking, medical records, and various specialties. Consultants, once approved, manage their schedules, clients, earnings, and communications through a dedicated dashboard. The admin dashboard provides comprehensive control over applications, user management, appointments, transactions, and system settings.

## Real-time Features
WebSocket technology enables real-time functionalities such as WebRTC-based video calling, live messaging during consultations, and dynamic status updates.

## UI/UX Decisions
The platform features a streamlined booking interface, consolidating various consultation types into a single "درخواست مشاوره" button for a unified booking flow. Extensive UI/UX improvements have been made to both client and consultant dashboards, including Persian localization and status-based styling for appointments.

## Key Feature Specifications
- **Consultant Registration**: A comprehensive multi-step process with document uploads (now Base64 encoded).
- **Admin Panel**: A full-featured administrative interface with multi-tab navigation, real-time statistics, application management, and CRUD operations for clients and consultants.
- **Appointment Management**: Comprehensive booking system with advanced status tracking (confirmed, cancelled, completed, rescheduled), call timing, and dual-panel display for clients and consultants.
- **WordPress Integration**: WordPress serves as the CMS, with the React application integrated as a theme. A dual-access system allows:
  - **Parto Admin** (09375063632): Redirected to React `/admin-dashboard` when accessing `/wp-admin`, with WordPress admin bar hidden for clean UI
  - **WordPress Users**: Full access to `/wp-admin` dashboard with normal WordPress admin bar
  - **Parto Consultants/Clients**: Redirected to their respective React dashboards via OTP login
- **Access Control Functions**:
  - `parto_prevent_wp_admin_access()`: Redirects only Parto admin (09375063632) from wp-admin to React dashboard
  - `parto_hide_admin_bar()`: Hides WordPress admin bar for ALL Parto users (checks phone_number meta)
  - `parto_remove_admin_bar_css()`: Removes admin bar CSS for ALL Parto users (clean UI)

# External Dependencies

## Database
- **Neon Database**: PostgreSQL-compatible serverless database.
- **@neondatabase/serverless**: Used for efficient database connection pooling.

## Authentication
- **Replit Auth**: OpenID Connect integration for user authentication.

## Cloud Services
- **Google Cloud Storage**: Used for file storage (e.g., profile images, medical documents). Note: Consultant registration documents are now Base64 encoded and stored directly in the database.

## Third-party Libraries
- **Radix UI**: UI primitives for accessible components.
- **Uppy.js**: File upload library (used for general file uploads, not for consultant registration documents).
- **WebRTC**: For video calling functionality.
- **React Hook Form with Zod**: For form handling and validation.
- **Tailwind CSS**: For styling.
- **Melipayamak**: SMS service integration for OTP delivery.
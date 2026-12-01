# **App Name**: Basechan CRM

## Core Features:

- Staff Authentication & Role Management: Secure staff login via Firebase Email/Password. Manage user profiles in Firestore with admin and counselor roles, enforced by Firebase Security Rules.
- Student Profile & CRM: Create, view, and edit comprehensive student profiles (name, email, status, last contacted, country, assigned counselor). Includes a searchable and sortable table for student data.
- Proof of Funds (POF) Tracking: Record and manage required and current Proof of Funds amounts, track status (Pending, Verified), and dynamically calculate percentage completion for financial oversight.
- Student Status & Activity Updates: Functionality to easily update a student's application status (e.g., Prospect, Applied, Visa, Travelled) and their last contacted date, reflecting counseling progress.
- Student Data Export\Import to EXCEL: Provide a utility to convert the complete student dataset into a downloadable CSV file for reporting and further analysis.
- Responsive Dashboard Interface: A professional dashboard layout featuring a dark sidebar for navigation, a light main content area for data display, key metrics visualization, and full responsiveness across all devices.

## Style Guidelines:

- Primary color: Rich Indigo (#4D38BF) for professionalism and trust, inspired by the academic and structured nature of a CRM.
- Background color: Soft Lavender-Gray (#F6F4FB) for a clean, non-distracting main content area, creating a harmonious and calm atmosphere.
- Accent color: Vibrant Sky Blue (#5C87EB) for highlighting key actions and information, ensuring clear calls-to-action and engagement.
- Primary font: 'Inter' (sans-serif) for all text, chosen for its modern, highly legible, and objective characteristics, ensuring clarity in data display and interaction.
- All icons should be sourced from the 'Lucide-react' library, ensuring consistency and a crisp, vector-based visual style throughout the application.
- Implement a two-column layout with a distinct dark sidebar for navigation and a clean, light main content area. The design must be fully responsive, adapting seamlessly to mobile, tablet, and desktop screens using Tailwind CSS.
- Subtle animations on interactive elements like buttons and navigation links, with smooth transitions for content loading and state changes to enhance user experience without distraction.

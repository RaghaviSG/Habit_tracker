# HabitFlow

## Overview

HabitFlow is a habit tracking web application that helps users build better habits through daily tracking, streak monitoring, and AI-powered habit suggestions. The application features a clean, modern interface inspired by Linear and Notion design principles, with a focus on motivation and ease of use.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query for server state management and data fetching

**UI Framework**
- Shadcn/ui component library (New York style) built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Class Variance Authority (CVA) for component variant management
- Custom color system using HSL values with CSS variables for theming

**Design System**
- Typography: Inter/Work Sans fonts with defined weight scales (400-700)
- Spacing: Tailwind's spacing units (2, 4, 6, 8, 12, 16, 20, 24) for consistent rhythm
- Component patterns: Cards over tables, large interactive checkboxes, badge-based categorization
- Layout: Mobile-first responsive design with breakpoints at 768px

**State Management**
- TanStack Query for server state (habits data)
- React Hook Form with Zod validation for form state
- Local component state using React hooks

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- Node.js runtime with ES modules
- RESTful API design pattern

**API Structure**
- `GET /api/habits` - Retrieve all habits
- `POST /api/habits` - Create new habit
- `PUT /api/habits/:id/complete` - Mark habit as complete
- `DELETE /api/habits/:id` - Delete habit
- `POST /api/habits/suggestions` - Get AI-powered habit suggestions

**Data Layer**
- Drizzle ORM for database abstraction and type safety
- PostgreSQL as the database (configured for Neon serverless)
- Schema includes habits table with fields: id, name, category, frequency, completedToday, lastCompletedDate, currentStreak, createdAt
- In-memory storage fallback (MemStorage class) for development

**AI Suggestion Engine**
- Rule-based recommendation system using predefined habit templates
- Categories: health, fitness, learning, productivity, mindfulness, social
- Each category contains 6-8 curated habit suggestions

### Data Storage

**Database Schema**
- Primary entity: Habits table with UUID primary keys
- Streak calculation: Dynamically computed based on lastCompletedDate
- Completion tracking: Boolean flag (completedToday) reset daily
- Legacy users table maintained for potential future authentication

**ORM Configuration**
- Drizzle Kit for migrations (output to /migrations directory)
- Schema-first approach with TypeScript types generated from database schema
- Zod schemas for runtime validation derived from Drizzle schemas

### Authentication & Authorization

Currently no authentication system implemented. The application operates without user sessions or access control. A legacy user schema exists in the database but is not actively used.

## External Dependencies

**Database**
- Neon Serverless PostgreSQL (@neondatabase/serverless)
- Connection configured via DATABASE_URL environment variable
- Session store using connect-pg-simple for potential future session management

**UI Component Libraries**
- Radix UI primitives (20+ component packages) for accessible headless components
- Lucide React for iconography
- Embla Carousel for carousel functionality
- CMDK for command palette patterns

**Validation & Forms**
- Zod for schema validation
- React Hook Form for form state management
- @hookform/resolvers for Zod integration

**Utilities**
- clsx and tailwind-merge for conditional class name composition
- date-fns for date manipulation
- class-variance-authority for type-safe variant APIs

**Development Tools**
- TypeScript for type checking
- Vite plugins: runtime error modal, cartographer, dev banner (Replit-specific)
- PostCSS with Tailwind CSS and Autoprefixer

**Build & Deployment**
- esbuild for server code bundling
- Vite for client code bundling
- Production build outputs to /dist directory
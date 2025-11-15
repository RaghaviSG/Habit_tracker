# HabitFlow

A modern, full-stack habit tracking web application built with React, TypeScript, and Express.js. Track your daily habits, build streaks, view analytics, and get AI-powered suggestions to help you build better habits.

## Features

- **Habit Management**: Create, edit, and delete habits with customizable categories and frequencies
- **Daily Tracking**: Mark habits as complete and track your progress
- **Streak Monitoring**: Automatic streak calculation and visual indicators
- **Analytics Dashboard**: View your habit completion trends with interactive charts
- **Achievement System**: Celebrate milestones with automatic achievement unlocking
- **AI Suggestions**: Get personalized habit recommendations based on categories
- **Dark Mode**: Toggle between light and dark themes with localStorage persistence
- **Sorting & Filtering**: Sort by name, streak, or date; filter by category, frequency, or status
- **Drag & Drop**: Reorder habits with custom sorting
- **Reminder Notifications**: Set browser notifications to remind you about habits

## Prerequisites

Before running this project locally, make sure you have:

- **Node.js** (v20 or higher) - [Download here](https://nodejs.org/)
- **VS Code** (recommended) - [Download here](https://code.visualstudio.com/)

**Optional:**
- **PostgreSQL** (v14 or higher) - Only needed if you want persistent storage (see Database Setup section below)

## Installation

1. **Clone or download this repository**

2. **Install dependencies**

```bash
npm install
```

3. **(Optional) Remove Replit dev plugins**

If you want to completely remove Replit-specific tooling, edit `vite.config.ts`:

```typescript
// Change this:
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

export default defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),  // Remove this line
    // ...
  ],
  // ...
});

// To this:
export default defineConfig({
  plugins: [react()],
  // ...
});
```

Then uninstall the packages:

```bash
npm uninstall @replit/vite-plugin-cartographer @replit/vite-plugin-dev-banner @replit/vite-plugin-runtime-error-modal
```

**Note:** The runtime error modal is harmless in local development, so removing it is optional.

4. **Run the application** (see next section)

## Running the Application

### Quick Start (In-Memory Storage)

The application uses **in-memory storage by default**, so you can run it immediately without any database setup:

```bash
npm run dev
```

The application will be available at: http://localhost:5000

**Note:** With in-memory storage, your data will be lost when the server restarts. For persistent storage, see the optional database setup below.

### Optional: PostgreSQL Database Setup

If you want persistent storage that survives server restarts:

1. **Install PostgreSQL** (v14 or higher)

2. **Create a database:**

```bash
createdb habitflow
```

3. **Create a `.env` file** in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/habitflow
SESSION_SECRET=your-secret-key-here
PORT=5000
```

Replace `username` and `password` with your PostgreSQL credentials.

4. **Push the database schema:**

```bash
npm run db:push
```

If you encounter warnings, use:

```bash
npm run db:push --force
```

5. **Restart the server** with `npm run dev`

The application will automatically detect the `DATABASE_URL` environment variable and switch from in-memory storage to PostgreSQL.

### Production Mode

1. Build the application:

```bash
npm run build
```

2. Start the production server:

```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production server
- `npm run check` - Type-check TypeScript files
- `npm run db:push` - Push database schema changes to PostgreSQL

## Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Shadcn/ui** - Component library
- **TanStack Query** - Data fetching and state management
- **Wouter** - Lightweight routing
- **Recharts** - Analytics charts
- **@dnd-kit** - Drag and drop functionality
- **Lucide React** - Icons

### Backend
- **Express.js** - Web framework
- **Node.js** - Runtime environment
- **Drizzle ORM** - Database ORM
- **PostgreSQL** - Database
- **Zod** - Schema validation

## Project Structure

```
.
├── client/                 # Frontend React application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── hooks/          # Custom React hooks
│       ├── lib/            # Utility functions
│       └── pages/          # Page components
├── server/                 # Backend Express application
│   ├── routes.ts           # API route definitions
│   ├── storage.ts          # Data access layer
│   └── index.ts            # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Database schema and types
├── migrations/             # Database migrations
└── dist/                   # Production build output
```

## Database Schema

When using PostgreSQL (optional), the application uses the following schema:

### Habits Table
- `id` (UUID) - Primary key
- `name` (VARCHAR) - Habit name
- `category` (VARCHAR) - Category (health, fitness, learning, productivity, mindfulness, social)
- `frequency` (VARCHAR) - Frequency (daily, weekly, monthly)
- `completedToday` (BOOLEAN) - Completion status for today
- `lastCompletedDate` (TIMESTAMP) - Last completion timestamp
- `currentStreak` (INTEGER) - Current streak count
- `displayOrder` (INTEGER) - Custom sort order for drag & drop
- `createdAt` (TIMESTAMP) - Creation timestamp

## Features in Detail

### Habit Tracking
- Add new habits with name, category, and frequency
- Mark habits as complete daily
- Automatic streak calculation
- Visual completion indicators

### Analytics
- Completion rate over time
- Category distribution charts
- Frequency breakdown
- Total habits and streaks overview

### Achievements
- "First Step" - Complete your first habit
- "Week Warrior" - Maintain a 7-day streak
- "Consistency King" - Maintain a 30-day streak
- "Centurion" - Maintain a 100-day streak
- Automatic unlocking and celebration

### Reminders
- Browser-based notification system
- Custom time picker for each habit
- Permission handling
- Recurring daily reminders

## Development Notes

### Storage System
The application uses **in-memory storage** (`MemStorage` class) by default, which means data is stored in RAM and will be lost when the server restarts. This allows you to run the app immediately without any database setup.

If you need persistent storage, simply configure PostgreSQL (see Optional Database Setup section above). The application automatically detects the `DATABASE_URL` environment variable and switches to PostgreSQL storage - no code changes needed!

### Dark Mode
Dark mode preference is stored in localStorage and overrides system preferences. Toggle using the theme button in the navigation.

### API Endpoints
- `GET /api/habits` - Retrieve all habits
- `POST /api/habits` - Create a new habit
- `PUT /api/habits/:id` - Update a habit
- `PUT /api/habits/:id/complete` - Mark habit as complete
- `PUT /api/habits/reorder` - Reorder habits (drag & drop)
- `DELETE /api/habits/:id` - Delete a habit
- `POST /api/habits/suggestions` - Get AI habit suggestions

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify your `DATABASE_URL` in `.env` is correct
- Check that the database exists

### Port Already in Use
- Change the `PORT` value in your `.env` file
- Or kill the process using port 5000:
  ```bash
  # On macOS/Linux
  lsof -ti:5000 | xargs kill
  
  # On Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

### TypeScript Errors
- Run `npm run check` to see type errors
- Ensure all dependencies are installed: `npm install`

## Contributing

This is a personal project, but feel free to fork and customize it for your own use!

## License

MIT

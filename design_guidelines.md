# HabitFlow Design Guidelines

## Design Approach
**Hybrid Approach:** Drawing from Linear's clean typography and Notion's friendly interface, combined with Material Design principles for productivity apps. Focus on clarity, motivation, and effortless interaction.

## Core Design Elements

### Typography
- **Primary Font:** Inter or Work Sans (Google Fonts)
- **Headings:** Font weights 600-700, sizes ranging from 2.5rem (page titles) to 1.25rem (card headers)
- **Body Text:** Font weight 400-500, 1rem base with 1.5 line-height for readability
- **Accent Text:** Small caps or font weight 500 for categories and metadata (0.875rem)

### Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Page padding: p-6 to p-8 on mobile, p-12 to p-20 on desktop
- Card spacing: p-6 internal, gap-6 between cards
- Section spacing: mb-12 to mb-16 between major sections

### Component Library

**Home Page:**
- Hero section (70vh) with striking gradient background and centered content
- Large, bold headline (3rem desktop, 2rem mobile): "Build Better Habits, One Day at a Time"
- Subheading explaining the value proposition (1.25rem)
- Primary CTA button (large, rounded-lg, px-8 py-4) + secondary link below
- Feature grid (3 columns desktop, 1 column mobile) with icons, titles, and descriptions
- AI Suggestion showcase section highlighting the intelligent recommendation engine
- Simple footer with app name and minimal links

**Dashboard Page:**
- Top navigation bar with app logo, page title "My Habits", and "Add Habit" button (top-right)
- Stats summary cards row (3-4 cards: Total Habits, Completed Today, Current Streak, Weekly Progress) with large numbers and subtle icons
- Habit list as cards in single column (max-w-4xl centered), not a table
- Each habit card contains:
  - Left: Large checkbox for daily completion (when checked, shows checkmark animation)
  - Center: Habit name (1.125rem, font-weight 600), category badge below (small, rounded-full, px-3 py-1)
  - Right: Frequency indicator + streak counter + delete icon button
- Empty state with illustration placeholder and "Add your first habit" message
- Floating "Add Habit" button on mobile (bottom-right, rounded-full, shadow-lg)

**Add Habit Form:**
- Modal overlay (backdrop blur) or dedicated page with max-w-lg centered container
- Form sections with clear labels above inputs
- Input fields: rounded-lg, border, px-4 py-3, focus states with ring
- Category dropdown with icon indicators
- Frequency selection as button group (radio-style with active state)
- AI Suggestion section: "Get AI Suggestions" button that reveals recommended habits based on selected category
- Form actions: Primary "Create Habit" button + Cancel link

**Shared Components:**
- Buttons: rounded-lg, px-6 py-3, font-weight 500, hover and active states with transform scale
- Cards: rounded-xl, border or subtle shadow, p-6, hover state with slight elevation
- Badges: rounded-full, px-3 py-1, text-sm, font-weight 500
- Icons: Use Heroicons (outline style, 20-24px size)

### Animations
- Checkbox completion: Quick scale + checkmark fade-in
- Card hover: Subtle translateY(-2px) with shadow increase
- Streak counter: Number increment animation when completing habit
- Modal entrance: Fade + scale from 0.95

## Images
**Hero Image:** Use a motivational, abstract illustration or photo representing growth/progress (e.g., ascending graph, plant growing, sunrise). Place as full-width background with overlay gradient for text readability. Hero content centered over image with backdrop blur effect on container (backdrop-blur-sm, bg-white/10 or similar).

**Dashboard:** No hero image. Clean, functional layout with focus on data and interactions.

## Accessibility
- All interactive elements have visible focus states (ring-2, ring-offset-2)
- Checkbox inputs with proper labels and ARIA attributes
- Form validation with clear error messages below inputs
- Sufficient contrast ratios for all text
- Keyboard navigation support throughout

## Key Design Principles
1. **Clarity First:** Every element has a clear purpose, no decorative clutter
2. **Positive Reinforcement:** Completion actions feel rewarding with visual feedback
3. **Scannable Information:** Card-based layouts with clear hierarchy make habit tracking effortless
4. **Motivational Design:** Streak counters and progress indicators encourage consistency
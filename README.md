# InmoFlow AI - Real Estate SaaS Platform

A comprehensive AI-powered CRM/ERP system for real estate agencies built with React, TypeScript, and modern web technologies.

## Features

### Core Modules
- **Property Management**: CRUD operations, multimedia gallery, status tracking, and publishing
- **Lead Management**: Pipeline management with drag & drop Kanban board
- **AI Matching**: Intelligent property-lead matching with scoring and explanations
- **AI Valuations**: Property price estimation with comparable analysis
- **Visit Scheduling**: Calendar management with ICS export
- **Multi-portal Publishing**: Simulate publishing to various real estate portals
- **Marketing Studio**: AI-generated ads, emails, and social media content
- **Contract Management**: Templates with simulated electronic signature
- **Analytics Dashboard**: KPIs, sales funnel, and activity tracking

### Technology Stack
- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS with dark mode support
- **State Management**: TanStack Query for server state
- **Forms**: React Hook Form + Zod validation
- **Tables**: TanStack Table with sorting, filtering, and pagination
- **Charts**: Recharts for data visualization
- **Maps**: React Leaflet with fallback support
- **Internationalization**: i18next (English/Spanish)
- **Mock API**: MSW (Mock Service Worker)
- **Testing**: Vitest + Testing Library + Playwright

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Demo Credentials

### Admin Access
- **Email**: admin@inmoflow.com
- **Password**: demo123

### Agent Access  
- **Email**: agent@inmoflow.com
- **Password**: demo123

## Mock Service Worker (MSW)

This application uses MSW to simulate a real backend API. All data is stored in memory and will reset when you refresh the page. The mock API provides:

- Realistic response times (200-500ms)
- Occasional failures (5% error rate) for testing error handling
- CRUD operations for all entities
- AI service simulation with deterministic responses

## Demo Walkthrough

### A. Property Management Flow
1. Navigate to **Properties** → **New Property**
2. Fill in property details, upload images, set features
3. Save and view the property in the list
4. Go to **Publishing** to simulate posting to portals
5. Watch the progress indicators and see completion status

### B. Lead to Visit Flow
1. Navigate to **Leads** → **New Lead**
2. Enter lead information and preferences
3. Go to **AI Matching** and select the lead
4. View match scores and explanations
5. Click "Schedule Visit" on a high-scoring property
6. Set visit date/time in **Schedule**
7. Export visit to calendar (ICS file download)

### C. Property Valuation
1. Go to **Valuations**
2. Enter property details (address, features)
3. Click "Get Valuation" to see AI-generated estimate
4. Review suggested price, range, and comparable properties
5. Export or share the valuation report

### D. Marketing Content Generation
1. Navigate to **Marketing Studio**
2. Select a property and choose content type (Ad/Email/Reel)
3. Pick a style (Friendly/Luxury/Investor)
4. Generate AI content and preview
5. Copy to clipboard or print the content

### E. Contract Signing Simulation
1. Go to **Contracts** → **New Contract**
2. Select property and client, choose template
3. Fill in contract variables
4. Preview the contract
5. Click "Sign Contract" to simulate e-signature
6. Draw signature with mouse/touch
7. Contract is marked as signed with timestamp

## Architecture

### Folder Structure
```
src/
├── app/                 # App configuration, routing, providers
├── components/          # Shared UI components
├── features/           # Feature-based modules
│   ├── auth/           # Authentication
│   ├── properties/     # Property management
│   ├── leads/          # Lead management
│   ├── matching/       # AI matching
│   ├── valuations/     # AI valuations
│   ├── schedule/       # Visit scheduling
│   ├── publishing/     # Portal publishing
│   ├── marketing/      # Content generation
│   ├── contracts/      # Contract management
│   ├── analytics/      # Dashboard & reports
│   ├── settings/       # Configuration
│   └── core/           # Shared types, utils
├── mocks/              # MSW configuration
├── locales/            # i18n translations
└── styles/             # Global styles
```

### Key Design Patterns
- **Feature-based organization**: Each module is self-contained
- **Component composition**: Reusable UI components
- **Custom hooks**: Business logic abstraction
- **Type safety**: Comprehensive TypeScript coverage
- **Error boundaries**: Graceful error handling
- **Accessibility**: WCAG compliance with keyboard navigation

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

### Testing Strategy
- **Unit Tests**: Component logic, utilities, validations
- **Integration Tests**: Feature workflows, API interactions  
- **E2E Tests**: Complete user journeys across modules

### Performance Optimization
- Code splitting by route and feature
- Virtual scrolling for large data tables
- Image lazy loading and optimization
- Bundle analysis and optimization
- Service worker for offline capabilities

## Contributing

1. Follow the established folder structure
2. Use TypeScript for type safety
3. Write tests for new features
4. Follow accessibility guidelines
5. Update translations for new text content
6. Use semantic commit messages

## License

This project is for demonstration purposes. All rights reserved.
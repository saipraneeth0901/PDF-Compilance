# AI PDF Rule Checker

This application allows you to upload PDF documents and check them against custom rules using AI analysis.

## Features

- Upload PDF documents for analysis
- Define custom compliance rules
- Get AI-powered analysis with evidence and confidence scores
- View detailed results in an easy-to-understand table

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm (comes with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone <YOUR_GIT_URL>
   ```

2. Navigate to the project directory:
   ```bash
   cd <YOUR_PROJECT_NAME>
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

To start the development server:

```bash
npm run dev
```

The application will be available at:
- Local: http://localhost:8080
- Network: http://[your-network-ip]:8080

### Building for Production

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

- `src/` - Main source code
  - `components/` - React components
  - `pages/` - Page components
  - `integrations/` - External service integrations (Supabase)
  - `lib/` - Utility functions
- `supabase/` - Supabase functions
- `public/` - Static assets

## Technologies Used

- Vite - Build tool
- React - UI library
- TypeScript - Type safety
- Tailwind CSS - Styling
- shadcn/ui - UI components
- Supabase - Backend services
- React Query - Data fetching and state management

## Deployment

This project can be deployed to any hosting platform that supports static sites:

1. Build the project using `npm run build`
2. Deploy the contents of the `dist/` folder to your hosting provider

Common deployment options include:
- Netlify
- Vercel
- GitHub Pages
- AWS S3
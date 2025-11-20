# PDF Compliance Checker

This application allows you to upload PDF documents and check them against custom rules using AI analysis.

## Project Structure

The project is organized into two main parts:

- `frontend/` - React frontend application
- `backend/` - Node.js Express backend API

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm (comes with Node.js)
- An OpenAI API key (for AI analysis)

### Installation

1. Install root dependencies:
   ```bash
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

3. Install backend dependencies:
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. Set up your OpenAI API key:
   - Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Add it to `backend/.env` file:
     ```
     OPENAI_API_KEY=your_openai_api_key_here
     ```

### Running the Application

To start both frontend and backend in development mode:

```bash
npm run dev
```

To start only the frontend:

```bash
npm run dev:frontend
```

To start only the backend:

```bash
npm run dev:backend
```

### Building for Production

To create a production build of the frontend:

```bash
npm run build
```

## Technologies Used

### Frontend
- Vite - Build tool
- React - UI library
- TypeScript - Type safety
- Tailwind CSS - Styling
- shadcn/ui - UI components

### Backend
- Node.js - Runtime environment
- Express - Web framework
- OpenAI API - AI analysis
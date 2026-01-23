# GEMINI.md

## Project Overview

This project is a simple web-based drawing application. It allows users to draw on a canvas, save their drawings, and view them in a gallery. The application consists of a frontend built with HTML, CSS, and TypeScript, and a backend server built with Node.js and Express.

The frontend provides a drawing interface with a color palette, brush size selector, and buttons to create a new canvas, save the drawing, and delete drawings. The drawings are saved as PNG images.

The backend is a simple Express.js server that provides a REST API for the following operations:
-   Saving a drawing to the server.
-   Retrieving a list of all saved drawings.
-   Deleting a specific drawing.
-   Deleting all drawings.

## Building and Running

### 1. Install Dependencies

To install the project dependencies, run the following command in the root directory of the project:

```bash
npm install
```

### 2. Build the Project

To compile the TypeScript code, run the following command:

```bash
npm run build
```

This will compile the TypeScript files in the `src` directory and output the compiled JavaScript files to the `public/js` directory.

### 3. Run the Application

To start the server, run the following command:

```bash
npm start
```

This will start the Express.js server on port 3000. You can then access the application by opening your web browser and navigating to `http://localhost:3000`.

## Development Conventions

-   The project uses TypeScript for both the frontend and backend code.
-   The frontend code is located in `src/app.ts` and the backend code is in `src/server.ts`.
-   The compiled JavaScript files are located in the `public/js` directory.
-   The Express.js server serves the static files from the `public` directory.
-   The server exposes a REST API for managing the drawings.
-   There are no automated tests set up for this project.
-   There are no linting or formatting rules enforced in the project.

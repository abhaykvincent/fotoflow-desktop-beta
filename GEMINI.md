## 🚀 Gemini CLI Agent Guidelines for FotoFlow Desktop Project

This document outlines the guidelines for the Gemini CLI agent to effectively interact with and contribute to the **`obscura-desktop`** project, which serves as an **Electron-React-JS** desktop version of the existing **FotoFlow SaaS web application**.

### 1. Project Overview

**`obscura-desktop`** is an Electron-based desktop application for event photographers, providing an optimized local environment for managing and processing photo projects. It integrates key features from the **FotoFlow** web application while leveraging desktop capabilities for faster local file handling and workflow streaming.

* **Goal**: Streamline the event photographer's workflow on a local machine (e.g., culling, initial edits, large-scale uploads).
* **Architecture**: Built using **Electron** for the desktop shell, with a **React** application running inside the main window.
* **Data Sync**: Synchronization with the **FotoFlow** Firebase backend (Firestore, Cloud Storage, Authentication) is critical.

### 2. Tech Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Desktop Shell** | **Electron** | Cross-platform desktop runtime for the React app. |
| **Frontend** | **React.js, JavaScript (ES6+), SCSS** | User Interface and application logic. |
| **State Management** | **Redux Toolkit** | Predictable state container. |
| **Backend/Database** | **Firebase** | Authentication, Firestore (data), Cloud Storage (files). |
| **Local Operations** | **Node.js APIs** | File system access, hardware interaction via the **Electron main process**. |

---

### 3. Desktop-Specific Considerations (Electron)

* **Inter-Process Communication (IPC)**: Use **Electron's IPC (Inter-Process Communication)** for secure and efficient communication between the **Renderer Process** (React app) and the **Main Process** (Node.js backend/Electron APIs).
    * **Rule**: **NEVER** expose Node.js APIs directly in the renderer. Use an `preload.js` script to safely expose specific, sanitized functions to the renderer context.
* **File System Access**: All file system operations (reading, writing, moving local photos) must be executed in the **Main Process** and triggered securely via **IPC** from the React/Renderer Process.
* **User Experience**: Ensure the desktop experience feels native and responsive. Consider using desktop notifications, tray icons, and custom window frames where appropriate.

---

### 4. Code Structure

| Path | Purpose |
| :--- | :--- |
| `main.js` | Electron Main Process entry point (handles windows, IPC listeners, app lifecycle). |
| `preload.js` | IPC security bridge between the Main and Renderer processes. |
| `src/` | React/Renderer application source code. |
| `src/app/` | Redux store and application-wide services. |
| `src/features/` | Feature-specific React components and logic. |
| `src/services/` | Custom hooks or utility functions (e.g., for Firebase interactions). |
| `src/ipc/` | IPC handler functions for the Main Process. |

---

### 5. Coding Guidelines

Maintain code quality, consistency, and readability across the project.

* **Modularity**: Use a **feature-first** structure. Components, Redux logic, and utilities related to a feature should be grouped.
* **TypeScript**: While the original web app uses JavaScript, favor adding **TypeScript** to new components/files for better maintainability and type safety, especially for complex Redux slices or IPC interfaces.
* **Async/Await**: Use `async/await` for all asynchronous operations (Firebase calls, IPC communication, etc.).
* **Error Handling**: Implement robust `try...catch` blocks for all asynchronous operations, especially those involving the local file system or network/Firebase calls.

---

### 6. Redux State Management

* Redux Toolkit is the mandated state management solution.
* Slices are defined in `src/app/slices/`.
* **Actions and Reducers**: Defined within their respective slices using `createSlice`. Use **thunks** (via `createAsyncThunk`) for asynchronous logic.
* **Serialization**: **STRICTLY** ensure all data stored in the Redux store and dispatched in actions is serializable.
    * **Conversions**: Convert non-serializable values (e.g., `File` objects, local paths, `Date` objects, Electron objects) into serializable formats (e.g., ISO strings for dates, string paths for files) **before** dispatching.

---

### 7. Gemini CLI Agent Response Instructions

* **Summary of Changes**: Clearly articulate what was added, modified, or deleted.
* **Change Type**: Classify the contribution (e.g., "bug fix", "feature addition", "refactoring", "documentation update").
* **Branch Naming**: Suggest a branch name following a standard format (e.g., `feat/`, `fix/`, `docs/`).
* **Commit Message**: Suggest a concise, descriptive commit message using the following hierarchy:
    * **Context Emoji**: Relevant emoji (e.g., ✨, 🐛, 🛠️).
    * **Type (Scope)**: e.g., `feat(desktop-ipc)`, `fix(redux-auth)`.
    * **Subject**: Short, imperative description.
    * **Body**: Detailed description of the changes.
    * **Example**: 🎨 Styles: Migrate Home SCSS to global color variables.
    
* **Commit Changes**: Commit the changes into git with the commit message. If relevent and new chhanges need a dedicated branch create a new  branc with suitable name before commit changes.

---

### Summary of Changes

* **Updated Project Overview**: Clarified the project as an **Electron-React-JS** desktop version of the existing FotoFlow SaaS web app, emphasizing its role in local workflow optimization.
* **Updated Tech Stack Table**: Added **Electron** and **Node.js APIs** to the table, defining their roles.
* **Added Desktop-Specific Considerations (Section 3)**: Introduced key Electron concepts: **IPC**, **Main/Renderer Processes**, and **File System Access** guidelines.
* **Added Code Structure (Section 4)**: Defined the purpose of desktop-specific files (`main.js`, `preload.js`) and standard React folders.
* **Updated Coding Guidelines (Section 5)**: Added points on favoring **TypeScript** for new code and using robust **Error Handling** with `try...catch`.
* **Updated Redux Guidelines (Section 6)**: Strengthened the serialization rule, specifically mentioning the need to convert `File` objects, local paths, and Electron objects.
* **Added Gemini CLI Agent Response Instructions (Section 7)**: Detailed the required response format for the agent (Summary, Type, Branch, Commit).

**Type of Change Made:** documentation update

**Suggested Branch Name:** `docs/update-cli-guidelines-desktop`

**Suggested Commit Message:**

* ✨ **docs(cli-guidelines)**: Update Gemini CLI guidelines for FotoFlow desktop project

* *Description:*
    * Expanded project documentation to include Electron-specific guidelines for the `obscura-desktop` app.
    * Added sections on IPC, Main/Renderer process communication, File System Access, and updated the tech stack to reflect the Electron runtime.
    * Refined Redux serialization rules to specifically mention non-serializable Electron/local file objects.
    * Introduced a new structured format for the CLI agent's responses (Summary, Type, Branch, Commit).
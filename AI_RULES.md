# AI Development Rules for BUILDRITE CRM

This document provides guidelines for the AI developer to follow when modifying this application. Adhering to these rules ensures consistency, maintainability, and adherence to the established architecture.

## Tech Stack

The application is built with the following technologies:

- **Framework**: React 19 with TypeScript.
- **Build Tool**: Vite for fast development and bundling.
- **Styling**: Tailwind CSS, configured directly in `index.html`. The design system uses a custom color palette (`brand-orange`, etc.).
- **State Management**: A single custom React hook, `useCrmStore.ts`, serves as a centralized client-side store using `useState`.
- **Routing**: A custom state-based router in `App.tsx` manages view switching. It does not use a library like React Router.
- **Data Visualization**: `recharts` is used for all charts and graphs (e.g., on the Dashboard and Reports views).
- **AI Integration**: Google Gemini API (`@google/genai`) is used for generative AI features, with an abstraction layer in `services/geminiService.ts`.
- **UI Components**: The project uses a set of custom-built React components styled with Tailwind CSS, located in `src/components/`. The aesthetic is clean and modern, similar to shadcn/ui.
- **Icons**: Icons are implemented as inline SVG components.

## Library and Code Architecture Rules

### 1. State Management
- **Rule**: All global application state MUST be managed within the `useCrmStore.ts` hook.
- **Reasoning**: This centralizes state logic and makes it easy to trace data flow. Do not introduce other state management libraries like Redux, Zustand, or Jotai.

### 2. Styling and UI
- **Rule**: All styling MUST be done using Tailwind CSS utility classes.
- **Rule**: When creating new UI elements, reuse existing components from `src/components/` (e.g., `Modal`, `StatCard`) whenever possible.
- **Rule**: If a new component is needed, it should be created in its own file within `src/components/` and styled with Tailwind CSS to match the existing design aesthetic.
- **Rule**: Use the predefined color palette (`brand-orange`, `brand-gray-dark`, etc.) for brand consistency.

### 3. Routing and Views
- **Rule**: The application uses a state-based router. Do NOT install or use `react-router-dom`.
- **To add a new view**:
    1. Add the new view's name to the `View` type in `types.ts`.
    2. Add a `NavItem` to `components/Sidebar.tsx` to make it accessible.
    3. Add a case for the new view in the `renderView` function in `App.tsx`.
    4. Create the view component itself inside `src/components/`.

### 4. Icons
- **Rule**: For new icons, prefer using inline SVG components to maintain consistency with the existing icon set (see `Sidebar.tsx` for examples).
- **Note**: The `lucide-react` library is available if a suitable icon cannot be easily created as an SVG component.

### 5. Charts and Data Visualization
- **Rule**: All charts and graphs MUST be implemented using the `recharts` library.
- **Reasoning**: This maintains a consistent look and feel for all data visualizations.

### 6. AI and Services
- **Rule**: All interactions with the Google Gemini API MUST be handled through the `services/geminiService.ts` file.
- **Rule**: Any new external service integrations (e.g., other APIs) should be created as a new file within the `src/services/` directory.

### 7. File Structure
- **Components**: All React components, including page-level views, go in `src/components/`.
- **Hooks**: Custom hooks like the state store go in `src/hooks/`.
- **Services**: External API clients go in `src/services/`.
- **Types**: All shared TypeScript types are located in `types.ts`.
- **Constants**: All initial data and constants are in `constants.ts`.
# WorkSphere Frontend

Angular frontend scaffold. The current dashboard, project list and task list use demonstration data only.

## Requirements

- Node.js 24.15.0 or a compatible Angular 22 runtime.
- npm.

## Run locally

~~~bash
cd frontend
npm install
npm start
~~~

Open the local URL printed by Angular CLI.

## Build

~~~bash
npm run build
~~~

Production output is written to dist/worksphere/browser.

## Current scope

- Responsive application shell and navigation.
- Dashboard with summary cards, recent projects and tasks.
- Projects list.
- Tasks list.
- Typed Angular components and route-based navigation.

No real authentication, API persistence, tenant resolution or server-side authorization is implemented yet. All displayed data is mock/demo data and must not be treated as real customer information.

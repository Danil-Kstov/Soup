# Company project site

Requires Node.js 22.12+ or a current supported LTS release.

Install with `npm ci`. Start locally with `npm run dev`.

Use `npm run dev -- --mode stress` to run the site with `data/site.stress.json`.

Build with `npm run build`. Preview the resulting `dist` directory with `npm run preview`. For deployment, serve the files inside `dist` from any static HTTP server.

Checks are `npm run typecheck`, `npm run lint` and `npm test`.

All company and project content is fetched from `./site.json` at runtime. Replace `dist/site.json` and reload to change content without rebuilding. Direct project URLs use `/#/projects/<id>` and work without server rewrites. The build copies `data/site.json` and the assets from `public` into `dist`. The stress fixture is used in development and tests.

Loading, data errors and missing projects have dedicated responsive screens in both themes. Data requests time out after 15 seconds and are cancelled when the provider unmounts. Failed requests are retried only when the user chooses Retry. The current project URL is preserved during recovery.

Usable company and project information stays accessible when a field or record is invalid. The browser console reports the affected project and fields. Invalid JSON and files with no usable data show the error screen.

A root Error Boundary shows a reload action if rendering fails. Loading announcements, heading focus and reduced-motion support are included. Unit tests cover HTTP/JSON errors, invalid required fields, network recovery, timeouts and cancellation.

## Design notes

The site is for people discovering the company, including readers without an ML background. The home page puts the company introduction first and gives each project a summary, audience and availability label. Project pages keep installation, technical details and resources together for readers who want to go further.

AI assisted with implementation, design iterations and release checks. Next, I would watch first-time readers describe the projects in their own words and use their answers to refine the visual hierarchy.

# GitHub Pages deployment

WorkSphere's Angular demo can be hosted as a static site on GitHub Pages. This is a separate, manual deployment and does not replace or trigger the Build, Release, or Netlify workflows.

## Deploy

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Open **Actions → Deploy GitHub Pages**.
4. Select **Run workflow** on the default branch and confirm.
5. After both jobs succeed, open the Pages URL shown on the deployment run. The expected repository URL is `https://amit020892.github.io/WorkSphere/`.

The workflow is triggered only by `workflow_dispatch`; pushes, pull requests, merges, and Netlify deployments do not publish the site.

## Hosting details

- Angular uses hash-based routes (for example, `/#/tasks`) because GitHub Pages does not provide the application-server rewrite rules needed by Angular's default path routing.
- The production build uses `/WorkSphere/` as its base path.
- The workflow uploads only `frontend/dist/worksphere/browser`.
- GitHub Pages hosts static frontend assets only. It does not host the ASP.NET Core API, database, secrets, or server-side authorization.

## Demo data and security

Treat everything shipped to the browser as public. The current WorkSphere frontend is an in-memory demo; do not add real customer information, credentials, API keys, connection strings, or private tenant data to its assets. A production deployment must use a separately hosted API with server-side authentication, authorization, and tenant isolation.

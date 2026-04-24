# DevBrief

DevBrief is a personal engineering command center for developers. It connects to Azure DevOps and gives a clean, mobile-first view of the work that needs attention: assigned work items, pull requests created by you, pull requests waiting for your review, and recently updated items.

The MVP is built to run locally, demo well immediately with mock data, and provide a clean adapter layer for real Azure DevOps data.

## Why I Built It

Developers often start the day by checking boards, pull requests, notifications, and stale work across several screens. DevBrief brings those signals into one prioritized dashboard so the next action is obvious.

## Features

- Mobile-first dashboard with Today&apos;s Focus
- Assigned Azure Boards work items
- Pull requests created by the configured user
- Pull requests waiting for the configured user&apos;s review
- Recently updated items
- Local settings page for Azure DevOps organization, project, PAT, and user identity
- Project/workspace manager for multiple Azure DevOps connections
- SQLite-backed local cache for synced items and sync runs
- Manual Azure DevOps sync with last-sync status
- Azure DevOps connection testing
- New Work Item form for creating Azure Boards items
- Mock data fallback when Azure DevOps is not configured
- Priority scoring with clear reason labels
- Rule-based daily summary
- Strong TypeScript types and clean app structure
- Local-only sensitive settings storage

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Next.js API routes
- SQLite local persistence
- Azure DevOps REST API adapter

## Project Structure

```text
app/
  api/
    dashboard/
    settings/
  settings/
components/
lib/
  azureDevOps/
  prioritization/
  storage/
types/
```

## Setup

Install dependencies:

```bash
npm install
```

Run the local dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The dashboard works immediately with mock data. To use Azure DevOps data:

1. Open Projects.
2. Create a DevBrief project with your Azure DevOps organization, project name, user identity, and PAT.
3. Open Settings and run Test Connection.
4. Open Dashboard and run Sync Azure.

Synced data is cached locally, so the dashboard reads from SQLite first and only uses mock data when no cached data exists.

## Azure DevOps Personal Access Token

Create a PAT in Azure DevOps:

1. Open Azure DevOps.
2. Select User settings.
3. Choose Personal access tokens.
4. Create a new token.
5. Give it access to Work Items and Code read scopes.
6. Copy the token and paste it into DevBrief Settings.

DevBrief stores the PAT only in `.devbrief/devbrief.sqlite`, which is ignored by Git. Do not commit this file or paste credentials into source files.

## Environment Variables

No environment variables are required for the MVP. Local development settings, cached items, and sync runs are stored in `.devbrief/devbrief.sqlite`.

## Azure DevOps Notes

The adapter uses:

- WIQL to find active work items assigned to the configured user.
- Work item batch reads to load titles, states, changed dates, types, and priorities.
- Active pull request listing scoped to the configured project.
- Local filtering for created-by and reviewer identity matches.
- JSON Patch work item creation through the Azure Boards Work Items API.

Some Azure DevOps organizations use different identity formats. If PR reviewer matching does not work for your tenant, update `lib/azureDevOps/client.ts` to resolve and compare Azure identity IDs directly.

## Scripts

```bash
npm run dev
npm run build
npm run typecheck
```

## Local Product Workflow

- Projects: create or activate an Azure DevOps workspace.
- Settings: save legacy active-project settings and test the current connection.
- Dashboard: review cached work, run Sync Azure, and open Azure DevOps links directly.
- New Work Item: create a Bug, Task, User Story, or Feature in the active Azure DevOps project.

## Future Roadmap

- GitHub integration
- Outlook and Google Calendar integration
- AI daily summaries with OpenAI or Claude
- Duplicate ticket detection
- Smart reminders
- PWA and mobile app support

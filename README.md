# BuildPilot AI

Premium frontend demo for a **Multi-Agent AI Construction Workflow Management System**. Stakeholders can navigate an executive dashboard and five specialised agent workspaces with realistic mock data and simulated interactions.

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Lucide React
- Recharts

Frontend only — no backend, auth, AI execution, or external integrations.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## App routes

| Path | Page |
|------|------|
| `/` | Executive dashboard |
| `/projects` | Project portfolio |
| `/agents` | Agent workspace hub |
| `/agents/legal` | Legal Agent |
| `/agents/market` | Market & Sales Agent |
| `/agents/architecture` | Architecture Agent |
| `/agents/construction` | Construction & Operations Agent |
| `/agents/testing` | Testing Agent |
| `/documents` | Documents library |
| `/reports` | Reports centre |
| `/settings` | Demo preferences |

## Notes

- All metrics, documents, and reports are labelled as demo / mock data.
- Buttons show loading states and toast confirmations without calling APIs.
- The earlier Streamlit prototype lives under `streamlit-demo/` for reference.

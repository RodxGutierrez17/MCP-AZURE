# Azure MCP Server

Azure MCP Server is a TypeScript implementation of a Model Context Protocol (MCP) server that lets AI assistants interact with Azure resources safely through structured tools.

It is designed for developers and DevOps teams who want to automate common Azure operations (inventory, VM management, App Service operations, reporting, and cost-oriented workflows) from MCP-compatible clients.

## What This Project Includes

- MCP server built with `@modelcontextprotocol/sdk`
- Azure authentication using service principal credentials from environment variables
- Tooling for common Azure infrastructure tasks (resource groups, VMs, App Services, reports)
- Local web dashboard for inspection/testing
- Docker support for containerized deployment
- Documentation for setup, usage, and deployment

## Tech Stack

- TypeScript + Node.js
- Model Context Protocol SDK
- Azure SDK packages (`@azure/identity`, `@azure/arm-*`)
- Zod for input validation
- Dotenv for local configuration

## Quick Start

```bash
npm install
cp .env.example .env
# Fill in Azure credentials in .env
npm run build
npm run inspect
```

## Required Environment Variables

Set these in `.env`:

- `AZURE_SUBSCRIPTION_ID`
- `AZURE_TENANT_ID`
- `AZURE_CLIENT_ID`
- `AZURE_CLIENT_SECRET`

## Scripts

- `npm run build` - Compile TypeScript to `dist/`
- `npm run start` - Run compiled server
- `npm run dev` - Run in development mode
- `npm run inspect` - Launch with MCP inspector

## Project Structure

- `src/server.ts` - MCP server entry point and tool registration
- `public/dashboard.html` - Local dashboard UI
- `docs/` - Setup and deployment guides
- `.env.example` - Environment template
- `Dockerfile` - Container image definition

## Security Notes

- Never commit real credentials (`.env`, local config files, secrets)
- Use `.env.example` only as a template
- Rotate credentials immediately if exposed
- Prefer Azure Key Vault for production secret management

## License

MIT

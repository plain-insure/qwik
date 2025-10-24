## Create your Static Web App on Azure

This adapter now uses **Azure Functions v4** for improved performance and modern development experience.

### Key Changes in v4:

- No `function.json` file needed (handled programmatically)
- No `host.json` file required
- Modern app registration using `app.http()`
- Updated dependency: `@azure/functions` v4.x

### Setup Instructions:

1. Follow [this](https://learn.microsoft.com/en-us/azure/static-web-apps/overview) guide to create a Static Web App. This guide will also detail how to generate a github action or Azure Pipeline (see "Quickstarts" section)

2. If you're using github actions, make sure to add skip_api_build with true value.

```yml
app_location: "/"
api_location: "azure-functions"
output_location: "dist"
skip_api_build: true # <--- add this line
###### End of Repository/Build Configurations ######
```

### Upgrading from Previous Versions:

If you're upgrading from an older Azure Functions implementation:

1. Update `@azure/functions` to v4.x in your package.json
2. Remove any `function.json` and `host.json` files (they're no longer needed)
3. The adapter automatically generates the correct v4 configuration

### Local Development:

Use the Azure Static Web Apps CLI for local development:

```bash
npm run build
npx swa start
```

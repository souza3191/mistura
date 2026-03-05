---
name: firebase-automation
description: Automate Firebase deployment, hosting, functions, and configuration via Firebase CLI. Supports building, deploying specific targets, and project management.
---

# Firebase Automation

Expert in automating Firebase workflows using the Firebase CLI and environment management.

## Capabilities

- **Hosting Deployment**: Deploy frontend assets and Next.js applications.
- **Functions Deployment**: Deploy Cloud Functions with specific targets.
- **Firestore/Storage Management**: Manage security rules and indexes.
- **Environment Synchronization**: Ensure .env and .env.local are aligned with Firebase Config.

## Workflows

### Full Deployment
1. Build the application (`npm run build`)
2. Deploy to Firebase (`firebase deploy`)

### Targeted Deployment
- Functions: `firebase deploy --only functions`
- Hosting: `firebase deploy --only hosting`

## Best Practices
- Always run `npm run build` before deploying hosting.
- Use `firebase use <project-id>` to ensure the correct project is targeted.
- Check `firebase.json` for correct configuration of rewrites and headers.

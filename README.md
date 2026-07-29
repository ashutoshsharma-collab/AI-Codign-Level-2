Deployment Instructions
1. Google AI Studio to GitHub Sync
This application was generated using Google AI Studio App Build. The source code was pushed directly to this repository using the native "Connect to GitHub" integration within the Google AI Studio interface.

2. Cloudflare Pages Deployment
This app is hosted using Cloudflare Pages. To deploy or redeploy this application:

Log into Cloudflare and navigate to Workers & Pages.

Click Create application and connect this GitHub repository.

Use the following build settings:

Framework preset: Vite

Build command: npm run build

Build output directory: dist

Click Save and deploy.

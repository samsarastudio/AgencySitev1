# Service assistant and central control panel

After deployment, sign in at **https://inmomentservices.com/admin** and choose **Chat & callbacks**. Direct URL: `/admin/assistant`. Uses existing Payload CMS staff authentication. Public assistant endpoints cannot access the admin inbox; admin mutations require same-origin requests and a custom header.

This panel manages Threestar, InMoment main, FrameFlix and Moments Live: approved service facts, enable/disable, automatic-popup toggle and delay, conversation history, lead/callback details, status, internal notes and deletion. Default popup: 8 seconds, once per tab's browsing session; dismissal persists across refresh. It waits while visitors are typing or a dialog is open. The main site widget is loaded through its frontend layout; the public proxy fixes the brand to `inmoment`.

Server environment (never use NEXT_PUBLIC for secrets):

```dotenv
ASSISTANT_URL=http://127.0.0.1:3046
ASSISTANT_PUBLIC_ORIGIN=https://inmomentservices.com
ASSISTANT_PROXY_KEY=<private proxy key matching the assistant service>
ASSISTANT_ADMIN_KEY=<different private admin key matching the assistant service>
```

The backend must be deployed first. Full Pi/OpenClaw setup: [assistant-service README](https://github.com/samsarastudio/WindowsPhotobooth/blob/threestar/assistant-service/README.md). It uses a dedicated, tool-free OpenClaw website agent with an OpenAI model. No email or Discord notification is sent automatically; staff should monitor the inbox.

Use the existing deployment process: install locked dependencies, `npm run build` (also generates the Payload import map), then restart the existing InMoment service/PM2 process with the updated environment. No database schema migration is introduced: conversations live in the private assistant service data directory. Do not overwrite existing .env/CMS settings. `npm run typecheck` validates the integration.

After deployment, check `/assistant/config` returns InMoment Services, verify automatic opening on a normal mobile/desktop page, submit a test request and check `/admin/assistant`. Verify an unauthenticated call to `/api/assistant-admin/conversations` returns 401. Full live AI quality requires testing the Pi gateway; local QA uses a mock response.

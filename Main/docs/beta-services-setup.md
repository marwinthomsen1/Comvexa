# Online beta services

The app implements a searchable Creative Tools hub, quick search (Ctrl/⌘ K), direct editor entry points, AI writing, shared whiteboards, website publishing and test email delivery. Online integrations default to disabled. The current development environment has account access but no AI or email-provider keys. The beta-services migration has been tested locally, not applied to the hosted database by this change.

## Administrator setup

1. Use the development Supabase project already verified by `cloudConfig`; do not point the app at an unrelated or production project.
2. Review and apply `supabase/migrations/202612020001_beta_services.sql` to that development project. It adds daily usage counters, shared boards/members, invitation/revision functions and published website records. It does not modify existing designs or account-sync records.
3. Configure only the services you intend to enable, using the server variables in `.env.example`. Keep keys out of `NEXT_PUBLIC_` variables, client code, exported designs and source control.
4. Restart the application. Visit **Creative Tools → Connections**. “Configured” means required settings are present; it is not a provider health check.
5. Exercise the acceptance flows below with test accounts and non-sensitive sample content before opening the beta to other users.

### AI writing

Set `OPENAI_API_KEY`, `COMVEXA_AI_MODEL` (a Responses API text model available to the project), and `COMVEXA_AI_ENABLED=true`. The server sends only the text entered in AI writing; it does not send the design library. Requests require a signed-in account and a trusted request origin. The database caps usage at 20 attempts/account/day (UTC); failed provider calls also consume an attempt. Input is limited to 4,000 characters and output to 1,200 model tokens. Project-level provider billing controls are still necessary; a per-account limit is not a global spending cap.

Uses the official [OpenAI Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create). Provider credentials remain on the server, `store` is false, output is plain editable text, and no model tools execute.

### Test email delivery

Set `RESEND_API_KEY`, `COMVEXA_EMAIL_FROM` to a sender verified with Resend, and `COMVEXA_EMAIL_ENABLED=true`. From the email builder, **Send myself a test** requires a final user action and sends only to the signed-in user's verified address. Arbitrary recipient lists are not supported. The UI reports provider acceptance, not guaranteed delivery. A stable request ID deduplicates retries within the open editor through [Resend idempotency](https://resend.com/blog/engineering-idempotency-keys). Limit: 10 attempts/account/day (UTC). Embedded images may need hosting for compatibility with the intended email client.

This is not a marketing email delivery system. Subscriber records, consent, suppression, unsubscribe management, campaigns, delivery webhooks and analytics remain separate work.

### Shared boards

Set `COMVEXA_SHARING_ENABLED=true` after applying the migration. **Creative Tools → Shared boards** creates a separate shared copy of a saved personal board. Only owner/member accounts can read or save it. The owner explicitly creates an invitation link; a signed-in user explicitly joins. Invitation links grant edit access, so keep them private. Creating a new invitation invalidates the previous link for future joins. **Stop sharing** revokes the link and removes all members.

Shared revisions poll every eight seconds. Clean boards adopt remote revisions; dirty boards retain local changes and show a notice. Saves use expected revisions, rejecting conflicts. Users can download a backup or save a personal copy before reopening. This is revision-based shared editing, not simultaneous character merging, cursor presence, enterprise team roles or general design-editor collaboration. Limit: 20 owned shared boards and 20 invited members/board.

### Website publishing

Set `COMVEXA_PUBLISHING_ENABLED=true` after applying the migration. Publishing is explicit and shows a review/confirmation step. Only the owner can update or unpublish a website. Public routes read a specific published UUID; there is no anonymous draft/table listing. HTML is generated from validated blocks, with escaped content, no executable user HTML, no scripts/forms and restrictive CSP. Updating a draft does not update its published snapshot until the owner publishes again. **Unpublish** removes the published copy while retaining the private draft. Limit: 30 publish attempts/account/day (UTC). Custom domains and external hosting deployment are not implemented.

## Account saving and compatibility

Planner, personal whiteboard and web/email collections are included in account sync as validated settings records. Existing local records are picked up by the normal sync flow. They remain separately downloadable through each tool's own exports/backups. The older design-library portable backup format does not include these collections. Collection conflicts are resolved using the existing account/device choice, with recovery snapshots; they are not merged item by item. Older app versions that do not recognize these records must be updated before using the same account.

New local settings made during a remote sync are preserved, including after interrupted-settings recovery. Browser quota failures remain explicit errors. A successful local save is not proof of a completed cloud upload; the global account-save indicator reports that state.

## Acceptance

- AI: test each writing task, errors/timeouts, budget exhaustion and signed-out requests.
- Email: verify own-address delivery, repeat-click idempotency, sender errors and MIME/image behavior.
- Shared boards: use two accounts to test invitations, revision conflicts, revocation and access isolation.
- Publishing: publish non-sensitive sample content, check the public link signed out, update it, and unpublish it.
- Account sync: reopen planner/board/web content on a second device; exercise a conflict without losing either version.

Automated tests run these models, chunk roundtrips, settings-write races, and the actual migration under PGlite with authenticated/anonymous roles. Live provider delivery, hosted shared-board sessions and public hosting are not verified until setup above is complete.

## Remaining Canva-style scope

Full Canva parity is not complete. Social network OAuth/background posting, AI images/video/voice, general live design co-editing, arbitrary SVG/PPTX/PDF imports, rich spreadsheet workbooks, marketplace apps, print ordering/fulfillment and enterprise administration remain absent or partial. The feature matrix records those limits. The beta should not advertise them as available.

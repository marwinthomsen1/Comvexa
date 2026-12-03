# Comvexa account email templates

Use the HTML files as the **Body / Source** of the corresponding template in Supabase Authentication → Emails. Set each subject below in the Subject field. They contain Supabase template variables; do not replace them with real codes or links.

| Supabase template | HTML file | Subject |
| --- | --- | --- |
| confirm-sign-up | confirm-sign-up.html | Confirm your Comvexa account |
| invite-user | invite-user.html | You’re invited to Comvexa |
| magic-link | magic-link.html | Your Comvexa sign-in link |
| change-email | change-email.html | Confirm your new Comvexa email |
| reset-password | reset-password.html | Reset your Comvexa password |
| reauthentication | reauthentication.html | Your Comvexa verification code |
| password-changed | password-changed.html | Your Comvexa password changed |
| email-changed | email-changed.html | Your Comvexa email changed |
| phone-changed | phone-changed.html | Your Comvexa phone number changed |
| identity-linked | identity-linked.html | A sign-in method was added |
| identity-unlinked | identity-unlinked.html | A sign-in method was removed |
| mfa-added | mfa-added.html | A verification method was added |
| mfa-removed | mfa-removed.html | A verification method was removed |

These are Supabase Auth templates. Resend delivers the messages through the connected SMTP provider; creating a Resend template alone does not change Supabase Auth emails. The signup, invitation, magic-link and recovery designs were saved in Supabase during setup; verify the rest before using them. Security notifications only send when enabled in Supabase.

The recovery template uses a token-hash link to Comvexa's password-reset screen. Copy the updated reset-password.html into the same Supabase project's Reset Password template, set its Site URL to the public Comvexa origin, and test recovery with a controlled account before relying on it.

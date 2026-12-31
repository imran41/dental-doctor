# Script Properties Setup

Admin credentials and session secrets are stored in **Google Apps Script → Project Settings → Script Properties** (never in Google Sheets or frontend code).

## Recommended Setup (Automatic)
In the Apps Script Editor, select `setupAdminAccount` or run a temporary snippet once:

```js
function initAdmin() {
  setupAdminAccount('amitclinic@gmail.com', 'ChooseAStrongPassword123');
}
```

This automatically sets:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_SALT` (random 16-byte hex)
- `ADMIN_PASSWORD_HASH` (salted SHA-256 hash)
- `TOKEN_SECRET` (random 32-byte HMAC-SHA256 key)

> Delete the temporary `initAdmin()` function after running it once so the plaintext password is never saved in your script file.

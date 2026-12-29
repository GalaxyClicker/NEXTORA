# NEXTORA website

## Run the website and local staff editor

Install Node.js 20 or newer, then open PowerShell in this folder and run:

```powershell
node server.js
```

Open <http://127.0.0.1:4173/staff>. The first visit asks you to set a staff password for `nextorahosting@outlook.com`. Use at least 16 characters. The password is stored as a scrypt hash in `.nextora-staff.json`, which is excluded from Git. Later visits use the same email and password.

The editor can read and save `index.html`, `styles.css`, `script.js`, and `translations.js`. It only listens on this computer. This is for local editing, not public hosting. A public staff editor needs a properly hosted backend and HTTPS.

To stop the local server, press Ctrl+C in the PowerShell window.

# ApanaSphere – Social Community & Work Marketplace (Frontend)

A React + Vite frontend starter for ApanaSphere. The interface uses a white, emerald-green and soft-grey palette with a top header and fixed bottom navigation (no left sidebar).

## Included in this frontend

- Sign in and registration demo flows
- Three ApanaSphere modules: Admin, User and Work
- Social community feed with text and image posts
- Image preview before publishing (one image up to 3 MB)
- Like and comment interactions, share and save actions
- Work/service discovery, service listings and booking request demo
- Admin user management and work listing moderation screens
- Responsive layout and subtle hover/page/modal animations

## Run on Windows (PowerShell)

1. Open this `Frontend` folder in VS Code.
2. Open Terminal → PowerShell.
3. Run:

```powershell
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

To create a production build:

```powershell
npm run build
```

## Demo admin login

- Email: `admin@mic.local`
- Password: `Admin@123`

## Important limitations

This is a frontend demonstration, not a production social network. Data is stored in the browser's localStorage, so it does not sync across devices or accounts. Authentication is demo-only and passwords are not securely handled. Uploaded post images are stored as browser data. Real-time WhatsApp-style chat, server-side accounts, cloud image storage, notifications, secure authentication, payment processing and deployment require a backend/API and must be implemented before public launch.

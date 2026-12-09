# VibeX by TxLabz

VibeX is a member portal for the Tech + Entrepreneurship Hub in Lahore. It handles member registration, secure sign-in, a member workspace, administrator member and service management, membership details, and private CNIC image verification.

## Features

- Public landing page with registration, sign-in, and role-aware workspace links.
- Member registration for name, email, mobile number, CNIC, and password.
- CNIC front and back capture using the device camera or an image upload.
- Private CNIC storage with administrator-only image access.
- Cookie-based sessions with hashed database tokens and hashed passwords.
- Member portal that shows only services enabled for the signed-in account.
- Member profile tab for personal, membership, and schedule details.
- Administrator user list with a detailed selected-member panel.
- Administrator editing of membership dates, term, access, hours, and daily schedule.
- Automatic membership end-date calculation for monthly, quarterly, half-yearly, and yearly terms.
- Administrator service catalog with image upload or URL, creation, editing, and deletion.
- Per-member service access switches.
- Responsive layout for desktop and mobile.

## Tech Stack

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS 4
- PostgreSQL with Prisma 7
- Zod for request validation
- Node `scrypt` for password hashing
- AWS S3-compatible storage or local private files for CNIC images

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A PostgreSQL database

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root. This example uses local private CNIC storage.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/vibex"

ADMIN_EMAIL="admin@vibex.local"
ADMIN_PASSWORD="use-a-password-with-at-least-8-characters"
ADMIN_FULL_NAME="Vibex Administrator"

CNIC_STORAGE_DRIVER="local"
CNIC_LOCAL_STORAGE_DIR="./.data/private-cnic"
```

For private S3-compatible storage, use these values instead.

```dotenv
CNIC_STORAGE_DRIVER="s3"
CNIC_S3_BUCKET="your-private-bucket"
CNIC_S3_REGION="auto"
CNIC_S3_ACCESS_KEY_ID="your-access-key"
CNIC_S3_SECRET_ACCESS_KEY="your-secret-key"

# Optional for an S3-compatible provider
CNIC_S3_ENDPOINT="https://your-storage-provider.example"
CNIC_S3_FORCE_PATH_STYLE="false"
```

Keep the S3 bucket private. CNIC images are retrieved through an authenticated administrator API. When using local storage in production, `CNIC_LOCAL_STORAGE_DIR` must point to persistent disk storage.

### 3. Prepare the database

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

The seed command creates or updates the administrator using `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME`.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## How It Works

### Member flow

1. Open `/register` and enter personal details with both sides of the CNIC.
2. The server validates the registration and stores the CNIC images privately.
3. Registration creates a member session and opens `/portal`.
4. The Services tab displays only services enabled by an administrator.
5. The Profile & Membership tab displays personal details and membership settings.

### Administrator flow

1. Sign in with the administrator account created by the seed command.
2. Open `/admin` and select a member from the Users tab.
3. Review registration details and private CNIC images.
4. Update membership and schedule information and save the member.
5. Enable or disable individual services for that member.
6. Use the Services tab to create, edit, or delete services in the catalog.

## Project Structure

```text
prisma/
  migrations/             PostgreSQL migration history
  schema.prisma           Users, sessions, services, and assignments
  seed.mts                Administrator account setup

src/app/
  page.tsx                Public landing page
  register/               Member registration
  login/                  Sign-in page
  portal/                 Member workspace
  admin/                  Administrator dashboard
  api/                    Authentication, admin, member, upload, and CNIC APIs

src/components/
  Navbar.tsx              Responsive navigation
  CnicImageField.tsx      Camera capture and image upload controls
  admin/                  Member and service management screens

src/lib/
  auth.ts                 Sessions and role-based access checks
  validation.ts           Zod request schemas
  document-storage.ts     Private local or S3 CNIC storage
  cnic-image.ts           CNIC image validation
  db.ts                   Prisma PostgreSQL client

src/types/
  portal.ts               Shared member and service types
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Check the project with ESLint |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Apply committed database migrations |
| `npm run db:seed` | Create or update the administrator account |

## Data and Access Model

- PostgreSQL stores users, sessions, services, and service assignments.
- Session tokens are kept in an `httpOnly` cookie. The database stores only their SHA-256 hashes.
- CNIC images use random private storage keys and stay outside the public uploads folder.
- CNIC image responses are available only to authenticated administrators and use `Cache-Control: private, no-store`.
- Service images are public files in `public/uploads` or valid image URLs.
- New registrations always receive the `USER` role.

## Troubleshooting

**Database connection error**

Check that PostgreSQL is running and that `DATABASE_URL` has the correct username, password, host, port, and database name. Run `npm run db:migrate` after changing databases.

**Prisma client not found**

Run `npm run db:generate` and restart the development server.

**CNIC images do not appear in the admin panel**

For local storage, confirm that `CNIC_LOCAL_STORAGE_DIR` exists and is writable. For S3, verify the bucket, region, endpoint, and credentials. Confirm that the signed-in account has the `ADMIN` role.

**Camera capture is unavailable**

Allow camera access in the browser. Camera access normally requires HTTPS outside localhost. The file upload option remains available.

**Registration upload is rejected**

Each prepared CNIC image must be 5MB or smaller and must be a JPEG, PNG, or WebP image. The complete registration upload must be 10MB or smaller. The registration screen accepts source images up to 20MB and prepares them as JPEG files before submission.

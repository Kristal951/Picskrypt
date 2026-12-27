# Picskrypt

Picskrypt is a modern photo-sharing and visual discovery
platform built with Next.js, TypeScript, MongoDB,
and Prisma ORM.

It is designed to provide a responsive and visually
engaging experience for discovering, sharing, saving,
and managing photos.

## Features

- Passwordless authentication with magic links
- Google authentication
- User onboarding
- Photo uploading and management
- Visual discovery feed
- Photo likes and saves
- Photo sharing
- Image downloading
- User profiles
- Responsive masonry layouts
- Rate limiting

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Zustand
- Lucide React
- React Masonry CSS

### Backend

- Next.js Route Handlers
- Node.js
- JWT
- bcryptjs

### Database

- MongoDB
- Prisma ORM 6

### Authentication

- JSON Web Token (JWT)
- Google Authentication
- bcryptjs

### Media Storage

- Cloudinary

### Email Services

- EmailJS
- Resend

### Rate Limiting

- Upstash Redis
- Upstash Ratelimit

### Security

- Password hashing
- JWT-based authentication
- API rate limiting
- Environment-based credential management

## Project Structure

```text
picskrypt/
├── app/
├── components/
├── hooks/
├── lib/
├── prisma/
├── public/
├── scripts/
├── store/
├── types/
├── .env.local
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── prisma.config.ts
├── proxy.ts
├── tsconfig.json
└── README.md
```

### Directory Responsibilities

| Directory     | Description                                          |
| ------------- | ---------------------------------------------------- |
| `app/`        | Application routes, layouts, pages and API endpoints |
| `components/` | Reusable UI components                               |
| `hooks/`      | Custom React hooks                                   |
| `lib/`        | Shared utilities and service configurations          |
| `prisma/`     | Database schema and Prisma configuration             |
| `public/`     | Static assets                                        |
| `scripts/`    | Project automation and utility scripts               |
| `store/`      | Global state management                              |
| `types/`      | TypeScript type definitions                          |


## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database
- Cloudinary account
- Upstash Redis database
- Google OAuth credentials
- Email service credentials

### Installation

Clone the repository:

```bash
git clone https://github.com/Kristal951/Picskrypt.git
```

Navigate into the project:

```bash
cd Picskrypt
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory.

Configure the required environment variables for
the database, authentication, media storage,
email services, and Redis.

### Database Setup

Generate the Prisma Client:

```bash
npx prisma generate
```

Synchronize the Prisma schema with the MongoDB database:

```bash
npx prisma db push
```

Optionally, open Prisma Studio to inspect the database:

```bash
npx prisma studio
```

### Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.


## Available Scripts

| Command               | Description                                     |
| --------------------- | ----------------------------------------------- |
| `npm run dev`         | Start development server                        |
| `npm run build`       | Generate Prisma Client and build for production |
| `npm run start`       | Start production server                         |
| `npm run lint`        | Run ESLint                                      |
| `npm run type-check`  | Check TypeScript types                          |
| `npm run postinstall` | Generate Prisma Client                          |

## Code Quality

Picskrypt uses ESLint and TypeScript to maintain
code quality and consistency.

Run linting:

```bash
npm run lint
```

Run type checking:

```bash
npm run type-check
```

## Production Build

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Screenshots

### Home Feed

![Home Feed](docs/screenshots/home.png)

### Authentication

![Authentication](docs/screenshots/authentication.png)

<!-- ### User Onboarding

![User Onboarding](docs/screenshots/onboarding.png) -->

### Photo Upload

![Photo Upload](docs/screenshots/upload.png)

### User Profile

![User Profile](docs/screenshots/profile.png)

## Author

**Kristal Dev**

Full-Stack Developer

- GitHub: https://github.com/kristal951
- Portfolio: https://kristaldev-portfolio.vercel.app

## License

All rights reserved.

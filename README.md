# 🎨 Portfolio Bruno - Next.js

A modern, responsive portfolio website built with Next.js, TypeScript, and Tailwind CSS. Features a contact form with email integration, dynamic GitHub projects showcase, and robust security measures.

## ✨ Features

- **Responsive Design** - Fully responsive layout that works on all devices
- **Dynamic Projects** - Automatically fetches and displays GitHub repositories
- **Two Languages** - Portuguese and English, with localized SEO metadata
- **Contact Form** - Integrated email functionality using Resend API
- **Type Safety** - Built with TypeScript for better code quality
- **Security First** - Comprehensive security headers and input validation
- **Tested** - Jest and React Testing Library for component testing
- **Animations** - Smooth scroll animations using Intersection Observer

## 🚀 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) - React framework with SSR and SSG
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + CSS Modules
- **Email**: [Resend](https://resend.com/) - Transactional email API
- **Forms**: [React Hook Form](https://react-hook-form.com/) - Form validation
- **Testing**: [Jest](https://jestjs.io/) + [React Testing Library](https://testing-library.com/react)
- **Icons**: [Font Awesome](https://fontawesome.com/)
- **Validation**: [Validator.js](https://github.com/validatorjs/validator.js)

## 📁 Project Structure

```
portfolio-bruno-nextjs/
├── .github/workflows/ci.yml     # Lint, tests and build on every push/PR
├── __tests__/                   # Jest tests
├── public/                      # favicon, robots.txt, sitemap.xml
├── src/
│   ├── components/              # Page sections, Seo and LanguageSwitcher
│   ├── hooks/useTranslation.ts  # Texts for the current locale
│   ├── lib/
│   │   ├── contact-email.ts     # HTML/text body of the contact email
│   │   ├── contact-limits.ts    # Limits shared by the form and the API
│   │   ├── github.ts            # GitHub repositories
│   │   └── site.ts              # Site URL and name
│   ├── locales/                 # pt-br.json and en.json
│   ├── pages/                   # Public routes only: / and /api/send
│   ├── styles/                  # Global styles and CSS modules
│   └── proxy.ts                 # Rate limit for /api/send
├── .env.example                 # Environment variables template
├── eslint.config.mjs
└── next.config.js               # i18n and security headers
```

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local` and fill it in:

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Resend API key, required to send emails |
| `EMAIL_FROM` | Sender, on a domain verified in Resend |
| `CONTACT_EMAIL` | Inbox that receives the messages |

## 🌍 Languages

Portuguese (default, `/`) and English (`/en`). Edit the texts in `src/locales`; a test fails if the two files have different keys.

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality |
| `npm test` | Run Jest tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate test coverage report |
| `npm run test:ci` | Run tests in CI environment |

## 🔒 Security Features

This project implements several security best practices:

- **Content Security Policy (CSP)** - Prevents XSS and data injection attacks
- **X-Frame-Options** - Protects against clickjacking
- **X-Content-Type-Options** - Prevents MIME sniffing
- **Referrer-Policy** - Controls referrer information
- **Permissions-Policy** - Restricts browser features (camera, microphone, geolocation)
- **Input Validation** - Server-side validation for all form inputs
- **Output Escaping** - User content is escaped by React and in the contact email
- **Rate Limiting** - 5 emails per hour per IP, counted in memory per server instance. For a global limit on Vercel, add a rate limit rule for `/api/send` in the Vercel Firewall

Security headers are configured in [next.config.js](next.config.js).

## 📧 Contact Form

The contact form uses the Resend API to send emails. Key features:

- Same limits on the form and on the API
- Errors shown next to each field, in the current language
- The API returns error codes (`apiErrors` in the locale files) that the site translates
- Replies go straight to the visitor (`replyTo`)

### Form Validation Rules

- **Name**: 2-100 characters, no special control characters
- **Email**: Valid email format, max 254 characters
- **Message**: 10-5000 characters

## 🎯 Projects Section

Public repositories are fetched from GitHub on the server and revalidated every hour, sorted by most recent push. Forks and the profile repository are ignored.

If GitHub fails during the build, the browser fetches the list instead. If it fails during revalidation, the last valid page stays online.

## 🧪 Testing

The project includes comprehensive tests for critical components:

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

See [TESTING.md](TESTING.md) for what is covered.

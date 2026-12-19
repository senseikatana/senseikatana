import { defineConfig } from '@neon/config/v1';

export default defineConfig({
  auth: true,
  buckets: {
    'project-covers': { access: 'public_read' },
    'resume-files': {},
  },
  functions: {
    api: {
      name: 'Portfolio API',
      source: 'backend/index.ts',
      env: {
        SITE_ORIGINS: { value: process.env.SITE_ORIGINS, required: false },
        CONTACT_NOTIFICATION_EMAIL: {
          value: process.env.CONTACT_NOTIFICATION_EMAIL,
          required: false,
        },
        CONTACT_INBOX_URL: { value: process.env.CONTACT_INBOX_URL, required: false },
        RESEND_API_KEY: { value: process.env.RESEND_API_KEY, required: false },
        RESEND_FROM_EMAIL: { value: process.env.RESEND_FROM_EMAIL, required: false },
      },
    },
  },
  branch: () => ({
    functions: {
      api: { runtime: 'nodejs24' },
    },
  }),
});

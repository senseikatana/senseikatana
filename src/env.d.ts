/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_CONTACT_ENDPOINT?: string;
  readonly PUBLIC_CONTACT_EMAIL?: string;
  readonly NODE_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

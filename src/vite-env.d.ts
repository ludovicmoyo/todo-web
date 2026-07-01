/// <reference types="vite/client" />

/**
 * Typage des variables d'environnement exposées à l'application.
 * Évite tout `any` lors de l'accès à `import.meta.env.VITE_API_URL`.
 */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

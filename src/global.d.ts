interface Window {
  google: any;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID: string;
}

declare module '*?url' {
  const content: string;
  export default content;
}

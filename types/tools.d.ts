// Types for the tests: what they reach in the page, and what they add to Playwright's page.
declare global {
  interface Window {
    /** the app's internals, exposed only in the test copy of the page (see tests/lib.ts) */
    __t: any;
    /** Fuse.js, the search library */
    Fuse?: any;
  }
  /** three.js, loaded in the page */
  const THREE: any;
}
declare module 'playwright-core' {
  interface Page {
    /** page errors and console errors collected while a test runs */
    errs: string[];
  }
}
export {};

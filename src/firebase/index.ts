
'use client';

// This file is now a simple barrel file for exporting common hooks and types.
// The initialization logic has been moved to non-blocking-updates.ts to avoid
// import conflicts with standalone pages like the public booking page.

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './errors';
export * from './error-emitter';
export * from './non-blocking-updates'; // Export initializeFirebase from its new location


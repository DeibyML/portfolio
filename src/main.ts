import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

import { PROFILE } from './app/data/profile';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));

// Hello to whoever opens DevTools.
console.log(
  "%c ___  __  __\n|   \\|  \\/  |\n| |) | |\\/| |\n|___/|_|  |_|\n\n%cHi, fellow developer 👋 Curious how this was built? Let's talk: " +
    PROFILE.email +
    '\nTip: press ⌘K / Ctrl+K',
  'color:#d98a57;font-family:monospace;font-weight:bold',
  'color:inherit;font-family:monospace',
);

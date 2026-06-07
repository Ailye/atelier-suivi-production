import { LOCALE_ID } from '@angular/core';
import { appConfig } from './app.config';

describe('appConfig', () => {
  it('declares the application-wide providers', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });

  it('forces the French locale', () => {
    const localeProvider = appConfig.providers.find(
      (p) => typeof p === 'object' && 'provide' in p && p.provide === LOCALE_ID
    );
    expect(localeProvider).toEqual({ provide: LOCALE_ID, useValue: 'fr-FR' });
  });
});

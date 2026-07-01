import { describe, expect, it } from 'vitest';

import { zhTranslations } from '../components/LanguageContext';
import { ONBOARDING_I18N_KEYS } from './onboardingI18nKeys';

describe('onboarding i18n keys', () => {
  it('maps every onboarding key to a non-empty zh translation', () => {
    const missing = ONBOARDING_I18N_KEYS.filter((key) => {
      const value = zhTranslations[key];
      return typeof value !== 'string' || value.trim().length === 0;
    });
    expect(missing, `missing zh translations: ${missing.join(', ')}`).toEqual([]);
  });
});

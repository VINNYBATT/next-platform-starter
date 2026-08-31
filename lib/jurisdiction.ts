/**
 * Jurisdiction configuration layer (MASTER PROMPT §41).
 *
 * The product cannot assume it may legally operate identically everywhere.
 * Each jurisdiction entry controls which features are available and what
 * responsible-gambling requirements apply. This is a static seed for the
 * MVP; in production this should be backed by a `jurisdictions` table
 * (kept versioned, since legal status changes) rather than compiled code.
 */

export type LegalStatus = 'REGULATED' | 'UNREGULATED_TOLERATED' | 'RESTRICTED' | 'PROHIBITED';

export interface JurisdictionConfig {
  country: string; // ISO 3166-1 alpha-2
  region?: string;
  legalStatus: LegalStatus;
  ageRequirement: number;
  availableFeatures: {
    casinoIntelligence: boolean;
    playPlanner: boolean;
    sessionSimulator: boolean;
    sportsModule: boolean;
    liveIntelligence: boolean;
  };
  responsibleGamblingRequirements: {
    mandatoryDisclaimer: boolean;
    selfExclusionSupportUrl?: string;
    depositLimitPromptRequired: boolean;
  };
}

export const JURISDICTIONS: Record<string, JurisdictionConfig> = {
  BR: {
    country: 'BR',
    legalStatus: 'REGULATED',
    ageRequirement: 18,
    availableFeatures: {
      casinoIntelligence: true,
      playPlanner: true,
      sessionSimulator: true,
      sportsModule: false,
      liveIntelligence: true,
    },
    responsibleGamblingRequirements: {
      mandatoryDisclaimer: true,
      selfExclusionSupportUrl: 'https://www.gov.br/coaf/jogos-online',
      depositLimitPromptRequired: true,
    },
  },
  US: {
    country: 'US',
    legalStatus: 'RESTRICTED',
    ageRequirement: 21,
    availableFeatures: {
      casinoIntelligence: true,
      playPlanner: false,
      sessionSimulator: true,
      sportsModule: false,
      liveIntelligence: false,
    },
    responsibleGamblingRequirements: {
      mandatoryDisclaimer: true,
      selfExclusionSupportUrl: 'https://www.ncpgambling.org/',
      depositLimitPromptRequired: true,
    },
  },
  GB: {
    country: 'GB',
    legalStatus: 'REGULATED',
    ageRequirement: 18,
    availableFeatures: {
      casinoIntelligence: true,
      playPlanner: true,
      sessionSimulator: true,
      sportsModule: false,
      liveIntelligence: true,
    },
    responsibleGamblingRequirements: {
      mandatoryDisclaimer: true,
      selfExclusionSupportUrl: 'https://www.begambleaware.org/',
      depositLimitPromptRequired: true,
    },
  },
};

export function getJurisdiction(country: string): JurisdictionConfig {
  return (
    JURISDICTIONS[country.toUpperCase()] ?? {
      country: country.toUpperCase(),
      legalStatus: 'UNREGULATED_TOLERATED',
      ageRequirement: 18,
      availableFeatures: {
        casinoIntelligence: true,
        playPlanner: false,
        sessionSimulator: true,
        sportsModule: false,
        liveIntelligence: false,
      },
      responsibleGamblingRequirements: {
        mandatoryDisclaimer: true,
        depositLimitPromptRequired: true,
      },
    }
  );
}

export function isFeatureEnabled(
  country: string,
  feature: keyof JurisdictionConfig['availableFeatures'],
): boolean {
  return getJurisdiction(country).availableFeatures[feature];
}

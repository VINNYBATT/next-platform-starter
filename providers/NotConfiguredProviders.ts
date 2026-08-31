/**
 * Honest "nothing is connected" implementations. Used whenever an
 * environment has not configured a licensed sports/public data source —
 * the app must show "DATA SOURCE NOT CONFIGURED" / "INTEGRATION NOT
 * AVAILABLE" rather than fabricate coverage (MASTER PROMPT §16, §45).
 */
import { NOT_SUPPORTED, type PublicDataProvider, type SportsDataProvider } from './types';

export class NotConfiguredSportsProvider implements SportsDataProvider {
  readonly key = 'not_configured';

  async health() {
    return {
      providerKey: this.key,
      status: 'NOT_CONFIGURED' as const,
      lastSync: null,
      detail: 'No licensed sports odds provider is connected in this environment.',
    };
  }

  async getOddsMarkets() {
    return NOT_SUPPORTED;
  }
}

export class NotConfiguredPublicDataProvider implements PublicDataProvider {
  readonly key = 'not_configured';

  async health() {
    return {
      providerKey: this.key,
      status: 'NOT_CONFIGURED' as const,
      lastSync: null,
      detail: 'No public data source is connected in this environment.',
    };
  }

  async getPublicRecord() {
    return NOT_SUPPORTED;
  }
}

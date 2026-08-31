/**
 * Provider registry / factory. This is the ONLY place that reads
 * CASINO_DATA_PROVIDER / SPORTS_DATA_PROVIDER / PUBLIC_DATA_PROVIDER env
 * vars and decides which concrete adapter to hand out — everything else in
 * the app depends on the interfaces in ./types.
 */
import { DevCasinoProvider } from './dev/DevCasinoProvider';
import { NotConfiguredPublicDataProvider, NotConfiguredSportsProvider } from './NotConfiguredProviders';
import type { CasinoDataProvider, PublicDataProvider, SportsDataProvider } from './types';

export function getCasinoDataProvider(): CasinoDataProvider {
  const key = process.env.CASINO_DATA_PROVIDER ?? 'dev';
  switch (key) {
    case 'dev':
      return new DevCasinoProvider();
    default:
      // A real licensed adapter would be registered here. Until then, fall
      // back to the dev provider so the UI still functions, but this is
      // the seam where `ExampleLicensedCasinoProvider` would plug in.
      return new DevCasinoProvider();
  }
}

export function getSportsDataProvider(): SportsDataProvider {
  return new NotConfiguredSportsProvider();
}

export function getPublicDataProvider(): PublicDataProvider {
  return new NotConfiguredPublicDataProvider();
}

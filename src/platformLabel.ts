import {translate} from '@docusaurus/Translate';
import type {Platform} from './platforms';

export function platformLabel(platform: Platform): string {
  return {
    ios: translate({id: 'platform.ios', message: 'iPhone／iPad'}),
    mac: translate({id: 'platform.mac', message: 'Mac'}),
    android: translate({id: 'platform.android', message: 'Android'}),
    fdroid: translate({id: 'platform.fdroid', message: 'Android（F-Droid）'}),
  }[platform];
}

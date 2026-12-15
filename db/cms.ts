import 'server-only';
import { database } from './gallery';
import { cmsStore } from '../lib/cms-store';
export function cms() {
  return cmsStore(database());
}

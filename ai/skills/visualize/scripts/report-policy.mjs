import { lstatSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const root = join(homedir(), '.local/share/n-ide/reports');

function hasPrivateConfig(config) {
  // GUI agents and launchd may not inherit Fish's exported universal variables.
  try {
    const variables = readFileSync(join(config, 'fish/fish_variables'), 'utf8');
    return /^SETUVAR\s+(?:--[\w-]+\s+)*IDE_PRIVATE:/m.test(variables);
  } catch (error) {
    return error.code !== 'ENOENT';
  }
}

export function mobileEnabled() {
  if ('IDE_PRIVATE' in process.env) return false;
  try {
    const flag = join(root, 'mobile-enabled');
    if (!lstatSync(flag).isFile() || readFileSync(flag, 'utf8').trim() !== 'personal') return false;
    // Earlier installations may still rely on the original marker.
    for (const marker of ['local-only', 'work-profile']) {
      if (lstatSync(join(root, marker), { throwIfNoEntry: false })) return false;
    }
    const config = join(homedir(), '.config');
    return (
      !hasPrivateConfig(config) && !(process.env.XDG_CONFIG_HOME && hasPrivateConfig(process.env.XDG_CONFIG_HOME))
    );
  } catch {
    return false;
  }
}

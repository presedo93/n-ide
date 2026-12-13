import { lstatSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const root = join(homedir(), '.local/share/n-ide/reports');

function hasWorkProfile(config) {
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
    try {
      lstatSync(join(root, 'work-profile'));
      return false;
    } catch (error) {
      if (error.code !== 'ENOENT') return false;
    }
    const config = join(homedir(), '.config');
    return (
      !hasWorkProfile(config) && !(process.env.XDG_CONFIG_HOME && hasWorkProfile(process.env.XDG_CONFIG_HOME))
    );
  } catch {
    return false;
  }
}

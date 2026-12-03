// ORRERY verbs/help.js
import { REGISTRY } from './index.js';
export default {
  name: 'help', usage: 'help', help: 'list every verb',
  run() {
    const lines = [];
    for (const v of REGISTRY.values()) lines.push(v.name.padEnd(8) + v.usage.padEnd(18) + v.help);
    return 'verbs:\n' + lines.join('\n');
  }
};

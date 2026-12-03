// ORRERY verbs/deploy.js - real reachability check of a deployed URL.
// Browser policy keeps cross-origin response bodies opaque (no-cors),
// so the check reports "answered" vs "unreachable", never fake details.
export default {
  name: 'deploy', usage: 'deploy <url>', help: 'check whether a deployed URL answers',
  run(args, ctx) {
    let url = (args[0] || '').trim();
    if (!url) return 'usage: deploy <url>';
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    if (!ctx.caps.netAllowed(ctx.token, url)) return 'blocked: only http(s) targets';
    ctx.journal.append('count', { key: 'deploys' });
    ctx.journal.append('log', { text: 'deploy check started: ' + url });
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 8000);
    fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal })
      .then(() => {
        clearTimeout(to);
        ctx.journal.append('out', { text: 'DEPLOY: ' + url + ' answered (body opaque by browser policy, host is reachable)' });
      })
      .catch(() => {
        clearTimeout(to);
        ctx.journal.append('out', { text: 'DEPLOY: ' + url + ' unreachable, blocked or timed out' });
      });
    return 'checking ' + url + ', result lands in the log';
  }
};

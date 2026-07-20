import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getCACertificates } from 'node:tls';

const commandArgs = process.argv.slice(2);

if (!commandArgs.length) {
  process.stderr.write('Usage: node scripts/with-system-ca.mjs <node arguments>\n');
  process.exit(1);
}

const systemCertificates = getCACertificates('system');

if (!systemCertificates.length) {
  process.stderr.write('No operating-system CA certificates were available.\n');
  process.exit(1);
}

const certificateDirectory = mkdtempSync(join(tmpdir(), 'merge-request-ca-'));
const certificatePath = join(certificateDirectory, 'system-ca.pem');
writeFileSync(certificatePath, `${systemCertificates.join('\n')}\n`, { encoding: 'utf8', mode: 0o600 });

const child = spawn(process.execPath, commandArgs, {
  stdio: 'inherit',
  env: { ...process.env, NODE_EXTRA_CA_CERTS: certificatePath }
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('error', (error) => {
  process.stderr.write(`Failed to launch Node with system certificates: ${error.message}\n`);
});

child.on('exit', (code) => {
  rmSync(certificateDirectory, { recursive: true, force: true });
  process.exitCode = code ?? 1;
});

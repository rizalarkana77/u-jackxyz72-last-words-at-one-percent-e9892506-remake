import * as fs from 'node:fs';
import * as path from 'node:path';

// Last Words at One Percent (remake) — the dying battery held on at 1% for a
// full hour, then chose the worst possible second to die: right before the OTP.
const LINE = "I lasted an hour at 1% just to die right before your OTP arrived. You're welcome.";

const validators: Record<string, (s: string) => boolean> = {
  lengthWithinLimit: (s) => s.length >= 1 && s.length <= 200,
  asciiOnly: (s) => Buffer.byteLength(s, 'utf8') === s.length,
  singleLineOnly: (s) => !s.includes('\n') && !s.includes('\r'),
  notBlank: (s) => s.trim().length > 0,
  noEdgeWhitespace: (s) => s === s.trim(),
  dyingBatterySubject: (s) => s.includes('1%') && /die/.test(s) && /OTP/.test(s),
};

function runValidators(line: string): void {
  const failures: string[] = [];
  for (const [name, fn] of Object.entries(validators)) {
    if (fn(line)) {
      console.log(`PASS: ${name}`);
    } else {
      failures.push(name);
      console.error(`FAIL: ${name}`);
    }
  }
  if (failures.length > 0) {
    process.exit(1);
  }
}

function emit(line: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const outPath = path.join(outDir, 'entry.txt');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, line, 'utf8');

  const written = fs.readFileSync(outPath);
  const expected = Buffer.from(line, 'utf8');
  if (!written.equals(expected)) {
    console.error('FAIL: byte read-back mismatch');
    process.exit(1);
  }
  console.log('PASS: byte read-back equals entry');
  if (written.length === 0 || written[written.length - 1] === 0x0a) {
    console.error('FAIL: trailing newline present');
    process.exit(1);
  }
  console.log('PASS: no trailing newline');
  console.log(`Wrote ${outPath}: ${line.length} chars, ${written.length} bytes`);
}

runValidators(LINE);
emit(LINE);

/* npm run validate: checks every content file. Runs automatically before each build. */
import { validateContent } from '../lib/validate';

const { problems, summary } = validateContent();
console.log('MedWise Bug & Drug content check');
for (const [k, v] of Object.entries(summary)) console.log(`  ${k.padEnd(16)} ${v}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s) found:`);
  problems.forEach((p) => console.error(`  • ${p}`));
  process.exit(1);
}
console.log('\nAll content files are valid.');

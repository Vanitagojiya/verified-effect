import { runScenario, scenarios } from './scenarios.js';

const results = scenarios.map(runScenario);

console.table(
  results.map(({ name, receipt, verdict }) => ({
    Scenario: name,
    'Tool said': receipt.ok ? 'ok' : receipt.error,
    'Really happened?': verdict,
  })),
);

for (const { name, reason } of results) {
  console.log(`- ${name}: ${reason}`);
}

const misleading = results.filter(
  ({ receipt, verdict }) =>
    (receipt.ok && verdict === 'MISMATCH') || (!receipt.ok && verdict === 'MATCH'),
);
console.log(`\nThe tool's own message was wrong in ${misleading.length} of ${results.length} scenarios.`);

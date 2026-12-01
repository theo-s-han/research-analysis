import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { calculateDeveloperMeasurements, validateAgentSnapshot, validateModelSnapshot, validateCursorSnapshot, validateModelOfferings } from './llm-developer-data.mjs';

const measured = {
  id: 'test:one', model: 'GPT-6.1 Sol', effort: 'High', harness: 'Codex test',
  workload: 'same repository/tasks', testSuite: 'feature + existing tests',
  measuredAt: '2026-10-07', source: 'https://example.com/measurement',
  totalTasks: 10, completedTasks: 8, unassistedCompletedTasks: 6,
  regressionFreeCompletedTasks: 7, totalCostUsd: 16
};
test('rates use all assigned tasks; cost includes failures and retries', () => {
  const result = calculateDeveloperMeasurements(measured);
  assert.equal(result.unassistedRate, 60);
  assert.equal(result.regressionFreeRate, 70);
  assert.equal(result.costPerSuccess, 2);
});
test('no assigned/completed tasks is unknown, not a fabricated zero', () => {
  const result = calculateDeveloperMeasurements({...measured, totalTasks: 0, completedTasks: 0, unassistedCompletedTasks: 0, regressionFreeCompletedTasks: 0});
  assert.equal(result.unassistedRate, null);
  assert.equal(result.regressionFreeRate, null);
  assert.equal(result.costPerSuccess, null);
  assert.equal(calculateDeveloperMeasurements({...measured, totalCostUsd: 0}).costPerSuccess, 0);
});
test('reject missing provenance and inconsistent counts/costs', () => {
  for (const patch of [{source: ''}, {workload: ''}, {testSuite: ''}, {totalTasks: 1}, {completedTasks: 11}, {unassistedCompletedTasks: 9}, {regressionFreeCompletedTasks: 9}, {totalCostUsd: -1}, {totalTasks: 1.5}]) {
    assert.throws(() => calculateDeveloperMeasurements({...measured, ...patch}));
  }
});
test('checked-in agent values retain their suite, units, source IDs and component average', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-agent-benchmarks.json', import.meta.url), 'utf8'));
  validateAgentSnapshot(input);
  assert.equal(input.records.filter(row => row.model === 'GPT-6.1 Sol').length, 5);
  assert.equal(input.records.filter(row => row.model === 'Claude Sonnet 5.5').length, 5);
  assert.throws(() => validateAgentSnapshot({...input, suite: 'Coding Agent Index v1.3'}));
  assert.throws(() => validateAgentSnapshot({...input, records: [input.records[0], input.records[0]]}));
  assert.throws(() => validateAgentSnapshot({...input, records: [{...input.records[0], costUsd: null}]}));
  assert.throws(() => validateAgentSnapshot({...input, records: [{...input.records[0], index: 99}]}));
  assert.equal(input.records.length, 33);
  assert.throws(() => validateAgentSnapshot({...input, records: [{...input.records[0], turns: null}]}));
  assert.throws(() => validateAgentSnapshot({...input, records: [{...input.records[0], harnessVersions: {}}]}));
});
test('model snapshot distinguishes measured values, missing values and estimated Index', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-model-benchmarks.json', import.meta.url), 'utf8'));
  validateModelSnapshot(input);
  assert.equal(input.records.length, 291);
  assert.equal(input.records.filter(row => row.model === 'GPT-6.1 Sol').length, 5);
  assert.equal(input.records.filter(row => row.model === 'Claude Sonnet 5.5').length, 5);
  assert(input.records.some(row => row.estimated && row.lcr != null));
  assert(input.records.some(row => row.cost == null));
  const row = input.records[0];
  assert.throws(() => validateModelSnapshot({...input, suite: 'AA Intelligence Index v3'}));
  assert.throws(() => validateModelSnapshot({...input, records: [row, row]}));
  for (const patch of [{source:'https://example.com'}, {estimated:null}, {terminal:101}, {lcr:-1}, {briefcase:NaN}, {cost:-1}, {index:101}, {release:'2026-99'}]) {
    assert.throws(() => validateModelSnapshot({...input, records:[{...row,...patch}]}));
  }
  validateModelSnapshot({...input, records:[{...row, cost:0, terminal:0, index:null, lcr:null}]});
  assert.equal(input.records.filter(row => row.model === 'Muse Wonder' || row.model === 'Muse Wonder Full').length, 2);
  assert(input.records.filter(row => row.model.startsWith('Muse Wonder')).every(row => row.verifiedAt === '2026-10-13' && row.isOpenWeights === false));
  assert.throws(() => validateModelSnapshot({...input, records:[{...row, verifiedAt:'unknown'}]}));
});

test('Terra 6.1 retains all six AA settings and independently collected vision scores', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-model-benchmarks.json', import.meta.url), 'utf8'));
  const rows=input.records.filter(row=>row.model==='GPT-6.1 Terra');
  assert.equal(rows.length,6);
  assert.deepEqual(new Set(rows.map(row=>row.effort.toLowerCase())),new Set(['max','xhigh','high','medium','low','non-reasoning']));
  assert(rows.every(row=>row.verifiedAt==='2026-10-27' && row.mmmuPro>0 && !row.estimated));
  for(const value of [-1,1.1,NaN]) assert.throws(()=>validateModelSnapshot({...input,records:[{...rows[0],mmmuPro:value}]}));
  const availability=JSON.parse(await fs.readFile(new URL('../content/llm-model-availability.json',import.meta.url),'utf8'));
  assert.equal(availability.models.find(row=>row.id==='gpt-6.1-terra').verifiedAt,'2026-10-27');
  assert.equal(availability.verifiedAt,'2026-10-07');
});

test('Coding Agent v2 uses FrontierCode, never relabels it as DeepSWE v1.5', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-agent-benchmarks-v2.json', import.meta.url), 'utf8'));
  validateAgentSnapshot(input);
  assert.equal(input.records.length,7);
  assert.equal(input.records.filter(row=>row.model==='GPT-6.1 Terra').length,6);
  assert.equal(input.records.filter(row=>row.model==='GPT-6.1 Sol').length,1);
  const row=input.records[0];
  assert.throws(()=>validateAgentSnapshot({...input,suite:'Coding Agent Index v1.5'}));
  assert.throws(()=>validateAgentSnapshot({...input,records:[{...row,deepSWE:row.frontierCode}]}));
  assert.throws(()=>validateAgentSnapshot({...input,records:[{...row,frontierCode:null}]}));
  assert.throws(()=>validateAgentSnapshot({...input,records:[{...row,index:99}]}));
  const versions={...row.harnessVersions}; delete versions['frontiercode-v1.1-main'];
  assert.throws(()=>validateAgentSnapshot({...input,records:[{...row,harnessVersions:versions}]}));
  const historical = JSON.parse(await fs.readFile(new URL('../content/llm-agent-benchmarks.json', import.meta.url),'utf8'));
  assert.equal(historical.records.length,33); assert.equal(historical.suite,'Coding Agent Index v1.5');
});
test('subscription-only agent cost stays absent, not zero or an assumed API price', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-agent-benchmarks.json', import.meta.url), 'utf8'));
  const full = input.records.find(row => row.model === 'Muse Wonder Full');
  assert.equal(full.costUsd, null); assert.equal(full.costStatus, 'not-token-priced');
  assert.equal(full.verifiedAt, '2026-10-13'); validateAgentSnapshot({...input, records:[full]});
  for (const patch of [{costStatus:undefined}, {costStatus:'unknown'}, {costUsd:0}, {costUsd:1}, {verifiedAt:'unknown'}]) {
    assert.throws(() => validateAgentSnapshot({...input, records:[{...full,...patch}]}));
  }
});
test('Meta native access is separate from Codex/Claude availability and open weights', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-model-offerings.json', import.meta.url), 'utf8'));
  validateModelOfferings(input); assert.equal(input.records.length, 2);
  assert.equal(input.records.find(row => row.name === 'Muse Wonder Full').access, '구독 전용');
  const row=input.records[0];
  for (const patch of [{tool:'codex'}, {isOpenWeights:true}, {sources:['https://example.com']}, {access:'오픈웨이트'}]) {
    assert.throws(() => validateModelOfferings({...input, records:[{...row,...patch}]}));
  }
  assert.throws(() => validateModelOfferings({...input, records:[row,row]}));
});
test('Fable 5.2 keeps five v5.0.1 settings separate from legacy AA and matches Cursor by effort', async () => {
  const legacy = JSON.parse(await fs.readFile(new URL('../content/llm-model-benchmarks.json', import.meta.url), 'utf8'));
  const latest = JSON.parse(await fs.readFile(new URL('../content/llm-model-benchmarks-v5.json', import.meta.url), 'utf8'));
  const cursor = JSON.parse(await fs.readFile(new URL('../content/llm-cursor-benchmarks.json', import.meta.url), 'utf8'));
  const model = 'Claude Fable 5.2';
  assert(!legacy.records.some(row => row.model === model));
  validateModelSnapshot(latest);
  const rows = latest.records.filter(row => row.model === model);
  assert.deepEqual(rows.map(row => row.effort).sort(), ['high','low','max','medium','xhigh']);
  for (const row of rows) {
    const match = cursor.records.find(item => item.model === model && item.effort.toLowerCase() === row.effort);
    assert.equal(match?.verifiedAt, row.verifiedAt);
    assert(row.name.includes('Default Fallback') && row.index > 0 && row.cost > 0 && row.frontierCode20 > 0);
  }
  assert.throws(() => validateModelSnapshot({...latest, records:[{...rows[0], version:'v4.3.2'}]}));
});

test('GPT-6.2 keeps both model families, first-party access and separate v2.1 agent components', async () => {
  const read = async name => JSON.parse(await fs.readFile(new URL('../content/'+name, import.meta.url), 'utf8'));
  const models = await read('llm-model-benchmarks-v5.json');
  const agents = await read('llm-agent-benchmarks-v2-1.json');
  const availability = await read('llm-model-availability.json');
  validateModelSnapshot(models);
  validateAgentSnapshot(agents);
  for (const name of ['GPT-6.2 Sol','GPT-6.2 Astra']) {
    const rows = models.records.filter(row => row.model === name);
    assert.deepEqual(rows.map(row => row.effort).sort(), ['high','low','max','medium','xhigh']);
    assert(availability.models.some(model => model.name === name && model.tool === 'codex' && model.guide === 'GPT_6_2_Astra_Sol_Model_Guide.html'));
    const native = agents.records.filter(row => row.model === name);
    assert.equal(native.length, 5);
    assert(native.every(row => row.verifiedAt === '2026-11-19' && row.harness === 'Codex' && row.harnessVersions['frontiercode-v2.0']));
  }
  assert.throws(() => validateAgentSnapshot({...agents, suite:'Coding Agent Index v2.0'}));
  assert.throws(() => validateAgentSnapshot({...agents, benchmarkVersions:{...agents.benchmarkVersions, terminalBench:'4.0'}}));
  assert.throws(() => validateAgentSnapshot({...agents, records:[{...agents.records[0], index:99}]}));
});

test('AA v5.0.2 requires Terminal 4.1 and cannot reuse v5.0.1 rows', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-model-benchmarks-v5-0-2.json', import.meta.url), 'utf8'));
  validateModelSnapshot(input);
  assert(input.records.some(row => row.model === 'Gemini 4 Neon' && row.index > 0));
  const full = input.records.find(row => row.model === 'Muse Wonder Full');
  assert.equal(full.cost, null);
  assert.throws(() => validateModelSnapshot({...input, benchmarkVersions:{...input.benchmarkVersions, terminal:'4.0'}}));
  assert.throws(() => validateModelSnapshot({...input, records:[{...input.records[0], version:'v5.0.1'}]}));
});

test('Cursor values keep their own evaluation/version and source label', async () => {
  const input = JSON.parse(await fs.readFile(new URL('../content/llm-cursor-benchmarks.json', import.meta.url), 'utf8'));
  validateCursorSnapshot(input);
  assert.equal(input.records.filter(row => row.model !== 'Claude Fable 5.2').length, 63);
  assert.equal(input.records.find(row => row.model === 'Claude Sonnet 5.5' && row.effort === 'Max').score, 55.5);
  assert(!input.records.some(row => row.model === 'GPT-6.1 Sol'));
  assert.throws(() => validateCursorSnapshot({...input, suite:'CursorBench 3.2'}));
  assert.throws(() => validateCursorSnapshot({...input, records:[input.records[0],input.records[0]]}));
  for (const patch of [{score:101}, {costUsd:null}, {tokens:1.5}, {steps:-1}]) {
    assert.throws(() => validateCursorSnapshot({...input, records:[{...input.records[0],...patch}]}));
  }
});

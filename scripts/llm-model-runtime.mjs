// Runs before the comparison filters and charts. Existing 27 cell indexes stay stable.
export function installModelResearch(data) {
  const table = document.getElementById('tbl');
  const body = table.tBodies[0];
  const header = table.tHead.rows[0];
  const toolNames = { codex: 'Codex', 'claude-code': 'Claude Code', 'muse-code': 'Muse Code' };
  const originalRows = [...body.rows];
  const modelMetricsStart = 28;
  const conditionColumn = 37;
  const metricDefinitions = [
    ['AA Intelligence v4 ↑', 'number', 'Artificial Analysis Intelligence Index v4.3.2 및 이전 조사 기록. 높을수록 좋음. v5.0.1과 직접 비교하지 않으며 AA 추정 Index는 제외.'],
    ['AA-Briefcase ↑', 'number', 'AA-Briefcase v1.1 지식 노동·업무 문제 해결의 Elo 점수. 높을수록 좋음. 같은 평가판·모델·추론·fallback 조건끼리 비교.'],
    ['Automation ↑', 'percent', 'AutomationBench-AA: SaaS REST API 업무 자동화의 목표 달성 점수(%). 안전 조건 위반은 0점이며 부분 달성이 반영될 수 있음. 코딩 작업의 무개입 완료율과 다름.'],
    ['AA Terminal 4.0 ↑', 'percent', 'AA 모델 평가 환경의 Terminal-Bench 4.0 성공률(%). 높을수록 좋음. 별도 코딩 에이전트 평가와 혼합 금지.'],
    ['SciCode ↑', 'percent', 'Python 과학·수치 계산 문제의 코딩 평가(%). 높을수록 좋음. 일반 저장소 개발 성능 전체를 대표하지 않음. AA가 현재 평가를 재검토(Under review) 중이며 공개값을 원문 그대로 기록.'],
    ['AA Cost / task v4 ↓', 'money', 'AA v4 및 이전 모델 평가의 작업당 USD 비용. 낮을수록 저렴. v5.0.1·Codex·Claude Code·Cursor 비용과 직접 비교하지 않음.'],
    ['CursorBench 4.0 ↑', 'percent', 'Cursor 환경의 코딩 작업 평가(%). 높을수록 좋음. AA 모델·네이티브 에이전트 평가와 다른 실행 환경.'],
    ['Cursor Cost ↓', 'money', 'CursorBench 평가의 작업당 USD 비용. 낮을수록 저렴. AA Cost/task와 직접 비교 불가.'],
    ['AA-LCR ↑', 'percent', 'AA-LCR v1.1: 약 10만 토큰 규모의 여러 장문 문서를 읽고 답하는 추론 평가(%). 코드 저장소 전용 평가가 아님. Context 최대 수용량과 구분.']
  ];
  const addHeader = (name, tip, unit) => {
    const cell = document.createElement('th');
    const label = document.createElement('span');
    label.className = 'metric-tip'; label.tabIndex = 0;
    label.dataset.tip = tip; label.textContent = name; cell.append(label);
    if (unit) {
      cell.dataset.type = 'num'; cell.dataset.chartUnit = unit;
      cell.dataset.basis = 'model';
    } else cell.dataset.chart = 'false';
    header.append(cell);
  };
  addHeader('사용 도구', '공식 모델 목록 기준. Codex는 ChatGPT 로그인, Claude Code는 Anthropic 직접 API, Muse Code는 Meta 공식 제공 조건 기준. 구독·제공자·관리자 정책·승인 권한에 따라 실제 선택 가능 여부가 다름.');
  metricDefinitions.forEach(([name, unit, tip]) => addHeader(name, tip, unit));
  addHeader('평가 조건 / 확인일', '모델 사용 가능 여부 확인일과 벤치마크 원문 기록 시점은 다름. 원문 기준일이 없는 값은 날짜를 추정하지 않음.');
  [
    ['무개입 완료율 ↑', '전체 배정 작업 중 사람의 추가 지시·수정 없이 검증까지 통과한 작업 비율(%). 동일 작업군·완료 기준의 실측만 비교. 미측정은 —이며 벤치마크 점수로 추정하지 않음.'],
    ['회귀 없는 수정 성공률 ↑', '전체 배정 작업 중 요구사항 검증과 기존 회귀 테스트를 모두 통과한 작업 비율(%). 테스트 범위 내 결과이며 제품 전체의 무결함을 뜻하지 않음. 미측정은 —.'],
    ['성공 1건당 총비용 ↓', '실패·재시도·도구 사용을 포함한 측정 기간의 총 USD 비용 ÷ 검증 완료 작업 수. AA 작업당 API 비용·월 구독료와 다른 지표. 완료 0건 또는 미측정은 —.']
  ].forEach(([name, tip]) => {
    addHeader(name, tip);
    header.lastElementChild.dataset.type = 'num';
    header.lastElementChild.dataset.basis = 'usage';
  });
  addHeader('FrontierCode 1.1 ↑', '실제 오픈소스 저장소 구현·수정 평가의 평균 루브릭 점수(%). 차단 조건 실패는 0, 모두 통과하면 70–100. 성공률과 다르며 DeepSWE로 환산하지 않음. Coding Agent Index v2.0 구성 지표.', 'percent');
  header.lastElementChild.dataset.basis = 'agent';
  addHeader('MMMU-Pro ↑', '학술·전문 분야의 이미지+텍스트 문제를 통한 시각적 추론 정확도(%). 높을수록 좋음. 화면 조작이나 코딩 성공률은 아님. 이전 스냅샷의 미수집 값은 —.', 'percent');
  addHeader('AA Intelligence v5.0.1 ↑', '업무·코딩·과학·일반 추론을 같은 비중으로 합산한 Artificial Analysis 종합 지능 지수. 높을수록 좋음. v4.3.2와 직접 비교하지 않음.', 'number');
  addHeader('AA Cost / task v5.0.1 ↓', 'AA v5.0.1 평가의 작업당 USD 비용. 낮을수록 저렴. 기존 v4 평가와 구성·가중치가 다르며 구독 사용량과는 별개.', 'money');
  addHeader('FrontierCode 2.0 ↑', 'AA 모델 평가 환경에서 실제 저장소 구현·수정 결과를 루브릭으로 채점한 점수(%). 높을수록 좋음. 에이전트 평가의 FrontierCode 1.1과 구분.', 'percent');
  addHeader('Agent FrontierCode-AA 2.0 ↑', 'Coding Agent Index v2.1의 실제 저장소 수정 평가(%). Codex 등 실행기에서 132개 과제를 3회 시도한 평균. 모델 평가의 FrontierCode 2.0·이전 Agent 1.1과 별도.', 'percent');
  header.lastElementChild.dataset.basis = 'agent';
  const latestIndexColumn = header.cells.length;
  addHeader('AA Intelligence v5.0.2 ↑', 'AA 모델 평가의 종합 지수. Terminal-Bench 4.1과 재채점한 FrontierCode-AA 2.0을 반영. 같은 판본 안에서 비교.', 'number');
  addHeader('AA Cost / task v5.0.2 ↓', 'AA v5.0.2 평가 한 과제당 평균 API 비용(USD). 공개 토큰 단가가 없는 모델은 미산출.', 'money');
  addHeader('AA Terminal 4.1 ↑', 'AA 모델 평가의 터미널 작업 성공률(%). 이전 Terminal-Bench 4.0 및 코딩 에이전트 실행 결과와 구분.', 'percent');
  addHeader('FrontierCode 2.0 재채점 ↑', 'AA v5.0.2의 저장소 수정 과제 점수(%). 변경된 판정 기준으로 재채점한 결과.', 'percent');
  table.dataset.latestIndexColumn = String(latestIndexColumn);
  for (let index = 10; index <= 17; index += 1) header.cells[index].dataset.basis = 'agent';
  header.cells[10].querySelector('.metric-tip').textContent = 'Coding Agent Index ↑';
  header.cells[10].querySelector('.metric-tip').dataset.tip = 'AA 코딩 에이전트 종합 점수. v1.5: DeepSWE 1.1 / TB4.0 / SWE-Atlas-QnA. v2.0: FrontierCode 1.1 / TB4.0 / SWE-Atlas-QnA-AA. v2.1: FrontierCode-AA 2.0 / TB4.1 / SWE-Atlas-QnA-AA. 각 3개 구성 평가의 동일 가중 평균. 평가판별 행·차트 분리, 직접 증감 비교 금지. AA Intelligence와 다름.';
  header.cells[12].querySelector('.metric-tip').textContent = 'Agent Terminal-Bench ↑';
  header.cells[12].querySelector('.metric-tip').dataset.tip = '코딩 에이전트 환경의 Terminal-Bench 성공률(%). 버전은 평가 조건 열과 차트명에서 구분. AA 모델 평가의 Terminal 값과 다름.';
  header.cells[4].querySelector('.metric-tip').dataset.tip = '모델 사양, AA 모델 평가, 코딩 에이전트 평가 행을 구분. 서로 다른 평가 체계의 점수·비용을 혼합하지 않음.';
  header.cells[8].querySelector('.metric-tip').dataset.tip = '모델이 수용하는 최대 문맥 길이. 실제 대규모 저장소 이해·수정 성능이 아님. SWE-Atlas-QnA의 저장소 이해 평가와 구분.';
  header.cells[11].querySelector('.metric-tip').dataset.tip = 'DeepSWE: 실제 소프트웨어 저장소의 구현·버그 수정 작업 평가(%). 평가판은 조건 열에서 확인. 같은 평가판·실행 환경끼리 비교.';
  header.cells[13].querySelector('.metric-tip').dataset.tip = 'SWE-Atlas: 저장소 구조·동작을 읽고 답하는 기술 Q&A 평가(%). v2.0은 AA 채점 조정판 QnA-AA, 이전은 QnA. 평가판별 행·차트로 구분. 코드를 직접 수정하는 평가는 아님.';
  header.cells[14].querySelector('.metric-tip').dataset.tip = '코딩 에이전트 작업당 입력·출력 토큰 합계. 원문의 M은 백만 토큰. 캐시된 입력도 토큰 합계에 포함될 수 있어 비용과 정비례하지 않음.';
  header.cells[15].querySelector('.metric-tip').dataset.tip = '코딩 에이전트의 작업당 평균 실행 시간. v1.5·v2.0 기록은 분 단위이며 모델 응답·도구 실행을 포함한 활성 에이전트 경과 시간. 환경 준비·채점 시간과 구분.';
  header.cells[17].querySelector('.metric-tip').dataset.tip = '코딩 에이전트 평가의 작업당 평균 API USD 비용. 캐시·재시도 등의 원문 가격 조건 반영. 성공 1건당 비용이나 Codex·Claude 구독 사용량을 뜻하지 않음.';

  const textCell = (row, index, value) => {
    row.cells[index].textContent = value ?? '—';
  };
  const linkTo = (row, href, label) => {
    const cell = row.cells[26];
    if ([...cell.querySelectorAll('a')].some(link => link.getAttribute('href') === href)) return;
    if (cell.textContent.trim() === '—') cell.replaceChildren();
    if (cell.childNodes.length) cell.append(document.createElement('br'));
    const link = document.createElement('a');
    link.href = href; link.textContent = label; link.target = '_blank'; link.rel = 'noopener'; cell.append(link);
  };
  const canonical = name => name.replace(/^Claude\s+/i, '').replace(/^GLM(?:-|\s)/i, 'GLM-').trim().toLowerCase();
  const matchModel = name => {
    const input = canonical(name);
    return data.availability.models.find(model => {
      const base = canonical(model.name);
      return input === base || (input.startsWith(base + ' ('));
    });
  };
  const factsOf = name => data.verifiedModels.records.filter(record => canonical(record.model) === canonical(name));
  const offeringOf = name => data.offerings.records.find(record => {
    const input = canonical(name), base = canonical(record.name);
    return input === base || input.startsWith(base + ' (');
  });
  const contextOf = name => {
    const offered = offeringOf(name)?.context;
    if (offered) return offered;
    const official = matchModel(name)?.context;
    if (official) return official;
    const original = data.modelRows.find(record => canonical(record.model) === canonical(name))?.context;
    if (original && original !== '—') return original;
    const values = [...new Set(factsOf(name).map(record => record.contextTokens).filter(value => value != null))];
    if (values.length === 1) return values[0].toLocaleString('en-US');
    const existing = originalRows.find(row => canonical(row.cells[2].textContent) === canonical(name) && /\d/.test(row.cells[8].textContent));
    return existing?.cells[8].textContent || '—';
  };
  const addFacts = (row, name) => {
    const facts = factsOf(name);
    if (!facts.length) return;
    const dates = [...new Set(facts.map(record => record.release).filter(Boolean))];
    if (/^(—|미확인)?$/.test(row.cells[3].textContent.trim()) && dates.length === 1) {
      textCell(row, 3, dates[0]); row.cells[3].title = 'AA 모델 공개일 기록 · ' + facts[0].source;
    }
    if (/^(—|미확인)?$/.test(row.cells[8].textContent.trim())) {
      textCell(row, 8, contextOf(name));
      row.cells[8].title = '공식 제공 목록 / 동일 모델 AA 사양 · ' + facts[0].source;
    }
  };
  const availabilityText = model => toolNames[model.tool] + (model.restricted ? ' · 승인 계정' : ['종료 예정', '제공 종료'].includes(model.status) ? ' · ' + model.status : '');
  const tagModel = (row, model) => {
    if (!model) return;
    row.dataset.tools = model.tool;
    row.dataset.modelId = model.id;
    row.dataset.availability = model.restricted ? 'restricted' : model.status === '제공 종료' ? 'retired' : model.status === '종료 예정' ? 'ending' : 'active';
    row.dataset.status = model.status;
    textCell(row, 6, model.status);
    textCell(row, 27, availabilityText(model));
    row.cells[27].title = [model.id, model.note, '제공 여부 확인: ' + (model.verifiedAt || data.availability.verifiedAt)].filter(Boolean).join('\n');
    linkTo(row, data.availability.sources[model.tool === 'codex' ? 'codex' : 'claudeCode'], '모델 선택');
    if (model.guide) linkTo(row, model.guide, '모델 분석');
    if (model.source) linkTo(row, model.source, '공식 사양');
    if (model.contextSource) linkTo(row, model.contextSource, 'Context 사양');
    if (model.provider === 'Anthropic') {
      linkTo(row, data.availability.sources.claudeLifecycle, '제공 상태');
      linkTo(row, data.availability.sources.claudeModels, '모델 사양');
    }
  };
  const tagOffering = (row, offering) => {
    if (!offering) return;
    row.dataset.tools = offering.tool; row.dataset.modelId = offering.id;
    row.dataset.access = offering.access; row.dataset.status = offering.status;
    row.dataset.availability = offering.access === '구독 전용' ? 'subscription' : 'active';
    row.dataset.local = '0';
    textCell(row, 5, offering.access); textCell(row, 6, offering.status);
    textCell(row, 27, offering.toolLabel);
    row.cells[27].title = offering.id + '\n' + offering.note + '\n제공 여부 확인: ' + data.offerings.verifiedAt;
    offering.sources.forEach(url => linkTo(row, url, url === data.offerings.source ? 'Meta 모델 제공' : url.includes('pricing') ? 'Meta 요금' : 'Meta 구독'));
    linkTo(row, offering.guide, 'Wonder 모델 분석');
  };
  const extendRow = row => {
    while (row.cells.length < header.cells.length) {
      const cell = document.createElement('td'); cell.textContent = '—'; row.append(cell);
    }
  };
  originalRows.forEach(row => {
    extendRow(row);
    if (row.dataset.aa === '1') {
      row.dataset.benchmark = 'Agent v1.3';
      textCell(row, conditionColumn, 'Coding Agent Index v1.3 · Terminal-Bench v2 · 원문 기록');
    }
    tagModel(row, matchModel(row.cells[2].textContent));
    tagOffering(row, offeringOf(row.cells[2].textContent));
  });

  const makeRow = (provider, name, type, benchmark = '') => {
    const row = document.createElement('tr');
    row.dataset.provider = provider; row.dataset.access = 'API/클라우드'; row.dataset.local = '0';
    row.dataset.tier = ''; row.dataset.status = '미확인'; row.dataset.aa = benchmark ? '1' : '0';
    row.dataset.benchmark = benchmark; row.dataset.research = type;
    extendRow(row);
    textCell(row, 1, provider); row.cells[1].className = 'provider';
    textCell(row, 2, name); row.cells[2].className = 'model';
    textCell(row, 4, type); textCell(row, 5, 'API/클라우드'); textCell(row, 7, '미공개');
    row.cells[25].className = 'notes'; row.cells[26].className = 'sources';
    body.append(row); tagModel(row, matchModel(name)); tagOffering(row, offeringOf(name)); return row;
  };

  // All currently documented first-party models get a specification row, even without measured scores.
  data.availability.models.forEach(model => {
    let row = originalRows.find(item => canonical(item.cells[2].textContent) === canonical(model.name) && item.dataset.aa !== '1');
    if (!row) {
      row = makeRow(model.provider, model.name, '모델 사양');
      const peer = originalRows.find(item => matchModel(item.cells[2].textContent)?.id === model.id);
      if (peer) [3, 7, 8].forEach(index => textCell(row, index, peer.cells[index].textContent));
    }
    if (model.context) textCell(row, 8, model.context);
    if (model.release) textCell(row, 3, model.release);
    const note = [model.id, model.note || (model.tool === 'codex' ? 'Codex 제공은 요금제·관리자 정책에 따라 달라짐.' : 'Claude Code 전체 모델 ID 지정. 해당 API 사용 권한 필요.')];
    textCell(row, 25, [row.cells[25].textContent === '—' ? '' : row.cells[25].textContent, ...note].filter(Boolean).join(' · '));
    textCell(row, conditionColumn, '제공 여부: ' + (model.verifiedAt || data.availability.verifiedAt) + ' · ' + (model.tool === 'codex' ? 'ChatGPT 로그인' : 'Anthropic 직접 API'));
    tagModel(row, model);
  });
  data.offerings.records.forEach(offering => {
    const row = makeRow(offering.provider, offering.name, '모델 사양');
    row.dataset.recordId = 'offering:' + offering.id;
    textCell(row, 3, offering.release); textCell(row, 8, offering.context);
    textCell(row, 20, '제조사 공식 사양'); textCell(row, 25, offering.id + ' · ' + offering.note);
    textCell(row, conditionColumn, 'Meta 제공 조건 확인 ' + data.offerings.verifiedAt + ' · 가중치 비공개');
  });

  data.modelRows.forEach(record => {
    const row = makeRow(record.provider, record.model + ' (' + record.effort + ')', 'AA 모델 평가');
    row.dataset.aa = '1'; row.dataset.modelEvaluation = '1';
    row.dataset.recordId = record.id;
    textCell(row, 8, record.context); textCell(row, 20, '기존 리서치 원문'); textCell(row, 25, record.note);
    record.values.forEach((value, index) => {
      textCell(row, modelMetricsStart + index, value);
      const number = Number(String(value).replace(/[$%,]/g, ''));
      if (Number.isFinite(number)) row.cells[modelMetricsStart + index].dataset.sort = String(number);
    });
    textCell(row, conditionColumn, 'AA 모델 / Cursor 별도 평가 · 원문 기록: ' + record.observed);
    linkTo(row, record.source, '평가 원문');
  });
  // Refresh a complete, like-for-like AA measurement together. Previous guide values
  // remain in the source HTML and on the cell, never substituted for missing results.
  const usedModelRecords = new Set();
  const providerNames = {SpaceXAI:'xAI', Alibaba:'Alibaba / Qwen', 'Z AI':'Z.ai', Kimi:'Moonshot AI', Mistral:'Mistral AI'};
  const modelMetrics = [[28,'index'],[29,'briefcase'],[30,'automation'],[31,'terminal'],[32,'scicode'],[33,'cost'],[36,'lcr'],[42,'mmmuPro']];
  const modelMetricsV5 = [...modelMetrics.filter(([column]) => column !== 28 && column !== 33), [43,'index'],[44,'cost'],[45,'frontierCode20']];
  const money = value => '$' + (value < .01 ? Number(value.toPrecision(3)).toString() : value.toFixed(2));
  const modelMetricsV502 = [[47,'index'], [48,'cost'], [49,'terminal'], [50,'frontierCode20'],
    [29,'briefcase'], [30,'automation'], [32,'scicode'], [36,'lcr'], [42,'mmmuPro']];
  const metricsFor = snapshot => snapshot === data.verifiedModelsV502 ? modelMetricsV502
    : snapshot === data.verifiedModelsV5 ? modelMetricsV5 : modelMetrics;
  const installVerifiedModel = (record, row, original, snapshot = data.verifiedModels) => {
    const verifiedAt = record.verifiedAt || snapshot.verifiedAt;
    row.dataset.aa = '1'; row.dataset.modelEvaluation = '1'; row.dataset.sourceId = record.sourceId;
    row.dataset.evaluationModel = record.model; row.dataset.evaluationEffort = record.effort;
    row.dataset.benchmark = snapshot.suite;
    if (!original) row.dataset.recordId = 'model:verified:' + record.sourceId;
    textCell(row, 2, record.name);
    const currentEdition = snapshot === data.verifiedModelsV502;
    textCell(row, 8, currentEdition && record.contextTokens != null ? record.contextTokens.toLocaleString('en-US') : contextOf(record.model));
    if (currentEdition && record.release) textCell(row, 3, record.release);
    if (record.officialSource) linkTo(row, record.officialSource, '제조사 원문');
    if (record.isOpenWeights) {
      row.dataset.local = '1'; row.dataset.access = '오픈웨이트 + API'; textCell(row, 5, '오픈웨이트 + API');
      if (record.parameters != null) textCell(row, 7, record.parameters + 'B' + (record.activeParameters != null ? ' / ' + record.activeParameters + 'B' : ''));
    }
    const metrics = metricsFor(snapshot);
    metrics.forEach(([column, key]) => {
      const cell = row.cells[column];
      const previous = column === 42 ? undefined : original?.values[column === 36 ? 8 : column - 28];
      let value = key === 'index' && record.estimated ? null : record[key];
      if (['automation','terminal','scicode','lcr','mmmuPro','frontierCode20'].includes(key) && value != null) value *= 100;
      cell.textContent = value == null ? '—' : key === 'cost' ? money(value) : key === 'briefcase' ? Math.round(value).toLocaleString('en-US') : value.toFixed(1) + (key === 'index' ? '' : '%');
      delete cell.dataset.sort; delete cell.dataset.chartValue;
      if (value != null) cell.dataset.sort = cell.dataset.chartValue = String(value);
      const notes = [snapshot.suite + ' · 확인 ' + verifiedAt, record.source];
      if (key === 'cost' && offeringOf(record.model)?.access === '구독 전용') notes.push('공개 토큰 단가가 없어 작업당 API 비용 미산출. 구독료로 환산하지 않음.');
      if (key === 'index' && record.estimated) notes.push('AA가 추정한 종합 지수이므로 실측 값으로 표시하지 않음.');
      if (key === 'scicode') notes.push('AA 평가 재검토 중(Under review).');
      if (previous != null) {
        cell.dataset.previousValue = previous;
        notes.push('이전 조사 기록 (' + original.observed + '): ' + previous);
      }
      cell.title = notes.join('\n');
    });
    for (const column of [34,35]) {
      if (original) row.cells[column].title = 'CursorBench 4.0 · 이전 원문 기록 ' + original.observed + '\n' + original.source + '\nAA 모델 평가와 별도 실행 환경. 최신 Cursor 동일 조건 자료 미확인.';
    }
    textCell(row, 20, 'AA 공식 공개 평가');
    const configuration = record.name.includes('Fallback') ? record.name.match(/\(([^)]*)\)/)?.[1] : record.effort;
    textCell(row, 25, record.estimated ? '개별 공개 평가만 표시 · 추정 종합 Index 제외' : '동일 모델·추론 조건의 AA 공개 평가');
    if (original) { row.cells[25].dataset.previousValue = original.note; row.cells[25].title = '이전 조사 설명: ' + original.note; }
    textCell(row, conditionColumn, snapshot.suite + ' · ' + configuration + ' · 확인 ' + verifiedAt + ' · 실행일 미명시' + (original && [6,7].some(index => /\d/.test(original.values[index])) ? ' · Cursor: 원문 기록 ' + original.observed : ''));
    linkTo(row, record.source, 'AA 세부 평가');
    addFacts(row, record.model);
    if (snapshot === data.verifiedModels) usedModelRecords.add(record.sourceId);
  };
  data.modelRows.forEach(original => {
    const candidates = data.verifiedModels.records.filter(record => record.model === original.model && (record.effort.toLowerCase() === original.effort.toLowerCase() || original.effort === '미명시'));
    // Multiple fallback / non-reasoning variants are never silently collapsed.
    if (candidates.length !== 1) return;
    const row = [...body.rows].find(item => item.dataset.recordId === original.id);
    installVerifiedModel(candidates[0], row, original);
  });
  [data.verifiedModels, data.verifiedModelsV5, data.verifiedModelsV502].forEach(snapshot => snapshot.records.forEach(record => {
    // The same AA source ID can occur in both editions; v5 gets a separate row.
    const isV5 = snapshot !== data.verifiedModels;
    if (!isV5 && usedModelRecords.has(record.sourceId)) return;
    const metrics = metricsFor(snapshot);
    const measurable = (!record.estimated && record.index != null) || metrics.some(([,key]) => key !== 'index' && record[key] != null);
    if (!measurable) return;
    const row = makeRow(providerNames[record.provider] || record.provider, record.name, 'AA 모델 평가');
    installVerifiedModel(record, row, undefined, snapshot);
    if (isV5) row.dataset.recordId = (snapshot === data.verifiedModelsV502 ? 'model:v5.0.2:' : 'model:v5:') + record.sourceId;
  }));
  data.verifiedCursor.records.forEach(record => {
    const cursorVerifiedAt = record.verifiedAt || data.verifiedCursor.verifiedAt;
    const candidates = [...body.rows].filter(row => canonical(row.dataset.evaluationModel || '') === canonical(record.model) && row.dataset.evaluationEffort?.toLowerCase() === record.effort.toLowerCase());
    // A Cursor setting is independent of AA fallback variants. Ambiguity gets its own row.
    const row = candidates.length === 1 ? candidates[0] : makeRow(record.provider, record.model + ' (' + record.effort + ')', 'Cursor 평가', 'CursorBench 4.0');
    if (candidates.length !== 1) {
      row.dataset.aa = '0'; row.dataset.recordId = 'cursor:' + record.label;
      textCell(row, 8, contextOf(record.model));
      textCell(row, 20, 'Cursor 공식 공개 평가');
      textCell(row, conditionColumn, 'CursorBench 4.0 · ' + record.effort + ' · 확인 ' + cursorVerifiedAt + ' · 실행일 미명시');
    } else {
      // AA and Cursor stay in independent columns/charts, with independent conditions.
      textCell(row, conditionColumn, row.cells[conditionColumn].textContent.replace(/ · Cursor: 원문 기록 .+$/, '') + ' · CursorBench 4.0 확인 ' + cursorVerifiedAt);
    }
    row.dataset.cursorRecord = record.label;
    [[34,record.score,record.score.toFixed(1)+'%'],[35,record.costUsd,money(record.costUsd)]].forEach(([column,value,display]) => {
      const cell = row.cells[column];
      const previous = cell.textContent;
      cell.textContent = display; cell.dataset.sort = cell.dataset.chartValue = String(value);
      if (!cell.dataset.previousValue && /\d/.test(previous)) cell.dataset.previousValue = previous;
      cell.title = 'CursorBench 4.0 · 확인 ' + cursorVerifiedAt + '\n' + data.verifiedCursor.source + '\nCursor 실행 환경 · 평균 토큰 ' + record.tokens.toLocaleString('en-US') + ' / Steps ' + record.steps + '\nAA 모델·네이티브 코딩 에이전트의 비용/토큰/Turns와 별도.' + (cell.dataset.previousValue ? '\n이전 조사 기록: ' + cell.dataset.previousValue : '');
    });
    linkTo(row, data.verifiedCursor.source, 'Cursor 평가');
    addFacts(row, record.model);
  });
  data.agentRows.forEach(record => {
    const row = makeRow(record.provider, record.model + ' (' + record.effort + ')', '코딩 에이전트 평가', 'Agent · TB4.0');
    row.dataset.recordId = record.id;
    textCell(row, 8, record.context); textCell(row, 9, record.harness);
    [10, 11, 12, 13, 17, 15, 14].forEach((column, index) => textCell(row, column, record.values[index]));
    if (/h$/i.test(record.values[5])) row.cells[15].dataset.chartValue = String(parseFloat(record.values[5]) * 60);
    else row.cells[15].dataset.chartValue = String(parseFloat(record.values[5]));
    textCell(row, 20, '기존 리서치 원문');
    textCell(row, 25, '네이티브 코딩 에이전트 평가. AA 모델 Intelligence·비용과 구분.');
    textCell(row, conditionColumn, 'Agent · Terminal-Bench 4.0 · 원문 기준일 미명시');
    linkTo(row, record.source, '평가 원문');
  });
  const numberCell = (row, column, value, display) => {
    textCell(row, column, value == null ? '—' : display);
    if (value != null) row.cells[column].dataset.sort = row.cells[column].dataset.chartValue = String(value);
  };
  [data.verifiedAgents, data.verifiedAgentsV2, data.verifiedAgentsV21].forEach(snapshot => snapshot.records.forEach(record => {
    const v21 = snapshot.suite === 'Coding Agent Index v2.1';
    const v2 = v21 || snapshot.suite === 'Coding Agent Index v2.0';
    const verifiedAt = record.verifiedAt || snapshot.verifiedAt;
    const row = makeRow(record.provider, record.model + ' (' + record.effort + ')', '코딩 에이전트 평가', v21 ? 'Agent v2.1' : v2 ? 'Agent v2.0' : 'Agent v1.5');
    row.dataset.recordId = (v21 ? 'agent:v2.1:' : v2 ? 'agent:v2.0:' : 'agent:v1.5:') + record.sourceId;
    row.dataset.costStatus = record.costStatus || 'priced';
    textCell(row, 8, record.model.includes('+') ? '모델별 상이' : contextOf(record.model));
    if (record.model.includes('+')) row.cells[8].title = '서로 다른 모델을 조합한 평가. 단일 Context 수치로 합산·대체하지 않음.';
    textCell(row, 9, record.harness + ' ' + record.harnessVersion);
    row.cells[9].title = Object.entries(record.harnessVersions).map(([benchmark,version]) => benchmark + ': ' + version.min.version + (version.min.version === version.max.version ? '' : '–' + version.max.version)).join('\n');
    [[10, 'index'], [v21 ? 46 : v2 ? 41 : 11, v2 ? 'frontierCode' : 'deepSWE'], [12, 'terminalBench'], [13, 'sweAtlas']].forEach(([column, key]) => numberCell(row, column, record[key], record[key].toFixed(1)));
    numberCell(row, 14, record.totalTokens, (record.totalTokens / 1e6).toFixed(2) + 'M');
    numberCell(row, 15, record.timeSeconds / 60, (record.timeSeconds / 60).toFixed(1) + 'm');
    numberCell(row, 16, record.turns, record.turns.toFixed(1));
    numberCell(row, 17, record.costUsd, record.costUsd == null ? '—' : '$' + record.costUsd.toFixed(2));
    if (record.costUsd == null) row.cells[17].title = '공개 토큰 단가 없음 · 작업당 API 비용 미산출. 구독료로 환산하지 않음.';
    textCell(row, 20, 'AA 공식 평가');
    const fallback = record.fallbackModels.length ? '대체 모델: ' + record.fallbackModels.join(', ') : '대체 모델 없음';
    textCell(row, 25, fallback + ' · 유지된 시도 ' + record.retainedAttempts + '회 · ' + (record.costUsd == null ? 'API 비용 미산출' : '실패를 포함한 평균 API 비용'));
    textCell(row, conditionColumn, snapshot.suite + (v21 ? ' · FrontierCode-AA 2.0 / TB 4.1 / SWE-Atlas-QnA-AA' : v2 ? ' · FrontierCode 1.1 / TB 4.0 / SWE-Atlas-QnA-AA' : ' · DeepSWE 1.1 / TB 4.0 / SWE-Atlas-QnA') + ' · 자료 확인 ' + verifiedAt + ' · 실행일 미명시 · ' + fallback);
    linkTo(row, snapshot.source, 'AA 평가 원문');
    linkTo(row, snapshot.methodology, '평가 방법');
    addFacts(row, record.model);
  }));
  data.developerRows.forEach(record => {
    const row = makeRow(record.model.startsWith('GPT-') ? 'OpenAI' : record.model.startsWith('Claude ') ? 'Anthropic' : '기타', record.model + ' (' + record.effort + ')', '개발 실사용 측정');
    row.dataset.recordId = record.id;
    textCell(row, 9, record.harness);
    [record.unassistedRate, record.regressionFreeRate, record.costPerSuccess].forEach((value, index) => numberCell(row, 38 + index, value, value == null ? '—' : index === 2 ? '$' + value.toFixed(2) : value.toFixed(1) + '%'));
    textCell(row, 20, '실사용 검증 기록');
    textCell(row, 25, record.workload + ' · 테스트: ' + record.testSuite + ' · 배정 ' + record.totalTasks + '건 / 검증 완료 ' + record.completedTasks + '건');
    textCell(row, conditionColumn, '실사용 측정 ' + record.measuredAt + ' · 작업군: ' + record.workload + ' · 테스트: ' + record.testSuite);
    linkTo(row, record.source, '측정 근거');
  });
  [...body.rows].forEach((row, index) => {
    row.cells[0].textContent = String(index + 1); row.cells[0].dataset.sort = String(index + 1);
    if (row.dataset.research) addFacts(row, row.cells[2].textContent.replace(/\s*\([^)]*\)\s*$/, ''));
    [...row.cells].forEach((cell,column) => {
      if (!/^(—|미확인|미측정|미공개)?$/.test(cell.textContent.trim())) return;
      let reason = '공개 원문에서 동일 조건의 수치를 확인하지 못함.';
      if (column >= 38 && column <= 40) reason = '동일 작업군·테스트·완료 기준의 실사용 측정 기록 없음. 다른 벤치마크 점수로 대신 계산하지 않음.';
      else if (column === 41) reason = 'Coding Agent Index v2.0의 FrontierCode 1.1 평가 대상에만 표시. DeepSWE 등 이전 평가의 수치로 환산하지 않음.';
      else if (column === 11 && ['Agent v2.0','Agent v2.1'].includes(row.dataset.benchmark)) reason = '이 판본은 DeepSWE 대신 FrontierCode를 평가. 해당 판본의 FrontierCode 열에 기록.';
      else if (column === 46) reason = 'Coding Agent Index v2.1의 FrontierCode-AA 2.0 전용. 모델 평가 또는 이전 에이전트 평가로 대체하지 않음.';
      else if (column === 42) reason = '이 조사 스냅샷에서 동일 설정의 MMMU-Pro 값을 수집하지 않음. 원문 미공개를 의미하지 않으며 다른 평가로 대체하지 않음.';
      else if (column >= 43 && column <= 45 && row.dataset.benchmark !== data.verifiedModelsV5.suite) reason = '별도 AA v5.0.1 스냅샷에 포함된 추론 설정만 표시. 기존 평가판 수치로 대체하지 않음.';
      else if ((column === 28 || column === 33) && row.dataset.benchmark === data.verifiedModelsV5.suite) reason = '이 설정은 별도 AA v5.0.1 열에 기록.';
      else if ((column === 17 && row.dataset.costStatus === 'not-token-priced') || (column === 33 && row.dataset.modelEvaluation === '1' && offeringOf(row.cells[2].textContent)?.access === '구독 전용')) reason = '공개 토큰 단가가 없는 구독 모델. 작업당 API 비용 미산출이며 구독료로 환산하지 않음.';
      else if (column >= 10 && column <= 17 && !(row.dataset.benchmark || '').startsWith('Agent')) reason = '이 행은 코딩 에이전트 평가가 아님. 같은 모델의 코딩 에이전트 평가 행에 별도 기록.';
      else if ((column >= 28 && column <= 33 || column === 36) && row.dataset.modelEvaluation !== '1') reason = '이 행은 AA 모델 평가가 아님. 같은 모델·추론 설정의 AA 모델 평가 행에 별도 기록.';
      else if (column === 34 || column === 35) reason = '동일 모델·추론 설정의 CursorBench 4.0 공개 측정값 미확인. AA·Codex·Claude Code의 값으로 대체하지 않음.';
      else if (column >= 21 && column <= 24 && row.dataset.local !== '1') reason = '공개 가중치로 로컬 실행하는 모델이 아니므로 로컬 RAM 비교 대상 아님.';
      else if (column === 7 && row.dataset.local !== '1') reason = '공개된 파라미터 사양 없음. 비용·성능으로 파라미터 수를 추정하지 않음.';
      cell.title = [cell.title, reason].filter(Boolean).join('\n');
      cell.dataset.missing = '1';
    });
  });
  const status = document.getElementById('status');
  if (![...status.options].some(option => option.value === '종료 예정')) status.add(new Option('종료 예정', '종료 예정'));
  data.offerings.records.forEach(offering => {
    if (![...status.options].some(option => option.value === offering.status)) status.add(new Option(offering.status, offering.status));
  });
  const tools = document.getElementById('tool');
  data.offerings.records.forEach(offering => {
    if (![...tools.options].some(option => option.value === offering.tool)) tools.add(new Option(offering.toolLabel, offering.tool));
  });
  const updated = document.getElementById('llmUpdatedAt');
  if (updated) { updated.textContent = data.updatedAt; updated.setAttribute('datetime', data.updatedAt); }
  document.title = '주요 LLM·코딩 모델 통합 비교 — ' + data.updatedAt;
  table.dataset.updatedAt = data.updatedAt;
  table.dataset.availabilityVerified = data.availability.verifiedAt;
  table.dataset.modelRecords = String(data.modelRows.length);
  table.dataset.agentRecords = String(data.agentRows.length);
  table.dataset.verifiedAgentRecords = String(data.verifiedAgents.records.length);
  table.dataset.verifiedAgentV2Records = String(data.verifiedAgentsV2.records.length);
  table.dataset.verifiedAgentV21Records = String(data.verifiedAgentsV21.records.length);
  table.dataset.verifiedModelRecords = String(usedModelRecords.size);
  table.dataset.verifiedModelV502Records = String(data.verifiedModelsV502.records.length);
  table.dataset.verifiedCursorRecords = String(data.verifiedCursor.records.length);
  table.dataset.offeringRecords = String(data.offerings.records.length);
  table.dataset.developerRecords = String(data.developerRows.length);
}

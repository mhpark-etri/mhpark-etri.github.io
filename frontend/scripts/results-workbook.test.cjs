const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const ts = require('typescript')
const xlsx = require('xlsx')

require.extensions['.ts'] = (module, file) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    file,
  )

const { importResultsWorkbook } = require('../src/lib/resultsWorkbook.ts')
const { resultSheetLayouts } = require('../src/lib/resultsWorkbookLayout.ts')
const { scenarios } = require('../public/data/tasks.json')
const template = xlsx.readFile(path.join(__dirname, '../public/templates/results.xlsx'))
const {
  formatPercent,
  reproductionBlocker,
  reproductionDetail,
  reproductionSummary,
  isRankEligible,
} = require('../src/lib/resultPresentation.ts')

function setRow(workbook, name, row, overrides = {}) {
  const sheet = workbook.Sheets[name]
  const defaults = {
    팀명: '예시팀',
    '정책 이름': 'policy-v1',
    '채점 날짜 (KST)': '2026-12-12',
    '재현 상태': 'reproduced',
    '최종 순위 확정': '아니요',
    '완주 (횟수/전체)': '14/15',
    '측정 상태': '정상',
    완주: '예',
  }
  workbook.Sheets['팀목록'].A8 = { t: 's', v: '예시팀' }
  for (const [address, cell] of Object.entries(sheet)) {
    if (!/^[A-Z]+7$/.test(address)) continue
    const header = cell.v
    const value = Object.hasOwn(overrides, header)
      ? overrides[header]
      : (defaults[header] ?? (['실패 원인', '보류 사유'].includes(header) ? null : 1))
    const target = address.replace(/7$/, String(row))
    if (value === null) delete sheet[target]
    else sheet[target] = { t: typeof value === 'string' ? 's' : 'n', v: value }
  }
}
const convertWorkbook = (workbook) =>
  importResultsWorkbook(xlsx.write(workbook, { type: 'array', bookType: 'xlsx' }), scenarios, [])

test('percentage display truncates at the 95% threshold', () => {
  assert.equal(formatPercent(94.996), '94.99 %')
  assert.equal(formatPercent(95), '95.00 %')
  assert.equal(formatPercent(99.99), '99.99 %')
  assert.equal(formatPercent(0), '0.00 %')
  assert.equal(formatPercent(1.15), '1.15 %')
  assert.equal(formatPercent(94.99999999999999), '94.99 %')
})

test('reproduction outcomes and final ranking exclusions', () => {
  const cases = [
    ['reproduced', undefined, false, '', '재현 확인'],
    ['not_run', undefined, false, '', '미실시'],
    ['failed', 'operator_resource', false, '', '실행 실패(운영 자원)'],
    ['failed', 'unconfirmed', false, '', '실행 실패(원인 확인 전)'],
    ['failed', 'participant_code', false, 'reproduction_failed', '실행 실패(제출자 코드)'],
    ['failed', 'budget', false, 'reproduction_failed', '실행 실패(한도 초과)'],
    ['not_reproduced', undefined, false, 'reproduction_failed', '학습 완료·성능 미재현'],
    ['not_run', undefined, true, 'reproduction_pending', '미실시'],
    ['failed', 'operator_resource', true, 'reproduction_pending', '실행 실패(운영 자원)'],
    ['reproduced', undefined, true, '', '재현 확인'],
  ]
  for (const [state, cause, finalized, blocker, label] of cases) {
    const w = structuredClone(template)
    setRow(w, '리더_기본협업_지도제작', 8, {
      '재현 상태': state,
      '실패 원인': cause ?? null,
      '최종 순위 확정': finalized ? '예' : '아니요',
    })
    const r = convertWorkbook(w)
    assert.deepEqual(r.issues, [])
    const entry = r.snapshot.leaderboard[0]
    assert.equal(reproductionBlocker(entry.metrics), blocker)
    assert.equal(isRankEligible(entry), !blocker)
    assert.equal(entry.metrics.reproduction, state)
    assert.equal(entry.metrics.reproductionCause, cause)
    assert.equal(reproductionDetail(entry.metrics), label)
    assert.equal(
      reproductionSummary(entry.metrics),
      state === 'reproduced' ? '재현 확인' : '확인 전',
    )
  }
})

test('held run can omit unavailable metrics, retry shares round, valid zero remains normal', () => {
  const w = structuredClone(template)
  const name = '상세_기본협업_지도제작'
  setRow(w, '리더_기본협업_지도제작', 8)
  const missing = Object.fromEntries(
    resultSheetLayouts[name].headers
      .filter((h) => !['팀명', '회차', '시도', '측정 상태', '보류 사유'].includes(h))
      .map((h) => [h, null]),
  )
  setRow(w, name, 8, {
    ...missing,
    '측정 상태': '보류',
    '보류 사유': 'rtf_out_of_range, contact_incomplete',
  })
  setRow(w, name, 9, { 시도: 2, '과제 점수': 0, '최종 점수': 0, 완주: '아니요' })
  const result = convertWorkbook(w)
  assert.deepEqual(result.issues, [])
  assert.equal(result.snapshot.attempts.length, 2)
  assert.equal(result.snapshot.attempts[0].finalScore, null)
  assert.equal(result.snapshot.attempts[1].finalScore, 0)
  assert.equal(result.snapshot.attempts[1].measurementStatus, '정상')
  setRow(w, name, 10, { 시도: 2 })
  assert(convertWorkbook(w).issues.some((i) => /중복/.test(i.message)))
})

test('manual inputs reject inconsistent raw codes, bad dates and savings', () => {
  const name = '리더_기본협업_지도제작'
  for (const overrides of [
    { '재현 상태': 'failed' },
    { '실패 원인': 'operator_resource' },
    { '재현 상태': 'failed', '실패 원인': '운영 자원' },
    { '재현 상태': 'operator_resource' },
    { '채점 날짜 (KST)': '2026-02-30' },
    { '재현 상태': '확인 중' },
  ]) {
    const w = structuredClone(template)
    setRow(w, name, 8, overrides)
    assert(convertWorkbook(w).issues.length > 0)
  }
  const w = structuredClone(template)
  setRow(w, name, 8)
  setRow(w, '상세_기본협업_지도제작', 8, { '통신 절약': 1.001 })
  assert(convertWorkbook(w).issues.some((i) => i.column === '통신 절약'))
})

for (const [name, layout] of Object.entries(resultSheetLayouts)) {
  test(name, () => {
    const workbook = structuredClone(template)
    const sheet = workbook.Sheets[name]
    assert(
      !Object.entries(sheet).some(
        ([address, cell]) => /^[A-Z]+7$/.test(address) && cell.v === '시나리오 / 태스크',
      ),
    )
    const textValues = {
      팀명: '예시팀',
      완주: '예',
      찾음: '예',
      '채점 일시 (KST)': '2026-12-11 14:30',
      '제출 일시 (KST)': '2026-12-11 13:45',
      '측정 상태': '정상',
      '재현 상태': 'reproduced',
      '찾은 사람 (횟수/전체)': '3/4',
      '채점 날짜 (KST)': '2026-12-12',
      '정책 이름': 'policy-v1',
      '최종 순위 확정': '아니요',
      '찾은 회차 (횟수/전체)': '14/15',
      '완주 (횟수/전체)': '14/15',
      '끝낸 회차 (횟수/전체)': '14/15',
    }
    const team = workbook.Sheets['팀목록']
    team.A8 = { t: 's', v: '예시팀' }
    let checkedCell, checkedHeader
    for (const [address, cell] of Object.entries(sheet)) {
      if (!/^[A-Z]+7$/.test(address) || !layout.headers.includes(cell.v)) continue
      if (['실패 원인', '보류 사유'].includes(cell.v)) continue
      const value = textValues[cell.v] ?? 1
      const target = address.replace(/7$/, '8')
      sheet[target] = { t: typeof value === 'string' ? 's' : 'n', v: value }
      if (cell.v !== '팀명' && !checkedCell) {
        checkedCell = target
        checkedHeader = cell.v
      }
    }
    const convert = () =>
      importResultsWorkbook(
        xlsx.write(workbook, { type: 'array', bookType: 'xlsx' }),
        scenarios,
        [],
      )
    const result = convert()
    assert.deepEqual(result.issues, [])
    const rows = name.startsWith('리더_') ? result.snapshot.leaderboard : result.snapshot.attempts
    assert.equal(rows.length, 1)
    assert.equal(rows[0].taskId, layout.taskId)
    assert.equal(
      rows[0].scenarioId,
      scenarios.find((scenario) => scenario.tasks.some((task) => task.id === layout.taskId)).id,
    )
    if (name.startsWith('리더_'))
      assert.equal(
        rows[0].gradedAt,
        layout.taskId === 'task-04' ? '2026-12-11T14:30:00+09:00' : '2026-12-12',
      )
    if (name === '리더_재난대응_FireEdit') {
      assert.equal(rows[0].submittedAt, '2026-12-11T13:45:00+09:00')
      const submittedHeader = Object.keys(sheet).find(
        (address) => /^[A-Z]+7$/.test(address) && sheet[address].v === '제출 일시 (KST)',
      )
      const submittedCell = submittedHeader.replace(/7$/, '8')
      const valid = sheet[submittedCell]
      sheet[submittedCell] = { t: 's', v: '확인' }
      assert(
        convert().issues.some(
          (issue) => issue.sheet === name && issue.column === '제출 일시 (KST)',
        ),
      )
      delete sheet[submittedCell]
      assert(
        convert().issues.some(
          (issue) => issue.sheet === name && issue.column === '제출 일시 (KST)',
        ),
      )
      sheet[submittedCell] = valid
    }
    delete sheet[checkedCell]
    assert(
      convert().issues.some(
        (issue) => issue.sheet === name && issue.column === checkedHeader && issue.row === 8,
      ),
    )
    delete sheet[checkedCell.replace(/8$/, '7')]
    assert(
      convert().issues.some(
        (issue) => issue.sheet === name && issue.column === checkedHeader && issue.row === 7,
      ),
    )
  })
}

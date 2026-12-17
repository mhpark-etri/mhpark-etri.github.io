import type { LeaderboardResult, MetricValue } from '../types/challenge'

export const reproductionStates = ['reproduced', 'not_run', 'failed', 'not_reproduced']
export const reproductionCauses = ['operator_resource', 'unconfirmed', 'participant_code', 'budget']

function reproductionStatus(metrics: Record<string, MetricValue>) {
  const state = String(metrics.reproduction ?? 'not_run')
  const legacy: Record<string, string> = {
    확인: 'reproduced',
    '재현 확인': 'reproduced',
    미실시: 'not_run',
    '실행 실패': 'failed',
    '학습 완료·성능 미재현': 'not_reproduced',
  }
  return legacy[state] ?? state
}

function reproductionCause(metrics: Record<string, MetricValue>) {
  const cause = String(metrics.reproductionCause ?? 'unconfirmed')
  const legacy: Record<string, string> = {
    '운영 자원': 'operator_resource',
    '원인 확인 전': 'unconfirmed',
    '제출자 코드': 'participant_code',
    '한도 초과': 'budget',
  }
  return legacy[cause] ?? cause
}

export function reproductionSummary(metrics: Record<string, MetricValue>) {
  return reproductionStatus(metrics) === 'reproduced' ? '재현 확인' : '확인 전'
}

export function reproductionDetail(metrics: Record<string, MetricValue>) {
  const state = reproductionStatus(metrics)
  if (state === 'reproduced') return '재현 확인'
  if (state === 'not_reproduced') return '학습 완료·성능 미재현'
  if (state === 'failed') {
    const labels: Record<string, string> = {
      operator_resource: '운영 자원',
      unconfirmed: '원인 확인 전',
      participant_code: '제출자 코드',
      budget: '한도 초과',
    }
    return `실행 실패(${labels[reproductionCause(metrics)] ?? '원인 확인 전'})`
  }
  return '미실시'
}

export function reproductionBlocker(metrics: Record<string, MetricValue>) {
  if (
    reproductionStatus(metrics) === 'not_reproduced' ||
    reproductionStatus(metrics) === 'failed'
  ) {
    return 'reproduction_failed'
  }
  if (metrics.rankingFinalized === true && reproductionStatus(metrics) !== 'reproduced')
    return 'reproduction_pending'
  return ''
}

export function isRankEligible(result: LeaderboardResult) {
  return (
    result.status === 'COMPLETED' &&
    (result.taskId === 'task-04' || !reproductionBlocker(result.metrics))
  )
}

// JSON retains percentage points (0–100); workbook ratios are converted on import.
export function ratioToPercent(value: number) {
  const [mantissa, exponent = '0'] = String(value).split('e')
  return Number(`${mantissa}e${Number(exponent) + 2}`)
}

export function formatPercent(value: number) {
  const fraction = String(value).includes('e-') ? '' : (String(value).split('.')[1] ?? '')
  return `${Math.trunc(value)}.${fraction.slice(0, 2).padEnd(2, '0')} %`
}

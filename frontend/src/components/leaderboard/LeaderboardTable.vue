<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { formatPercent, reproductionSummary } from '../../lib/resultPresentation'
  import type {
    LeaderboardColumn,
    MetricValue,
    RankedResult,
    TaskLeaderboard,
  } from '../../types/challenge'

  const props = defineProps<{ config: TaskLeaderboard; rows: RankedResult[] }>()
  const sortKey = ref('score')
  const descending = ref(true)
  watch(
    () => props.config,
    () => {
      sortKey.value = 'score'
      descending.value = true
    },
  )

  function raw(row: RankedResult, key: string): MetricValue {
    if (key === 'score') return row.score
    if (key === 'team') return row.teamName
    if (key === 'formula') return row.rank || '순위에서 뺌'
    if (key === 'gradedAt') return row.gradedAt ?? null
    if (key === 'submittedAt') return row.submittedAt ?? null
    if (key === 'reproduction') return reproductionSummary(row.metrics)
    return row.metrics[key] ?? null
  }
  const sortedRows = computed(() =>
    [...props.rows].sort((a, b) => {
      const left = raw(a, sortKey.value)
      const right = raw(b, sortKey.value)
      const comparison =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left ?? '').localeCompare(String(right ?? ''), 'ko')
      return comparison * (descending.value ? -1 : 1)
    }),
  )
  function sort(column: LeaderboardColumn) {
    if (column.key === 'team' || column.format === 'status') return
    if (sortKey.value === column.key) descending.value = !descending.value
    else {
      sortKey.value = column.key
      descending.value = true
    }
  }
  function isSortable(column: LeaderboardColumn) {
    return column.key !== 'team' && column.format !== 'status'
  }
  function display(value: MetricValue, format: LeaderboardColumn['format']) {
    if (value === null || value === undefined || value === '') {
      return '—'
    }
    if (typeof value !== 'number') {
      return String(value)
    }
    if (format === 'score') {
      return value.toFixed(props.config.title.includes('Fire Edit') && value >= 10 ? 1 : 3)
    }
    if (format === 'percent') {
      return formatPercent(value)
    }
    if (format === 'seconds') {
      return value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    }
    if (format === 'megabytes') {
      return String(value)
    }
    if (format === 'bytes') {
      return value.toLocaleString('ko-KR')
    }
    if (format === 'number') {
      return value.toLocaleString('ko-KR', { useGrouping: false, maximumFractionDigits: 12 })
    }
    return String(value)
  }
  function formatColumn(value: MetricValue, column: LeaderboardColumn) {
    if (column.key === 'submittedAt' && typeof value === 'string') {
      const date = new Date(value)
      if (!Number.isNaN(date.getTime())) {
        return new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'Asia/Seoul',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }).format(date)
      }
    }
    if (column.key === 'gradedAt' && typeof value === 'string') {
      return new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(value))
    }
    return display(value, column.format)
  }
  function columnLabel(column: LeaderboardColumn) {
    const units: Partial<Record<LeaderboardColumn['format'], string>> = {
      percent: '%',
      seconds: 's',
      bytes: 'B',
      megabytes: 'MB',
    }
    const unit = units[column.format]
    return unit && !column.label.includes(`(${unit})`) ? `${column.label} (${unit})` : column.label
  }
</script>

<template>
  <div class="table-shell">
    <div
      class="table-scroll results-table-scroll"
      tabindex="0"
      role="region"
      aria-label="리더보드 결과 표"
    >
      <table class="leader-table stable-leader-table">
        <thead>
          <tr>
            <th class="cell-rank">순위</th>
            <th
              v-for="column in config.columns"
              :key="column.key"
              :class="[
                `cell-${column.format}`,
                {
                  active: sortKey === column.key,
                  sortable: isSortable(column),
                  'cell-team': column.key === 'team',
                  'cell-official': column.key === 'formula',
                },
              ]"
              :aria-sort="
                sortKey === column.key ? (descending ? 'descending' : 'ascending') : undefined
              "
              @click="sort(column)"
            >
              {{ columnLabel(column) }}
              <span v-if="sortKey === column.key">{{ descending ? '↓' : '↑' }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in sortedRows"
            :key="row.submissionId"
          >
            <td class="cell-rank">{{ index + 1 }}</td>
            <td
              v-for="column in config.columns"
              :key="column.key"
              :class="[
                `cell-${column.format}`,
                { 'team-cell': column.key === 'team', 'cell-official': column.key === 'formula' },
              ]"
            >
              <template v-if="column.key === 'team'">
                <b class="ml-2!">{{ row.teamName }}</b>
                <small
                  v-if="row.metrics.policyName"
                  class="policy-name"
                >
                  {{ row.metrics.policyName }}
                </small>
              </template>
              <span
                v-else-if="column.format === 'status'"
                class="status-pill"
                :class="String(raw(row, column.key) ?? '').replaceAll(' ', '-')"
              >
                {{ display(raw(row, column.key), column.format) }}
              </span>
              <template v-else>{{ formatColumn(raw(row, column.key), column) }}</template>
            </td>
          </tr>
          <tr
            v-if="rows.length && config.baseline"
            class="baseline-row"
          >
            <td class="cell-rank">참고</td>
            <td
              v-for="column in config.columns"
              :key="column.key"
              :class="[
                `cell-${column.format}`,
                { 'team-cell': column.key === 'team', 'cell-official': column.key === 'formula' },
              ]"
            >
              <template v-if="column.key === 'team'">
                <b>기준 정책</b>
                <small class="policy-name">
                  꼭 필요한 통신 크기:
                  {{ display(config.baseline.requiredCommunicationBytes ?? null, 'bytes') }}
                </small>
                <small class="policy-name">
                  잰 회차 수: {{ config.baseline.measuredRuns ?? '—' }}
                </small>
              </template>
              <template v-else>
                {{
                  column.key === 'taskScore' && typeof config.baseline.taskScore === 'number'
                    ? config.baseline.taskScore.toFixed(4)
                    : display(config.baseline[column.key] ?? null, column.format)
                }}
              </template>
            </td>
          </tr>
          <tr v-if="rows.length === 0">
            <td :colspan="config.columns.length + 1">아직 등록된 순위가 없습니다.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="table-note">
      <span>i</span>
      {{ config.note }}
    </div>
  </div>
</template>

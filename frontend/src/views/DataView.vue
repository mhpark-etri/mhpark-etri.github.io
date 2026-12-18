<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'
  import { useChallengeStore } from '../stores/challenge'
  import AppIcon from '../components/ui/AppIcon.vue'
  import ScenarioCard from '../components/ui/ScenarioCard.vue'

  const store = useChallengeStore()
  const query = ref('')
  const checkingAsset = ref('')
  const unavailableDownload = ref<{
    scenario: string
    task: string
    asset: string
    reason: 'missing' | 'check-failed' | 'unconfigured'
  } | null>(null)
  const confirmDownload = ref<HTMLButtonElement | null>(null)

  let downloadTrigger: HTMLElement | null = null
  const releaseRepository = import.meta.env.VITE_GITHUB_RELEASE_REPOSITORY
  const fireEditDataAsset =
    import.meta.env.VITE_FIRE_EDIT_DATA_ASSET?.trim() || 'fire_edit_videos_1209.zip'
  const releaseTag = import.meta.env.VITE_GITHUB_RELEASE_TAG
  const useLatestRelease = releaseTag === 'latest'
  const releasePageUrl =
    releaseRepository && releaseTag
      ? useLatestRelease
        ? `https://github.com/${releaseRepository}/releases/latest`
        : `https://github.com/${releaseRepository}/releases/tag/${encodeURIComponent(releaseTag)}`
      : ''
  const releaseDownloadUrl = (asset: string) =>
    releasePageUrl && asset
      ? useLatestRelease
        ? `https://github.com/${releaseRepository}/releases/latest/download/${encodeURIComponent(asset)}`
        : `https://github.com/${releaseRepository}/releases/download/${encodeURIComponent(releaseTag)}/${encodeURIComponent(asset)}`
      : ''

  let releaseAssetsRequest: Promise<string[]> | null = null
  const releaseApiUrl =
    releaseRepository && releaseTag
      ? useLatestRelease
        ? `https://api.github.com/repos/${releaseRepository}/releases/latest`
        : `https://api.github.com/repos/${releaseRepository}/releases/tags/${encodeURIComponent(releaseTag)}`
      : ''

  const downloadNotice = computed(() => {
    switch (unavailableDownload.value?.reason) {
      case 'check-failed':
        return {
          title: '파일 상태를 확인할 수 없습니다.',
          description: '잠시 후 다시 시도하거나 릴리즈에서 파일 상태를 확인해 주세요.',
        }
      case 'unconfigured':
        return {
          title: '다운로드 링크가 준비되지 않았습니다.',
          description: '릴리즈가 연결되면 여기에서 ZIP을 다운로드할 수 있습니다.',
        }
      default:
        return {
          title: '아직 자료가 준비되지 않았습니다.',
          description: '릴리즈에 ZIP 파일이 올라오면 바로 다운로드할 수 있습니다.',
        }
    }
  })

  function showDownloadNotice(
    scenario: string,
    task: string,
    asset: string,
    reason: NonNullable<typeof unavailableDownload.value>['reason'],
  ) {
    unavailableDownload.value = { scenario, task, asset, reason }
    void nextTick(() => confirmDownload.value?.focus())
  }

  function closeDownloadNotice() {
    unavailableDownload.value = null
    downloadTrigger?.focus()
    downloadTrigger = null
  }

  function cycleNoticeFocus(event: KeyboardEvent) {
    const dialog = event.currentTarget as HTMLElement
    const controls = [...dialog.querySelectorAll<HTMLElement>('button, a[href]')]
    const first = controls[0]
    const last = controls.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  const downloadAsset = async (
    scenarioName: string,
    taskName: string,
    asset: string,
    event: MouseEvent,
  ) => {
    if (checkingAsset.value) return
    downloadTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    if (!releaseApiUrl) {
      showDownloadNotice(scenarioName, taskName, asset, 'unconfigured')
      return
    }
    checkingAsset.value = asset
    try {
      releaseAssetsRequest ??= fetch(releaseApiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
      }).then(async (response) => {
        if (!response.ok) throw new Error(`GitHub API 요청 실패 (${response.status})`)
        const release = (await response.json()) as { assets?: { name?: string }[] }
        return (
          release.assets?.flatMap((item) => (typeof item.name === 'string' ? [item.name] : [])) ??
          []
        )
      })
      const assets = await releaseAssetsRequest
      if (assets.includes(asset)) {
        window.location.assign(releaseDownloadUrl(asset))
        return
      }
      releaseAssetsRequest = null
      showDownloadNotice(scenarioName, taskName, asset, 'missing')
    } catch {
      releaseAssetsRequest = null
      showDownloadNotice(scenarioName, taskName, asset, 'check-failed')
    } finally {
      checkingAsset.value = ''
    }
  }

  const normalizedQuery = computed(() => query.value.trim().toLocaleLowerCase('ko'))
  const scenarios = computed(() =>
    store.scenarios
      .map((scenario, index) => ({
        ...scenario,
        number: index + 1,
        tasks: scenario.tasks.filter((task) =>
          `${scenario.name} ${task.name}`.toLocaleLowerCase('ko').includes(normalizedQuery.value),
        ),
      }))
      .filter((scenario) => scenario.tasks.length > 0),
  )
</script>

<template>
  <div class="page-stack data-page flex flex-col gap-6">
    <div class="page-heading">
      <div>
        <span class="eyebrow">PUBLIC DATA</span>
        <h1><strong>Data</strong></h1>
        <p class="font-medium">현재 공개된 시나리오와 태스크 정보를 확인하세요.</p>
      </div>
      <div class="data-page-actions">
        <a
          v-if="releasePageUrl"
          :href="releasePageUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="data-page-action release-shortcut"
        >
          <AppIcon
            name="file"
            :size="17"
          />
          릴리즈 바로가기
        </a>
        <button
          class="data-page-action refresh-action"
          type="button"
          :disabled="store.loading"
          @click="store.load"
        >
          새로고침
        </button>
      </div>
    </div>
    <section
      aria-labelledby="simulator-setup-title"
      class="data-setup-section"
    >
      <div class="data-setup-heading">
        <span class="data-section-badge">사전 준비</span>
        <div>
          <h2
            id="simulator-setup-title"
            class="data-section-title"
          >
            실행 환경 설치
          </h2>
          <p class="data-section-description">
            태스크를 실행하기 전에 시뮬레이터 환경을 설치하세요.
          </p>
        </div>
      </div>
      <a
        href="https://github.com/mhpark-etri/Multi-Agent-Simulator#%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%EC%8B%A4%ED%96%89-%ED%99%98%EA%B2%BD"
        target="_blank"
        rel="noopener noreferrer"
        class="data-setup-link"
        aria-label="설치 가이드 (새 탭에서 열기)"
      >
        설치 가이드 바로가기
        <span aria-hidden="true">↗</span>
      </a>
    </section>
    <div class="toolbar data-library-toolbar">
      <h2 class="data-section-title">태스크 자료</h2>
      <label class="search-box">
        <AppIcon name="search" />
        <input
          v-model="query"
          type="search"
          placeholder="시나리오 또는 태스크 검색"
        />
      </label>
      <span class="data-library-count">
        시나리오 {{ store.scenarios.length }}개 · 태스크
        {{ store.scenarios.flatMap((item) => item.tasks).length }}개
      </span>
    </div>
    <p
      v-if="store.loading"
      class="panel"
      role="status"
    >
      데이터를 불러오는 중입니다…
    </p>
    <section
      v-else-if="store.error"
      class="panel"
      role="alert"
    >
      <h2><strong>데이터를 표시할 수 없습니다.</strong></h2>
      <p class="form-error">{{ store.error }}</p>
      <button
        class="table-action"
        type="button"
        @click="store.load"
      >
        다시 시도
      </button>
    </section>
    <section
      v-else-if="scenarios.length"
      class="scenario-grid grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      <ScenarioCard
        v-for="scenario in scenarios"
        :key="scenario.id"
        :scenario="scenario"
        :number="scenario.number"
      >
        <template
          v-for="task in scenario.tasks"
          :key="task.id"
        >
          <div
            v-if="task.download?.asset"
            class="download-task-row"
          >
            <b>{{ task.name }}</b>
            <div class="task-download-actions">
              <RouterLink
                v-if="task.download.readme"
                class="download-task-link"
                :to="{ name: 'data-readme', params: { scenarioId: scenario.id, taskId: task.id } }"
                :aria-label="`${scenario.name} ${task.name} README 읽기`"
              >
                <small>실행 방법</small>
              </RouterLink>
              <component
                :is="releasePageUrl ? 'a' : 'button'"
                v-if="scenario.id === 'scenario-02' && task.id === 'task-04'"
                :href="releasePageUrl ? releaseDownloadUrl(fireEditDataAsset) : undefined"
                :type="releasePageUrl ? undefined : 'button'"
                :aria-busy="checkingAsset === fireEditDataAsset"
                @click.prevent="downloadAsset(scenario.name, task.name, fireEditDataAsset, $event)"
                class="download-task-link data-action"
                aria-label="Fire Edit DATA 다운로드"
              >
                <small>
                  {{ checkingAsset === fireEditDataAsset ? '파일 확인 중…' : 'DATA 다운로드' }}
                </small>
              </component>
              <component
                :is="releasePageUrl ? 'a' : 'button'"
                :href="releasePageUrl ? releaseDownloadUrl(task.download.asset) : undefined"
                :type="releasePageUrl ? undefined : 'button'"
                class="download-task-link"
                :aria-busy="checkingAsset === task.download.asset"
                :aria-label="`${scenario.name} ${task.name} ZIP 다운로드`"
                @click.prevent="
                  downloadAsset(scenario.name, task.name, task.download.asset, $event)
                "
              >
                <small>
                  {{ checkingAsset === task.download.asset ? '파일 확인 중…' : 'ZIP 다운로드' }}
                </small>
                <AppIcon name="chevron" />
              </component>
            </div>
          </div>
          <RouterLink
            v-else
            :to="task.status === 'active' ? `/leaderboard/${scenario.id}/${task.id}` : ''"
            :class="{ disabled: task.status !== 'active' }"
          >
            <span>
              <b>{{ task.name }}</b>
              <small>{{ task.status === 'active' ? task.id : '준비 중' }}</small>
            </span>
            <AppIcon
              v-if="task.status === 'active'"
              name="chevron"
            />
          </RouterLink>
        </template>
      </ScenarioCard>
    </section>
    <section
      v-else
      class="panel"
    >
      <h2>
        <strong>{{ query ? '검색 결과가 없습니다.' : '등록된 과제가 없습니다.' }}</strong>
      </h2>
      <p v-if="!query">
        <code>public/data/tasks.json</code>
        에 시나리오와 태스크를 추가해 주세요.
      </p>
    </section>
    <Teleport to="body">
      <div
        v-if="unavailableDownload"
        class="modal-backdrop"
        role="presentation"
        @click.self="closeDownloadNotice"
        @keydown.esc.stop="closeDownloadNotice"
      >
        <section
          class="download-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-modal-title"
          aria-describedby="download-modal-description"
          @keydown.tab="cycleNoticeFocus"
        >
          <div
            class="download-modal-icon"
            aria-hidden="true"
          >
            <AppIcon name="file" />
          </div>
          <h2 id="download-modal-title">
            <strong>{{ downloadNotice.title }}</strong>
          </h2>
          <p
            id="download-modal-description"
            class="download-modal-description"
          >
            {{ downloadNotice.description }}
          </p>
          <div class="download-file-details">
            <p class="download-modal-context">
              {{ unavailableDownload.scenario }} · {{ unavailableDownload.task }}
            </p>
            <div class="download-file-name">
              <AppIcon name="file" />
              <code>{{ unavailableDownload.asset }}</code>
            </div>
          </div>
          <div
            class="download-modal-actions"
            :class="{ 'has-release': releasePageUrl }"
          >
            <a
              v-if="releasePageUrl"
              :href="releasePageUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="download-modal-button secondary"
            >
              릴리즈 확인
            </a>
            <button
              ref="confirmDownload"
              class="download-modal-button primary"
              type="button"
              @click="closeDownloadNotice"
            >
              확인
            </button>
          </div>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
  .data-setup-section {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 20px;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #fff;
  }
  .data-setup-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }
  .data-section-badge {
    flex-shrink: 0;
    padding: 5px 9px;
    border-radius: 6px;
    color: #1b64da;
    background: #e8f3ff;
    font-size: 11px;
    font-weight: 700;
  }
  .data-section-title {
    margin: 0;
    color: #191f28;
    font-size: 15px;
    font-weight: 700;
    line-height: 1.5;
  }
  .data-section-description {
    margin: 4px 0 0;
    color: #6b7684;
    font-size: 13px;
    line-height: 1.65;
    word-break: keep-all;
  }
  .data-setup-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    flex-shrink: 0;
    padding: 8px 12px;
    border-radius: 8px;
    background: #f0f6ff;
    color: #1b64da;
    font-size: 13px;
    font-weight: 600;
  }
  .data-setup-link:hover {
    background: #e8f3ff;
  }
  .data-setup-link:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 3px;
  }
  .data-library-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px 20px;
  }
  .data-library-toolbar .search-box {
    margin-left: auto;
  }
  .data-library-count {
    color: #8b95a1;
    font-size: 12px;
    white-space: nowrap;
  }
  .data-page :deep(.scenario-card) {
    border-radius: 12px;
    border-color: #e5e8eb;
    box-shadow: none;
  }
  @media (max-width: 767px) {
    .data-setup-section {
      align-items: stretch;
      flex-direction: column;
      gap: 16px;
      padding: 16px;
    }
    .data-setup-heading {
      align-items: flex-start;
    }
    .data-section-badge {
      margin-top: 2px;
    }
    .data-setup-link {
      min-height: 44px;
    }
    .data-library-toolbar .search-box {
      flex: 1 1 100%;
      order: 3;
      min-width: 0;
      margin: 0;
    }
    .data-library-count {
      margin-left: auto;
    }
    .download-task-row {
      gap: 8px;
      padding-block: 12px;
    }
    .task-download-actions {
      flex-wrap: wrap;
      gap: 4px 8px;
    }
    .task-download-actions .download-task-link {
      min-height: 40px;
    }
  }
  .download-task-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 0.5rem;
    padding-inline-start: 4px;
    font-size: 12px;
  }

  .task-download-actions {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin-inline-start: auto;
  }

  .task-download-actions .data-action > small {
    background: #fff0e8;
  }

  .task-download-actions .download-task-link {
    width: auto;
    white-space: nowrap;
    cursor: pointer;
  }

  .task-download-actions .download-task-link > small {
    margin-inline-start: 0;
  }
</style>

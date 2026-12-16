<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useChallengeStore } from '../stores/challenge'
  import AppIcon from '../components/ui/AppIcon.vue'
  import ScenarioCard from '../components/ui/ScenarioCard.vue'
  import forkImg from '../assets/fork.jpg'
  import step1Img from '../assets/submit-step-1.jpg'
  import step2Img from '../assets/submit-step-2.jpg'
  import step3Img from '../assets/submit-step-3.jpg'
  import step4Img from '../assets/submit-step-4.jpg'
  import step5Img from '../assets/submit-step-5.jpg'

  interface SubmitStep {
    step: number
    title: string
    summary: string
    subNote?: string
    highlightLabel?: string
    highlight?: string
    image: string
    imageAlt: string
  }

  const store = useChallengeStore()

  const repository =
    import.meta.env.VITE_GITHUB_SUBMISSION_REPOSITORY?.trim() || 'mhpark-etri/mhpark-etri.github.io'
  const repositoryUrl =
    repository && /^[\w.-]+\/[\w.-]+$/.test(repository) ? `https://github.com/${repository}` : ''

  const submitSteps: SubmitStep[] = [
    {
      step: 1,
      title: '제출할 링크를 파일에 입력하세요',
      summary:
        '아래 태스크 카드에서 GitHub 제출을 누르세요.\n파일명은 태스크번호_팀명.txt로 작성하고, 본문에는 해당 태스크의 Google Drive 공유 URL을 한 줄로 입력하세요.\n입력을 마치면 Commit changes…를 누릅니다.',
      subNote: '채점자가 결과물을 열고 다운로드할 수 있도록 dongoh@etri.re.kr 계정에 공유 권한을 부여해야 합니다.',
      highlightLabel: '태스크 번호',
      highlight:
        '01: 기본 협업-지도 제작\n02: 기본 협업-사람 찾기\n03: 재난 대응-지도 제작\n04: 재난 대응-FireEdit\n05: 재난 대응-화재 사람 찾기\n06: 오더 피킹-지도 제작\n07: 오더 피킹-오더 피킹',
      image: step1Img,
      imageAlt: '1단계: 태스크번호_팀명.txt 및 구글 드라이브 공유 링크 입력 화면',
    },
    {
      step: 2,
      title: '파일 변경을 저장하세요',
      summary:
        'Commit message는 자동으로 입력된 내용을 그대로 두세요.\n하단의 Propose changes를 누르면 내 Fork의 새 브랜치에 제출 파일이 저장됩니다.',
      subNote: '다음 단계에서 원본 저장소에 PR을 보내야 제출 요청이 등록됩니다.',
      highlightLabel: 'Commit message (수정하지 않아도 됩니다)',
      highlight: 'Create 01_team-alpha.txt',
      image: step2Img,
      imageAlt: '2단계: Commit message에 태스크번호_팀이름 작성 및 Propose changes 화면',
    },
    {
      step: 3,
      title: '변경 내용을 확인하세요',
      summary:
        'Comparing changes 화면에서 제출할 파일과 링크가 맞는지 확인하세요. base repository가 원본 제출 저장소이고 base가 main인지 확인한 뒤, 초록색 Create pull request를 누릅니다.',
      subNote:
        'head repository는 내 Fork, compare는 파일을 저장한 브랜치입니다. 캡처의 계정명은 예시이므로 아래 원본 저장소명을 기준으로 확인하세요.',
      highlightLabel: 'base repository → base',
      highlight: `${repository} → main`,
      image: step3Img,
      imageAlt:
        '3단계: 새 브랜치 옵션을 선택하고 브랜치명에 팀이름을 입력한 뒤 Propose changes를 누르는 화면',
    },
    {
      step: 4,
      title: 'PR을 보내 제출을 완료하세요',
      summary:
        'Open a pull request 화면에서 제목에 태스크 번호와 팀명이 맞게 들어갔는지 확인하세요. 자동 입력된 제목을 그대로 사용해도 됩니다.\n하단의 Create pull request를 한 번 더 누르면 PR이 생성됩니다.',
      subNote: 'PR(Pull Request)은 내 Fork의 제출 파일을 원본 저장소에 반영해 달라는 요청입니다.',
      highlightLabel: 'PR 제목 예시',
      highlight: 'Create 01_team-alpha.txt',
      image: step4Img,
      imageAlt:
        '4단계: Open a pull request 화면에서 제목을 작성하고 Create pull request 버튼을 누르는 화면',
    },
    {
      step: 5,
      title: '내 제출 내역을 확인하세요',
      summary:
        '원본 제출 저장소의 Pull requests 탭을 여세요. 목록에 내 태스크 번호와 팀명이 포함된 PR이 보이면 제출 요청이 정상적으로 등록된 것입니다.',
      subNote:
        'PR을 열어 Files changed에서 파일명과 링크를 다시 확인하세요. PR 생성은 제출 요청의 등록이며, 채점 완료를 의미하지는 않습니다.',
      highlightLabel: '확인할 항목',
      highlight: '태스크 번호 · 팀명 · 제출 링크',
      image: step5Img,
      imageAlt:
        '5단계: Open a pull request 화면에서 제목을 작성하고 Create pull request 버튼을 누르는 화면',
    },
  ]

  const currentIndex = ref(0)
  const imageErrorMap = ref<Record<number, boolean>>({})

  const currentStep = computed(() => submitSteps[currentIndex.value])

  function goToStep(index: number) {
    currentIndex.value = index
  }

  function nextStep() {
    currentIndex.value = (currentIndex.value + 1) % submitSteps.length
  }

  function prevStep() {
    currentIndex.value = (currentIndex.value - 1 + submitSteps.length) % submitSteps.length
  }

  function handleImageError(step: number) {
    imageErrorMap.value[step] = true
  }

  function submissionUrl(folder?: string) {
    if (!folder) return repositoryUrl
    return `${repositoryUrl}/new/main/submit/${folder.split('/').map(encodeURIComponent).join('/')}`
  }
</script>

<template>
  <div class="page-stack flex flex-col gap-6">
    <div class="page-heading">
      <div>
        <span class="eyebrow">SUBMIT</span>
        <h1><strong>Submit</strong></h1>
        <p class="font-medium">참여한 태스크마다 GitHub에서 PR을 하나씩 열어 제출하세요.</p>
      </div>
      <div
        v-if="repositoryUrl"
        class="data-page-actions"
      >
        <a
          :href="repositoryUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="data-page-action release-shortcut"
        >
          <AppIcon
            name="file"
            :size="17"
          />
          제출 저장소
        </a>
      </div>
    </div>

    <!-- 통합 제출 가이드 카드 (상단: 제출 파일 형식 / 하단: GitHub 제출 방법) -->
    <section
      class="submit-guide flex flex-col"
      aria-label="제출 안내"
    >
      <div
        class="p-5 pb-4"
        aria-labelledby="file-guide-title"
      >
        <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="file-guide-title"
            class="text-[17px] font-bold tracking-tight text-[#191f28]"
          >
            제출 파일 형식
          </h2>
          <span class="text-xs font-medium text-[#8b95a1]">
            항목을 클릭하면 상세 규칙을 확인할 수 있습니다
          </span>
        </div>
        <div class="grid items-start gap-3 md:grid-cols-2">
          <details class="format-option">
            <summary>
              <span>
                <span class="guide-label">파일명</span>
                <b class="text-[15.5px] font-bold text-[#191f28]">태스크번호_팀명.txt</b>
                <span class="guide-note">참여한 태스크마다 TXT 파일 하나</span>
              </span>
              <AppIcon
                name="chevron"
                :size="17"
              />
            </summary>
            <div class="guide-body">
              <p>
                태스크 번호와 팀명을 밑줄(_)로 연결하고, 확장자는
                <code>.txt</code>
                로 작성하세요.
              </p>
              <p>
                예: 01번 태스크에 참여한 team-alpha →
                <code>01_team-alpha.txt</code>
              </p>
              <p>태스크 번호는 아래 태스크 카드와 제출 안내 1단계에서 확인할 수 있습니다.</p>
            </div>
          </details>
          <details class="format-option">
            <summary>
              <span>
                <span class="guide-label">파일 내용</span>
                <b class="text-[15.5px] font-bold text-[#191f28]">Google Drive 공유 URL</b>
                <span class="guide-note">해당 태스크의 결과물 링크 한 줄</span>
              </span>
              <AppIcon
                name="chevron"
                :size="17"
              />
            </summary>
            <div class="guide-body">
              <p>결과물을 Google Drive에 올린 뒤, 공유 URL을 TXT 파일 본문에 한 줄로 입력하세요.</p>
              <p>채점자가 결과물을 열고 다운로드할 수 있도록 <b>dongoh@etri.re.kr</b> 계정에 공유 권한을 부여해야 합니다.</p>
            </div>
          </details>
        </div>
      </div>
      <details class="fork-guide">
        <summary>
          <span class="fork-badge">처음 한 번만</span>
          <span class="fork-heading">
            <b>사전 준비 · GitHub Fork 만들기</b>
            <small>이미 Fork가 있다면 바로 아래 제출 단계로 이동하세요.</small>
          </span>
          <AppIcon
            name="chevron"
            :size="18"
          />
        </summary>
        <div class="fork-content">
          <img
            :src="forkImg"
            alt="GitHub Fork 생성 화면 하단의 Create fork 버튼"
            class="fork-image"
          />
          <div class="fork-instructions">
            <h3>내 계정에 제출 저장소를 복사하세요</h3>
            <ol>
              <li>
                아래 버튼으로 Fork 생성 페이지를 엽니다. GitHub 로그인이 필요하면 먼저 로그인하세요.
              </li>
              <li>
                Owner가 내 계정인지 확인하고, 하단의
                <strong>Create fork</strong>
                를 누르세요.
              </li>
              <li>생성이 끝나면 이 페이지로 돌아와 아래 제출 단계를 진행하세요.</li>
            </ol>
            <a
              :href="repositoryUrl + '/fork'"
              target="_blank"
              rel="noopener noreferrer"
              class="next-step-cta"
            >
              Fork 만들기 ↗
            </a>
            <p>
              Fork는 원본 저장소를 내 계정에 복사하는 기능입니다. 같은 계정으로 다른 태스크를 제출할
              때는 다시 만들지 않아도 됩니다.
            </p>
          </div>
        </div>
      </details>
      <!-- 구분선 -->
      <div class="border-t border-[#f2f4f6]" />

      <!-- 2. 하단: GitHub에서 파일 제출하는 방법 (큰 이미지 + 단계별 설명) -->
      <div
        class="p-5 pt-4"
        aria-labelledby="web-guide-title"
      >
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2
            id="web-guide-title"
            class="text-[19px] font-bold tracking-tight text-[#191f28]"
          >
            태스크 제출 방법
          </h2>
          <span class="step-pill-counter">{{ currentStep.step }} / {{ submitSteps.length }}</span>
          <!-- <span class="step-chip">STEP {{ currentStep.step }}</span> -->
        </div>

        <div class="grid items-center gap-7 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,0.9fr)]">
          <!-- 왼쪽: 크게 확보된 캡처 이미지 + 하단 숫자 페이지네이션 -->
          <div class="flex flex-col gap-3.5">
            <button
              type="button"
              class="step-image-frame group"
              :aria-label="`${currentStep.step}단계 이미지 (클릭하면 다음 단계로 이동)`"
              @click="nextStep"
            >
              <img
                v-if="!imageErrorMap[currentStep.step]"
                :src="currentStep.image"
                :alt="currentStep.imageAlt"
                class="step-image"
                @error="handleImageError(currentStep.step)"
              />
              <div
                v-else
                class="step-image-placeholder"
              >
                <span class="step-chip">STEP {{ currentStep.step }}</span>
                <p class="text-sm font-bold text-[#191f28]">{{ currentStep.title }}</p>
                <p class="text-xs text-[#6b7684]">이미지를 불러올 수 없습니다</p>
              </div>

              <span class="next-image-toast">클릭해서 다음 단계 보기</span>
            </button>

            <!-- 하단 숫자 버튼 -->
            <div
              class="flex items-center justify-center gap-1.5"
              role="group"
              aria-label="제출 단계 선택"
            >
              <button
                type="button"
                class="step-nav-arrow"
                aria-label="이전 단계"
                @click="prevStep"
              >
                ‹
              </button>

              <button
                v-for="(item, idx) in submitSteps"
                :key="item.step"
                type="button"
                :aria-pressed="currentIndex === idx"
                :aria-label="`${item.step}단계: ${item.title}`"
                class="step-number-btn"
                :class="{ active: currentIndex === idx }"
                @click="goToStep(idx)"
              >
                {{ item.step }}
              </button>

              <button
                type="button"
                class="step-nav-arrow"
                aria-label="다음 단계"
                @click="nextStep"
              >
                ›
              </button>
            </div>
          </div>

          <!-- 오른쪽: 단계별 설명 -->
          <div class="flex h-full flex-col justify-between gap-5 py-1">
            <div class="flex flex-col gap-3">
              <div>
                <span class="step-chip">STEP {{ currentStep.step }}</span>
              </div>

              <h3
                class="whitespace-pre-line break-keep text-[19px] leading-snug font-bold tracking-tight text-[#191f28]"
              >
                {{ currentStep.title }}
              </h3>

              <p
                class="whitespace-pre-line break-keep text-[15px] leading-[1.65] font-medium text-[#333d4b]"
              >
                {{ currentStep.summary }}
              </p>

              <p
                v-if="currentStep.subNote"
                class="whitespace-pre-line break-keep text-[13.5px] leading-relaxed text-[#6b7684]"
              >
                {{ currentStep.subNote }}
              </p>

              <div
                v-if="currentStep.highlight"
                class="step-highlight-pill mt-1"
              >
                <span
                  v-if="currentStep.highlightLabel"
                  class="text-[11px] font-semibold text-[#6b7684]"
                >
                  {{ currentStep.highlightLabel }}
                </span>
                <code class="whitespace-pre-line text-[14px] font-bold text-[#1b64da]">
                  {{ currentStep.highlight }}
                </code>
              </div>
            </div>

            <div class="flex items-center justify-between pt-2">
              <span class="text-xs text-[#8b95a1]">사진 클릭 시 다음 단계</span>
              <button
                type="button"
                class="next-step-cta"
                @click="nextStep"
              >
                {{ currentIndex === submitSteps.length - 1 ? '처음부터 다시' : '다음 단계' }}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <p
      v-if="!repositoryUrl"
      class="panel"
      role="status"
    >
      제출 저장소 링크가 아직 설정되지 않았습니다.
    </p>
    <p
      v-if="store.loading"
      class="panel"
      role="status"
    >
      태스크를 불러오는 중입니다…
    </p>
    <section
      v-else-if="store.error"
      class="panel"
      role="alert"
    >
      <h2><strong>태스크를 불러올 수 없습니다.</strong></h2>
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
      v-else
      class="scenario-grid grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      aria-label="태스크별 제출 링크"
    >
      <ScenarioCard
        v-for="(scenario, index) in store.scenarios"
        :key="scenario.id"
        :scenario="scenario"
        :number="index + 1"
      >
        <div
          v-for="task in scenario.tasks"
          :key="task.id"
          class="download-task-row"
        >
          <component
            :is="repositoryUrl ? 'a' : 'div'"
            :href="repositoryUrl ? submissionUrl(task.submissionFolder) : undefined"
            :target="repositoryUrl ? '_blank' : undefined"
            :rel="repositoryUrl ? 'noopener noreferrer' : undefined"
            class="download-task-link"
          >
            <span>
              <b class="font-bold">{{ task.name }}</b>
              <span class="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                <small class="txt-badge">{{ task.id.replace('task-', '') }}</small>
                <small>
                  {{
                    !repositoryUrl
                      ? '링크 준비 중'
                      : task.submissionFolder
                        ? 'GitHub 제출'
                        : 'GitHub 저장소'
                  }}
                </small>
              </span>
            </span>
            <AppIcon
              v-if="repositoryUrl"
              name="chevron"
            />
          </component>
        </div>
      </ScenarioCard>
    </section>
  </div>
</template>

<style scoped>
  .submission-intro {
    padding: 16px 16px 20px;
    /* background: linear-gradient(120deg, #f4f8ff, #fff); */
  }
  .submission-intro h2 {
    /* margin: 12px 0 8px; */
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: #191f28;
  }
  .submission-intro p {
    max-width: 740px;
    font-size: 13px;
    line-height: 1.8;
    color: #6b7684;
    word-break: keep-all;
  }
  .submission-format {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 40px;
    margin: 20px 0 12px;
  }
  .submission-format > div {
    display: grid;
    gap: 6px;
  }
  .submission-format span {
    font-size: 12px;
    color: #6b7684;
  }
  .submission-format code,
  .submission-format b {
    font-size: 15px;
    font-weight: 700;
    color: #1b64da;
  }
  .fork-guide {
    margin: 0 20px 20px;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #fff;
  }
  .fork-guide summary {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px;
    cursor: pointer;
    list-style: none;
  }
  .fork-guide summary::-webkit-details-marker {
    display: none;
  }
  .fork-guide summary > svg {
    margin-left: auto;
    flex-shrink: 0;
  }
  .fork-guide[open] summary > svg {
    transform: rotate(90deg);
  }
  .fork-badge {
    background: #eaf7f2;
    color: #16805d;
    padding: 5px 9px;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    white-space: nowrap;
  }
  .fork-heading {
    display: grid;
    gap: 4px;
  }
  .fork-heading b {
    color: #333d4b;
    font-size: 14px;
  }
  .fork-heading small {
    color: #8b95a1;
    font-size: 12px;
  }
  .fork-content {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 24px;
    padding: 0 18px 18px;
    align-items: center;
  }
  .fork-image {
    width: 100%;
    border: 1px solid #eef0f3;
    border-radius: 8px;
  }
  .fork-instructions h3 {
    font-size: 16px;
    font-weight: 700;
    color: #191f28;
  }
  .fork-instructions ol {
    list-style: decimal;
    padding-left: 20px;
    margin: 14px 0;
    display: grid;
    gap: 10px;
    font-size: 13px;
    line-height: 1.7;
    color: #4e5968;
  }
  .fork-instructions p {
    margin-top: 12px;
    font-size: 12px;
    line-height: 1.7;
    color: #8b95a1;
  }
  .fork-guide summary:focus-visible,
  .step-number-btn:focus-visible,
  .next-step-cta:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 3px;
  }
  @media (max-width: 767px) {
    .submission-intro {
      padding: 20px;
    }
    .submission-intro h2 {
      font-size: 21px;
    }
    .fork-content {
      grid-template-columns: 1fr;
    }
    .fork-guide summary {
      flex-wrap: wrap;
      gap: 10px;
    }
    .fork-heading {
      flex: 1;
      min-width: 160px;
    }
  }
  .guide-body code,
  .guide-body pre {
    background-color: #ffffff;
    border: 1px solid #e5e8eb;
    padding: 2px 5px;
    border-radius: 5px;
    color: #333d4b;
  }

  .download-task-link .txt-badge {
    background: #e8f3ff;
  }

  .submit-guide {
    overflow: hidden;
    border: 1px solid #e5e8eb;
    border-radius: 16px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  }

  /* 상단 2열 제출 파일 형식 박스 */
  .format-option {
    border: 1px solid #eef0f3;
    border-radius: 12px;
    background: #f9fafb;
    transition:
      border-color 0.15s ease,
      background-color 0.15s ease;
  }

  .format-option:hover {
    border-color: #d1d6db;
  }

  .format-option[open] {
    background: #f9fafb;
    border-color: #d1d6db;
  }

  .format-option summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1.1rem;
    cursor: pointer;
    list-style: none;
  }

  .format-option summary::-webkit-details-marker {
    display: none;
  }

  .format-option summary:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: -3px;
    border-radius: 12px;
  }

  .format-option summary > span {
    display: grid;
    gap: 0.15rem;
  }

  .guide-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: #6b7684;
  }

  .guide-note {
    font-size: 0.8rem;
    color: #8b95a1;
  }

  .fire-edit .guide-label {
    color: var(--orange);
  }

  .format-option[open] summary > svg {
    transform: rotate(90deg);
  }

  .guide-body {
    display: grid;
    gap: 0.55rem;
    margin: 0;
    padding: 0.2rem 1.1rem 1rem;
    font-size: 0.82rem;
    line-height: 1.6;
    color: #4e5968;
  }

  /* 하단 GitHub 제출 단계 UI */
  .step-pill-counter {
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    background: #f2f4f6;
    color: #4e5968;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .step-image-frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    aspect-ratio: 16 / 9.2;
    overflow: hidden;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #f9fafb;
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .step-image-frame:hover {
    border-color: #3182f6;
    box-shadow: 0 6px 16px rgba(49, 130, 246, 0.08);
  }

  .step-image-frame:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 2px;
  }

  .step-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #ffffff;
  }

  .step-image-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    width: 100%;
    height: 100%;
    padding: 1.25rem;
    text-align: center;
  }

  .next-image-toast {
    position: absolute;
    right: 0.75rem;
    bottom: 0.75rem;
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    background: rgba(25, 31, 40, 0.78);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 600;
    opacity: 0;
    transform: translateY(2px);
    transition:
      opacity 0.15s ease,
      transform 0.15s ease;
  }

  .step-image-frame:hover .next-image-toast {
    opacity: 1;
    transform: translateY(0);
  }

  .step-number-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: #f2f4f6;
    color: #4e5968;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .step-number-btn:hover {
    background: #e5e8eb;
    color: #191f28;
  }

  .step-number-btn.active {
    background: #3182f6;
    color: #ffffff;
  }

  .step-nav-arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    color: #8b95a1;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  .step-nav-arrow:hover {
    background: #f2f4f6;
    color: #191f28;
  }

  .step-chip {
    display: inline-block;
    padding: 0.22rem 0.6rem;
    border-radius: 6px;
    background: #e8f3ff;
    color: #1b64da;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.02em;
  }

  .step-highlight-pill {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.75rem 0.95rem;
    border-radius: 12px;
    background: #f4f8ff;
    word-break: break-all;
  }

  .next-step-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.45rem 0.85rem;
    border-radius: 8px;
    background: #e8f3ff;
    color: #1b64da;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .next-step-cta:hover {
    background: #d3e6ff;
  }
</style>

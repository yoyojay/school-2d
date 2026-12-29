import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Layers,
  Lock,
  Monitor,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Smartphone,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ACCESS_POLICY_LABEL,
  LESSON_FORMAT_LABEL,
  detectLessonFormat,
  type CourseBook,
  type CourseLesson,
} from '../data/yojoLibrary';
import { NativeSkillTreePlayer } from './NativeSkillTreePlayer';

interface CourseReaderDrawerProps {
  book: CourseBook;
  completedLessonIds: Set<string>;
  homeworkMap: Record<string, string>;
  noteText: string;
  onToggleLessonComplete: (lessonId: string, forceComplete?: boolean) => void;
  onSaveHomework: (lessonId: string, content: string) => void;
  onSaveNote: (bookId: string, content: string) => void;
  onJumpToBook: (bookId: string) => void;
  onOpenInStudio: (bookId: string) => void;
  onClose: () => void;
}

export function CourseReaderDrawer({
  book,
  completedLessonIds,
  homeworkMap,
  noteText,
  onToggleLessonComplete,
  onSaveHomework,
  onSaveNote,
  onJumpToBook,
  onOpenInStudio,
  onClose,
}: CourseReaderDrawerProps) {
  const hasNativeSkillTree = Boolean(book.openSource);
  const [skillTreeMode, setSkillTreeMode] = useState<'native-107' | 'yojo-modules'>(
    hasNativeSkillTree ? 'native-107' : 'yojo-modules',
  );
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [previewMobile, setPreviewMobile] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(18);
  const [copiedPromptIdx, setCopiedPromptIdx] = useState<number | null>(null);
  const [sandboxSyncedLessonId, setSandboxSyncedLessonId] = useState<string | null>(null);
  const [homeworkDraft, setHomeworkDraft] = useState('');
  const [homeworkSavedBanner, setHomeworkSavedBanner] = useState(false);

  const activeLesson: CourseLesson | undefined =
    book.lessons[activeLessonIndex] ?? book.lessons[0];

  // Reset state when switching books
  useEffect(() => {
    setSkillTreeMode(book.openSource ? 'native-107' : 'yojo-modules');
    setActiveLessonIndex(0);
    setIsPlaying(false);
    setVideoProgress(18);
    setSandboxSyncedLessonId(null);
  }, [book.id, book.openSource]);

  useEffect(() => {
    setIsPlaying(false);
    setVideoProgress(18);
    setHomeworkSavedBanner(false);
    if (activeLesson) {
      setHomeworkDraft(homeworkMap[activeLesson.id] ?? '');
    }
  }, [activeLesson?.id, homeworkMap]);

  // Simulate video playback scrubber for YOJO modular lessons
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return p + 1.5;
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Listen to real postMessage completion events from isolated HTML sandbox iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!activeLesson?.htmlPackage) return;
      const payload = event.data;
      if (
        payload &&
        typeof payload === 'object' &&
        payload.type === activeLesson.htmlPackage.completionEventKey
      ) {
        setSandboxSyncedLessonId(activeLesson.id);
        onToggleLessonComplete(activeLesson.id, true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [activeLesson, onToggleLessonComplete]);

  const completedCount = book.lessons.filter((l) =>
    completedLessonIds.has(l.id),
  ).length;
  const format = activeLesson ? detectLessonFormat(activeLesson) : 'doc-file';

  const handleCopyPrompt = (content: string, idx: number) => {
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopiedPromptIdx(idx);
    window.setTimeout(() => setCopiedPromptIdx(null), 1600);
  };

  const handleSubmitHomework = () => {
    if (!activeLesson || !homeworkDraft.trim()) return;
    onSaveHomework(activeLesson.id, homeworkDraft.trim());
    onToggleLessonComplete(activeLesson.id, true);
    setHomeworkSavedBanner(true);
    window.setTimeout(() => setHomeworkSavedBanner(false), 2400);
  };

  const isWideSkillTree =
    hasNativeSkillTree && skillTreeMode === 'native-107' && !previewMobile;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-[#0b1c36]/35 backdrop-blur-[2px]">
      {/* Clickable backdrop area */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="flex-1 cursor-pointer"
      />

      <aside
        aria-label="课程阅读器"
        className={`flex h-full flex-col overflow-hidden border-l border-[#d4e2f8] bg-[#f8fbff] text-[#0b1c36] shadow-2xl transition-[width] duration-200 ${
          isWideSkillTree
            ? 'w-[min(820px,100vw)]'
            : 'w-[min(620px,100vw)]'
        }`}
      >
        {/* Top Book Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#dbe7fb] bg-white px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#647996]">
              <span className="font-mono font-bold text-[#0b1c36]">
                {book.callNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{book.tierName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#1565f5]">
                {book.priceLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{book.currentVersion}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold leading-snug text-[#0b1c36]">
              {book.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#647996] tabular-nums">
              {ACCESS_POLICY_LABEL[book.accessPolicy]}
              {!hasNativeSkillTree &&
                ` · 进度 ${completedCount}/${book.lessons.length} 节`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewMobile((v) => !v)}
              title={previewMobile ? '切换回桌面宽版' : '切换手机 375px 预览'}
              className="flex items-center gap-1.5 rounded-lg border border-[#d6e4fa] bg-[#f4f8ff] px-2.5 py-1.5 text-xs font-medium text-[#334a6b] transition-colors hover:border-[#1565f5] hover:text-[#1565f5] whitespace-nowrap shrink-0"
            >
              {previewMobile ? (
                <>
                  <Monitor className="h-3.5 w-3.5" />
                  <span>宽版</span>
                </>
              ) : (
                <>
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>手机预览</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenInStudio(book.id)}
              title="在课程上架后台编辑"
              className="flex items-center gap-1.5 rounded-lg border border-[#d6e4fa] bg-[#f4f8ff] px-2.5 py-1.5 text-xs font-medium text-[#1565f5] transition-colors hover:bg-[#eaf2ff] whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>编排</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭课程阅读器"
              className="rounded-lg p-1.5 text-[#647996] transition-colors hover:bg-[#eef4ff] hover:text-[#0b1c36]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode / Lesson Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#dbe7fb] bg-[#f1f6ff] px-5 py-2.5 library-scroll">
          {hasNativeSkillTree && (
            <>
              <button
                type="button"
                onClick={() => setSkillTreeMode('native-107')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  skillTreeMode === 'native-107'
                    ? 'bg-[#0b1c36] text-white'
                    : 'bg-white text-[#4e6280] border border-[#d6e4fa] hover:text-[#0b1c36]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>107 集技能树全库</span>
              </button>
              <button
                type="button"
                onClick={() => setSkillTreeMode('yojo-modules')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  skillTreeMode === 'yojo-modules'
                    ? 'bg-[#1565f5] text-white'
                    : 'bg-white text-[#4e6280] border border-[#d6e4fa] hover:text-[#0b1c36]'
                }`}
              >
                <span>YOJO 精编模块与 Part 2 试读</span>
              </button>
              <div className="mx-1 h-4 w-px shrink-0 bg-[#cddcf5]" />
            </>
          )}

          {(!hasNativeSkillTree || skillTreeMode === 'yojo-modules') &&
            book.lessons.map((lesson, idx) => {
              const isActive = idx === activeLessonIndex;
              const isDone = completedLessonIds.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonIndex(idx)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#1565f5] text-white'
                      : 'border border-[#d6e4fa] bg-white text-[#4e6280] hover:text-[#0b1c36]'
                  }`}
                >
                  {isDone && (
                    <Check
                      className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-[#22b573]'}`}
                    />
                  )}
                  <span>第 {idx + 1} 节</span>
                </button>
              );
            })}
        </div>

        {/* Scrollable Adaptive Lesson Content */}
        <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto px-5 py-5">
          <div
            className={
              previewMobile
                ? 'mx-auto w-[375px] max-w-full rounded-[24px] border-2 border-[#0b1c36] bg-[#f4f8ff] p-4 shadow-xl'
                : 'w-full'
            }
          >
            {previewMobile && (
              <div className="mb-3 flex items-center justify-between border-b border-[#d6e4fa] pb-2 font-mono text-[11px] text-[#647996]">
                <span>手机预览 · 375px</span>
                <span>
                  {hasNativeSkillTree && skillTreeMode === 'native-107'
                    ? '107集技能树'
                    : LESSON_FORMAT_LABEL[format]}
                </span>
              </div>
            )}

            {/* NATIVE EMBEDDED 107-EPISODE SKILL TREE SYSTEM */}
            {hasNativeSkillTree && skillTreeMode === 'native-107' ? (
              <NativeSkillTreePlayer
                completedLessonIds={completedLessonIds}
                onToggleLessonComplete={onToggleLessonComplete}
                accessLabel={ACCESS_POLICY_LABEL[book.accessPolicy]}
              />
            ) : activeLesson ? (
              <div className="space-y-5">
                {/* Lesson Title & Format Metadata */}
                <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647996]">
                    <span className="font-semibold text-[#1565f5]">
                      {LESSON_FORMAT_LABEL[format]}
                    </span>
                    <span className="font-mono tabular-nums">
                      {activeLesson.duration} · 交付物：{activeLesson.deliverable}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold text-[#0b1c36]">
                    {activeLesson.title}
                  </h3>
                </div>

                {/* 1) VIDEO BLOCK — Deep Navy Cinema Style matching Screenshot 2 */}
                {activeLesson.video && (
                  <section className="overflow-hidden rounded-2xl border border-[#0b1c36] bg-[#0b1c36] text-white shadow-md">
                    <div className="relative flex aspect-video flex-col justify-between bg-gradient-to-br from-[#13294b] via-[#0b1c36] to-[#071326] p-4">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#9cb2d1]">
                        <span>
                          点播 CDN · 短期签名 ({activeLesson.video.cdnSignedTtlMin}m)
                        </span>
                        <span className="flex items-center gap-1 text-[#34d399]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {activeLesson.video.allowDownload ? '允许缓存' : '禁止下载'}
                        </span>
                      </div>

                      {activeLesson.video.watermarkEnabled && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
                        >
                          <div className="rotate-[-16deg] text-center font-mono text-xs tracking-widest text-white/12">
                            <div>YOJO AIcademy · 防录屏动态水印</div>
                            <div className="mt-1">
                              UID-8842 · {ACCESS_POLICY_LABEL[book.accessPolicy]}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="relative z-10 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0b1c36] bg-[#ffc700] text-[#0b1c36] shadow-lg transition-transform hover:scale-105"
                          aria-label={isPlaying ? '暂停播放' : '播放视频'}
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5 translate-x-0.5" />
                          )}
                        </button>
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full bg-[#22b573] transition-all duration-200"
                            style={{ width: `${videoProgress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#9cb2d1]">
                          <span>资源 ID: {activeLesson.video.vodAssetId}</span>
                          <span>总时长 {activeLesson.video.duration}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-white/10 bg-[#102342] p-4">
                      <p className="text-xs leading-relaxed text-[#c7d7ee]">
                        {activeLesson.video.subtitleSummary}
                      </p>
                      {activeLesson.video.chapters.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {activeLesson.video.chapters.map((ch, cIdx) => (
                            <button
                              key={ch.time}
                              type="button"
                              onClick={() => {
                                setVideoProgress(
                                  Math.round(
                                    ((cIdx + 0.3) /
                                      activeLesson.video!.chapters.length) *
                                      100,
                                  ),
                                );
                                setIsPlaying(true);
                              }}
                              className="rounded-lg border border-white/15 bg-[#162d52] px-2.5 py-1.5 text-left text-xs text-white transition-colors hover:border-[#22b573]"
                            >
                              <span className="mr-1.5 font-mono text-[#34d399] tabular-nums">
                                {ch.time}
                              </span>
                              <span>{ch.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* 2) HTML INTERACTIVE SANDBOX BLOCK */}
                {activeLesson.htmlPackage && (
                  <section className="overflow-hidden rounded-2xl border border-[#c9daf5] bg-white shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-[#dbe7fb] bg-[#f1f6ff] px-4 py-2.5 text-xs">
                      <div className="font-bold text-[#0b1c36]">
                        HTML 互动练习室 · {activeLesson.htmlPackage.entryTitle}
                      </div>
                      <div className="font-mono text-[11px] text-[#1565f5]">
                        {activeLesson.htmlPackage.packageVersion} · 隔离容器
                      </div>
                    </div>
                    <iframe
                      title={activeLesson.htmlPackage.entryTitle}
                      sandbox="allow-scripts"
                      srcDoc={activeLesson.htmlPackage.sandboxCode}
                      className="h-[350px] w-full border-0 bg-[#f4f8ff]"
                    />
                    {sandboxSyncedLessonId === activeLesson.id && (
                      <div className="flex items-center gap-2 border-t border-[#bbf7d0] bg-[#ecfdf5] px-4 py-2.5 text-xs font-medium text-[#15803d]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          已收到 HTML 沙盒回传信号，本节学习进度已自动同步。
                        </span>
                      </div>
                    )}
                  </section>
                )}

                {/* 3) ARTICLE / CHECKLIST BLOCK */}
                {activeLesson.articleMarkdown && (
                  <section className="rounded-2xl border border-[#d6e4fa] bg-white p-4 space-y-2">
                    <div className="text-xs font-bold text-[#1565f5]">
                      图文讲义与核心要点
                    </div>
                    <p className="text-sm leading-relaxed text-[#334a6b]">
                      {activeLesson.articleMarkdown}
                    </p>
                  </section>
                )}

                {/* 4) PROMPT CARDS */}
                {activeLesson.prompts && activeLesson.prompts.length > 0 && (
                  <section className="space-y-2.5">
                    <div className="text-xs font-bold text-[#0b1c36]">
                      配套 Prompt 指令（可直接复制）
                    </div>
                    {activeLesson.prompts.map((p, idx) => (
                      <div
                        key={p.label}
                        className="rounded-2xl border border-[#d6e4fa] bg-white p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0b1c36]">
                            {p.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(p.content, idx)}
                            className="flex items-center gap-1 text-xs font-semibold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                          >
                            {copiedPromptIdx === idx ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                                <span className="text-[#16a34a]">已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>复制指令</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-2 rounded-xl bg-[#f4f8ff] p-3 font-mono text-xs leading-relaxed text-[#334a6b]">
                          {p.content}
                        </p>
                      </div>
                    ))}
                  </section>
                )}

                {/* 5) FILES & TEMPLATES */}
                {activeLesson.files && activeLesson.files.length > 0 && (
                  <section className="space-y-2">
                    <div className="text-xs font-bold text-[#0b1c36]">
                      模板与附件资源
                    </div>
                    <div className="divide-y divide-[#e6eefb] rounded-2xl border border-[#d6e4fa] bg-white">
                      {activeLesson.files.map((file) => {
                        const blockedByTrial = book.accessPolicy === 'trial-card';
                        return (
                          <div
                            key={file.name}
                            className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <FileText className="h-4 w-4 shrink-0 text-[#1565f5]" />
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-[#0b1c36]">
                                  {file.name}
                                </div>
                                <div className="text-[11px] text-[#647996]">
                                  {file.type} · {file.size}
                                </div>
                              </div>
                            </div>
                            {blockedByTrial ? (
                              <span className="flex items-center gap-1 text-[11px] text-[#647996] whitespace-nowrap shrink-0">
                                <Lock className="h-3 w-3" />
                                <span>体验卡仅在线看</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const blob = new Blob(
                                    [
                                      `YOJO 资源文件：${file.name}\n所属课程：${book.title}`,
                                    ],
                                    { type: 'text/plain;charset=utf-8' },
                                  );
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = file.name.endsWith('.txt')
                                    ? file.name
                                    : `${file.name}.txt`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }}
                                className="flex items-center gap-1 font-semibold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>下载</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* 6) HOMEWORK SUBMISSION */}
                {activeLesson.homeworkPrompt && (
                  <section className="rounded-2xl border border-[#d6e4fa] bg-white p-4 space-y-2.5">
                    <div className="text-xs font-bold text-[#0b1c36]">
                      课后作业与实操提交
                    </div>
                    <p className="text-xs leading-relaxed text-[#4e6280]">
                      {activeLesson.homeworkPrompt}
                    </p>
                    <textarea
                      value={homeworkDraft}
                      onChange={(e) => setHomeworkDraft(e.target.value)}
                      rows={3}
                      placeholder="填写你的练习链接、思考复盘或 Prompt 实测结果..."
                      className="w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] placeholder-[#8296b4] focus:border-[#1565f5] focus:outline-none"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#16a34a]">
                        {homeworkSavedBanner ? '✓ 作业已记录并同步本节完成状态' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleSubmitHomework}
                        className="flex items-center gap-1.5 rounded-lg border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-1.5 text-xs font-extrabold text-[#0b1c36] transition-colors hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>提交作业</span>
                      </button>
                    </div>
                  </section>
                )}

                {/* Book-level Notes */}
                <section className="rounded-2xl border border-[#d6e4fa] bg-white p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0b1c36]">
                      学习笔记（本地自动保存）
                    </span>
                    <span className="truncate text-[11px] text-[#647996]">
                      {book.funnelRole}
                    </span>
                  </div>
                  <textarea
                    value={noteText}
                    onChange={(e) => onSaveNote(book.id, e.target.value)}
                    rows={2}
                    placeholder="记录本课程的启发、实操卡点或业务落地灵感..."
                    className="w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] placeholder-[#8296b4] focus:border-[#1565f5] focus:outline-none"
                  />
                </section>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-[#647996]">
                该课程暂未编排课节，点击右上角「编排」立即添加。
              </p>
            )}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-[#dbe7fb] bg-white px-5 py-3.5">
          {!hasNativeSkillTree || skillTreeMode === 'yojo-modules' ? (
            activeLesson ? (
              <button
                type="button"
                onClick={() => onToggleLessonComplete(activeLesson.id)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  completedLessonIds.has(activeLesson.id)
                    ? 'border-[#22b573] bg-[#ecfdf5] text-[#15803d]'
                    : 'border-[#cddcf5] bg-[#f4f8ff] text-[#0b1c36] hover:border-[#1565f5]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {completedLessonIds.has(activeLesson.id)
                    ? '本节已学完'
                    : '标记本节已学完'}
                </span>
              </button>
            ) : (
              <div />
            )
          ) : (
            <button
              type="button"
              onClick={() => setSkillTreeMode('yojo-modules')}
              className="text-xs font-semibold text-[#1565f5] hover:underline"
            >
              查看 Part 2 试读与讲义 →
            </button>
          )}

          {book.nextStepId && (
            <button
              type="button"
              onClick={() => onJumpToBook(book.nextStepId!)}
              className="flex items-center gap-1.5 rounded-xl bg-[#0b1c36] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#152a4a] whitespace-nowrap shrink-0"
            >
              <span>前往下一阶课程</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

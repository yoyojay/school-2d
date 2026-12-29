import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import {
  ACCESS_POLICY_LABEL,
  ACCOUNT_MATRIX_RULES,
  BRAND_STRATEGY,
  FUNNEL_STEPS,
  LESSON_FORMAT_LABEL,
  LIBRARY_WINGS,
  PUBLISHING_WORKFLOW_STEPS,
  SERVER_ARCHITECTURE_LAYERS,
  TOUCHPOINT_MENU_SLOTS,
  detectLessonFormat,
  type AccessPolicy,
  type CourseBook,
  type LibraryWingId,
} from '../data/yojoLibrary';

interface ArchitectureBlueprintModalProps {
  books: CourseBook[];
  initialTab?: 'funnel' | 'server' | 'formats';
  onFocusWing: (wingId: LibraryWingId) => void;
  onFocusBook: (bookId: string) => void;
  onOpenStudio: () => void;
  onClose: () => void;
}

export function ArchitectureBlueprintModal({
  books,
  initialTab = 'funnel',
  onFocusWing,
  onFocusBook,
  onOpenStudio,
  onClose,
}: ArchitectureBlueprintModalProps) {
  const [tab, setTab] = useState<'funnel' | 'server' | 'formats'>(initialTab);
  const [simAccess, setSimAccess] = useState<AccessPolicy>('trial-card');

  const publishedBooks = books.filter((b) => b.publishStatus === 'published');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="YOJO 学习中心架构蓝图"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b1c36]/50 p-4 backdrop-blur-[2px] md:p-6"
    >
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cddcf5] bg-[#f8fbff] text-[#0b1c36] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dbe7fb] bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0b1c36]">
              YOJO 学习中心架构蓝图
            </h2>
            <p className="mt-0.5 text-xs text-[#647996]">
              2D 知识书馆分区映射 · 应用与媒体分离服务器设计 · 四类课程自由组合规范
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-[#eef4ff] p-1">
              {(
                [
                  ['funnel', '漏斗与馆区'],
                  ['server', '分离式服务器架构'],
                  ['formats', '课节组合与上架流'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === id
                      ? 'bg-[#0b1c36] text-white'
                      : 'text-[#4e6280] hover:text-[#0b1c36]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭蓝图"
              className="rounded-lg p-1.5 text-[#647996] hover:bg-[#eef4ff] hover:text-[#0b1c36]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto px-6 py-5">
          {tab === 'funnel' && (
            <div className="space-y-6">
              {/* Positioning Banner in Signature Deep Navy */}
              <div className="rounded-2xl bg-[#0b1c36] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#34d399]">
                  <span>2026-12-29 定版定位 · {BRAND_STRATEGY.persona}</span>
                  <span className="font-mono text-[#ffc700]">
                    {BRAND_STRATEGY.domain}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-white">
                  「{BRAND_STRATEGY.slogan}」
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/12 pt-3 text-xs text-[#9cb2d1] md:grid-cols-2">
                  <div>{BRAND_STRATEGY.complianceNote}</div>
                  <div>{BRAND_STRATEGY.ipComplianceNote}</div>
                </div>
              </div>

              {/* 4-Stage Funnel Ladder */}
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  01. 触点串联法闭环（Shan 骨架 + Brui 慢信任货架 · 点击直达课程）
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-4">
                  {FUNNEL_STEPS.map((item) => (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => {
                        onFocusBook(item.bookId);
                        onClose();
                      }}
                      className="group flex flex-col justify-between rounded-2xl border border-[#d6e4fa] bg-white p-4 text-left transition-colors hover:border-[#1565f5]"
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-xs font-bold text-[#1565f5]">
                          <span>
                            {item.step} · {item.stage}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                        </div>
                        <div className="mt-2 text-sm font-extrabold text-[#0b1c36]">
                          {item.title}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4e6280]">
                          {item.summary}
                        </p>
                      </div>
                      <div className="mt-3 border-t border-[#e8f0fc] pt-2.5 font-mono text-xs font-bold text-[#0b1c36]">
                        {item.metric}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Four-Slot Unified Menu & A04/A01 Isolation */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                  <h3 className="text-sm font-extrabold text-[#0b1c36]">
                    02. 黄金标准：四处露出同一张服务菜单（不靠帖子硬卖 59）
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {TOUCHPOINT_MENU_SLOTS.map((m) => (
                      <div
                        key={m.slot}
                        className="border-b border-[#e8f0fc] pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <div className="text-xs font-bold text-[#1565f5]">
                          {m.slot} ·{' '}
                          <span className="font-normal text-[#647996]">
                            {m.role}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#334a6b]">
                          {m.copy}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                  <h3 className="text-sm font-extrabold text-[#0b1c36]">
                    03. A04 与 A01 账号与货架严格分流边界
                  </h3>
                  <div className="mt-3 space-y-3">
                    {ACCOUNT_MATRIX_RULES.map((acc) => (
                      <div
                        key={acc.account}
                        className="rounded-xl border border-[#dbe7fb] bg-[#f4f8ff] p-3 text-xs"
                      >
                        <div className="font-bold text-[#0b1c36]">
                          {acc.account}
                        </div>
                        <div className="mt-1 text-[#4e6280]">
                          人群：{acc.audience}
                        </div>
                        <div className="mt-1 text-[#334a6b]">
                          货架：{acc.shelf}
                        </div>
                        <div className="mt-1 font-medium text-[#1565f5]">
                          边界：{acc.boundary}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Wing-by-Wing Book Map */}
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  04. 五大馆区与上架书目
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {LIBRARY_WINGS.filter((w) => w.id !== 'overview').map((wing) => {
                    const wingBooks = publishedBooks.filter(
                      (b) => b.wingId === wing.id,
                    );
                    return (
                      <div
                        key={wing.id}
                        className="rounded-2xl border border-[#d6e4fa] bg-white p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs text-[#647996]">
                              {wing.funnelStage} · {wing.priceRange}
                            </div>
                            <div className="mt-0.5 text-base font-extrabold text-[#0b1c36]">
                              {wing.name}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onFocusWing(wing.id);
                              onClose();
                            }}
                            className="text-xs font-bold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                          >
                            筛选此馆区
                          </button>
                        </div>

                        <div className="mt-3 divide-y divide-[#e8f0fc]">
                          {wingBooks.map((book) => (
                            <button
                              key={book.id}
                              type="button"
                              onClick={() => {
                                onFocusBook(book.id);
                                onClose();
                              }}
                              className="flex w-full items-center justify-between gap-3 py-2 text-left text-xs transition-colors hover:text-[#1565f5]"
                            >
                              <div className="min-w-0">
                                <span className="mr-2 font-mono font-bold text-[#1565f5]">
                                  {book.callNumber}
                                </span>
                                <span className="font-medium text-[#0b1c36]">
                                  {book.title}
                                </span>
                              </div>
                              <span className="font-mono text-[#647996] whitespace-nowrap shrink-0">
                                {book.priceLabel}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'server' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  应用与媒体彻底分离 · 三层架构设计
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4e6280]">
                  解决“部分课程无视频、视频高并发带宽压垮应用服务器、HTML 互动课需要安全隔离与版本回滚”三大核心工程问题。
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {SERVER_ARCHITECTURE_LAYERS.map((layer) => (
                    <div
                      key={layer.id}
                      className="rounded-2xl border border-[#d6e4fa] bg-white p-4 shadow-xs"
                    >
                      <div className="text-sm font-extrabold text-[#0b1c36]">
                        {layer.layer}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#1565f5]">
                        {layer.role}
                      </div>
                      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#334a6b]">
                        {layer.responsibilities.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22b573]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Permission & Media Delivery Simulator */}
              <div className="rounded-2xl bg-[#0b1c36] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      权限与媒体分发规则实时推演（卡密 / 体验卡 / 付费）
                    </h4>
                    <p className="mt-0.5 text-xs text-[#9cb2d1]">
                      切换身份权限，查看应用服务器下发给播放器和 HTML 沙盒的实际策略：
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-[#132645] p-1">
                    {(['free', 'trial-card', 'paid'] as AccessPolicy[]).map(
                      (policy) => (
                        <button
                          key={policy}
                          type="button"
                          onClick={() => setSimAccess(policy)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            simAccess === policy
                              ? 'bg-[#ffc700] text-[#0b1c36]'
                              : 'text-[#c7d7ee] hover:text-white'
                          }`}
                        >
                          {ACCESS_POLICY_LABEL[policy]}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#132645] p-3">
                    <div className="text-[11px] text-[#9cb2d1]">点播视频地址</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-white">
                      {simAccess === 'free'
                        ? 'CDN 公开缓存流'
                        : '15 分钟短期签名 URL'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#132645] p-3">
                    <div className="text-[11px] text-[#9cb2d1]">防下载与水印</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-white">
                      {simAccess === 'free'
                        ? '标准防盗链'
                        : '禁止下载 + 动态账号水印'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#132645] p-3">
                    <div className="text-[11px] text-[#9cb2d1]">HTML 独立版本包</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-[#34d399]">
                      iframe sandbox 隔离运行 + 回传进度
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#132645] p-3">
                    <div className="text-[11px] text-[#9cb2d1]">附件 / 模板文件</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-white">
                      {simAccess === 'trial-card'
                        ? '仅在线阅览，禁止导出'
                        : '允许签名下载'}
                    </div>
                  </div>
                </div>

                {simAccess === 'trial-card' && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-[#ffc700]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>
                      体验卡模式已锁定：点播视频强制不可下载、强制渲染学员 UID 动态水印，源码附件仅支持在线预览。
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'formats' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  01. 每节课自由组合 6 类模块，自动适配 4 种学习形态
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {[
                    {
                      format: 'video-html' as const,
                      desc: '先看点播演示，再在同页独立 HTML 沙盒跟练并自动回传进度。',
                      sampleBookId: 'entry-69-skilltree',
                      sampleLabel: '查看示例：¥69 张滚滚式原创技能树',
                    },
                    {
                      format: 'html-only' as const,
                      desc: '无视频时不渲染空播放器，零延迟直接进入 HTML 互动讲义。',
                      sampleBookId: 'hall-ch2-midlife',
                      sampleLabel: '查看示例：第二章 · 中年职场人经验提取',
                    },
                    {
                      format: 'video-only' as const,
                      desc: '纯点播视频托管 CDN，配备章节锚点、字幕摘要与防录屏水印。',
                      sampleBookId: 'core-ch1-ai',
                      sampleLabel: '查看示例：第一章 · AI 概念基础框架',
                    },
                    {
                      format: 'doc-file' as const,
                      desc: '适合飞书手册、FL88 源码模板包与 Prompt 更新，后台秒级发版。',
                      sampleBookId: 'entry-fl88-node',
                      sampleLabel: '查看示例：FL88 点对点专题加课包',
                    },
                  ].map((item) => (
                    <div
                      key={item.format}
                      className="flex flex-col justify-between rounded-2xl border border-[#d6e4fa] bg-white p-4"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#0b1c36]">
                          {LESSON_FORMAT_LABEL[item.format]}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4e6280]">
                          {item.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onFocusBook(item.sampleBookId);
                          onClose();
                        }}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1565f5] hover:underline"
                      >
                        <span>{item.sampleLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-extrabold text-[#0b1c36]">
                    02. 后台化课程上架 7 步标准流程（无需改代码）
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStudio();
                    }}
                    className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-1.5 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                  >
                    打开课程上架后台实操
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {PUBLISHING_WORKFLOW_STEPS.map((s) => (
                    <div
                      key={s.step}
                      className="rounded-2xl border border-[#d6e4fa] bg-white p-3.5"
                    >
                      <div className="font-mono text-xs font-bold text-[#1565f5]">
                        {s.step} · {s.label}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#4e6280]">
                        {s.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#d6e4fa] pt-4 text-xs text-[#647996]">
                当前书库已包含 {books.length} 卷课程（其中 {publishedBooks.length} 卷已在 2D 知识书架上架），覆盖全部 4 种课节组合形态（
                {(['video-html', 'html-only', 'video-only', 'doc-file'] as const)
                  .map((f) => {
                    const count = books.reduce(
                      (acc, b) =>
                        acc +
                        b.lessons.filter((l) => detectLessonFormat(l) === f).length,
                      0,
                    );
                    return `${LESSON_FORMAT_LABEL[f]} ${count} 节`;
                  })
                  .join(' · ')}
                ）。
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

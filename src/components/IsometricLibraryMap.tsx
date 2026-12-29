import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { LibraryWingId } from '../data/yojoLibrary';

export interface LibraryHotspot {
  id: string;
  tag: string;
  label: string;
  sublabel: string;
  accent: 'yellow' | 'orange' | 'blue' | 'navy';
  /** Percentage bounding box over the 16:9 isometric library illustration */
  box: { left: string; top: string; width: string; height: string };
  bookId?: string;
  wingId?: LibraryWingId;
}

export const LIBRARY_HOTSPOTS: LibraryHotspot[] = [
  {
    id: 'cta-free-3',
    tag: '免费',
    label: '开始免费三节',
    sublabel: 'Part 1×2 + Part 2×1 试听',
    accent: 'yellow',
    box: { left: '4%', top: '35%', width: '23.2%', height: '11.2%' },
    bookId: 'free-3-lessons',
  },
  {
    id: 'part-1',
    tag: 'Part 1',
    label: 'AI概念基础',
    sublabel: '第一章 · 底层认知框架',
    accent: 'orange',
    box: { left: '4.5%', top: '52%', width: '23%', height: '24%' },
    bookId: 'core-ch1-ai',
  },
  {
    id: 'core-999',
    tag: '999',
    label: '999 四章',
    sublabel: '查看四章核心体系全包',
    accent: 'navy',
    box: { left: '41%', top: '46%', width: '11%', height: '18.5%' },
    wingId: 'hall-core-999',
  },
  {
    id: 'part-3',
    tag: 'Part 3',
    label: '设计师学 AI',
    sublabel: '第三章 · A01 口播承接',
    accent: 'blue',
    box: { left: '53.5%', top: '31%', width: '13.5%', height: '15.5%' },
    bookId: 'core-ch3-design',
  },
  {
    id: 'part-2',
    tag: 'Part 2',
    label: '中年职场人AI',
    sublabel: '第二章 · 经验提取与提效',
    accent: 'orange',
    box: { left: '79.5%', top: '41%', width: '14%', height: '15.5%' },
    bookId: 'hall-ch2-midlife',
  },
  {
    id: 'entry-69',
    tag: '69',
    label: '69 入门切片',
    sublabel: '107 集原生 AI 技能树',
    accent: 'orange',
    box: { left: '40.5%', top: '74%', width: '23.5%', height: '21.5%' },
    bookId: 'entry-69-skilltree',
  },
  {
    id: 'fl88-micro',
    tag: 'FL88',
    label: 'FL88 小课',
    sublabel: '点对点实操专题加课包',
    accent: 'orange',
    box: { left: '62.2%', top: '68%', width: '10.2%', height: '18%' },
    bookId: 'entry-fl88-node',
  },
  {
    id: 'practice-room',
    tag: '实操',
    label: 'HTML 练习室',
    sublabel: '互动自检沙盒 · 即学即练',
    accent: 'blue',
    box: { left: '71%', top: '63%', width: '15.8%', height: '15.5%' },
    bookId: 'free-funnel-cta',
  },
];

interface IsometricLibraryMapProps {
  onOpenBook: (bookId: string) => void;
  onSelectWing: (wingId: LibraryWingId) => void;
}

export function IsometricLibraryMap({
  onOpenBook,
  onSelectWing,
}: IsometricLibraryMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleActivate = (spot: LibraryHotspot) => {
    if (spot.bookId) {
      onOpenBook(spot.bookId);
    } else if (spot.wingId) {
      onSelectWing(spot.wingId);
    }
  };

  const activeSpot =
    LIBRARY_HOTSPOTS.find((s) => s.id === hoveredId) ?? null;

  return (
    <section aria-label="2D 知识图书馆全景导览" className="hidden md:block">
      <div className="overflow-hidden rounded-3xl border border-[#d4e2f8] bg-white shadow-[0_18px_46px_rgba(11,28,54,0.08)]">
        {/* Interactive 16:9 Isometric Illustration Stage */}
        <div className="relative aspect-[16/9] w-full bg-[#eef5ff]">
          {!imgFailed ? (
            <img
              src="/assets/aistudio/image_0aa384d9.png"
              alt="YOJO AIcademy 知识图书馆 2D 导览全景图，包含免费三节、Part 1 AI概念基础、Part 2 中年职场人AI、Part 3 设计师、999四章、69入门切片、FL88小课与练习室"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover select-none"
              draggable={false}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <BookOpen className="h-10 w-10 text-[#1565f5]" />
              <p className="mt-3 text-lg font-extrabold text-[#0b1c36]">
                YOJO AIcademy 2D 知识图书馆
              </p>
              <p className="mt-1 text-sm text-[#4e6280]">
                点击下方馆区快捷入口即可翻阅对应课程
              </p>
            </div>
          )}

          {/* Precision Clickable Interactive Hotspots Over Every Station */}
          {!imgFailed &&
            LIBRARY_HOTSPOTS.map((spot) => {
              const isHot = hoveredId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleActivate(spot)}
                  onMouseEnter={() => setHoveredId(spot.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(spot.id)}
                  onBlur={() => setHoveredId(null)}
                  aria-label={`${spot.label}：${spot.sublabel}`}
                  style={{
                    left: spot.box.left,
                    top: spot.box.top,
                    width: spot.box.width,
                    height: spot.box.height,
                  }}
                  className={`group absolute cursor-pointer rounded-2xl border-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565f5] ${
                    isHot
                      ? spot.accent === 'yellow'
                        ? 'border-[#0b1c36] bg-[#ffc700]/18 shadow-[0_0_0_4px_rgba(255,199,0,0.28)]'
                        : 'border-[#1565f5] bg-[#1565f5]/12 shadow-[0_0_0_4px_rgba(21,101,245,0.18)]'
                      : 'border-transparent hover:border-[#1565f5]/80 hover:bg-[#1565f5]/8'
                  }`}
                >
                  {isHot && (
                    <span className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-[#0b1c36] px-3 py-1 text-xs font-semibold text-white shadow-lg whitespace-nowrap">
                      点击进入 · {spot.label}
                    </span>
                  )}
                </button>
              );
            })}
        </div>

        {/* Synced One-Line Quick Station Bar Below Illustration */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e1ecfc] bg-[#f8fbff] px-5 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {LIBRARY_HOTSPOTS.map((spot) => {
              const isHot = hoveredId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(spot.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleActivate(spot)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isHot
                      ? 'border-[#0b1c36] bg-[#0b1c36] text-white'
                      : spot.accent === 'yellow'
                        ? 'border-[#0b1c36] bg-[#ffc700] text-[#0b1c36] hover:bg-[#ffd22e]'
                        : 'border-[#d6e4fa] bg-white text-[#0b1c36] hover:border-[#1565f5] hover:text-[#1565f5]'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      isHot
                        ? 'text-[#ffc700]'
                        : spot.accent === 'orange'
                          ? 'text-[#e85d35]'
                          : spot.accent === 'blue'
                            ? 'text-[#1565f5]'
                            : 'text-[#0b1c36]'
                    }`}
                  >
                    {spot.tag}
                  </span>
                  <span>{spot.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-1.5 text-xs text-[#647996] xl:flex whitespace-nowrap shrink-0">
            <span>
              {activeSpot
                ? `${activeSpot.label} · ${activeSpot.sublabel}`
                : '直接点击图中任意书架区域或按钮开始学习'}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[#1565f5]" />
          </div>
        </div>
      </div>
    </section>
  );
}

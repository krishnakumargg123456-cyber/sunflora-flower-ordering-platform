import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { getSellerById, resolveDeliveryLabel } from '../../data/cities';
import { isWebGL2Available, SunfloraWebGLEngine } from '../../webgl/engine';
import { SLIDES } from '../../webgl/slides';
import type { CityConfig, MenuSectionId, PinZoneInfo, StoreProduct } from '../../data/storeData';

const FALLBACK_PETAL_COLORS: Record<string, [string, string, string]> = {
  rose: ['#dc5679', '#a6264b', '#f4aec3'],
  tulip: ['#e46b99', '#ad3563', '#ffd1e1'],
  daisy: ['#ffffff', '#f5ecdd', '#f2d38a'],
  lavender: ['#b99be6', '#7a59b0', '#e9dfff'],
  sunflower: ['#ffdf6e', '#e59d14', '#f8c83c'],
  bluebell: ['#92aee8', '#4668ba', '#dce6fb'],
};

const FALLBACK_DRIFTING_PETALS = [
  { left: '6%', w: 22, h: 30, dur: '14s', delay: '-2s', op: 0.72, variant: 'a' as const },
  { left: '15%', w: 16, h: 24, dur: '17s', delay: '-8s', op: 0.56, variant: 'b' as const },
  { left: '26%', w: 20, h: 28, dur: '15s', delay: '-5s', op: 0.62, variant: 'a' as const },
  { left: '38%', w: 14, h: 21, dur: '19s', delay: '-11s', op: 0.48, variant: 'b' as const },
  { left: '49%', w: 24, h: 32, dur: '16s', delay: '-3s', op: 0.66, variant: 'a' as const },
  { left: '60%', w: 18, h: 25, dur: '13s', delay: '-7s', op: 0.6, variant: 'b' as const },
  { left: '72%', w: 26, h: 34, dur: '18s', delay: '-1s', op: 0.7, variant: 'a' as const },
  { left: '83%', w: 17, h: 24, dur: '15s', delay: '-10s', op: 0.58, variant: 'b' as const },
  { left: '92%', w: 21, h: 29, dur: '16.5s', delay: '-6s', op: 0.64, variant: 'a' as const },
  { left: '32%', w: 19, h: 26, dur: '20s', delay: '-14s', op: 0.45, variant: 'b' as const },
  { left: '66%', w: 15, h: 22, dur: '14.5s', delay: '-9s', op: 0.54, variant: 'a' as const },
  { left: '88%', w: 23, h: 30, dur: '17.5s', delay: '-13s', op: 0.62, variant: 'b' as const },
];

const FALLBACK_RESTING_PETALS = [
  { left: '12%', top: '26%', w: 40, h: 52, rot: '-24deg', dur: '7s', delay: '0s', op: 0.42 },
  { left: '28%', top: '54%', w: 34, h: 44, rot: '18deg', dur: '8.2s', delay: '-2s', op: 0.36 },
  { left: '82%', top: '50%', w: 44, h: 56, rot: '32deg', dur: '7.6s', delay: '-1s', op: 0.45 },
  { left: '70%', top: '80%', w: 36, h: 46, rot: '-38deg', dur: '9s', delay: '-3s', op: 0.38 },
  { left: '91%', top: '72%', w: 28, h: 38, rot: '12deg', dur: '6.8s', delay: '-4s', op: 0.4 },
];

const SLIDE_TO_SECTION: Record<string, MenuSectionId> = {
  rose: 'roses-romance',
  tulip: 'roses-romance',
  daisy: 'sunflowers-brights',
  lavender: 'signature-bouquets',
  sunflower: 'sunflowers-brights',
  bluebell: 'signature-bouquets',
};

const SLIDE_TO_PRODUCT_ID: Record<string, string> = {
  rose: 'heirloom-rose-bunch',
  tulip: 'parrot-tulip-wrap',
  daisy: 'wild-daisy-meadow',
  lavender: 'french-lavender-bundle',
  sunflower: 'golden-sunflower-bunch',
  bluebell: 'bluebell-garden-wrap',
};

const SLIDE_TAB_LABELS: Record<string, string> = {
  rose: 'Roses',
  tulip: 'Tulips',
  daisy: 'Daisies',
  lavender: 'Lavender',
  sunflower: 'Sunflowers',
  bluebell: 'Bluebells',
};

interface WebGLHeroStageProps {
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  products: StoreProduct[];
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string; occasion?: string | null }) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onOpenBag: () => void;
  onSkipToStore: () => void;
}

export function WebGLHeroStage({
  activeCity,
  selectedPinZone,
  products,
  onOpenMenu,
  onSelectProduct,
  onQuickAdd,
  onOpenBag,
  onSkipToStore,
}: WebGLHeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SunfloraWebGLEngine | null>(null);

  const introLogoRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const finaleLayerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  const compRef = useRef<HTMLDivElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null]);
  const finaleH1Ref = useRef<HTMLHeadingElement>(null);
  const finaleH2Ref = useRef<HTMLHeadingElement>(null);

  const [slideIdx, setSlideIdx] = useState(0); // Default Heirloom Roses for Rose & White theme
  const slideIdxRef = useRef(0);
  const onOpenMenuRef = useRef(onOpenMenu);
  const [viewportInfo, setViewportInfo] = useState({ upright: false, w: 1440 });
  const [webglFallback, setWebglFallback] = useState<boolean>(() => !isWebGL2Available());

  useEffect(() => {
    slideIdxRef.current = slideIdx;
  }, [slideIdx]);

  useEffect(() => {
    onOpenMenuRef.current = onOpenMenu;
  }, [onOpenMenu]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateViewportFlags = () => {
      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      const upright = w / Math.max(1, h) < 0.9;
      const u = upright ? Math.min(w / 390, h / 844) : Math.min(w / 1440, h / 900);
      document.documentElement.style.setProperty('--u', `${u}px`);
      setViewportInfo({ upright, w });
    };
    updateViewportFlags();

    const stepFallbackSlide = (dir: 1 | -1) => {
      setSlideIdx((prev) => (prev + dir + SLIDES.length) % SLIDES.length);
    };

    // Fallback mode: skip WebGL2 completely while keeping full carousel/swipe/keyboard UX
    if (webglFallback) {
      if (introLogoRef.current) introLogoRef.current.style.display = 'none';
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = '1';
        heroLayerRef.current.style.transform = 'translate3d(0, 0, 0)';
        heroLayerRef.current.style.color = '#4E0F24';
      }
      if (tabBarRef.current) tabBarRef.current.style.opacity = '1';
      if (labelRef.current) labelRef.current.style.opacity = '1';
      if (copyRef.current) copyRef.current.style.opacity = '1';
      if (linkRef.current) linkRef.current.style.opacity = '1';
      if (compRef.current) compRef.current.style.opacity = '1';
      for (const el of lineRefs.current) {
        if (el) el.style.transform = 'translate3d(0, 0%, 0)';
      }

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          const upright = width / Math.max(1, height) < 0.9;
          const u = upright ? Math.min(width / 390, height / 844) : Math.min(width / 1440, height / 900);
          document.documentElement.style.setProperty('--u', `${u}px`);
          setViewportInfo({ upright, w: width });
        }
      });
      ro.observe(stage);

      const onKeyDown = (e: KeyboardEvent) => {
        if (window.scrollY > stage.clientHeight * 0.6) return;
        if (document.body.style.overflow === 'hidden') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepFallbackSlide(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepFallbackSlide(-1);
        }
      };
      window.addEventListener('keydown', onKeyDown);

      let startX = 0;
      let startY = 0;
      let pointerActive = false;
      const onPointerDown = (e: PointerEvent) => {
        if ((e.target as HTMLElement)?.closest('button, a')) return;
        pointerActive = true;
        startX = e.clientX;
        startY = e.clientY;
      };
      const onPointerUp = (e: PointerEvent) => {
        if (!pointerActive) return;
        pointerActive = false;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          stepFallbackSlide(dx < 0 ? 1 : -1);
        }
      };
      const onPointerCancel = () => {
        pointerActive = false;
      };
      stage.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerCancel);

      return () => {
        ro.disconnect();
        window.removeEventListener('keydown', onKeyDown);
        stage.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerCancel);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      setWebglFallback(true);
      return;
    }

    let cancelled = false;
    let engine: SunfloraWebGLEngine | null = null;
    const activateFallback = (reason: unknown) => {
      if (cancelled) return;
      console.warn('[SUNFLORA] WebGL2 unavailable, activating CSS floral fallback:', reason);
      engine?.dispose();
      engine = null;
      engineRef.current = null;
      setWebglFallback(true);
    };

    try {
      engine = new SunfloraWebGLEngine(
        canvas,
        {
          onReady: () => {
            // Engine starts directly on 01 Heirloom Roses
          },
          onError: (reason) => {
            activateFallback(reason);
          },
          onSlideSwap: (idx) => {
            setSlideIdx(idx);
          },
          onIntroLogoStyle: (opacity, visible) => {
            const el = introLogoRef.current;
            if (!el) return;
            el.style.display = visible ? 'block' : 'none';
            el.style.opacity = String(opacity);
          },
          onHeroTextStyle: (st) => {
            const layer = heroLayerRef.current;
            if (layer) {
              layer.style.opacity = String(st.layerOpacity);
              layer.style.color = st.textColorHex;
            }
            if (tabBarRef.current) tabBarRef.current.style.opacity = String(st.labelOpacity);
            if (labelRef.current) labelRef.current.style.opacity = String(st.labelOpacity);
            if (copyRef.current) copyRef.current.style.opacity = String(st.copyOpacity);
            if (linkRef.current) linkRef.current.style.opacity = String(st.linkOpacity);
            if (compRef.current) compRef.current.style.opacity = String(st.compOpacity);
            for (let i = 0; i < 3; i++) {
              const lineEl = lineRefs.current[i];
              if (lineEl) {
                lineEl.style.transform = `translate3d(0, ${st.lineOffsetsPct[i]}%, 0)`;
              }
            }
          },
          onFinaleTextStyle: (st) => {
            if (finaleH1Ref.current) {
              finaleH1Ref.current.style.opacity = String(st.h1Opacity);
              finaleH1Ref.current.style.transform = `translate3d(0, ${st.h1Y}px, 0)`;
            }
            if (finaleH2Ref.current) {
              finaleH2Ref.current.style.opacity = String(st.h2Opacity);
              finaleH2Ref.current.style.transform = `translate3d(0, ${st.h2Y}px, 0)`;
            }
          },
          onScrollOffsets: (heroY, finaleY) => {
            if (heroLayerRef.current) {
              heroLayerRef.current.style.transform = `translate3d(0, ${heroY}px, 0)`;
            }
            if (finaleLayerRef.current) {
              finaleLayerRef.current.style.transform = `translate3d(0, ${finaleY}px, 0)`;
            }
          },
        },
        slideIdxRef.current
      );
      engineRef.current = engine;
    } catch (err) {
      activateFallback(err);
      return;
    }

    const activeEngine = engine;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        activeEngine.resize(width, height);
        setViewportInfo({ upright: width / Math.max(1, height) < 0.9, w: width });
      }
    });
    ro.observe(stage);

    const onScroll = () => activeEngine.setScroll(window.scrollY);
    const onCancelGlide = () => activeEngine.cancelGlide();
    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeEngine.isNearTop()) return;
      if (document.body.style.overflow === 'hidden') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activeEngine.stepSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activeEngine.stepSlide(-1);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onCancelGlide, { passive: true });
    window.addEventListener('touchstart', onCancelGlide, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    // Drag / swipe handling
    let startX = 0;
    let startY = 0;
    let pointerActive = false;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('button, a')) return;
      if (!activeEngine.isNearTop()) return;
      pointerActive = true;
      startX = e.clientX;
      startY = e.clientY;
      activeEngine.setDragging(true);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerActive) return;
      pointerActive = false;
      activeEngine.setDragging(false);
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        activeEngine.stepSlide(dx < 0 ? 1 : -1);
      } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        const rect = stage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
        const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
        if (relX > 0.36 && relX < 0.88 && relY > 0.24 && relY < 0.86) {
          const activeSlide = SLIDES[slideIdxRef.current];
          if (activeSlide) {
            onOpenMenuRef.current({ section: SLIDE_TO_SECTION[activeSlide.id] ?? 'all' });
          }
        }
      }
    };

    const onPointerCancel = () => {
      pointerActive = false;
      activeEngine.setDragging(false);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    activeEngine.init().catch((err) => {
      activateFallback(err);
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onCancelGlide);
      window.removeEventListener('touchstart', onCancelGlide);
      window.removeEventListener('keydown', onKeyDown);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      activeEngine.dispose();
      engineRef.current = null;
    };
  }, [webglFallback]);

  const slide = SLIDES[slideIdx] ?? SLIDES[0];
  const { upright, w } = viewportInfo;
  const arrowCenterLeft = w < 340 ? '39%' : w < 620 ? '47%' : '49.8%';
  const petalPalette = FALLBACK_PETAL_COLORS[slide.id] ?? FALLBACK_PETAL_COLORS.rose;

  const handleGoToSlide = (idx: number) => {
    if (webglFallback || !engineRef.current) {
      setSlideIdx(((idx % SLIDES.length) + SLIDES.length) % SLIDES.length);
      return;
    }
    engineRef.current.goToSlide(idx);
  };

  const handleStepSlide = (dir: 1 | -1) => {
    if (webglFallback || !engineRef.current) {
      setSlideIdx((prev) => (prev + dir + SLIDES.length) % SLIDES.length);
      return;
    }
    engineRef.current.stepSlide(dir);
  };

  const handleScrollToGather = () => {
    if (webglFallback || !engineRef.current) {
      onSkipToStore();
      return;
    }
    engineRef.current.glideTo('finale');
  };

  const activeProduct = products.find((p) => p.id === SLIDE_TO_PRODUCT_ID[slide.id]);
  const cityAvail = activeProduct?.cityAvailability[activeCity.id];
  const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
  const delivery = activeProduct
    ? resolveDeliveryLabel(activeCity, selectedPinZone, Boolean(cityAvail?.sameDayEligible))
    : null;

  return (
    <section
      id="top"
      className={`main-scroll-track${webglFallback ? ' main-scroll-track--fallback' : ''}`}
      aria-label="SUNFLORA Interactive 6-Bouquet Showcase & Store Hero"
    >
      <div
        ref={stageRef}
        className={`sticky-stage${webglFallback ? ' sticky-stage--fallback' : ''}`}
        aria-roledescription="carousel"
        aria-label="Fresh real-flower bouquets"
      >
        {/* WebGL2 canvas OR pure CSS floral/petal animated fallback */}
        {webglFallback ? (
          <div
            aria-hidden="true"
            data-testid="sunflora-css-fallback"
            className="absolute inset-0 overflow-hidden transition-[background] duration-700 ease-out"
            style={{
              background: `radial-gradient(ellipse 72% 68% at 62% 48%, #ffffff 0%, ${slide.bg} 58%, #f3d5df 100%)`,
            }}
          >
            {/* Soft slow-spinning botanical light rays */}
            <div
              className="sf-fallback-rays pointer-events-none absolute left-[62%] top-[52%] h-[115vmax] w-[115vmax] opacity-35"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.65) 0deg 6deg, rgba(255,255,255,0) 6deg 22.5deg)',
                maskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 62%)',
                WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 62%)',
              }}
            />

            {/* Giant translucent serif wordmark */}
            <div
              className="font-editorial pointer-events-none absolute inset-x-0 flex select-none items-center justify-center italic"
              style={{
                top: upright ? '26%' : '23%',
                fontSize: upright ? 'clamp(72px, 21vw, 130px)' : 'clamp(140px, 16vw, 240px)',
                fontWeight: 300,
                lineHeight: 0.9,
                letterSpacing: '-0.03em',
                color: '#4E0F24',
                opacity: 0.08,
                whiteSpace: 'nowrap',
              }}
            >
              {slide.giantWord}
            </div>

            {/* Ambient resting CSS botanical petals */}
            {FALLBACK_RESTING_PETALS.map((p, idx) => (
              <span
                key={`rest-${idx}`}
                className="sf-fallback-petal-rest pointer-events-none absolute"
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    opacity: p.op,
                    borderRadius: '68% 32% 60% 40% / 74% 38% 62% 26%',
                    background: `radial-gradient(circle at 32% 28%, ${petalPalette[2]}, ${petalPalette[0]} 52%, ${petalPalette[1]} 100%)`,
                    boxShadow: '0 10px 22px -12px rgba(78, 15, 36, 0.3)',
                    filter: 'blur(0.4px)',
                    '--petal-rot': p.rot,
                    '--petal-dur': p.dur,
                    '--petal-delay': p.delay,
                  } as CSSProperties
                }
              />
            ))}

            {/* Drifting CSS flower petals */}
            {FALLBACK_DRIFTING_PETALS.map((p, idx) => (
              <span
                key={`drift-${idx}`}
                className={`${p.variant === 'a' ? 'sf-fallback-petal-a' : 'sf-fallback-petal-b'} pointer-events-none absolute -top-10`}
                style={
                  {
                    left: p.left,
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    borderRadius: '72% 28% 64% 36% / 70% 34% 66% 30%',
                    background: `radial-gradient(circle at 30% 25%, ${petalPalette[2]}, ${petalPalette[0]} 55%, ${petalPalette[1]} 100%)`,
                    boxShadow: '0 6px 14px -8px rgba(78, 15, 36, 0.28)',
                    '--petal-opacity': String(p.op),
                    '--petal-dur': p.dur,
                    '--petal-delay': p.delay,
                  } as CSSProperties
                }
              />
            ))}

            {/* Hero bouquet photography with CSS float & signature cathedral-arch framing */}
            <div
              className="pointer-events-none absolute flex items-end justify-center"
              style={{
                left: upright ? '50%' : '59%',
                top: upright ? '24%' : '23.5%',
                bottom: upright ? '44%' : '10.5%',
                width: upright ? '68%' : '30%',
                maxWidth: '420px',
                transform: 'translateX(-50%)',
              }}
            >
              <div className="sf-fallback-bouquet relative flex h-full w-full items-end justify-center">
                <div
                  key={slide.id}
                  className="sf-bouquet-enter relative flex h-full w-full items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-3xl bg-gradient-to-b from-white via-[#FBF7F4] to-[#F2E7E1] p-2.5 shadow-[0_32px_66px_-26px_rgba(42,16,25,0.42)] ring-1 ring-[#C89D7C]/50 sm:p-3"
                >
                  <div
                    className={`flex h-full w-full items-end justify-center overflow-hidden rounded-t-[999px] rounded-b-2xl ${
                      slide.backdrop === 'charcoal'
                        ? 'bg-[#2a292d] p-2.5'
                        : 'bg-white'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={`${slide.label} bouquet`}
                      className="h-full w-full object-contain object-bottom"
                    />
                  </div>
                </div>
                {/* Soft contact shadow beneath arch frame */}
                <div
                  className="pointer-events-none absolute -bottom-3 left-1/2 h-7 w-3/4 -translate-x-1/2 rounded-full blur-xl"
                  style={{ background: 'rgba(78, 15, 36, 0.2)' }}
                />
              </div>
            </div>
          </div>
        ) : (
          <canvas ref={canvasRef} className="gl-canvas" aria-hidden="true" />
        )}

        {/* Intro centered wordmark (WebGL2 only) */}
        {!webglFallback && (
          <div
            ref={introLogoRef}
            aria-hidden="true"
            className="font-editorial"
            style={{
              position: 'absolute',
              left: '50%',
              top: '80%',
              transform: 'translate(-50%, -50%)',
              color: '#8C1D40',
              fontWeight: 500,
              fontSize: 'max(32px, calc(48 * var(--u)))',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              zIndex: 15,
            }}
          >
            sunflora.
          </div>
        )}

        {/* Unified Hero Layer — 01–06 Bloom Selector + Live WebGL2 Animation + Product Info */}
        <div
          ref={heroLayerRef}
          className="layer-full"
          style={{
            color: '#4E0F24',
            zIndex: 10,
          }}
        >
          {/* 01–06 Bloom Selector Bar — directly under the unified fixed header */}
          <div
            ref={tabBarRef}
            className="pointer-events-auto absolute left-0 right-0"
            style={{
              top: '94px',
            }}
          >
            <div className="mx-auto max-w-[1440px] px-4 pt-3.5 sm:px-8 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#8C1D40]/18 pb-3">
                <div>
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-[#6B4350]">
                    Signature Collection · {activeCity.name}
                  </p>
                  <div
                    role="tablist"
                    aria-label="Choose signature bloom"
                    className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 sm:gap-x-7"
                  >
                    {SLIDES.map((s, idx) => {
                      const active = idx === slideIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => handleGoToSlide(idx)}
                          className={`relative pb-1.5 text-left whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'text-[#8C1D40]'
                              : 'text-[#6B4350] hover:text-[#8C1D40]'
                          }`}
                        >
                          <span className="tabular-nums mr-1.5 text-[10px] opacity-75">
                            {s.num}
                          </span>
                          <span
                            className={`font-editorial text-[16px] sm:text-[20px] ${
                              active ? 'italic font-medium' : 'font-normal'
                            }`}
                          >
                            {SLIDE_TAB_LABELS[s.id] ?? s.giantWord}
                          </span>
                          {active && (
                            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8C1D40]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSkipToStore}
                  className="hidden items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-[#C89D7C]/50 bg-white/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#450D20] shadow-xs transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white sm:inline-flex"
                >
                  <span>Explore Store ↓</span>
                </button>
              </div>
            </div>
          </div>

          {/* Left Copy + Live Explore Store Commerce Block */}
          <div
            className="rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3]/86 p-5 shadow-[0_28px_64px_-30px_rgba(42,16,25,0.45)] backdrop-blur-xl sm:p-6"
            style={{
              position: 'absolute',
              left: upright ? '16px' : 'calc(54 * var(--u))',
              bottom: upright ? 'calc(70 * var(--u))' : 'calc(88 * var(--u))',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              maxWidth: upright ? 'calc(100% - 32px)' : '456px',
              pointerEvents: 'auto',
            }}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <p
                ref={labelRef}
                style={{
                  margin: 0,
                  fontSize: '10.5px',
                  fontWeight: 600,
                  letterSpacing: '0.22em',
                  lineHeight: 1.2,
                  color: '#9E6B4F',
                }}
              >
                {slide.label}
              </p>
              {activeProduct?.mrp && activeProduct.mrp > activeProduct.price && (
                <span className="rounded-full bg-[#450D20] px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.1em] text-[#F6D68B] uppercase tabular-nums">
                  Save {Math.round(((activeProduct.mrp - activeProduct.price) / activeProduct.mrp) * 100)}%
                </span>
              )}
            </div>

            <h1
              aria-live="polite"
              className="font-editorial"
              style={{
                margin: 0,
                marginTop: upright ? '6px' : '10px',
                fontWeight: 500,
                fontSize: upright ? 'calc(38 * var(--u))' : 'calc(54 * var(--u))',
                lineHeight: 1.0,
                letterSpacing: '-0.02em',
                color: '#4E0F24',
              }}
            >
              <span className="headline-mask" style={{ display: 'block' }}>
                <span
                  ref={(el) => {
                    lineRefs.current[0] = el;
                  }}
                  className="headline-mask-inner"
                >
                  {slide.headline[0]}
                </span>
              </span>
              <span className="headline-mask" style={{ display: 'block' }}>
                <span
                  ref={(el) => {
                    lineRefs.current[1] = el;
                  }}
                  className="headline-mask-inner"
                >
                  {slide.headline[1]}
                </span>
              </span>
              <span
                className="headline-mask"
                style={{
                  display: 'block',
                  fontStyle: 'italic',
                  fontSize: '1.1em',
                  fontWeight: 500,
                  lineHeight: 0.96,
                  color: '#8C1D40',
                }}
              >
                <span
                  ref={(el) => {
                    lineRefs.current[2] = el;
                  }}
                  className="headline-mask-inner"
                >
                  {slide.headline[2]}
                </span>
              </span>
            </h1>

            <p
              ref={copyRef}
              style={{
                margin: 0,
                marginTop: upright ? '8px' : '12px',
                fontSize: upright ? '13px' : '14.5px',
                fontWeight: 400,
                lineHeight: 1.5,
                color: '#6B4350',
              }}
            >
              {slide.copy}
            </p>

            {/* Integrated Live Product Strip */}
            {activeProduct && (
              <div className="mt-4 flex w-full flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-[#C89D7C]/30 pt-3">
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeProduct)}
                  className="font-editorial text-left text-[19px] text-[#2A1019] underline-offset-4 hover:text-[#6E1734] hover:underline sm:text-[21px]"
                >
                  {activeProduct.name}
                </button>
                <span className="tabular-nums text-[17px] font-semibold text-[#6E1734]">
                  ₹{activeProduct.price.toLocaleString('en-IN')}
                </span>
                {activeProduct.mrp && activeProduct.mrp > activeProduct.price && (
                  <span className="tabular-nums text-[12.5px] text-[#6B4350]/70 line-through">
                    ₹{activeProduct.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                {!upright && (
                  <div className="mt-1 flex w-full flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B4350]">
                    <span>{activeProduct.sizeLabel}</span>
                    {activeProduct.vaseLife && (
                      <>
                        <span className="opacity-40">·</span>
                        <span>Lasts {activeProduct.vaseLife}</span>
                      </>
                    )}
                    {seller && delivery && (
                      <>
                        <span className="opacity-40">·</span>
                        <span className="font-medium text-[#6E1734]">{delivery.text}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Unified Primary + Secondary Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-3.5 sm:gap-4">
              {activeProduct && (
                <button
                  type="button"
                  onClick={() => {
                    onQuickAdd(activeProduct);
                    onOpenBag();
                  }}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-6 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_28px_-14px_rgba(45,6,19,0.75)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                >
                  <Plus className="h-3.5 w-3.5 text-[#F6D68B]" />
                  <span>Add Bunch</span>
                </button>
              )}

              <button
                ref={linkRef}
                type="button"
                onClick={() => onOpenMenu({ section: SLIDE_TO_SECTION[slide.id] ?? 'all' })}
                className="editorial-link whitespace-nowrap shrink-0 py-2 text-[11.5px] font-semibold tracking-[0.14em] text-[#6E1734] uppercase hover:text-[#450D20]"
              >
                <span>See Collection</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Composition Callout */}
          {!upright && (
            <div
              ref={compRef}
              className="rounded-2xl border border-[#C89D7C]/45 bg-[#FBF6F3]/85 px-5 py-3.5 text-right shadow-[0_18px_38px_-24px_rgba(42,16,25,0.35)] backdrop-blur-xl"
              style={{
                position: 'absolute',
                right: 'calc(53 * var(--u))',
                top: '214px',
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.22em',
                  lineHeight: 1.2,
                  color: '#9E6B4F',
                  textTransform: 'uppercase',
                }}
              >
                Studio Composition
              </p>
              <p
                className="font-editorial composition-line"
                style={{
                  margin: 0,
                  marginTop: '6px',
                  fontStyle: 'italic',
                  fontWeight: 500,
                  fontSize: '19px',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.2,
                  color: '#450D20',
                }}
              >
                {slide.composition}
              </p>
              {activeProduct?.fragrance && (
                <p className="mt-1.5 text-[10.5px] text-[#6B4350]">
                  Notes: <span className="font-medium text-[#6E1734]">{activeProduct.fragrance}</span>
                </p>
              )}
            </div>
          )}

          {/* Bottom Row */}
          <div
            style={{
              position: 'absolute',
              left: upright ? '20px' : 'calc(58 * var(--u))',
              right: upright ? '20px' : 'calc(56 * var(--u))',
              bottom: upright ? 'calc(26 * var(--u))' : 'calc(36 * var(--u))',
              height: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="flex items-center gap-4">
              <div
                style={{
                  fontSize: upright ? '12px' : '15px',
                  letterSpacing: '0.08em',
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  className="font-editorial tabular-nums"
                  style={{
                    fontStyle: 'italic',
                    fontWeight: 600,
                    fontSize: '1.4em',
                    marginRight: '0.28em',
                    color: '#8C1D40',
                  }}
                >
                  {slide.num}
                </span>
                <span className="tabular-nums text-[#6B4350]">/ 06</span>
              </div>
            </div>

            {/* Center arrow controls */}
            <div
              style={{
                position: 'absolute',
                left: arrowCenterLeft,
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: 'calc(8 * var(--u))',
              }}
            >
              <button
                type="button"
                aria-label="Previous bouquet"
                onClick={() => handleStepSlide(-1)}
                className="nav-arrow-btn arrow-prev text-[#8C1D40]"
                style={{ width: '44px', height: '40px' }}
              >
                <svg viewBox="0 0 29 14" fill="none" aria-hidden="true" style={{ width: '26px', height: 'auto' }}>
                  <path
                    d="M28 7H2M8 1L2 7L8 13"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next bouquet"
                onClick={() => handleStepSlide(1)}
                className="nav-arrow-btn arrow-next text-[#8C1D40]"
                style={{ width: '44px', height: '40px' }}
              >
                <svg viewBox="0 0 29 14" fill="none" aria-hidden="true" style={{ width: '26px', height: 'auto' }}>
                  <path
                    d="M1 7H27M21 1L27 7L21 13"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={handleScrollToGather}
              className="text-[#8C1D40]"
              style={{
                background: 'transparent',
                border: 0,
                padding: '6px 0',
                fontSize: upright ? '10.5px' : '12px',
                fontWeight: 600,
                letterSpacing: w < 620 ? '0.06em' : '0.18em',
                whiteSpace: 'nowrap',
              }}
            >
              {webglFallback ? 'Explore Store ↓' : 'Scroll to gather ↓'}
            </button>
          </div>
        </div>

        {/* Finale text layer (WebGL2 pinned scroll sequence) */}
        {!webglFallback && (
          <div
            ref={finaleLayerRef}
            className="layer-full"
            style={{
              color: '#2D141C',
              transform: 'translate3d(0, 100svh, 0)',
              zIndex: 11,
            }}
          >
          <h2
            ref={finaleH1Ref}
            className="font-editorial"
            style={{
              position: 'absolute',
              left: upright ? '20px' : 'calc(72 * var(--u))',
              top: upright ? '132px' : '156px',
              margin: 0,
              fontWeight: 500,
              fontSize: upright ? 'calc(42 * var(--u))' : 'calc(80 * var(--u))',
              lineHeight: 0.96,
              letterSpacing: '-0.025em',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            <span style={{ display: 'block' }}>Six Bunches.</span>
            <span
              style={{
                display: 'block',
                fontStyle: 'italic',
                color: '#8C1D40',
                letterSpacing: '-0.02em',
              }}
            >
              Freshly cut.
            </span>
          </h2>

          <h2
            ref={finaleH2Ref}
            className="font-editorial"
            style={{
              position: 'absolute',
              left: upright ? '20px' : 'calc(72 * var(--u))',
              top: upright ? '132px' : '156px',
              margin: 0,
              fontWeight: 500,
              fontSize: upright ? 'calc(42 * var(--u))' : 'calc(80 * var(--u))',
              lineHeight: 0.96,
              letterSpacing: '-0.025em',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            <span style={{ display: 'block' }}>Always Fresh.</span>
            <span
              style={{
                display: 'block',
                fontStyle: 'italic',
                color: '#8C1D40',
                letterSpacing: '-0.02em',
              }}
            >
              Always yours.
            </span>
          </h2>

          <div
            style={{
              position: 'absolute',
              right: upright ? '20px' : 'calc(58 * var(--u))',
              bottom: upright ? 'calc(30 * var(--u))' : 'calc(40 * var(--u))',
            }}
          >
            <button
              type="button"
              onClick={onSkipToStore}
              className="editorial-link whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 py-3.5 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_30px_-14px_rgba(45,6,19,0.8)] hover:brightness-110"
            >
              <span>Explore Store · {activeCity.name} ↓</span>
            </button>
          </div>
        </div>
        )}

        {/* Invisible guard cover to prevent Chromium compositing stalls */}
        {!webglFallback && <div className="chrome-guard-cover" aria-hidden="true" />}
      </div>
    </section>
  );
}

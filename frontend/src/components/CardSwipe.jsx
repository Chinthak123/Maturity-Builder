import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import LeafButton from "./LeafButton";

const GAP = 16;
const DRAG_BUFFER = 50;
const VELOCITY_THRESHOLD = 500;

const SPRING_OPTIONS = {
  type: "spring",
  stiffness: 330,
  damping: 30,
};

function CarouselCard({
  item,
  index,
  x,
  itemWidth,
  containerWidth,
  reducedMotion,
  onAction,
}) {
  const range = [
    -(index + 1) * containerWidth,
    -index * containerWidth,
    -(index - 1) * containerWidth,
  ];
  const rotateY = useTransform(x, range, [90, 0, -90], { clamp: false });

  return (
    <motion.div
      style={{
        width: itemWidth,
        minHeight: 340,
        rotateY: reducedMotion ? 0 : rotateY,
        flexShrink: 0,
      }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      transition={reducedMotion ? { duration: 0 } : SPRING_OPTIONS}
      className="skeuo-card skeuo-card-hover flex cursor-grab flex-col justify-between rounded-xl p-6 sm:p-8 active:cursor-grabbing select-none"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="skeuo-btn-cream flex h-14 w-14 items-center justify-center rounded-xl text-teal">
            {item.icon}
          </div>
          {item.badge && (
            <span className="skeuo-btn-coral px-3 py-1 rounded-xl text-ink text-xs font-heading font-bold">
              {item.badge}
            </span>
          )}
        </div>

        <h3 className="mb-2 text-xl sm:text-2xl font-heading font-bold text-ink">
          {item.title}
        </h3>

        <p className="text-base text-ink/85">
          {item.description}
        </p>
      </div>

      {item.actionLabel && (
        <LeafButton
          type="button"
          onClick={() => onAction?.(item)}
          className="mt-6 self-start"
        >
          {item.actionLabel}
        </LeafButton>
      )}
    </motion.div>
  );
}

export default function CardSwipe({
  items = [],
  prevLabel = "Previous",
  nextLabel = "Next",
  onAction,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemWidth, setItemWidth] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 640 ? 340 : 296
  );
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);

  useEffect(() => {
    const updateWidth = () => {
      setItemWidth(window.innerWidth >= 640 ? 340 : 296);
    };
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  if (!items.length) return null;

  const containerWidth = itemWidth + GAP;
  const leftConstraint = -(containerWidth * (items.length - 1));

  function handleDragEnd(_, info) {
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset < -DRAG_BUFFER || velocity < -VELOCITY_THRESHOLD) {
      setCurrentIndex((prev) => Math.min(prev + 1, items.length - 1));
    } else if (offset > DRAG_BUFFER || velocity > VELOCITY_THRESHOLD) {
      setCurrentIndex((prev) => Math.max(prev - 1, 0));
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden py-2" style={{ width: itemWidth }}>
        <motion.div
          className="flex"
          drag="x"
          dragConstraints={{ left: leftConstraint, right: 0 }}
          style={{
            gap: GAP,
            perspective: 1000,
            perspectiveOrigin: currentIndex * itemWidth + itemWidth / 2,
            x,
          }}
          onDragEnd={handleDragEnd}
          animate={{ x: -(currentIndex * containerWidth) }}
          transition={reducedMotion ? { duration: 0 } : SPRING_OPTIONS}
        >
          {items.map((item, index) => (
            <CarouselCard
              key={item.id}
              item={item}
              index={index}
              x={x}
              itemWidth={itemWidth}
              containerWidth={containerWidth}
              reducedMotion={reducedMotion}
              onAction={onAction}
            />
          ))}
        </motion.div>
      </div>

      {/* Controls: Prev arrow, clickable progress dots, Next arrow */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setCurrentIndex((p) => Math.max(p - 1, 0))}
          disabled={currentIndex === 0}
          aria-label={prevLabel}
          className="skeuo-btn-cream min-h-[44px] min-w-[44px] rounded-xl text-ink font-medium disabled:opacity-40"
        >
          ←
        </button>

        <div className="skeuo-inset flex items-center gap-2 px-3 py-2 rounded-full">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCurrentIndex(i)}
              aria-label={`${i + 1} / ${items.length}`}
              aria-current={currentIndex === i ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all duration-200 ${
                currentIndex === i ? "w-6 bg-coral shadow-sm" : "w-2.5 bg-rain/40"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCurrentIndex((p) => Math.min(p + 1, items.length - 1))}
          disabled={currentIndex === items.length - 1}
          aria-label={nextLabel}
          className="skeuo-btn-cream min-h-[44px] min-w-[44px] rounded-xl text-ink font-medium disabled:opacity-40"
        >
          →
        </button>
      </div>
    </div>
  );
}

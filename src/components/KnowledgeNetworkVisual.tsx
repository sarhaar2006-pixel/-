import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { CategoryCode } from '../data/categories.ts';
import { useI18n } from '../i18n/I18nContext.tsx';

interface NetworkNode {
  id: CategoryCode;
  cx: number;
  cy: number;
  r: number;
  tier: 'primary' | 'secondary' | 'accent';
  labelOffsetY: number;
  delay: number;
}

const NODES: NetworkNode[] = [
  { id: 'PHYS', cx: 260, cy: 190, r: 7, tier: 'accent', labelOffsetY: -16, delay: 0.1 },
  { id: 'MATH', cx: 165, cy: 118, r: 5.5, tier: 'primary', labelOffsetY: -14, delay: 0.25 },
  { id: 'SFTD', cx: 365, cy: 122, r: 6, tier: 'primary', labelOffsetY: -14, delay: 0.35 },
  { id: 'ROBO', cx: 418, cy: 235, r: 5.5, tier: 'primary', labelOffsetY: 20, delay: 0.45 },
  { id: 'CELL', cx: 138, cy: 262, r: 6, tier: 'primary', labelOffsetY: 20, delay: 0.3 },
  { id: 'BMED', cx: 236, cy: 332, r: 5.5, tier: 'accent', labelOffsetY: 20, delay: 0.5 },
  { id: 'MATS', cx: 356, cy: 316, r: 4.5, tier: 'secondary', labelOffsetY: 19, delay: 0.55 },
  { id: 'CHEM', cx: 102, cy: 185, r: 4.5, tier: 'secondary', labelOffsetY: -13, delay: 0.4 },
  { id: 'CBIO', cx: 278, cy: 96, r: 4.5, tier: 'secondary', labelOffsetY: -13, delay: 0.6 },
  { id: 'EGSD', cx: 432, cy: 146, r: 4, tier: 'secondary', labelOffsetY: -12, delay: 0.65 },
  { id: 'EAEV', cx: 180, cy: 392, r: 4, tier: 'secondary', labelOffsetY: 18, delay: 0.7 },
  { id: 'ENBM', cx: 325, cy: 392, r: 4.5, tier: 'secondary', labelOffsetY: 18, delay: 0.75 },
];

const EDGES: Array<[number, number, boolean]> = [
  [0, 1, true],
  [0, 2, true],
  [0, 3, false],
  [0, 4, true],
  [0, 5, true],
  [0, 6, false],
  [0, 8, false],
  [1, 7, false],
  [1, 8, false],
  [2, 8, true],
  [2, 3, true],
  [2, 9, false],
  [3, 6, false],
  [3, 9, false],
  [4, 7, false],
  [4, 5, true],
  [4, 10, false],
  [5, 6, true],
  [5, 10, false],
  [5, 11, false],
  [6, 11, false],
  [10, 11, false],
];

interface KnowledgeNetworkVisualProps {
  onSelectCategory?: (code: CategoryCode) => void;
}

export function KnowledgeNetworkVisual({ onSelectCategory }: KnowledgeNetworkVisualProps) {
  const { categoryName } = useI18n();
  const [hoveredCode, setHoveredCode] = useState<CategoryCode | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-1, 1], [6, -6]), {
    stiffness: 120,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-1, 1], [-7, 7]), {
    stiffness: 120,
    damping: 22,
  });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(px);
    mouseY.set(py);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredCode(null);
  }

  return (
    <div
      className="relative flex items-center justify-center [perspective:1200px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[540px] aspect-[520/470]"
      >
        <svg
          viewBox="0 0 520 470"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label="Abstract scientific knowledge network connecting research disciplines"
        >
          <defs>
            <radialGradient id="raseenNodeHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#B69A68" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#B69A68" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="raseenCoreBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#19365B" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#F7F6F2" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft atmospheric base circle */}
          <circle cx="260" cy="235" r="215" fill="url(#raseenCoreBg)" />

          {/* Delicate orbital drafting rings */}
          <motion.ellipse
            cx="260"
            cy="235"
            rx="202"
            ry="152"
            fill="none"
            stroke="#101D35"
            strokeOpacity="0.08"
            strokeWidth="0.8"
            strokeDasharray="3 6"
            transform="rotate(-14 260 235)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.ellipse
            cx="260"
            cy="235"
            rx="145"
            ry="184"
            fill="none"
            stroke="#B69A68"
            strokeOpacity="0.22"
            strokeWidth="0.7"
            transform="rotate(24 260 235)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Subtle crosshair axis lines */}
          <line x1="260" y1="24" x2="260" y2="446" stroke="#101D35" strokeOpacity="0.05" strokeWidth="0.75" />
          <line x1="36" y1="235" x2="484" y2="235" stroke="#101D35" strokeOpacity="0.05" strokeWidth="0.75" />

          {/* Animated connecting edges */}
          {EDGES.map(([aIdx, bIdx, isPrimary], i) => {
            const a = NODES[aIdx];
            const b = NODES[bIdx];
            const isHighlighted =
              hoveredCode === a.id || hoveredCode === b.id;
            return (
              <motion.line
                key={`${a.id}-${b.id}`}
                x1={a.cx}
                y1={a.cy}
                x2={b.cx}
                y2={b.cy}
                stroke={isHighlighted ? '#B69A68' : isPrimary ? '#19365B' : '#526F91'}
                strokeOpacity={isHighlighted ? 0.9 : isPrimary ? 0.28 : 0.16}
                strokeWidth={isHighlighted ? 1.5 : isPrimary ? 1.05 : 0.75}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: 1.25,
                  delay: 0.18 + i * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            );
          })}

          {/* Knowledge Nodes */}
          {NODES.map((node) => {
            const isHovered = hoveredCode === node.id;
            const fill =
              node.tier === 'accent'
                ? '#B69A68'
                : node.tier === 'primary'
                  ? '#101D35'
                  : '#526F91';

            return (
              <motion.g
                key={node.id}
                className="cursor-pointer"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.65,
                  delay: node.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => setHoveredCode(node.id)}
                onMouseLeave={() => setHoveredCode(null)}
                onClick={() => onSelectCategory?.(node.id)}
              >
                {/* Halo for accent and hovered nodes */}
                {(node.tier === 'accent' || isHovered) && (
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r={isHovered ? 24 : 18}
                    fill="url(#raseenNodeHalo)"
                  />
                )}
                {/* Outer precision ring */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r + (isHovered ? 6 : 4)}
                  fill="none"
                  stroke={isHovered ? '#B69A68' : fill}
                  strokeOpacity={isHovered ? 0.75 : 0.22}
                  strokeWidth="0.9"
                />
                {/* Core node */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r}
                  fill={isHovered ? '#B69A68' : fill}
                />
                {/* Invariant Scientific Code label */}
                <text
                  x={node.cx}
                  y={node.cy + node.labelOffsetY}
                  textAnchor="middle"
                  className="select-none font-mono text-[10px] font-medium tracking-[0.12em]"
                  fill={isHovered ? '#101D35' : '#526F91'}
                >
                  {node.id}
                </text>
              </motion.g>
            );
          })}
        </svg>

        {/* Quiet hovered category caption */}
        <div className="pointer-events-none mt-2 h-6 text-center">
          {hoveredCode && (
            <motion.span
              key={hoveredCode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-2 text-xs text-[#19365B]"
            >
              <span className="font-mono font-semibold tracking-wider text-[#B69A68]" dir="ltr">
                {hoveredCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryName(hoveredCode)}</span>
            </motion.span>
          )}
        </div>
      </motion.div>
    </div>
  );
}

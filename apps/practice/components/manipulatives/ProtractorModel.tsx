import React from 'react';
import {
  classifyAngle,
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
} from '../../lib/math/angles';
import { AngleRaySVG } from '../geometry/DrawingToolsSVG';
import { ProtractorSVG } from '../geometry/ProtractorSVG';
import type { ManipulativeProps } from './types';

export function ProtractorModel({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
}: ManipulativeProps<'protractor'>) {
  if (
    !Number.isFinite(spec.vertex.x) ||
    !Number.isFinite(spec.vertex.y) ||
    !Number.isFinite(spec.baseDeg) ||
    !Number.isFinite(spec.sweepDeg) ||
    spec.sweepDeg < 0 ||
    spec.sweepDeg > 360 ||
    !Number.isFinite(spec.radius) ||
    spec.radius <= 0
  ) {
    throw new RangeError(
      'ProtractorModel geometry must be finite and in [0, 360]',
    );
  }

  // Never reveal target sweep for unanswered draw questions
  const displayedSweep =
    spec.mode === 'explore'
      ? spec.sweepDeg
      : response?.kind === 'angle'
        ? Math.max(0, Math.min(360, response.degrees))
        : spec.purpose === 'draw'
          ? 0
          : spec.sweepDeg;

  const cx = Math.max(
    viewport.x + 120,
    Math.min(viewport.x + viewport.width - 120, spec.vertex.x),
  );
  const cy = Math.max(
    viewport.y + 120,
    Math.min(viewport.y + viewport.height - 90, spec.vertex.y),
  );
  const rayLen = Math.min(spec.radius + 36, 260);
  const cls = classifyAngle(displayedSweep);
  const canRotateArm =
    !disabled &&
    (spec.mode === 'explore' ||
      spec.purpose === 'draw' ||
      spec.purpose === 'explore');
  const canMoveVertex = !disabled && spec.mode === 'explore';
  const armRadians = ((spec.baseDeg + displayedSweep) * Math.PI) / 180;
  const armHandle = {
    x: cx + Math.cos(armRadians) * rayLen,
    y: cy - Math.sin(armRadians) * rayLen,
  };
  const rotateArm = (event: React.PointerEvent<SVGCircleElement>) => {
    if (!canRotateArm) return;
    const svg = event.currentTarget.ownerSVGElement;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(ctm.inverse());
    const absoluteDeg =
      (Math.atan2(cy - local.y, local.x - cx) * 180) / Math.PI;
    const sweepDeg = Math.round(
      (((absoluteDeg - spec.baseDeg) % 360) + 360) % 360,
    );
    if (spec.mode === 'explore') onSpecChange({ ...spec, sweepDeg });
    else onChange({ kind: 'angle', degrees: sweepDeg });
  };
  const moveVertex = (event: React.PointerEvent<SVGCircleElement>) => {
    if (!canMoveVertex) return;
    const svg = event.currentTarget.ownerSVGElement;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pointer = svg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const local = pointer.matrixTransform(ctm.inverse());
    onSpecChange({
      ...spec,
      vertex: {
        x: Math.max(
          viewport.x + 120,
          Math.min(viewport.x + viewport.width - 120, local.x),
        ),
        y: Math.max(
          viewport.y + 120,
          Math.min(viewport.y + viewport.height - 90, local.y),
        ),
      },
    });
  };

  return (
    <g data-manipulative="protractor">
      <title id={`${idPrefix}-prot-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-prot-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      {displayedSweep > 0 && (
        <path
          d={describeAngleSector(
            cx,
            cy,
            Math.min(90, spec.radius * 0.45),
            spec.baseDeg,
            displayedSweep,
          )}
          fill={cls.fill}
        />
      )}
      {displayedSweep > 0 && (
        <path
          d={describeAngleArc(
            cx,
            cy,
            Math.min(90, spec.radius * 0.45),
            spec.baseDeg,
            displayedSweep,
          )}
          fill="none"
          stroke={cls.color}
          strokeWidth={3}
        />
      )}
      {Math.abs(displayedSweep - 90) < 1e-6 && (
        <path
          d={describeRightAngleSquare(cx, cy, 24, spec.baseDeg, 1)}
          fill="none"
          stroke="#059669"
          strokeWidth={2.5}
        />
      )}
      <AngleRaySVG
        cx={cx}
        cy={cy}
        angleDeg={spec.baseDeg}
        length={rayLen}
        color="#003049"
      />
      <AngleRaySVG
        cx={cx}
        cy={cy}
        angleDeg={spec.baseDeg + displayedSweep}
        length={rayLen}
        color={cls.color}
      />
      {canRotateArm && (
        <circle
          cx={armHandle.x}
          cy={armHandle.y}
          r={13}
          fill="#FFFFFF"
          stroke={cls.color}
          strokeWidth={4}
          role="slider"
          aria-label="Rotate angle arm"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={displayedSweep}
          tabIndex={0}
          style={{ cursor: 'grab', touchAction: 'none' }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const amount = event.key === 'ArrowRight' ? 1 : -1;
            const next = Math.max(
              0,
              Math.min(
                360,
                displayedSweep + amount * (event.shiftKey ? 10 : 1),
              ),
            );
            if (spec.mode === 'explore')
              onSpecChange({ ...spec, sweepDeg: next });
            else onChange({ kind: 'angle', degrees: next });
          }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            rotateArm(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              rotateArm(event);
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId);
          }}
        />
      )}
      {spec.showInstrument && (
        <ProtractorSVG
          cx={cx}
          cy={cy}
          radius={spec.radius}
          rotationDeg={spec.baseDeg}
          opacity={0.92}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={canMoveVertex ? 11 : 6}
        fill={canMoveVertex ? '#FFFFFF' : '#2B2E44'}
        stroke={canMoveVertex ? '#2B2E44' : undefined}
        strokeWidth={canMoveVertex ? 3 : undefined}
        role={canMoveVertex ? 'slider' : undefined}
        aria-label={canMoveVertex ? 'Move protractor vertex' : undefined}
        aria-valuemin={canMoveVertex ? 0 : undefined}
        aria-valuemax={canMoveVertex ? 1280 : undefined}
        aria-valuenow={canMoveVertex ? spec.vertex.x : undefined}
        aria-valuetext={
          canMoveVertex
            ? `Vertex at ${Math.round(spec.vertex.x)}, ${Math.round(spec.vertex.y)}`
            : undefined
        }
        tabIndex={canMoveVertex ? 0 : undefined}
        style={
          canMoveVertex ? { cursor: 'move', touchAction: 'none' } : undefined
        }
        onKeyDown={(event) => {
          if (!canMoveVertex) return;
          const step = event.shiftKey ? 10 : 1;
          const dx =
            event.key === 'ArrowLeft'
              ? -step
              : event.key === 'ArrowRight'
                ? step
                : 0;
          const dy =
            event.key === 'ArrowUp'
              ? -step
              : event.key === 'ArrowDown'
                ? step
                : 0;
          if (!dx && !dy) return;
          event.preventDefault();
          onSpecChange({
            ...spec,
            vertex: {
              x: Math.max(
                viewport.x + 120,
                Math.min(viewport.x + viewport.width - 120, spec.vertex.x + dx),
              ),
              y: Math.max(
                viewport.y + 120,
                Math.min(viewport.y + viewport.height - 90, spec.vertex.y + dy),
              ),
            },
          });
        }}
        onPointerDown={(event) => {
          if (!canMoveVertex) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          moveVertex(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            moveVertex(event);
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
      />
      {spec.showNumericAngle &&
        spec.showAnswer &&
        !(spec.purpose === 'draw' && spec.mode !== 'explore' && !response) && (
          <text
            x={viewport.x + 24}
            y={viewport.y + viewport.height - 20}
            fill={cls.color}
            fontSize={20}
            fontWeight={800}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {displayedSweep}° ({cls.name})
          </text>
        )}
    </g>
  );
}

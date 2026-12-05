"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut, RotateCw, Check, Loader2 } from "lucide-react";

interface ProfilePhotoCropModalProps {
  imageSrc: string;
  fileName: string;
  onCancel: () => void;
  onConfirm: (croppedBlob: Blob, fileName: string) => Promise<void>;
}

const CROP_VIEW_SIZE = 260;
const OUTPUT_SIZE = 400;

export default function ProfilePhotoCropModal({
  imageSrc,
  fileName,
  onCancel,
  onConfirm,
}: ProfilePhotoCropModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 1, height: 1 });

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const [saving, setSaving] = useState(false);

  // Compute base scale so image covers the CROP_VIEW_SIZE square at zoom = 1
  const isRotatedOdd = rotation % 180 !== 0;
  const effectiveW = isRotatedOdd ? naturalSize.height : naturalSize.width;
  const effectiveH = isRotatedOdd ? naturalSize.width : naturalSize.height;
  const baseScale = Math.max(CROP_VIEW_SIZE / effectiveW, CROP_VIEW_SIZE / effectiveH);
  const totalScale = baseScale * zoom;

  const clampOffset = (nx: number, ny: number, nextScale = totalScale) => {
    const maxOffsetX = Math.max(0, (effectiveW * nextScale - CROP_VIEW_SIZE) / 2);
    const maxOffsetY = Math.max(0, (effectiveH * nextScale - CROP_VIEW_SIZE) / 2);
    return {
      x: Math.min(maxOffsetX, Math.max(-maxOffsetX, nx)),
      y: Math.min(maxOffsetY, Math.max(-maxOffsetY, ny)),
    };
  };

  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, rotation, naturalSize]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.origX + dx, dragStartRef.current.origY + dy));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleCropAndSave = async () => {
    if (!imgRef.current || !imgLoaded) return;
    setSaving(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const ratio = OUTPUT_SIZE / CROP_VIEW_SIZE;

      ctx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      ctx.save();
      ctx.translate(OUTPUT_SIZE / 2 + offset.x * ratio, OUTPUT_SIZE / 2 + offset.y * ratio);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(totalScale * ratio, totalScale * ratio);

      ctx.drawImage(
        imgRef.current,
        -naturalSize.width / 2,
        -naturalSize.height / 2,
        naturalSize.width,
        naturalSize.height
      );
      ctx.restore();

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png", 0.92)
      );

      if (blob) {
        const cleanBase = fileName.replace(/\.[^.]+$/, "") || "avatar";
        await onConfirm(blob, `${cleanBase}.png`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-gold-200 shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-display font-extrabold text-burgundy">
            تعديل وقص الصورة الشخصية
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="p-1.5 rounded-full hover:bg-stone-100 text-charcoal-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-charcoal-muted text-center">
          اسحب الصورة لضبط الموضع واستخدم شريط التكبير لاختيار الإطار المناسب.
        </p>

        {/* Circular Crop Viewport */}
        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: CROP_VIEW_SIZE, height: CROP_VIEW_SIZE }}
            className="relative rounded-full overflow-hidden border-4 border-gold shadow-lg bg-stone-900 select-none touch-none cursor-grab active:cursor-grabbing"
          >
            {/* Hidden img element for canvas drawing & natural dimensions */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt="معاينة الصورة"
              draggable={false}
              onLoad={(e) => {
                const target = e.currentTarget;
                setNaturalSize({
                  width: target.naturalWidth || 1,
                  height: target.naturalHeight || 1,
                });
                setImgLoaded(true);
              }}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: naturalSize.width,
                height: naturalSize.height,
                maxWidth: "none",
                maxHeight: "none",
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${totalScale})`,
                transformOrigin: "center center",
              }}
              className="pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Zoom & Rotate Controls */}
        <div className="space-y-3 bg-surface-canvas/70 p-3.5 rounded-2xl border border-surface-border">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(2)))}
              className="p-1.5 rounded-lg bg-white border border-surface-border text-charcoal hover:border-gold cursor-pointer"
              title="تصغير"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="flex-1 accent-burgundy cursor-pointer"
            />

            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(2)))}
              className="p-1.5 rounded-lg bg-white border border-surface-border text-charcoal hover:border-gold cursor-pointer"
              title="تكبير"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="p-1.5 rounded-lg bg-white border border-surface-border text-burgundy hover:border-gold cursor-pointer"
              title="تدوير 90 درجة"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="px-4 py-2.5 rounded-full border border-surface-border text-xs font-bold text-charcoal hover:bg-stone-50 cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleCropAndSave}
            disabled={saving || !imgLoaded}
            className="px-5 py-2.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-burgundy flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>قص وحفظ الصورة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

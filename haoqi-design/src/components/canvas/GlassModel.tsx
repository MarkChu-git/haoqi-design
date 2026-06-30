"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useMergedGltf } from "./useMergedGltf";
import { makeDispersionUniforms } from "./dispersionUniforms";
import { dispersionVert, dispersionFrag } from "./shaders";

export type TintConfig = {
  a: [number, number, number, number];
  b: [number, number, number, number];
  mix?: number;
  dark?: number;
};

export function GlassModel({
  url,
  scale = 1,
  layer = 10,
  tint,
  fbo,
  rotation = [0, 0, 0],
  recomputeNormals = false,
  brightness = 1,
}: {
  url: string;
  scale?: number;
  layer?: number;
  tint?: TintConfig;
  fbo: THREE.WebGLRenderTarget;
  rotation?: [number, number, number];
  recomputeNormals?: boolean;
  brightness?: number;
}) {
  const { geometry, localYRange } = useMergedGltf(url, recomputeNormals);
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => makeDispersionUniforms(), []);
  const { gl, size } = useThree();

  // keep screen resolution (drawing-buffer px) correct — used for screen-space FBO sampling
  useEffect(() => {
    const s = gl.getDrawingBufferSize(new THREE.Vector2());
    uniforms.uScreenResolutionPx.value.set(s.x || size.width, s.y || size.height);
    uniforms.uTexture.value = fbo.texture;
  }, [uniforms, gl, size.width, size.height, fbo]);

  useEffect(() => {
    uniforms.uBrightness.value = brightness;
  }, [uniforms, brightness]);

  useEffect(() => {
    uniforms.uTintLocalYRange.value.copy(localYRange);
    if (tint) {
      uniforms.uTintEnabled.value = 1;
      uniforms.uTintColorA.value.set(...tint.a);
      uniforms.uTintColorB.value.set(...tint.b);
      uniforms.uTintMix.value = tint.mix ?? 0.8;
      uniforms.uDark.value = tint.dark ?? 0;
    }
  }, [uniforms, localYRange, tint]);

  useEffect(() => {
    meshRef.current?.layers.set(layer);
  }, [layer]);

  useFrame(({ gl }) => {
    uniforms.uTexture.value = fbo.texture;
    const s = gl.getDrawingBufferSize(new THREE.Vector2());
    uniforms.uScreenResolutionPx.value.set(s.x, s.y);
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={scale} rotation={rotation}>
      <shaderMaterial
        vertexShader={dispersionVert}
        fragmentShader={dispersionFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

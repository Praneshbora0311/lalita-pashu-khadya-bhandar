"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import { ArrowRight } from "lucide-react";
import * as THREE from "three";
import { ANIMALS, type AnimalMeta, type AnimalSlug } from "@/lib/constants";

interface SceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredSlug: AnimalSlug | null;
  onHoverChange: (slug: AnimalSlug | null) => void;
  onSelectAnimal: (slug: AnimalSlug) => void;
  reducedMotion: boolean;
  heroImageUrl: string;
}

/** Shared rolling terrain elevation function so animals & grass sit flush on ground. */
function getTerrainHeight(x: number, z: number): number {
  const gentleRoll =
    Math.sin(x * 0.22) * 0.18 +
    Math.cos(z * 0.28) * 0.14 +
    Math.sin((x + z) * 0.16) * 0.1;
  // Slightly rise toward back hills
  const backSlope = z < -1.5 ? Math.min((-z - 1.5) * 0.14, 1.3) : 0;
  return gentleRoll + backSlope - 0.15;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, "rgba(12, 26, 12, 0.62)");
  grad.addColorStop(0.55, "rgba(18, 36, 14, 0.28)");
  grad.addColorStop(1, "rgba(18, 36, 14, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createCloudTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  const puffs = [
    [64, 72, 42],
    [112, 54, 48],
    [164, 62, 44],
    [202, 78, 34],
    [95, 80, 38],
  ];
  for (const [px, py, pr] of puffs) {
    const g = ctx.createRadialGradient(px, py, 2, px, py, pr);
    g.addColorStop(0, "rgba(255, 252, 245, 0.72)");
    g.addColorStop(0.65, "rgba(250, 248, 240, 0.28)");
    g.addColorStop(1, "rgba(250, 248, 240, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Full 360° seamless panoramic countryside backdrop (rolling hills + trees + sky). */
function CountrysideBackdrop({ heroImageUrl }: { heroImageUrl: string }) {
  const texture = useTexture(heroImageUrl, (tex) => {
    const t = Array.isArray(tex) ? tex[0] : tex;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.MirroredRepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    // Exact 1:1 natural photo proportions across a full 360° cylinder (no stretching, no gaps)
    t.repeat.set(6, 1);
    t.offset.set(1.5, 0);
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
  });

  return (
    <mesh position={[0, 3.15, 0]}>
      <cylinderGeometry args={[24, 24, 14.8, 72, 1, true]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} fog={false} />
    </mesh>
  );
}

/** Slowly drifting volumetric cloud puffs across the upper sky. */
function DriftingClouds({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const cloudTex = useMemo(() => createCloudTexture(), []);

  const clouds = useMemo(
    () => [
      { pos: [-14, 6.2, -11] as [number, number, number], scale: [6.4, 2.2, 1] as [number, number, number], speed: 0.14 },
      { pos: [-5, 7.0, -12] as [number, number, number], scale: [7.2, 2.5, 1] as [number, number, number], speed: 0.11 },
      { pos: [4, 6.5, -11.5] as [number, number, number], scale: [6.2, 2.1, 1] as [number, number, number], speed: 0.16 },
      { pos: [13, 6.8, -12.2] as [number, number, number], scale: [6.6, 2.2, 1] as [number, number, number], speed: 0.13 },
    ],
    [],
  );

  useEffect(() => {
    return () => {
      cloudTex.dispose();
    };
  }, [cloudTex]);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current || document.hidden) return;
    groupRef.current.children.forEach((child, idx) => {
      child.position.x += clouds[idx].speed * delta;
      if (child.position.x > 22) child.position.x = -22;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <mesh key={idx} position={c.pos} scale={c.scale}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={cloudTex}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Natural rolling meadow terrain spanning edge-to-edge seamlessly to the horizon. */
function MeadowTerrain() {
  const groundTex = useTexture("/images/meadow-ground.jpg", (tex) => {
    const t = Array.isArray(tex) ? tex[0] : tex;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 10);
  });

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(84, 46, 64, 40);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      // Subtle sunlight warmth toward right side & deeper shade near edges
      const sunFactor = THREE.MathUtils.clamp(0.84 + x * 0.015 - Math.abs(z) * 0.015, 0.72, 1.08);
      c.setRGB(0.88 * sunFactor, 0.96 * sunFactor, 0.76 * sunFactor);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={groundTex}
        vertexColors
        roughness={0.95}
        metalness={0.02}
      />
    </mesh>
  );
}

/** Instanced 3D swaying green meadow grass blades for living realism. */
function SwayingGrass({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 1150;

  const { geometry, dummy, seeds, baseColors } = useMemo(() => {
    // Tapered grass blade triangle-strip geometry
    const geo = new THREE.PlaneGeometry(0.055, 0.34, 1, 3);
    geo.translate(0, 0.17, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / 0.34;
      pos.setX(i, pos.getX(i) * (1 - t * 0.85));
    }
    geo.computeVertexNormals();

    const d = new THREE.Object3D();
    const arr: { x: number; z: number; y: number; rotY: number; scale: number; phase: number }[] = [];
    const cols: THREE.Color[] = [];

    // Deterministic pseudo-random distribution so SSR/CSR match cleanly
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 34;
      const z = rand() * 11 - 4.5;
      const y = getTerrainHeight(x, z) - 0.03;
      const rotY = rand() * Math.PI;
      const scale = 0.65 + rand() * 0.95;
      const phase = rand() * Math.PI * 2;
      arr.push({ x, z, y, rotY, scale, phase });

      const g = new THREE.Color().setHSL(
        0.24 + (rand() - 0.5) * 0.06,
        0.48 + rand() * 0.14,
        0.26 + rand() * 0.14,
      );
      cols.push(g);
    }
    return { geometry: geo, dummy: d, seeds: arr, baseColors: cols };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    seeds.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(s.scale, s.scale, s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, baseColors[i]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return () => {
      geometry.dispose();
    };
  }, [seeds, baseColors, dummy, geometry]);

  useFrame((state) => {
    if (reducedMotion || !meshRef.current || document.hidden) return;
    const t = state.clock.getElapsedTime();
    const mesh = meshRef.current;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const sway = Math.sin(t * 1.45 + s.phase + s.x * 0.35) * 0.14;
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(sway * 0.45, s.rotY, sway);
      dummy.scale.set(s.scale, s.scale, s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial
        side={THREE.DoubleSide}
        roughness={0.85}
        metalness={0}
      />
    </instancedMesh>
  );
}

/** Graceful birds soaring across the sunlit sky. */
function FlyingBirds({ reducedMotion }: { reducedMotion: boolean }) {
  const flockRef = useRef<THREE.Group>(null);
  const birds = useMemo(
    () => [
      { offset: 0, y: 4.9, z: -7.5, speed: 0.92, phase: 0, scale: 0.19 },
      { offset: 1.4, y: 5.2, z: -8.2, speed: 0.86, phase: 1.3, scale: 0.16 },
      { offset: 2.3, y: 4.6, z: -7.1, speed: 0.95, phase: 2.5, scale: 0.15 },
      { offset: 8.5, y: 5.4, z: -8.8, speed: 0.78, phase: 0.8, scale: 0.14 },
    ],
    [],
  );

  useFrame((state) => {
    if (reducedMotion || !flockRef.current || document.hidden) return;
    const t = state.clock.getElapsedTime();
    flockRef.current.children.forEach((bird, idx) => {
      const cfg = birds[idx];
      const progress = ((t * cfg.speed + cfg.offset) % 36) - 18;
      bird.position.x = progress;
      bird.position.y = cfg.y + Math.sin(t * 0.9 + cfg.phase) * 0.25;
      bird.position.z = cfg.z;

      const flap = Math.sin(t * 7.2 + cfg.phase) * 0.55;
      const leftWing = bird.children[0];
      const rightWing = bird.children[1];
      if (leftWing && rightWing) {
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
      }
    });
  });

  return (
    <group ref={flockRef}>
      {birds.map((b, idx) => (
        <group key={idx} position={[-10, b.y, b.z]} scale={b.scale}>
          <mesh rotation={[0.1, 0, 0.2]}>
            <boxGeometry args={[1.1, 0.08, 0.28]} />
            <meshBasicMaterial color="#1f2820" />
          </mesh>
          <mesh rotation={[0.1, 0, -0.2]}>
            <boxGeometry args={[1.1, 0.08, 0.28]} />
            <meshBasicMaterial color="#1f2820" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Photorealistic animated animal standing on the 3D meadow with raycast interaction. */
function AnimalFigure({
  animal,
  phase,
  shadowTex,
  isHovered,
  onHoverChange,
  onSelect,
  reducedMotion,
}: {
  animal: AnimalMeta;
  phase: number;
  shadowTex: THREE.CanvasTexture;
  isHovered: boolean;
  onHoverChange: (slug: AnimalSlug | null) => void;
  onSelect: (slug: AnimalSlug) => void;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(animal.cutoutImage, (tex) => {
    const t = Array.isArray(tex) ? tex[0] : tex;
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
  });

  // Preserve real image aspect ratio cleanly so animals are never distorted
  const img = texture.image as HTMLImageElement | undefined;
  const aspect =
    img && img.width > 0 && img.height > 0 ? img.width / img.height : animal.scale3D[0] / animal.scale3D[1];
  const height = animal.scale3D[1];
  const width = height * aspect;

  const groundY = getTerrainHeight(animal.position3D[0], animal.position3D[2]);

  useFrame((state) => {
    const group = groupRef.current;
    const mesh = spriteRef.current;
    if (!group || !mesh || document.hidden) return;

    // Gentle living breathing & subtle grazing/head sway
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      const breathe = 1 + Math.sin(t * 1.4 + phase) * 0.012;
      const sway = Math.sin(t * 0.65 + phase * 1.7) * 0.016;
      mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, (isHovered ? 1.045 : 1) * breathe, 0.1);
      mesh.scale.x = THREE.MathUtils.lerp(mesh.scale.x, isHovered ? 1.045 : 1, 0.1);
      mesh.rotation.z = sway;
    } else {
      const targetScale = isHovered ? 1.04 : 1;
      mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.14);
    }

    // Subtle face-toward-camera yaw with slight organic angle
    const cam = state.camera;
    const dx = cam.position.x - group.position.x;
    const dz = cam.position.z - group.position.z;
    const angle = Math.atan2(dx, dz);
    group.rotation.y = THREE.MathUtils.clamp(angle * 0.32, -0.35, 0.35);
  });

  return (
    <group
      ref={groupRef}
      position={[animal.position3D[0], groundY, animal.position3D[2]]}
      userData={{ animalSlug: animal.slug }}
    >
      {/* Realistic soft contact shadow directly on the grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[width * 1.02, width * 0.42]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={isHovered ? 0.92 : 0.78}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle natural ground glow ring when hovered */}
      {isHovered && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
          <ringGeometry args={[width * 0.44, width * 0.49, 40]} />
          <meshBasicMaterial
            color="#fcfaf5"
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Photorealistic cutout mesh anchored cleanly at hooves (y = 0) */}
      <mesh
        ref={spriteRef}
        position={[0, height / 2 - 0.04, 0]}
        userData={{ animalSlug: animal.slug }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          onHoverChange(animal.slug);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          onHoverChange(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(animal.slug);
        }}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.35}
          color={isHovered ? "#ffffff" : "#f4f2eb"}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle floating diegetic label on hover */}
      <Html
        position={[0, height + 0.24, 0]}
        center
        distanceFactor={9.5}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div
          className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 shadow-lg transition-all duration-200 ${
            isHovered
              ? "scale-105 border-ivory-50/90 bg-forest-950/92 text-ivory-50 opacity-100"
              : "scale-95 border-ivory-50/40 bg-forest-950/62 text-ivory-50/95 opacity-90 backdrop-blur-sm"
          }`}
        >
          <span className="text-xs font-bold tracking-wide uppercase">
            {animal.name}
          </span>
          <span className="font-marathi text-xs text-meadow-200">
            {animal.marathiName}
          </span>
          {isHovered && (
            <span className="inline-flex items-center gap-1 rounded-full bg-meadow-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ivory-50">
              Explore
              <ArrowRight className="h-2.5 w-2.5" />
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

/** Cinematic camera controller blending scroll journey + subtle pointer parallax. */
function CinematicCamera({
  scrollProgressRef,
  hoveredSlug,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredSlug: AnimalSlug | null;
  reducedMotion: boolean;
}) {
  const { camera, pointer } = useThree();
  const targetLook = useMemo(() => new THREE.Vector3(0, 1.0, -0.5), []);
  const desiredPos = useMemo(() => new THREE.Vector3(0, 2.35, 8.8), []);
  const desiredLook = useMemo(() => new THREE.Vector3(0, 1.05, -0.5), []);

  useFrame((_, delta) => {
    const step = reducedMotion ? 1 : Math.min(delta * 2.8, 0.14);
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Establishing wide vista sweeping smoothly gently forward and laterally on scroll
    const baseZ = THREE.MathUtils.lerp(9.1, 6.9, p);
    const baseY = THREE.MathUtils.lerp(2.45, 1.95, p);
    const baseX = Math.sin(p * Math.PI * 1.15) * 1.15;

    const parallaxX = reducedMotion ? 0 : pointer.x * 0.55;
    const parallaxY = reducedMotion ? 0 : pointer.y * 0.22;

    if (hoveredSlug) {
      const animal = ANIMALS.find((a) => a.slug === hoveredSlug);
      if (animal) {
        desiredPos.set(
          THREE.MathUtils.lerp(baseX + parallaxX, animal.position3D[0] * 0.42, 0.45),
          THREE.MathUtils.lerp(baseY + parallaxY, 1.85, 0.35),
          THREE.MathUtils.lerp(baseZ, 7.6, 0.35),
        );
        desiredLook.set(
          animal.position3D[0] * 0.35,
          1.05,
          animal.position3D[2] * 0.35,
        );
      }
    } else {
      desiredPos.set(baseX + parallaxX, baseY + parallaxY, baseZ);
      desiredLook.set(baseX * 0.25, THREE.MathUtils.lerp(1.12, 0.92, p), -0.6);
    }

    camera.position.lerp(desiredPos, step);
    targetLook.lerp(desiredLook, step);
    camera.lookAt(targetLook);
  });

  return null;
}

function CountrysideWorld(props: SceneProps) {
  const shadowTex = useMemo(() => createSoftShadowTexture(), []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
      document.body.style.cursor = "auto";
    };
  }, [shadowTex]);

  return (
    <>
      <color attach="background" args={["#6ba0c8"]} />
      <fog attach="fog" args={["#b8d4b5", 22, 52]} />

      {/* Warm natural morning sunlight & cool sky hemisphere fill */}
      <hemisphereLight args={["#d9ebff", "#3d5e2f", 1.15]} />
      <directionalLight position={[9, 11, 5]} intensity={1.7} color="#fff4dc" />

      <CountrysideBackdrop heroImageUrl={props.heroImageUrl} />
      <DriftingClouds reducedMotion={props.reducedMotion} />
      <FlyingBirds reducedMotion={props.reducedMotion} />
      <MeadowTerrain />
      <SwayingGrass reducedMotion={props.reducedMotion} />

      {ANIMALS.map((animal, idx) => (
        <AnimalFigure
          key={animal.slug}
          animal={animal}
          phase={idx * 1.15}
          shadowTex={shadowTex}
          isHovered={props.hoveredSlug === animal.slug}
          onHoverChange={props.onHoverChange}
          onSelect={props.onSelectAnimal}
          reducedMotion={props.reducedMotion}
        />
      ))}

      <CinematicCamera
        scrollProgressRef={props.scrollProgressRef}
        hoveredSlug={props.hoveredSlug}
        reducedMotion={props.reducedMotion}
      />
    </>
  );
}

export function CountrysideScene3D(props: SceneProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return null;
  }

  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ position: [0, 2.45, 9.1], fov: 40, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
      className="block h-full w-full"
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <Suspense fallback={null}>
        <CountrysideWorld {...props} />
      </Suspense>
    </Canvas>
  );
}

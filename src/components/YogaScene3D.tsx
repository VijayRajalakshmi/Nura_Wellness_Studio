"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Vec3, YogaPose } from "@/data/poses";
import HumanYogaModel from "@/components/HumanYogaModel";
import RiggedHumanModel from "@/components/RiggedHumanModel";

export type CameraPreset = "threeQuarter" | "front" | "side" | "top";
export type ModelMode = "avatar-female" | "avatar-athletic" | "anatomy";

interface YogaScene3DProps {
  pose: YogaPose;
  cameraPreset: CameraPreset;
  modelMode: ModelMode;
  autoRotate: boolean;
  showMuscles: boolean;
  showAlignment: boolean;
  transitionSpeed: number;
  customModelUrl: string | null;
}

const CAMERA_POSITIONS: Record<CameraPreset, Vec3> = {
  threeQuarter: [2.05, 1.5, 2.55],
  front: [0, 1.25, 3.0],
  side: [3.0, 1.2, 0.05],
  top: [0, 3.55, 0.9],
};

function CustomGlbModel({ url }: { url: string }) {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (!active) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.65 / maxDim;
        root.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        root.position.set(-center.x, -scaledBox.min.y + 0.02, -center.z);

        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(root);
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
          mixerRef.current = mixer;
        } else {
          mixerRef.current = null;
        }
        setScene(root);
      },
      undefined,
      () => {
        setScene(null);
      }
    );

    return () => {
      active = false;
      mixerRef.current?.stopAllAction();
    };
  }, [url]);

  useFrame((_, delta) => {
    mixerRef.current?.update(Math.min(delta, 0.05));
  });

  if (!scene) return null;
  return <primitive object={scene} />;
}

function ZenStudioEnvironment({ showAlignment }: { showAlignment: boolean }) {
  return (
    <group>
      {/* Soft Mint-Ivory Nura Studio Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#EBF5F0" roughness={0.92} />
      </mesh>

      {/* Nura Forest-Mint Yoga Mat */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[0.92, 0.02, 2.05]} />
        <meshStandardMaterial color="#4EA984" roughness={0.82} />
      </mesh>
      {/* Subtle Mat Center Alignment Line */}
      <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.012, 1.88]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
      </mesh>

      {/* Minimalist Zen Archway Backdrop */}
      <group position={[0, 0, -2.1]}>
        <mesh position={[0, 1.5, 0]} receiveShadow>
          <torusGeometry args={[1.55, 0.06, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#D4E8DF" roughness={0.88} />
        </mesh>
        <mesh position={[-1.55, 0.75, 0]} receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
          <meshStandardMaterial color="#D4E8DF" roughness={0.88} />
        </mesh>
        <mesh position={[1.55, 0.75, 0]} receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
          <meshStandardMaterial color="#D4E8DF" roughness={0.88} />
        </mesh>
      </group>

      {/* Nura Ceramic Accent Vessels */}
      <mesh position={[-1.25, 0.14, -1.25]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.11, 0.28, 24]} />
        <meshStandardMaterial color="#2C4A3F" roughness={0.75} />
      </mesh>
      <mesh position={[1.3, 0.09, -1.1]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.18, 24]} />
        <meshStandardMaterial color="#6BBF9C" roughness={0.8} />
      </mesh>

      {/* Optional Alignment Plumb-line & Grid */}
      {showAlignment && (
        <group>
          <gridHelper
            args={[4, 16, "#C4704F", "#D5C8B7"]}
            position={[0, 0.025, 0]}
          />
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.004, 0.004, 2.1, 8]} />
            <meshBasicMaterial color="#C4704F" transparent opacity={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CameraRig({
  preset,
  controlsRef,
}: {
  preset: CameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(...CAMERA_POSITIONS[preset]));

  useEffect(() => {
    targetPos.current.set(...CAMERA_POSITIONS[preset]);
    isTransitioning.current = true;
  }, [preset]);

  useFrame((_, delta) => {
    if (!isTransitioning.current) return;
    const factor = 1 - Math.exp(-5 * Math.min(delta, 0.05));
    camera.position.lerp(targetPos.current, factor);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0.85, 0), factor);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos.current) < 0.03) {
      isTransitioning.current = false;
    }
  });

  return null;
}

export default function YogaScene3D({
  pose,
  cameraPreset,
  modelMode,
  autoRotate,
  showMuscles,
  showAlignment,
  transitionSpeed,
  customModelUrl,
}: YogaScene3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-[#EFE7DA]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_POSITIONS[cameraPreset], fov: 40 }}
      >
        <color attach="background" args={["#F4FAF7"]} />
        <fog attach="fog" args={["#F4FAF7", 5.5, 13]} />

        {/* Warm Daylight Zen Studio Lighting */}
        <hemisphereLight args={["#FFF8EE", "#D7C9B8", 1.25]} />
        <directionalLight
          position={[3.2, 5.2, 4.2]}
          intensity={1.7}
          color="#FFF3E0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <directionalLight
          position={[-3, 2.5, -2]}
          intensity={0.65}
          color="#E2ECE0"
        />
        <pointLight
          position={[0, 2.4, 2.2]}
          intensity={0.45}
          color="#FFEBD2"
        />

        <ZenStudioEnvironment showAlignment={showAlignment} />

        {customModelUrl ? (
          <CustomGlbModel url={customModelUrl} />
        ) : modelMode === "avatar-female" ? (
          <RiggedHumanModel
            archetype={pose.archetype}
            modelPath="/models/yoga-human.glb"
            transitionSpeed={transitionSpeed}
          />
        ) : modelMode === "avatar-athletic" ? (
          <RiggedHumanModel
            archetype={pose.archetype}
            modelPath="/models/yoga-athletic.glb"
            transitionSpeed={transitionSpeed}
          />
        ) : (
          <HumanYogaModel
            jointPose={pose.jointPose}
            targetMuscles={pose.targetMuscles}
            showMuscles={showMuscles}
            transitionSpeed={transitionSpeed}
          />
        )}

        <ContactShadows
          position={[0, 0.022, 0]}
          opacity={0.38}
          scale={5}
          blur={2.2}
          far={2.5}
          color="#5A4634"
        />

        <Sparkles
          count={26}
          scale={[3.2, 2.2, 3.2]}
          position={[0, 1.1, 0]}
          size={1.6}
          speed={0.2}
          opacity={0.35}
          color="#D5B273"
        />

        <CameraRig preset={cameraPreset} controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          target={[0, 0.85, 0]}
          enablePan={false}
          minDistance={1.4}
          maxDistance={5.2}
          maxPolarAngle={Math.PI / 2 - 0.05}
          autoRotate={autoRotate}
          autoRotateSpeed={0.85}
        />
      </Canvas>
    </div>
  );
}

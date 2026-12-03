"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { JointPose, MuscleZone, Vec3 } from "@/data/poses";

interface HumanYogaModelProps {
  jointPose: JointPose;
  targetMuscles: MuscleZone[];
  showMuscles: boolean;
  transitionSpeed: number;
}

function createLathe(
  points: [number, number][],
  segments = 28
): THREE.LatheGeometry {
  const vecs = points.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  geo.computeVertexNormals();
  return geo;
}

function lerpEuler(
  obj: THREE.Object3D | null,
  target: Vec3,
  factor: number
) {
  if (!obj) return;
  obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, target[0], factor);
  obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, target[1], factor);
  obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, target[2], factor);
}

export default function HumanYogaModel({
  jointPose,
  targetMuscles,
  showMuscles,
  transitionSpeed,
}: HumanYogaModelProps) {
  const pelvisRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const chestRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const breathRingRef = useRef<THREE.Mesh>(null);

  const activeSet = useMemo(() => new Set(targetMuscles), [targetMuscles]);

  // Sculpted anatomical geometries via LatheGeometry (computed once)
  const geometries = useMemo(() => {
    // Pelvis / Hips (y: -0.09 to +0.13)
    const pelvis = createLathe([
      [0.01, -0.095],
      [0.105, -0.075],
      [0.138, -0.025],
      [0.145, 0.03],
      [0.134, 0.085],
      [0.114, 0.125],
      [0.08, 0.132],
    ]);

    // Waist / Abdomen (y: -0.02 to +0.23)
    const waist = createLathe([
      [0.08, -0.02],
      [0.114, 0.0],
      [0.105, 0.06],
      [0.102, 0.11],
      [0.112, 0.17],
      [0.126, 0.22],
      [0.09, 0.232],
    ]);

    // Upper Torso / Ribcage (y: -0.02 to +0.25)
    const chest = createLathe([
      [0.09, -0.02],
      [0.126, 0.0],
      [0.138, 0.065],
      [0.144, 0.135],
      [0.136, 0.195],
      [0.092, 0.232],
      [0.052, 0.248],
    ]);

    // Neck (y: -0.02 to +0.11)
    const neck = createLathe(
      [
        [0.058, -0.015],
        [0.048, 0.02],
        [0.043, 0.065],
        [0.045, 0.105],
      ],
      22
    );

    // Upper Arm (hanging -Y: 0 to -0.275)
    const upperArm = createLathe(
      [
        [0.01, 0.02],
        [0.048, 0.0],
        [0.051, -0.05],
        [0.047, -0.13],
        [0.041, -0.21],
        [0.036, -0.275],
      ],
      22
    );

    // Forearm (hanging -Y: 0 to -0.255)
    const forearm = createLathe(
      [
        [0.036, 0.005],
        [0.041, -0.045],
        [0.038, -0.105],
        [0.031, -0.18],
        [0.024, -0.248],
        [0.022, -0.258],
      ],
      20
    );

    // Thigh (hanging -Y: 0 to -0.43)
    const thigh = createLathe(
      [
        [0.01, 0.035],
        [0.072, 0.005],
        [0.082, -0.06],
        [0.078, -0.15],
        [0.068, -0.27],
        [0.056, -0.37],
        [0.05, -0.43],
      ],
      24
    );

    // Calf / Shin (hanging -Y: 0 to -0.415)
    const calf = createLathe(
      [
        [0.048, 0.005],
        [0.053, -0.05],
        [0.059, -0.125],
        [0.054, -0.2],
        [0.041, -0.305],
        [0.032, -0.385],
        [0.031, -0.415],
      ],
      24
    );

    return {
      pelvis,
      waist,
      chest,
      neck,
      upperArm,
      forearm,
      thigh,
      calf,
    };
  }, []);

  // Warm natural human skin & soft zen yoga apparel palette
  const skinColor = "#D4A37E";
  const skinHighlight = "#E07A55";
  const topSage = "#586F56";
  const leggingDeep = "#3B4C3A";
  const hairDark = "#271E1A";
  const goldAccent = "#D2AA62";

  const skinProps = (zone?: MuscleZone) => {
    const active = zone && showMuscles && activeSet.has(zone);
    return {
      color: active ? skinHighlight : skinColor,
      emissive: active ? "#C45D36" : "#000000",
      emissiveIntensity: active ? 0.28 : 0,
      roughness: 0.58,
      metalness: 0.02,
      sheen: 0.35,
      sheenRoughness: 0.65,
      sheenColor: "#F3D3BC",
    };
  };

  const fabricProps = (zone: MuscleZone, baseColor: string) => {
    const active = showMuscles && activeSet.has(zone);
    return {
      color: active ? "#C96A47" : baseColor,
      emissive: active ? "#B5522F" : "#000000",
      emissiveIntensity: active ? 0.32 : 0,
      roughness: 0.78,
      metalness: 0.02,
      sheen: 0.4,
      sheenRoughness: 0.8,
      sheenColor: "#9CAF99",
    };
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-5.0 * transitionSpeed * dt);
    const t = state.clock.elapsedTime;
    const breath = Math.sin(t * 1.15);

    if (pelvisRef.current) {
      pelvisRef.current.position.x = THREE.MathUtils.lerp(
        pelvisRef.current.position.x,
        jointPose.pelvisPos[0],
        factor
      );
      pelvisRef.current.position.y = THREE.MathUtils.lerp(
        pelvisRef.current.position.y,
        jointPose.pelvisPos[1] + breath * 0.007,
        factor
      );
      pelvisRef.current.position.z = THREE.MathUtils.lerp(
        pelvisRef.current.position.z,
        jointPose.pelvisPos[2],
        factor
      );
      lerpEuler(pelvisRef.current, jointPose.pelvisRot, factor);
    }

    lerpEuler(spineRef.current, jointPose.spineRot, factor);

    if (chestRef.current) {
      lerpEuler(
        chestRef.current,
        [
          jointPose.chestRot[0] - breath * 0.015,
          jointPose.chestRot[1],
          jointPose.chestRot[2],
        ],
        factor
      );
      const scaleBreath = 1 + breath * 0.022;
      chestRef.current.scale.set(scaleBreath, 1, scaleBreath);
    }

    lerpEuler(neckRef.current, jointPose.neckRot, factor);
    lerpEuler(leftShoulderRef.current, jointPose.leftShoulder, factor);
    lerpEuler(leftElbowRef.current, jointPose.leftElbow, factor);
    lerpEuler(rightShoulderRef.current, jointPose.rightShoulder, factor);
    lerpEuler(rightElbowRef.current, jointPose.rightElbow, factor);
    lerpEuler(leftHipRef.current, jointPose.leftHip, factor);
    lerpEuler(leftKneeRef.current, jointPose.leftKnee, factor);
    lerpEuler(rightHipRef.current, jointPose.rightHip, factor);
    lerpEuler(rightKneeRef.current, jointPose.rightKnee, factor);

    if (breathRingRef.current) {
      const s = 1 + breath * 0.08;
      breathRingRef.current.scale.set(s, s, 1);
    }
  });

  const renderHand = (side: "left" | "right") => {
    const mirror = side === "left" ? 1 : -1;
    return (
      <group position={[0, -0.258, 0]}>
        {/* Palm */}
        <mesh position={[0, -0.036, 0.004]} scale={[0.85, 1, 0.42]} castShadow>
          <sphereGeometry args={[0.038, 16, 16]} />
          <meshPhysicalMaterial {...skinProps()} />
        </mesh>
        {/* Four tapered fingers */}
        {[-0.018, -0.006, 0.006, 0.018].map((offset, idx) => {
          const len = idx === 1 || idx === 2 ? 0.052 : 0.044;
          return (
            <mesh
              key={idx}
              position={[offset * mirror, -0.082, 0.005]}
              castShadow
            >
              <capsuleGeometry args={[0.0062, len, 6, 10]} />
              <meshPhysicalMaterial {...skinProps()} />
            </mesh>
          );
        })}
        {/* Thumb */}
        <mesh
          position={[-0.026 * mirror, -0.048, 0.018]}
          rotation={[0.25, 0, -0.45 * mirror]}
          castShadow
        >
          <capsuleGeometry args={[0.0072, 0.034, 6, 10]} />
          <meshPhysicalMaterial {...skinProps()} />
        </mesh>
      </group>
    );
  };

  const renderFoot = () => (
    <group position={[0, -0.415, 0]}>
      {/* Ankle & Heel */}
      <mesh position={[0, -0.012, -0.012]} castShadow>
        <sphereGeometry args={[0.032, 14, 14]} />
        <meshPhysicalMaterial {...skinProps()} />
      </mesh>
      {/* Arched Midfoot & Forefoot */}
      <mesh
        position={[0, -0.025, 0.052]}
        rotation={[Math.PI / 2 - 0.06, 0, 0]}
        scale={[1.05, 1.0, 0.62]}
        castShadow
      >
        <capsuleGeometry args={[0.034, 0.092, 10, 14]} />
        <meshPhysicalMaterial {...skinProps()} />
      </mesh>
      {/* Subtle Toes */}
      {[-0.02, -0.01, 0.0, 0.01, 0.02].map((xOff, i) => (
        <mesh
          key={i}
          position={[xOff, -0.033, 0.118 - i * 0.003]}
          castShadow
        >
          <sphereGeometry args={[i === 0 ? 0.0095 : 0.0075, 10, 10]} />
          <meshPhysicalMaterial {...skinProps()} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group>
      {/* Breathing Prana Aura Ring on Yoga Mat */}
      <mesh
        ref={breathRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.022, 0]}
      >
        <ringGeometry args={[0.52, 0.56, 56]} />
        <meshBasicMaterial
          color="#C9A461"
          transparent
          opacity={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* PELVIS / HIPS ROOT */}
      <group ref={pelvisRef} position={jointPose.pelvisPos}>
        <mesh
          geometry={geometries.pelvis}
          scale={[1.18, 1, 0.84]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial {...fabricProps("hips", leggingDeep)} />
        </mesh>

        {/* High-waisted Yoga Legging Band */}
        <mesh position={[0, 0.112, 0]} scale={[1.15, 1, 0.83]}>
          <cylinderGeometry args={[0.112, 0.118, 0.035, 28]} />
          <meshPhysicalMaterial {...fabricProps("core", "#314030")} />
        </mesh>

        {/* SPINE / WAIST */}
        <group ref={spineRef} position={[0, 0.11, 0]}>
          <mesh
            geometry={geometries.waist}
            scale={[1.14, 1, 0.8]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial {...fabricProps("core", topSage)} />
          </mesh>

          {/* Subtle Spine Contour Accent on Back */}
          <mesh position={[0, 0.11, -0.088]} castShadow>
            <capsuleGeometry args={[0.016, 0.17, 8, 12]} />
            <meshPhysicalMaterial {...fabricProps("spine", "#6E856C")} />
          </mesh>

          {/* CHEST / RIBCAGE */}
          <group ref={chestRef} position={[0, 0.21, 0]}>
            <mesh
              geometry={geometries.chest}
              scale={[1.22, 1, 0.82]}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial {...fabricProps("spine", topSage)} />
            </mesh>

            {/* Contoured Chest Silhouette */}
            <mesh
              position={[-0.056, 0.085, 0.088]}
              scale={[1.05, 0.92, 0.78]}
              castShadow
            >
              <sphereGeometry args={[0.058, 18, 18]} />
              <meshPhysicalMaterial {...fabricProps("spine", topSage)} />
            </mesh>
            <mesh
              position={[0.056, 0.085, 0.088]}
              scale={[1.05, 0.92, 0.78]}
              castShadow
            >
              <sphereGeometry args={[0.058, 18, 18]} />
              <meshPhysicalMaterial {...fabricProps("spine", topSage)} />
            </mesh>

            {/* Upper Chest / Collarbone Skin Neckline */}
            <mesh
              position={[0, 0.205, 0.025]}
              scale={[1.15, 0.55, 0.85]}
              castShadow
            >
              <sphereGeometry args={[0.085, 20, 16]} />
              <meshPhysicalMaterial {...skinProps("shoulders")} />
            </mesh>

            {/* Trapezius / Shoulder Line */}
            <mesh
              position={[0, 0.195, -0.005]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <capsuleGeometry args={[0.048, 0.27, 12, 20]} />
              <meshPhysicalMaterial {...skinProps("shoulders")} />
            </mesh>

            {/* NECK & SCULPTED HUMAN HEAD */}
            <group ref={neckRef} position={[0, 0.235, 0]}>
              <mesh geometry={geometries.neck} castShadow>
                <meshPhysicalMaterial {...skinProps()} />
              </mesh>

              {/* Head Group */}
              <group position={[0, 0.185, 0.012]}>
                {/* Cranium */}
                <mesh scale={[0.9, 1.08, 0.96]} castShadow>
                  <sphereGeometry args={[0.104, 28, 28]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>

                {/* Soft Jaw & Chin */}
                <mesh
                  position={[0, -0.056, 0.026]}
                  scale={[0.78, 0.85, 0.85]}
                  castShadow
                >
                  <sphereGeometry args={[0.064, 20, 20]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>

                {/* Sculpted Nose */}
                <mesh
                  position={[0, -0.006, 0.1]}
                  rotation={[0.22, 0, 0]}
                  castShadow
                >
                  <coneGeometry args={[0.013, 0.036, 12]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>

                {/* Serene Closed Meditative Eyelids */}
                <mesh
                  position={[-0.034, 0.012, 0.092]}
                  rotation={[0, -0.22, -0.08]}
                >
                  <capsuleGeometry args={[0.0025, 0.018, 4, 8]} />
                  <meshStandardMaterial color="#3B2A22" roughness={0.9} />
                </mesh>
                <mesh
                  position={[0.034, 0.012, 0.092]}
                  rotation={[0, 0.22, 0.08]}
                >
                  <capsuleGeometry args={[0.0025, 0.018, 4, 8]} />
                  <meshStandardMaterial color="#3B2A22" roughness={0.9} />
                </mesh>

                {/* Soft Eyebrows */}
                <mesh
                  position={[-0.034, 0.03, 0.092]}
                  rotation={[0, -0.2, 0.12]}
                >
                  <capsuleGeometry args={[0.003, 0.022, 4, 8]} />
                  <meshStandardMaterial color={hairDark} roughness={0.9} />
                </mesh>
                <mesh
                  position={[0.034, 0.03, 0.092]}
                  rotation={[0, 0.2, -0.12]}
                >
                  <capsuleGeometry args={[0.003, 0.022, 4, 8]} />
                  <meshStandardMaterial color={hairDark} roughness={0.9} />
                </mesh>

                {/* Calm Gentle Lips */}
                <mesh
                  position={[0, -0.044, 0.086]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <capsuleGeometry args={[0.0055, 0.022, 6, 10]} />
                  <meshStandardMaterial color="#B97261" roughness={0.65} />
                </mesh>

                {/* Subtle Bindi / Holistic Accent */}
                <mesh position={[0, 0.032, 0.099]}>
                  <sphereGeometry args={[0.0045, 10, 10]} />
                  <meshStandardMaterial color="#C4704F" roughness={0.4} />
                </mesh>

                {/* Ears */}
                <mesh
                  position={[-0.092, -0.004, -0.005]}
                  scale={[0.45, 1, 0.7]}
                  castShadow
                >
                  <sphereGeometry args={[0.024, 12, 12]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>
                <mesh
                  position={[0.092, -0.004, -0.005]}
                  scale={[0.45, 1, 0.7]}
                  castShadow
                >
                  <sphereGeometry args={[0.024, 12, 12]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>

                {/* Sculpted Hair Cap & Neat Yoga Bun */}
                <mesh
                  position={[0, 0.028, -0.024]}
                  scale={[0.96, 1.05, 1.02]}
                  castShadow
                >
                  <sphereGeometry args={[0.105, 24, 24]} />
                  <meshStandardMaterial color={hairDark} roughness={0.68} />
                </mesh>
                {/* Hair Bun */}
                <mesh position={[0, 0.068, -0.118]} castShadow>
                  <sphereGeometry args={[0.052, 20, 20]} />
                  <meshStandardMaterial color={hairDark} roughness={0.68} />
                </mesh>
                {/* Warm Gold Hair Tie */}
                <mesh
                  position={[0, 0.056, -0.098]}
                  rotation={[0.95, 0, 0]}
                  castShadow
                >
                  <torusGeometry args={[0.044, 0.007, 10, 24]} />
                  <meshStandardMaterial
                    color={goldAccent}
                    roughness={0.35}
                    metalness={0.45}
                  />
                </mesh>
              </group>
            </group>

            {/* LEFT ARM (+X) */}
            <group ref={leftShoulderRef} position={[0.195, 0.19, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.052, 18, 18]} />
                <meshPhysicalMaterial {...skinProps("shoulders")} />
              </mesh>
              <mesh geometry={geometries.upperArm} castShadow>
                <meshPhysicalMaterial {...skinProps("shoulders")} />
              </mesh>
              <group ref={leftElbowRef} position={[0, -0.275, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.036, 16, 16]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>
                <mesh geometry={geometries.forearm} castShadow>
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>
                {renderHand("left")}
              </group>
            </group>

            {/* RIGHT ARM (-X) */}
            <group ref={rightShoulderRef} position={[-0.195, 0.19, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.052, 18, 18]} />
                <meshPhysicalMaterial {...skinProps("shoulders")} />
              </mesh>
              <mesh geometry={geometries.upperArm} castShadow>
                <meshPhysicalMaterial {...skinProps("shoulders")} />
              </mesh>
              <group ref={rightElbowRef} position={[0, -0.275, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.036, 16, 16]} />
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>
                <mesh geometry={geometries.forearm} castShadow>
                  <meshPhysicalMaterial {...skinProps()} />
                </mesh>
                {renderHand("right")}
              </group>
            </group>
          </group>
        </group>

        {/* LEFT LEG (+X) */}
        <group ref={leftHipRef} position={[0.098, -0.04, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.072, 18, 18]} />
            <meshPhysicalMaterial {...fabricProps("hips", leggingDeep)} />
          </mesh>
          <mesh geometry={geometries.thigh} castShadow receiveShadow>
            <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.43, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
            </mesh>
            <mesh geometry={geometries.calf} castShadow receiveShadow>
              <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
            </mesh>
            {/* Bare Ankle Cuff Transition */}
            <mesh position={[0, -0.375, 0]} castShadow>
              <cylinderGeometry args={[0.034, 0.031, 0.065, 18]} />
              <meshPhysicalMaterial {...skinProps()} />
            </mesh>
            {renderFoot()}
          </group>
        </group>

        {/* RIGHT LEG (-X) */}
        <group ref={rightHipRef} position={[-0.098, -0.04, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.072, 18, 18]} />
            <meshPhysicalMaterial {...fabricProps("hips", leggingDeep)} />
          </mesh>
          <mesh geometry={geometries.thigh} castShadow receiveShadow>
            <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.43, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
            </mesh>
            <mesh geometry={geometries.calf} castShadow receiveShadow>
              <meshPhysicalMaterial {...fabricProps("legs", leggingDeep)} />
            </mesh>
            {/* Bare Ankle Cuff Transition */}
            <mesh position={[0, -0.375, 0]} castShadow>
              <cylinderGeometry args={[0.034, 0.031, 0.065, 18]} />
              <meshPhysicalMaterial {...skinProps()} />
            </mesh>
            {renderFoot()}
          </group>
        </group>
      </group>
    </group>
  );
}

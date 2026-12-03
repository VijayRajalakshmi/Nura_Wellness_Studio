"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { PoseArchetype, Vec3 } from "@/data/poses";

interface RiggedHumanModelProps {
  archetype: PoseArchetype;
  modelPath: string;
  transitionSpeed: number;
}

interface MixamoBonePose {
  /** Offset in meters relative to standing hip position [x, y, z] (world Y-up) */
  hipsOffset?: Vec3;
  /** Delta Euler rotations [rx, ry, rz] applied in each bone's local rest space */
  hips?: Vec3;
  spine?: Vec3;
  spine1?: Vec3;
  spine2?: Vec3;
  neck?: Vec3;
  head?: Vec3;
  leftShoulder?: Vec3;
  leftArm?: Vec3;
  leftForeArm?: Vec3;
  rightShoulder?: Vec3;
  rightArm?: Vec3;
  rightForeArm?: Vec3;
  leftUpLeg?: Vec3;
  leftLeg?: Vec3;
  rightUpLeg?: Vec3;
  rightLeg?: Vec3;
}

// Mixamo T-Pose local bone delta rotations for each of the 10 Yoga & Naturopathy poses:
// - LeftArm:  +Z lifts arm UP, -Z lowers arm DOWN (-1.38 = relaxed at side); +X swings forward
// - RightArm: -Z lifts arm UP, +Z lowers arm DOWN (+1.38 = relaxed at side); -X swings forward
// - LeftForeArm:  +X bends elbow forward/inward
// - RightForeArm: -X bends elbow forward/inward
// - LeftUpLeg / RightUpLeg: +X lifts thigh forward, -X extends thigh back; +/-Z abducts leg out
// - LeftLeg / RightLeg:     -X bends knee backward naturally
const MIXAMO_YOGA_POSES: Record<string, MixamoBonePose> = {
  tadasana: {
    hipsOffset: [0, 0, 0],
    leftArm: [0.05, 0, -1.38],
    leftForeArm: [0.08, 0, 0],
    rightArm: [-0.05, 0, 1.38],
    rightForeArm: [-0.08, 0, 0],
  },
  vrikshasana: {
    hipsOffset: [0, 0, 0],
    spine1: [-0.04, 0, 0],
    leftArm: [0.1, 0, 1.25],
    leftForeArm: [0.32, 0, 0.2],
    rightArm: [-0.1, 0, -1.25],
    rightForeArm: [-0.32, 0, -0.2],
    rightUpLeg: [0.65, -0.85, -0.65],
    rightLeg: [-1.85, 0, 0],
  },
  sukhasana: {
    hipsOffset: [0, -0.78, 0],
    spine: [0.04, 0, 0],
    head: [0.06, 0, 0],
    leftArm: [0.45, 0.25, -1.05],
    leftForeArm: [1.55, 0, 0.35],
    rightArm: [-0.45, -0.25, 1.05],
    rightForeArm: [-1.55, 0, -0.35],
    leftUpLeg: [1.32, 0.58, 0.52],
    leftLeg: [-2.05, 0, 0],
    rightUpLeg: [1.32, -0.58, -0.52],
    rightLeg: [-2.05, 0, 0],
  },
  "virabhadrasana-2": {
    hipsOffset: [0, -0.18, 0],
    hips: [0, 0.12, 0],
    head: [0, 0.72, 0],
    leftArm: [0, 0, -0.04],
    rightArm: [0, 0, 0.04],
    leftUpLeg: [0.3, 0.42, 0.72],
    leftLeg: [-0.82, 0, 0],
    rightUpLeg: [-0.05, -0.15, -0.58],
    rightLeg: [-0.05, 0, 0],
  },
  utkatasana: {
    hipsOffset: [0, -0.24, -0.14],
    hips: [0.26, 0, 0],
    spine: [0.18, 0, 0],
    spine2: [-0.12, 0, 0],
    head: [-0.14, 0, 0],
    leftArm: [0.75, 0, 1.05],
    leftForeArm: [0.08, 0, 0],
    rightArm: [-0.75, 0, -1.05],
    rightForeArm: [-0.08, 0, 0],
    leftUpLeg: [1.05, 0, 0.04],
    leftLeg: [-1.15, 0, 0],
    rightUpLeg: [1.05, 0, -0.04],
    rightLeg: [-1.15, 0, 0],
  },
  trikonasana: {
    hipsOffset: [0, -0.12, 0],
    hips: [0, 0, -0.18],
    spine: [0, 0, -0.45],
    spine1: [0, 0, -0.38],
    spine2: [0, 0.08, -0.28],
    head: [0, -0.45, 0.35],
    leftArm: [0, 0, 0.08],
    rightArm: [0, 0, -0.08],
    leftUpLeg: [0.05, 0.25, 0.56],
    rightUpLeg: [0.05, -0.1, -0.52],
  },
  "adho-mukha-svanasana": {
    hipsOffset: [0, -0.18, -0.08],
    hips: [1.85, 0, 0],
    spine: [0.12, 0, 0],
    spine1: [0.08, 0, 0],
    leftArm: [0.18, 0, 1.38],
    rightArm: [-0.18, 0, -1.38],
    leftUpLeg: [1.08, 0, 0.06],
    leftLeg: [-0.08, 0, 0],
    rightUpLeg: [1.08, 0, -0.06],
    rightLeg: [-0.08, 0, 0],
  },
  bhujangasana: {
    hipsOffset: [0, -0.82, -0.12],
    hips: [1.42, 0, 0],
    spine: [-0.36, 0, 0],
    spine1: [-0.36, 0, 0],
    spine2: [-0.32, 0, 0],
    head: [-0.24, 0, 0],
    leftArm: [0.55, 0, -0.95],
    leftForeArm: [0.9, 0, 0],
    rightArm: [-0.55, 0, 0.95],
    rightForeArm: [-0.9, 0, 0],
    leftUpLeg: [-0.08, 0, 0.06],
    rightUpLeg: [-0.08, 0, -0.06],
  },
  balasana: {
    hipsOffset: [0, -0.74, -0.22],
    hips: [1.18, 0, 0],
    spine: [0.25, 0, 0],
    spine1: [0.22, 0, 0],
    spine2: [0.18, 0, 0],
    head: [0.15, 0, 0],
    leftArm: [0.25, 0, 1.32],
    leftForeArm: [0.18, 0, 0],
    rightArm: [-0.25, 0, -1.32],
    rightForeArm: [-0.18, 0, 0],
    leftUpLeg: [2.05, 0.16, 0.22],
    leftLeg: [-2.35, 0, 0],
    rightUpLeg: [2.05, -0.16, -0.22],
    rightLeg: [-2.35, 0, 0],
  },
  "setu-bandhasana": {
    hipsOffset: [0, -0.54, 0],
    hips: [-1.15, 0, 0],
    spine: [-0.22, 0, 0],
    spine1: [-0.18, 0, 0],
    neck: [0.28, 0, 0],
    leftArm: [-0.15, 0, -1.25],
    rightArm: [0.15, 0, 1.25],
    leftUpLeg: [0.32, 0, 0.05],
    leftLeg: [-1.42, 0, 0],
    rightUpLeg: [0.32, 0, -0.05],
    rightLeg: [-1.42, 0, 0],
  },
};

const BONE_MAP: [keyof Omit<MixamoBonePose, "hipsOffset">, string][] = [
  ["hips", "mixamorigHips"],
  ["spine", "mixamorigSpine"],
  ["spine1", "mixamorigSpine1"],
  ["spine2", "mixamorigSpine2"],
  ["neck", "mixamorigNeck"],
  ["head", "mixamorigHead"],
  ["leftShoulder", "mixamorigLeftShoulder"],
  ["leftArm", "mixamorigLeftArm"],
  ["leftForeArm", "mixamorigLeftForeArm"],
  ["rightShoulder", "mixamorigRightShoulder"],
  ["rightArm", "mixamorigRightArm"],
  ["rightForeArm", "mixamorigRightForeArm"],
  ["leftUpLeg", "mixamorigLeftUpLeg"],
  ["leftLeg", "mixamorigLeftLeg"],
  ["rightUpLeg", "mixamorigRightUpLeg"],
  ["rightLeg", "mixamorigRightLeg"],
];

export default function RiggedHumanModel({
  archetype,
  modelPath,
  transitionSpeed,
}: RiggedHumanModelProps) {
  const [rootGroup, setRootGroup] = useState<THREE.Group | null>(null);
  const bonesRef = useRef<Record<string, THREE.Object3D>>({});
  const restQuatsRef = useRef<Record<string, THREE.Quaternion>>({});
  const hipsRestPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const breathRingRef = useRef<THREE.Mesh>(null);

  const tempEuler = useMemo(() => new THREE.Euler(), []);
  const tempDeltaQ = useMemo(() => new THREE.Quaternion(), []);
  const tempTargetQ = useMemo(() => new THREE.Quaternion(), []);
  const tempTargetPos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    let active = true;
    setRootGroup(null);
    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        if (!active) return;
        const root = gltf.scene;

        // Normalize standing height to ~1.68m on the yoga mat
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 1.68 / (size.y || 1.7);
        root.scale.multiplyScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        root.position.set(-center.x, -scaledBox.min.y + 0.02, -center.z);

        const bones: Record<string, THREE.Object3D> = {};
        const restQuats: Record<string, THREE.Quaternion> = {};

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.frustumCulled = false;
          }
          const normalized = obj.name.replace(/:/g, "");
          if (normalized.startsWith("mixamorig")) {
            bones[normalized] = obj;
            restQuats[normalized] = obj.quaternion.clone();
          }
        });

        if (bones["mixamorigHips"]) {
          hipsRestPosRef.current.copy(bones["mixamorigHips"].position);
        }

        bonesRef.current = bones;
        restQuatsRef.current = restQuats;
        setRootGroup(root);
      },
      undefined,
      () => {
        setRootGroup(null);
      }
    );

    return () => {
      active = false;
    };
  }, [modelPath]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-5.0 * transitionSpeed * dt);
    const t = state.clock.elapsedTime;
    const breath = Math.sin(t * 1.15);

    if (breathRingRef.current) {
      const s = 1 + breath * 0.08;
      breathRingRef.current.scale.set(s, s, 1);
    }

    const bones = bonesRef.current;
    const restQuats = restQuatsRef.current;
    const pose = MIXAMO_YOGA_POSES[archetype] ?? MIXAMO_YOGA_POSES.tadasana;

    // Smoothly move Hips position (in Character's local cm space where -Z is world +Y)
    const hips = bones["mixamorigHips"];
    if (hips) {
      const offset = pose.hipsOffset ?? [0, 0, 0];
      // Character node has scale 0.01 and +90deg X rotation:
      // world +X => hips +X * 100
      // world +Y => hips -Z * 100
      // world +Z => hips +Y * 100
      tempTargetPos.set(
        hipsRestPosRef.current.x + offset[0] * 100,
        hipsRestPosRef.current.y + offset[2] * 100,
        hipsRestPosRef.current.z - (offset[1] + breath * 0.008) * 100
      );
      hips.position.lerp(tempTargetPos, factor);
    }

    for (const [key, boneName] of BONE_MAP) {
      const bone = bones[boneName];
      const restQ = restQuats[boneName];
      if (!bone || !restQ) continue;

      const rot = pose[key] ?? [0, 0, 0];
      const extraBreath =
        key === "spine2" ? -breath * 0.02 : key === "spine1" ? -breath * 0.01 : 0;

      tempEuler.set(rot[0] + extraBreath, rot[1], rot[2], "XYZ");
      tempDeltaQ.setFromEuler(tempEuler);
      tempTargetQ.copy(restQ).multiply(tempDeltaQ);
      bone.quaternion.slerp(tempTargetQ, factor);
    }
  });

  return (
    <group>
      {/* Subtle breathing energy aura on the mat */}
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
      {rootGroup && <primitive object={rootGroup} />}
    </group>
  );
}

// OrganicTest — TRACK A proof compositions (not an episode).
// WargaStills: frame 0 = front, frame 1 = three-quarter, frame 2 =
// face close-up, all in the neutral standing pose.
// WargaMotion: 120 frames (4 s) — walk cycle + right-arm wave +
// head turn + blinks, fixed three-quarter camera.
// Plain lighting, no post chain: this proof judges CHARACTER
// CONSTRUCTION only (one-surface forms, seam-free joints, readable
// face), not grade.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { WargaActor } from "./warga3d";

const Inner: React.FC<{ motion: boolean }> = ({ motion }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const actor = useMemo(() => new WargaActor(), []);
  useMemo(() => {
    scene.background = new THREE.Color("#b9d2e8");
    scene.fog = new THREE.Fog("#b9d2e8", 9, 26);
  }, [scene]);
  if (motion) actor.update(f); else actor.poseStill();
  // diagnostic frames 3/4: close-up with the lid parked further back
  if (!motion && f === 3) actor.debugLid(-2.6);
  if (!motion && f === 4) actor.debugLid(-3.1);
  const cam = camera as THREE.PerspectiveCamera;
  if (motion) {
    cam.position.set(1.75, 1.42, 2.65);
    cam.lookAt(0, 0.98, 0);
    cam.fov = 42;
  } else if (f === 0) {
    cam.position.set(0, 1.30, 3.05);
    cam.lookAt(0, 1.02, 0);
    cam.fov = 40;
  } else if (f === 1) {
    cam.position.set(2.05, 1.50, 2.35);
    cam.lookAt(0, 1.00, 0);
    cam.fov = 40;
  } else {
    cam.position.set(0.38, 1.62, 0.95);
    cam.lookAt(0.02, 1.54, 0);
    cam.fov = 38;
  }
  cam.updateProjectionMatrix();
  return (
    <>
      <hemisphereLight args={["#cfe5ff", "#66713f", 0.85]} />
      <directionalLight
        position={[2.6, 4.2, 3.0]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={3}
        shadow-camera-bottom={-1}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
      />
      <directionalLight position={[-2.4, 1.6, -1.8]} intensity={0.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[14, 40]} />
        <meshStandardMaterial color="#77914e" roughness={1} />
      </mesh>
      <primitive object={actor.group} dispose={null} />
    </>
  );
};

const Canvas: React.FC<{ motion: boolean }> = ({ motion }) => (
  <AbsoluteFill style={{ background: "#b9d2e8" }}>
    <ThreeCanvas
      width={motion ? 720 : 1080}
      height={motion ? 1280 : 1920}
      dpr={1}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 40, near: 0.05, far: 60 }}
    >
      <Inner motion={motion} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const WargaStills: React.FC = () => <Canvas motion={false} />;
export const WargaMotion: React.FC = () => <Canvas motion />;
export const WARGA_MOTION_FRAMES = 120;

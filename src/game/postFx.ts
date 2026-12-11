import * as THREE from 'three';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { QualityPreset } from '../state/settings';

export interface PostFxController {
  render: (dt: number, photoDofEnabled: boolean) => void;
  setSize: (width: number, height: number) => void;
  setQuality: (quality: QualityPreset) => void;
  dispose: () => void;
}

export function createPostFxController(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  isSoftwareGl: boolean,
  initialQuality: QualityPreset,
  onAutoDowngradeQuality?: () => void,
): PostFxController {
  let activeQuality = initialQuality;
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let bokehPass: BokehPass | null = null;
  let smaaPass: SMAAPass | null = null;

  let lowFpsAccumSec = 0;
  let lowFpsFrames = 0;
  let lowFpsElapsedSec = 0;

  function initComposer(width: number, height: number) {
    if (isSoftwareGl || activeQuality === 'low' || composer) return;
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.26, 0.35, 0.85);
    composer.addPass(bloomPass);

    bokehPass = new BokehPass(scene, camera, {
      focus: 18.0,
      aperture: 0.00018,
      maxblur: 0.006,
    });
    bokehPass.enabled = false;
    composer.addPass(bokehPass);

    const pr = renderer.getPixelRatio();
    smaaPass = new SMAAPass();
    smaaPass.setSize(w * pr, h * pr);
    composer.addPass(smaaPass);

    composer.addPass(new OutputPass());
    composer.setSize(w, h);
  }

  function destroyComposer() {
    if (!composer) return;
    composer.dispose();
    composer = null;
    bloomPass = null;
    bokehPass = null;
    smaaPass = null;
  }

  if (!isSoftwareGl && activeQuality !== 'low') {
    const size = renderer.getSize(new THREE.Vector2());
    initComposer(size.x, size.y);
  }

  return {
    render(dt: number, photoDofEnabled: boolean) {
      if (!isSoftwareGl && activeQuality === 'auto' && composer && dt > 0) {
        lowFpsAccumSec += dt;
        lowFpsFrames += 1;
        lowFpsElapsedSec += dt;
        if (lowFpsElapsedSec >= 5.0) {
          const avgFps = lowFpsFrames / Math.max(0.001, lowFpsAccumSec);
          lowFpsAccumSec = 0;
          lowFpsFrames = 0;
          lowFpsElapsedSec = 0;
          if (avgFps < 40) {
            activeQuality = 'low';
            destroyComposer();
            onAutoDowngradeQuality?.();
            renderer.render(scene, camera);
            return;
          }
        }
      }

      if (composer && activeQuality !== 'low' && !isSoftwareGl) {
        if (bokehPass) bokehPass.enabled = photoDofEnabled;
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    },
    setSize(width: number, height: number) {
      if (composer) {
        composer.setSize(Math.max(1, width), Math.max(1, height));
      }
    },
    setQuality(quality: QualityPreset) {
      if (quality === activeQuality) return;
      activeQuality = quality;
      if (quality === 'low' || isSoftwareGl) {
        destroyComposer();
      } else {
        const size = renderer.getSize(new THREE.Vector2());
        initComposer(size.x, size.y);
      }
    },
    dispose() {
      destroyComposer();
    },
  };
}

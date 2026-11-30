// Globals the app's code uses that TypeScript cannot see on its own.
import * as THREE_NS from 'three';

declare global {
  // three.js r128 is loaded from cdnjs as a global; the glow code (inlined from three.js examples) adds these to it.
  // CapsuleGeometry only exists in newer three.js, so the app checks for it before using it.
  const THREE: typeof THREE_NS & {
    Pass: any; FullScreenQuad: any; UnrealBloomPass: any; OutlinePass: any; CopyShader: any; LuminosityHighPassShader: any;
    CapsuleGeometry?: any;
  };
  // the same names as types, so code can write `c: THREE.Color` as it would with an import
  namespace THREE {
    type Color = THREE_NS.Color; type Vector2 = THREE_NS.Vector2; type Vector3 = THREE_NS.Vector3; type Matrix4 = THREE_NS.Matrix4;
    type Mesh = THREE_NS.Mesh; type Texture = THREE_NS.Texture; type WebGLRenderer = THREE_NS.WebGLRenderer; type WebGLRenderTarget = THREE_NS.WebGLRenderTarget;
    type ShaderMaterial = THREE_NS.ShaderMaterial; type MeshBasicMaterial = THREE_NS.MeshBasicMaterial; type MeshDepthMaterial = THREE_NS.MeshDepthMaterial;
  }
  interface Window {
    Fuse?: any;        // Fuse.js, loaded asynchronously from cdnjs for search
    goatcounter?: any; // GoatCounter, loaded only when visit counting is switched on
    MeshBVHLib?: any;  // three-mesh-bvh, inlined in index.html for faster tapping
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

// When the app walks the scene (scene.traverse), each object comes back typed as a plain Object3D.
// These are the mesh, line and group fields it then checks for.
declare module 'three/src/core/Object3D' {
  interface Object3D {
    isMesh?: boolean; isGroup?: boolean; isLine?: boolean; isPoints?: boolean; isSprite?: boolean;
    material?: any; geometry?: any;
  }
}
// three-mesh-bvh stores its search tree on the geometry
declare module 'three/src/core/BufferGeometry' {
  interface BufferGeometry { boundsTree?: any; }
}
export {};

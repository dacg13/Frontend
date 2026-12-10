import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CAMERA_FOV = 34;
const CAMERA_Z = 10;

export function FountainPen3D({ penStateRef, modelUrl = '/models/fountain-pen.glb' }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = null;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.05, 100);
    camera.position.set(0, 0, CAMERA_Z);
    renderer.setSize(width, height, false);

    // Studio PBR environment reflections so glossy black lacquer & metallic nib gleam naturally
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // Three-point warm editorial studio lighting
    const ambientLight = new THREE.AmbientLight(0xf6f1e6, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce6f5, 1.35);
    rimLight.position.set(-6, 4, 4);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xffe6bd, 1.6, 24);
    warmFill.position.set(2, -3, 5);
    scene.add(warmFill);

    // Nib anchor moves directly to the ink stroke coordinate in 3D space
    const nibAnchor = new THREE.Group();
    scene.add(nibAnchor);

    // Tilt pivot rotates the pen cleanly around its nib tip
    const penPivot = new THREE.Group();
    penPivot.rotation.order = 'YXZ';
    nibAnchor.add(penPivot);

    // Subtle soft contact shadow on the paper plane beneath the pen
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    const grad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(17, 18, 16, 0.34)');
    grad.addColorStop(0.45, 'rgba(17, 18, 16, 0.14)');
    grad.addColorStop(1, 'rgba(17, 18, 16, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const shadowGeo = new THREE.PlaneGeometry(1.4, 0.65);
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.set(0, 0, -0.02);
    scene.add(contactShadow);

    let modelLoaded = false;
    const disposables = [shadowGeo, shadowMat, shadowTex];

    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;
        root.updateMatrixWorld(true);

        // Locate Chrome & Body meshes to compute exact world-space nib tip & orientation
        let chromeMesh = null;
        root.traverse((obj) => {
          if (obj.isMesh) {
            if (obj.name.toLowerCase().includes('chrome')) chromeMesh = obj;
            // Preserve original materials while ensuring smooth environment response
            if (obj.material) {
              obj.material.envMapIntensity = 1.35;
              if (obj.material.name === 'Chrome') {
                // Warm studio specular reflection matching brass/gold metallic detailing
                obj.material.metalness = 1.0;
                obj.material.roughness = 0.14;
                obj.material.color.setHex(0xe3c88d);
              }
              obj.material.needsUpdate = true;
            }
          }
        });

        // Compute world-space coordinates of exact nib tip (-14.3928, -0.0618, 0.0476)
        // and cap finial (14.0481, -0.0595, 0.003) and clip direction
        let nibWorld = new THREE.Vector3();
        let capWorld = new THREE.Vector3(0, 1, 0);
        let clipWorld = new THREE.Vector3(0, 0, 1);

        if (chromeMesh) {
          chromeMesh.updateMatrixWorld(true);
          nibWorld.set(-14.392808, -0.061842, 0.047581).applyMatrix4(chromeMesh.matrixWorld);
          capWorld.set(14.048106, -0.059486, 0.002983).applyMatrix4(chromeMesh.matrixWorld);
          clipWorld.set(6.0, 1.4, 0.0).applyMatrix4(chromeMesh.matrixWorld);
        } else {
          const box = new THREE.Box3().setFromObject(root);
          nibWorld.set(box.min.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2);
          capWorld.set(box.max.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2);
        }

        const rawLength = Math.max(0.001, capWorld.distanceTo(nibWorld));
        const desiredLength = 3.85;
        const normScale = desiredLength / rawLength;

        // Orthonormal basis: +Y = nib->cap axis, +Z = pocket clip facing viewer
        const yAxis = capWorld.clone().sub(nibWorld).normalize();
        const rawUp = clipWorld.clone().sub(nibWorld);
        const zAxis = rawUp.sub(yAxis.clone().multiplyScalar(rawUp.dot(yAxis))).normalize();
        const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();

        // Matrix that maps pen-local basis (xAxis, yAxis, zAxis) -> standard (+X, +Y, +Z)
        const basisMatrix = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
        const invBasis = basisMatrix.clone().invert();

        const normGroup = new THREE.Group();
        normGroup.scale.setScalar(normScale);
        normGroup.quaternion.setFromRotationMatrix(invBasis);

        // Shift root so nibWorld maps directly to (0, 0, 0) after rotation & scale
        const offsetWorld = nibWorld.clone().negate();
        const innerOffsetGroup = new THREE.Group();
        innerOffsetGroup.position.copy(offsetWorld);
        innerOffsetGroup.add(root);
        normGroup.add(innerOffsetGroup);

        penPivot.add(normGroup);
        modelLoaded = true;
      },
      undefined,
      () => {
        // Fail silently if model unavailable without breaking rest of page
      }
    );

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      // Uniformly scale pen on narrow portrait viewports so proportions match paper width
      const responsiveScale = Math.min(1, Math.max(0.55, aspect / 1.15));
      penPivot.scale.setScalar(responsiveScale);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Smoothly interpolated live 3D transform state (prevents scroll-step jitter)
    const smooth = {
      screenX: window.innerWidth + 240,
      screenY: -200,
      worldZ: 4.5,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      opacity: 0,
    };

    const renderLoop = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderLoop);

      const target = penStateRef.current;
      if (!target || !modelLoaded) return;

      const k = 0.28;
      smooth.screenX += (target.screenX - smooth.screenX) * k;
      smooth.screenY += (target.screenY - smooth.screenY) * k;
      smooth.worldZ += (target.worldZ - smooth.worldZ) * k;
      smooth.rotX += (target.rotX - smooth.rotX) * k;
      smooth.rotY += (target.rotY - smooth.rotY) * k;
      smooth.rotZ += (target.rotZ - smooth.rotZ) * k;
      smooth.opacity += (target.opacity - smooth.opacity) * 0.35;

      const rect = container.getBoundingClientRect();
      const cw = rect.width || window.innerWidth;
      const ch = rect.height || window.innerHeight;
      const worldH = 2 * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * CAMERA_Z;
      const worldW = worldH * (cw / ch);

      const ndcX = ((smooth.screenX - rect.left) / cw) * 2 - 1;
      const ndcY = -((smooth.screenY - rect.top) / ch) * 2 + 1;
      const worldX = ndcX * (worldW / 2);
      const worldY = ndcY * (worldH / 2);

      nibAnchor.visible = smooth.opacity > 0.01;
      nibAnchor.position.set(worldX, worldY, smooth.worldZ);
      penPivot.rotation.set(smooth.rotX, smooth.rotY, smooth.rotZ);

      // Modulate contact shadow on paper plane based on height (worldZ) above paper
      const proximity = Math.max(0, 1 - Math.abs(smooth.worldZ) / 1.4);
      contactShadow.visible = smooth.opacity > 0.02 && proximity > 0.02;
      contactShadow.position.set(worldX + 0.32, worldY + 0.16, -0.02);
      contactShadow.rotation.z = smooth.rotZ + 0.45;
      const shadowExpand = 1 + Math.max(0, smooth.worldZ) * 0.7;
      contactShadow.scale.set(shadowExpand, shadowExpand, 1);
      shadowMat.opacity = smooth.opacity * proximity * 0.85;

      // Subtle opacity control on canvas element for clean entry/exit edges
      renderer.domElement.style.opacity = String(Math.min(1, Math.max(0, smooth.opacity)));

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      scene.traverse((obj) => {
        if (obj.isMesh) {
          if (obj.geometry) obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            Object.values(m).forEach((val) => {
              if (val && val.isTexture) val.dispose();
            });
            m.dispose();
          });
        }
      });
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl, penStateRef]);

  return <div ref={hostRef} className="pen-3d-canvas-host" aria-hidden="true" />;
}

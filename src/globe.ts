import * as THREE from 'three';

export class Globe {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private globe!: THREE.Mesh;
  private points!: THREE.Points;
  private animationId: number | null = null;

  constructor(containerId: string) {
    this.container = document.getElementById(containerId) as HTMLElement;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    this.init();
  }

  private init() {
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);

    this.camera.position.z = 3;

    // Globe Geometry
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshPhongMaterial({
      color: 0x111111,
      emissive: 0x111111,
      shininess: 50,
      transparent: true,
      opacity: 0.9,
    });
    this.globe = new THREE.Mesh(geometry, material);
    this.scene.add(this.globe);

    // Wireframe Overlay
    const wireframe = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color: 0xC6A96F,
        wireframe: true,
        transparent: true,
        opacity: 0.1,
      })
    );
    this.scene.add(wireframe);

    // Points (Stars/Atmosphere effect)
    const pointsGeometry = new THREE.BufferGeometry();
    const pointsCount = 1000;
    const posArray = new Float32Array(pointsCount * 3);
    for (let i = 0; i < pointsCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 10;
    }
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const pointsMaterial = new THREE.PointsMaterial({
      size: 0.005,
      color: 0xF5C77A,
    });
    this.points = new THREE.Points(pointsGeometry, pointsMaterial);
    this.scene.add(this.points);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xC6A96F, 1);
    mainLight.position.set(5, 3, 5);
    this.scene.add(mainLight);

    window.addEventListener('resize', this.onWindowResize.bind(this));
    this.animate();
  }

  private onWindowResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  private animate() {
    this.animationId = requestAnimationFrame(this.animate.bind(this));
    
    this.globe.rotation.y += 0.001;
    this.points.rotation.y += 0.0005;
    
    this.renderer.render(this.scene, this.camera);
  }

  public addFlightPath(start: { lat: number; lng: number }, end: { lat: number; lng: number }) {
    const startPos = this.latLngToVector3(start.lat, start.lng, 1);
    const endPos = this.latLngToVector3(end.lat, end.lng, 1);

    const curve = new THREE.QuadraticBezierCurve3(
      startPos,
      startPos.clone().lerp(endPos, 0.5).multiplyScalar(1.2), // Arc height
      endPos
    );

    const points = curve.getPoints(50);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: 0xC6A96F, transparent: true, opacity: 0.4 });
    const line = new THREE.Line(geometry, material);
    this.scene.add(line);
    
    // Animated point on path
    const dotGeom = new THREE.SphereGeometry(0.01, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xF5C77A });
    const dot = new THREE.Mesh(dotGeom, dotMat);
    this.scene.add(dot);

    let progress = 0;
    const animateDot = () => {
      progress = (progress + 0.005) % 1;
      const pos = curve.getPoint(progress);
      dot.position.copy(pos);
      requestAnimationFrame(animateDot);
    };
    animateDot();
  }

  private latLngToVector3(lat: number, lng: number, radius: number) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);

    return new THREE.Vector3(x, y, z);
  }

  public dispose() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.onWindowResize);
    this.renderer.dispose();
  }
}

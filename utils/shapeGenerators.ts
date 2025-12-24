import * as THREE from 'three';

const PARTICLE_COUNT = 4000;

// Helper to fill array with a specific color
const fillColors = (colors: Float32Array, r: number, g: number, b: number) => {
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    colors[i * 3] = r + (Math.random() * 0.2 - 0.1);
    colors[i * 3 + 1] = g + (Math.random() * 0.2 - 0.1);
    colors[i * 3 + 2] = b + (Math.random() * 0.2 - 0.1);
  }
};

export const generateTree = (): { positions: Float32Array, colors: Float32Array } => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const colorObj = new THREE.Color();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Spiral Cone
    const angle = i * 0.1 + Math.random() * 0.5;
    const height = Math.random() * 10 - 5; // -5 to 5
    const radius = (5 - height) * 0.4 * Math.random(); 
    
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    // Gradient Green to Gold/Red
    if (Math.random() > 0.9) {
      // Ornaments
      colorObj.setHSL(Math.random(), 1.0, 0.5);
    } else {
      // Tree Green
      colorObj.setHSL(0.3 + Math.random() * 0.1, 0.8, 0.3 + height * 0.05);
    }
    
    colors[i * 3] = colorObj.r;
    colors[i * 3 + 1] = colorObj.g;
    colors[i * 3 + 2] = colorObj.b;
  }

  return { positions, colors };
};

export const generateHeart = (): { positions: Float32Array, colors: Float32Array } => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Parametric Heart
    const t = Math.random() * Math.PI * 2;
    // Distribute points inside the heart volume
    const r = Math.sqrt(Math.random()); 
    const scale = 0.3;

    // Heart formula
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    
    // Extrude slightly for 3D depth
    const z = (Math.random() - 0.5) * 5 * r;

    positions[i * 3] = x * scale * r;
    positions[i * 3 + 1] = (y * scale * r) + 1; // Lift up slightly
    positions[i * 3 + 2] = z;

    // Pink/Red
    colors[i * 3] = 1.0;
    colors[i * 3 + 1] = 0.1 + Math.random() * 0.3;
    colors[i * 3 + 2] = 0.3 + Math.random() * 0.3;
  }
  return { positions, colors };
};

export const generateExplosion = (): { positions: Float32Array, colors: Float32Array } => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Sphere distribution
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    const radius = 6 + Math.random() * 8; // Exploded outward

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    // Random bright colors
    colors[i * 3] = Math.random();
    colors[i * 3 + 1] = Math.random();
    colors[i * 3 + 2] = Math.random();
  }
  return { positions, colors };
};

export const generateText = async (): Promise<{ positions: Float32Array, colors: Float32Array }> => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  
  // Create off-screen canvas
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return { positions, colors };

  // Draw background black
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);
  
  // Draw Text
  ctx.font = 'bold 80px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Vertical layout as requested
  ctx.fillText('每天开心', size / 2, size / 2 - 60);
  ctx.fillText('永远幸福', size / 2, size / 2 + 60);

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  
  const validPixels: number[] = [];
  
  // Scan for white pixels
  for (let y = 0; y < size; y += 4) { // Step to reduce density
    for (let x = 0; x < size; x += 4) {
      const index = (y * size + x) * 4;
      if (data[index] > 128) { // If bright
        validPixels.push(x, y);
      }
    }
  }

  // Map pixels to 3D points
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    if (validPixels.length > 0) {
      const randIdx = Math.floor(Math.random() * (validPixels.length / 2)) * 2;
      const x = validPixels[randIdx];
      const y = validPixels[randIdx + 1];

      // Normalize to -5 to 5 range
      positions[i * 3] = (x / size - 0.5) * 12;
      positions[i * 3 + 1] = -(y / size - 0.5) * 12; // Flip Y for canvas coords
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5; // Thin depth
      
      // Gold Color
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.8;
      colors[i * 3 + 2] = 0.2;
    } else {
      // Hide unused particles
      positions[i * 3] = 9999;
      positions[i * 3 + 1] = 9999;
      positions[i * 3 + 2] = 9999;
    }
  }

  return { positions, colors };
}

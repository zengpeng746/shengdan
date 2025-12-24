import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShapeType } from '../types';
import { generateTree, generateHeart, generateExplosion, generateText } from '../utils/shapeGenerators';

interface SceneProps {
  shapeType: ShapeType;
}

const PARTICLE_COUNT = 4000;
const LERP_SPEED = 0.05;

const Scene: React.FC<SceneProps> = ({ shapeType }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Create buffers to hold data
  // Current displayed positions
  const positions = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  const colors = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  
  // Target positions to move towards
  const [targetPositions, setTargetPositions] = useState<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  const [targetColors, setTargetColors] = useState<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));

  // Initialize shapes once or on demand
  const shapes = useMemo(() => ({
    [ShapeType.TREE]: generateTree(),
    [ShapeType.HEART]: generateHeart(),
    [ShapeType.EXPLOSION]: generateExplosion(),
    [ShapeType.TEXT]: null, // Will load async
  }), []);

  // Effect to handle shape switching
  useEffect(() => {
    const updateTarget = async () => {
      let data;
      
      if (shapeType === ShapeType.TEXT) {
         if (!shapes[ShapeType.TEXT]) {
             shapes[ShapeType.TEXT] = await generateText();
         }
         data = shapes[ShapeType.TEXT];
      } else {
         data = shapes[shapeType];
      }

      if (data) {
        setTargetPositions(data.positions);
        setTargetColors(data.colors);
      }
    };

    updateTarget();
  }, [shapeType, shapes]);

  // Initial Setup
  useEffect(() => {
    const initData = shapes[ShapeType.TREE];
    if (initData) {
        setTargetPositions(initData.positions);
        setTargetColors(initData.colors);
        // Set initial positions immediately
        for(let i=0; i<initData.positions.length; i++) {
            positions[i] = initData.positions[i];
            colors[i] = initData.colors[i];
        }
    }
  }, [shapes, positions, colors]);

  useFrame(() => {
    if (!pointsRef.current) return;

    const geo = pointsRef.current.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const colAttr = geo.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      // Lerp Position
      const currentPos = posAttr.array[i];
      const targetPos = targetPositions[i];
      
      // Basic Linear Interpolation
      posAttr.array[i] += (targetPos - currentPos) * LERP_SPEED;
      
      // Lerp Color
      const currentCol = colAttr.array[i];
      const targetCol = targetColors[i];
      colAttr.array[i] += (targetCol - currentCol) * LERP_SPEED;
    }

    // Add some sparkle/movement noise
    if (shapeType === ShapeType.TREE || shapeType === ShapeType.HEART) {
        for(let i = 0; i < PARTICLE_COUNT; i++) {
            const idx = i * 3 + 1; // Y axis
            // Gentle floating
            // posAttr.array[idx] += Math.sin(Date.now() * 0.001 + i) * 0.005;
        }
    }

    // Explosion Effect specific: if explosion, maybe expand continuously? 
    // For now, the static target is "exploded", so it just lerps there.

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    
    // Rotate the whole system slowly
    pointsRef.current.rotation.y += 0.002;
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={PARTICLE_COUNT}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={PARTICLE_COUNT}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          vertexColors
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

export default Scene;

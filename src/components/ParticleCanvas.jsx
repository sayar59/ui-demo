import { useEffect, useRef } from 'react';
import { createScene } from '../three/createScene';

export default function ParticleCanvas() {
  const ref = useRef(null);
  useEffect(() => createScene(ref.current), []);
  return <div ref={ref} aria-hidden="true" />;
}

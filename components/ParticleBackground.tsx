"use client";
import { useState, useEffect, useMemo } from "react";
import Particles from "@tsparticles/react";
import { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

interface ParticleBackgroundProps {
  className?: string;
}

const ParticleBackground = ({ className }: ParticleBackgroundProps) => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setInit(true));
  }, []);

  const particlesLoaded = (container?: any) => {
    console.log(container);
  };

  const options = useMemo(() => ({
    background: { color: { value: "transparent" } },
    fpsLimit: 120,
    interactivity: {
      events: {
        onClick: { enable: true, mode: "push" },
        onHover: { enable: true, mode: "repulse" },
      },
      modes: {
        push: { quantity: 4 },
        repulse: { distance: 200, duration: 0.4 },
      },
    },
    particles: {
      color: { value: "#ffffff" }, // White particles for dark background
      links: { 
        color: "#ffffff", 
        distance: 150, 
        enable: true, 
        opacity: 0.3, 
        width: 1 
      },
      move: { 
        enable: true, 
        speed: 2, 
        outModes: { default: "bounce" } 
      },
      number: { 
        density: { enable: true }, 
        value: 80 
      },
      opacity: { value: 0.5 },
      shape: { type: "circle" },
      size: { value: { min: 1, max: 5 } },
    },
    detectRetina: true,
  }), []);

  if (!init) return null;

  return (
    <Particles
      id="tsparticles"
      particlesLoaded={particlesLoaded}
      options={options}
      className={className}
    />
  );
};

export default ParticleBackground;
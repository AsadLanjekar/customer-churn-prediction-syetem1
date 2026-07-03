"use client";

import { useEffect, useRef } from "react";

export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animationFrameId: number;

    const gl = (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;

    const vsSource = `
      attribute vec2 a_position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;

      void main() {
          vec2 uv = gl_FragCoord.xy / u_resolution.xy;
          
          // Create a slow-moving, elegant gradient
          vec3 color1 = vec3(0.31, 0.27, 0.9); // Indigo (#4f46e5)
          vec3 color2 = vec3(0.57, 0.35, 0.95); // Purple (#9333ea)
          vec3 color3 = vec3(0.97, 0.98, 1.0);  // Soft White (#f8f9ff)
          
          float t = u_time * 0.2;
          float noise = sin(uv.x * 3.0 + t) * cos(uv.y * 2.0 - t) * 0.5 + 0.5;
          
          vec3 finalColor = mix(color1, color2, noise);
          finalColor = mix(finalColor, color3, uv.y * 0.5);
          
          gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    function loadShader(activeGl: WebGLRenderingContext, type: number, source: string) {
      const shader = activeGl.createShader(type);
      if (!shader) return null;
      activeGl.shaderSource(shader, source);
      activeGl.compileShader(shader);
      if (!activeGl.getShaderParameter(shader, activeGl.COMPILE_STATUS)) {
        console.error("Shader compile error:", activeGl.getShaderInfoLog(shader));
        activeGl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    const uTimeLocation = gl.getUniformLocation(program, "u_time");
    const uResolutionLocation = gl.getUniformLocation(program, "u_resolution");

    function resizeCanvas() {
      if (!canvas || !gl) return;
      const displayWidth = canvas.clientWidth || 1280;
      const displayHeight = canvas.clientHeight || 720;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof window !== "undefined" && "ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        resizeCanvas();
      });
      resizeObserver.observe(canvas);
    }
    resizeCanvas();

    const startTime = Date.now();

    function render() {
      if (!gl || !canvas) return;
      const currentTime = (Date.now() - startTime) * 0.001;
      
      gl.uniform1f(uTimeLocation, currentTime);
      gl.uniform2f(uResolutionLocation, canvas.width, canvas.height);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameId = requestAnimationFrame(render);
    }

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(positionBuffer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-10 block pointer-events-none"
    />
  );
}

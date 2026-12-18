import { useEffect, useRef, useState } from 'react'
import './Flame.css'

/**
 * Fogo do controle Normal ↔ Sobrevivência.
 *
 * Um único canvas WebGL desenhado em resolução reduzida (fica suave, sem
 * pixelado), com chama na base e poucas brasas. Só monta quando o modo está
 * ativo; pausa com a aba oculta ou o canvas fora da tela, desenha um frame
 * estático com `prefers-reduced-motion` e cai para um gradiente CSS quando não
 * há WebGL.
 */

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uHeat;
uniform float uBurst;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  vec2 p=vec2(uv.x*aspect,uv.y);
  float t=uTime;
  float vt=t*1.45;

  // Duas camadas de turbulência subindo e se dobrando: a de baixo dobra a de cima.
  vec2 q=vec2(p.x*2.2,p.y*1.35-vt*1.25);
  float n1=fbm(q*1.6);
  float n2=fbm(q*2.5+n1*1.5+vec2(t*.34,-vt*2.3));

  // Chama: banco irregular na base com línguas que sobem por toda a pílula.
  float bank=.52+.08*sin(p.x*2.2+1.0+t*.6)+.05*sin(p.x*5.7-t*1.2)+.03*sin(p.x*11.3+t*2.1);
  float h=bank*uHeat;
  float f=(h-uv.y)+(n2-.5)*.55*uHeat;

  // Contorno nítido: o fogo lê como línguas, não como mancha.
  float edge=smoothstep(-.03,.09,f);

  // Do laranja na ponta ao âmbar/dourado claro na base, forte o bastante sobre a pílula.
  vec3 col=mix(vec3(1.,.38,0.),vec3(1.,.72,.08),smoothstep(0.,.14,f));
  col=mix(col,vec3(1.,.92,.38),smoothstep(.08,.28,f));
  col=mix(col,vec3(1.,.99,.86),smoothstep(.22,.48,f));

  float alpha=edge*(.96+.04*n1);

  // Clarão quente que sobe acima das línguas.
  float above=max(0.,uv.y-h);
  float haze=exp(-above*11.)*(.35+.65*n1)*uHeat;
  col=mix(col,vec3(1.,.64,.16),haze*.7);
  alpha=max(alpha,haze*.65);

  // Faíscas: nascem no fogo, sobem em curva, esfriam de branco a laranja e apagam.
  vec3 eSum=vec3(0.);
  float wSum=0.;
  float et=uTime*2.4;
  for(int i=0;i<26;i++){
    float fi=float(i);
    float r1=hash(vec2(fi,1.3)),r2=hash(vec2(fi,7.1)),r3=hash(vec2(fi,13.7)),r4=hash(vec2(fi,21.9));
    float T=1.5+r2*1.9;
    float cyc=et/T+r1*7.;
    float ph=fract(cyc);
    float gen=floor(cyc);
    float x0=hash(vec2(fi*1.31,gen+.37))*aspect;
    float wob=4.+r4*6.;
    float amp=.020+.045*r4;
    float drift=(hash(vec2(fi,gen+9.1))-.5)*.30;
    float climb=.50+r3*.62;
    float x=x0+sin(ph*wob+r1*6.28)*amp+ph*ph*drift;
    float y=-.02+ph*climb;
    vec2 v=vec2(cos(ph*wob+r1*6.28)*amp*wob+2.*ph*drift,climb);
    vec2 dir=normalize(v);
    float size=(.026+.024*r4)*(1.-ph*.35)*(1.+.30*uBurst);
    float len=size*(2.+3.*r3);
    vec2 pa=p-vec2(x,y);
    vec2 ba=-dir*len;
    float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
    float d=length(pa-ba*hh);
    float core=smoothstep(size*(1.-hh*.7),size*.15,d);
    float halo=exp(-d*d/(size*size*12.))*.5;
    float life=smoothstep(0.,.06,ph)*(1.-smoothstep(.55,1.,ph));
    float flick=.6+.4*sin(t*(11.+r1*15.)+fi*3.7);
    float w=(core+halo)*life*flick*(1.+.5*uBurst);
    float hot=(1.-ph)*(1.-ph);
    // Faísca continua clara: sobre a pílula laranja, brasa avermelhada desaparece.
    vec3 c=mix(vec3(1.,.68,.12),vec3(1.,.97,.80),smoothstep(0.,.55,hot));
    c=mix(c,vec3(1.,1.,.92),core*smoothstep(.3,.9,hot));
    eSum+=c*w;
    wSum+=w;
  }
  float ea=clamp(wSum,0.,1.);
  vec3 ecol=eSum/max(wSum,1e-4);
  col=ecol*ea+col*(1.-ea);
  alpha=ea+alpha*(1.-ea);

  vec3 pm=col*alpha;
  gl_FragColor=vec4(pm,alpha);
}`

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduce(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduce
}

const HEAT = 1.55
const BURST_DURATION = 1.6

type Props = {
  className?: string
}

export function Flame({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const still = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    })

    if (!gl) {
      setFailed(true)
      return
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vertex = compile(gl.VERTEX_SHADER, VERT)
    const fragment = compile(gl.FRAGMENT_SHADER, FRAG)

    if (!vertex || !fragment) {
      setFailed(true)
      return
    }

    const program = gl.createProgram()
    if (!program) {
      setFailed(true)
      return
    }

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      setFailed(true)
      return
    }

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const attribute = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'uRes')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uHeat = gl.getUniformLocation(program, 'uHeat')
    const uBurst = gl.getUniformLocation(program, 'uBurst')

    // Resolução reduzida o bastante para o fogo ficar suave, sem custo de bateria.
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.85
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }

    const burstAt = performance.now() - 120
    const start = performance.now() - 6000 * Math.random()
    let shownHeat = HEAT
    let last = performance.now()
    let lastDraw = 0
    let raf = 0
    let visible = true

    const draw = (now: number, delta: number) => {
      resize()

      const since = (now - burstAt) / 1000
      const burst = still || since < 0
        ? 0
        : Math.min(1, since / 0.15) * Math.pow(Math.max(0, 1 - since / BURST_DURATION), 1.6)

      shownHeat += (HEAT * (1 + 0.22 * burst) - shownHeat) * Math.min(1, delta * 10)

      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, still ? 5.2 : (now - start) / 1000)
      gl.uniform1f(uHeat, shownHeat)
      gl.uniform1f(uBurst, burst)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const delta = Math.min(0.05, (now - last) / 1000)
      last = now
      // Teto de 30 fps: o suficiente para o fogo respirar sem gastar bateria.
      if (now - lastDraw < 33) return
      lastDraw = now
      draw(now, delta)
    }

    const resume = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      lastDraw = last
      if (still) {
        draw(last, 0)
        return
      }
      raf = requestAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) resume()
      else cancelAnimationFrame(raf)
    })
    observer.observe(canvas)

    const onVisibility = () => {
      if (!document.hidden && visible) resume()
      else cancelAnimationFrame(raf)
    }
    document.addEventListener('visibilitychange', onVisibility)

    // O canvas pode começar com 0 px; o observer redesenha quando ganha tamanho.
    const resizeObserver = new ResizeObserver(() => {
      if (still) draw(performance.now(), 0)
    })
    resizeObserver.observe(canvas)

    resume()

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      // O canvas segue ligado ao documento em remontagem (StrictMode) e o contexto
      // é reaproveitado; se ele já saiu da tela, libera o contexto de verdade.
      if (!canvas.isConnected) {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
  }, [still])

  return (
    <span
      className={`flame${failed ? ' flame--fallback' : ''}${className ? ` ${className}` : ''}`}
      aria-hidden="true"
    >
      {failed ? null : <canvas ref={canvasRef} className="flame__canvas" />}
    </span>
  )
}

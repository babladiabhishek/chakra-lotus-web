// The Python print supplies the fine filigree. The shader evolves a second
// folded inversion field in real time, including the curls at the outer rim.
const vertex = `#version 300 es
out vec2 uv;
void main() {
    vec2 point = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    uv = vec2(point.x, 1. - point.y);
    gl_Position = vec4(point*2.-1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform sampler2D printImage;
uniform float phase;
uniform float breath;
uniform float foldCount;
uniform vec3 tint;
const float pi = 3.14159265;

float orbit(vec2 q, float t) {
    float c = cos(t);
    float s = sin(t);
    float light = 0.;
    float power = 1.;
    for (int k = 0; k < 6; k++) {
        q = abs(q) * (1.32 / max(dot(q,q), .025)) - vec2(1.06,.86);
        q = mat2(c,s,-s,c)*q;
        float d = length(q - vec2(.29,-.21)) - .58;
        light += power/(1.+d*d*1700.);
        power *= .79;
    }
    return light;
}

void main() {
    vec2 p = (uv-.5)*2.;
    float r = length(p);
    if (r > 1.) { pixel=vec4(0.,0.,0.,1.); return; }
    float a = atan(p.x,p.y+0.000001);
    float f = a*foldCount;
    float ripple = sin(r*16. - phase*.65 + .43*cos(f));
    float rotation = .039*sin(phase*.15) + .018*sin(phase*.31-r*7.);
    float stretch = .993 + .007*ripple;
    vec2 pos = vec2(sin(a+rotation),cos(a+rotation))*r*stretch;
    vec3 base = texture(printImage,.5+pos*.5).rgb;
    float wedge = abs(fract((a+rotation)*foldCount/(2.*pi)+.5)-.5);
    float angle = wedge*2.*pi/foldCount;
    vec2 field = vec2(r*cos(angle)-.54,r*sin(angle))*5.8;
    float flow = orbit(field,.71+.085*sin(phase*.38)+.035*ripple);
    float sparkle = pow(max(0.,sin(phase*.63-r*14.+.56*cos(f))),8.);
    float luma = dot(base,vec3(.3,.5,.2));
    float sweep = .9+.17*breath+.075*ripple;
    vec3 rays = mix(tint,vec3(1.,.82,.63),smoothstep(.23,.8,luma));
    vec3 glow = rays*flow*(.044+.12*sparkle+.14*luma)*smoothstep(.03,.4,r);
    glow += rays*pow(1.-r,10.)*(.08+.46*breath);
    pixel = vec4((base*sweep+glow)*(1.-smoothstep(.954,1.,r)),1.);
}`;

function shader(gl, type, code) {
  const handle = gl.createShader(type);
  gl.shaderSource(handle, code);
  gl.compileShader(handle);
  if (!gl.getShaderParameter(handle, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(handle));
  }
  return handle;
}

export function createLight(canvas) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false});
  if (!gl) return canvasFilaments(canvas);
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program, name);
  const phase = uniform('phase');
  const breath = uniform('breath');
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);

  return {
    setPrint(image, folds, color) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1f(uniform('foldCount'), folds);
      const components = color.slice(1).match(/../g).map(pair => parseInt(pair,16)/255);
      gl.uniform3fv(uniform('tint'), components);
    },
    size(width) {
      const pixels = Math.min(1700, Math.ceil(width * (devicePixelRatio || 1) * 1.15));
      if (pixels && canvas.width !== pixels) {
        canvas.width = canvas.height = pixels;
        gl.viewport(0,0,pixels,pixels);
      }
    },
    draw(time, amount) {
      gl.uniform1f(phase,time);
      gl.uniform1f(breath,amount);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
  };
}

// Software fallback for browsers where WebGL is disabled. Sample just one
// sector of a branching spiral, then repeat the strokes around the lotus.
function canvasFilaments(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let repeats, tint;
  const tau = 2*Math.PI;
  function drawSpray(path, x, y, bearing, length, depth, bend) {
    const middle = bearing + bend*.42;
    const finish = bearing + bend;
    const endX = x + length*Math.cos(finish);
    const endY = y + length*Math.sin(finish);
    path.moveTo(x,y);
    path.quadraticCurveTo(x+.64*length*Math.cos(middle),y+.64*length*Math.sin(middle),endX,endY);
    if (depth > 0) {
      drawSpray(path,endX,endY,finish,length*.79,depth-1,bend*1.18);
      drawSpray(path,endX,endY,finish+.48,length*.55,depth-1,-bend*.65);
    }
  }
  return {
    setPrint(image, folds, color) {
      repeats = folds;
      tint = color;
    },
    size(width) {
      const pixels = Math.min(1320,Math.ceil(width*(devicePixelRatio || 1)));
      if (pixels > 0 && canvas.width !== pixels) canvas.width = canvas.height = pixels;
    },
    draw(time, amount) {
      const radius = canvas.width/2;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.save();
      ctx.translate(radius,radius);
      ctx.scale(radius,radius);
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0,0,0,0,0,.99);
      const wave = .14 + amount*.60;
      glow.addColorStop(0,'#ffe4bba8');
      glow.addColorStop(.13,tint+'00');
      glow.addColorStop(wave,tint+'2a');
      glow.addColorStop(wave+.20,tint+'00');
      ctx.fillStyle = glow;
      ctx.fillRect(-1,-1,2,2);
      const path = new Path2D();
      const bend = .43+.135*Math.sin(time*.41);
      drawSpray(path,0,-.75,-1.6,.055,6,bend);
      drawSpray(path,0,-.31,-1.57,.052,5,.34+.2*amount);
      ctx.lineWidth = .002;
      ctx.strokeStyle = tint+'44';
      for (let i=0; i<repeats; i++) {
        ctx.rotate(tau/repeats);
        ctx.stroke(path);
        ctx.save();
        ctx.scale(-1,1);
        ctx.stroke(path);
        ctx.restore();
      }
      ctx.restore();
    }
  };
}

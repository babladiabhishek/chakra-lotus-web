// A transparent light pass above the original print. Only light is fed back:
// the lotus geometry, Sanskrit text and printable artwork never accumulate.
const tau = 2 * Math.PI;
const {sin, cos, PI} = Math;
const colors = {
  muladhara:['#ff465a','#ffb044'], svadhisthana:['#ff772e','#ffe5ad'],
  manipura:['#ffbb28','#fff6ac'], anahata:['#42f4ac','#ffb8b4'],
  vishuddha:['#50e1ff','#ffc154'], ajna:['#8ca5ff','#ecafff'],
  sahasrara:['#cc84ff','#ffedcb']
};

function buffer(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

// Paint the soft falloff once instead of blurring the whole screen per frame.
function star(color) {
  const c = buffer(64);
  const g = c.getContext('2d');
  const gradient = g.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#fffdee');
  gradient.addColorStop(.09,color);
  gradient.addColorStop(.24,color+'66');
  gradient.addColorStop(.55,color+'19');
  gradient.addColorStop(1,color+'00');
  g.fillStyle=gradient;
  g.fillRect(0,0,64,64);
  return c;
}

const patterns = {
  // Four warm currents split into branching sparks at the cardinal points.
  muladhara({g,t,b,point,line}) {
    for (let k=0; k<4; k++) {
      g.rotate(PI/2);
      const r=66+179*b;
      for (const side of [-1,1]) {
        const x=side*(12+29*sin(PI*b)+7*sin(2*t));
        line(0,2,.32,0,-r+62, x*.4,-r+19, x*1.4,-r+34, x,-r);
        line(1,1.2,.34,x,-r, x,-r-13, x*1.9,-r-20, x*1.45,-r-45);
        point(x,-r,32,1,.84);
        for (let i=0; i<5; i++) {
          const u=(i/5+t*.22)%1;
          point(side*(8+52*sin(PI*u)+9*sin(t+i)), -56-220*u, 15, i%2, .62*sin(PI*u));
        }
      }
      point(0,-r,100,0,.22);
    }
  },

  // Six staggered, curling tidal crescents.
  svadhisthana({g,t,b,point,line}) {
    for (let i=0; i<6; i++) {
      g.rotate(tau/6);
      for(let j=0; j<2; j++) {
        const a=t*.94+i*tau/3+j*PI, x=60*sin(a), y=-128-b*72-48*cos(a);
        line(j,1.9,.44,x,y,x+40*cos(a),y+28*sin(a),82,y+70,0,y+103);
        point(x,y,34,j,.8);
        point(.7*x,y-13,14,1,.46);
      }
    }
  },

  // A staggered burst of ten tapered sun rays, each aligned to one petal.
  manipura({g,t,b,point,line}) {
    for(let i=0; i<10; i++) {
      g.rotate(tau/10);
      const u=(t*.23+(i%2)*.5)%1;
      const r=65+177*b+26*sin(t*1.5+i*PI);
      for(const side of [-1,1]) {
        line(0,1.35,.29,0,-58,side*14,-101,side*11,-r+22,0,-r);
      }
      point(0,-r,34,1,.84);
      point(0,-48-u*216,19,1,.88*sin(PI*u));
      point(0,-r+13,78,0,.16);
    }
  },

  // Pairs of rose and jade loops open across the twelve petals.
  anahata({g,t,b,point,line}) {
    const beat=t*tau/3.6;
    const pulse=.5+.5*cos(beat);
    for(let i=0; i<12; i++) {
      g.rotate(tau/12);
      const r=81+139*b+18*pulse;
      const width=22+13*sin(PI*b);
      for(const s of [-1,1]) {
        const c=(s===1?1:0);
        line(c,1.35,.24,0,-r+59,s*width,-r+19,s*width,-r-50,0,-r-24);
        point(s*width*.73*sin(beat/2),-r-34*cos(beat/2),24,c,.72);
      }
    }
  },

  // The original breath study. Twin cyan and gold filaments trace each petal.
  vishuddha({g,b,point,line}) {
    const r=38+222*b;
    for (let i=0; i<16; i++) {
      g.rotate(tau/16);
      for(const s of [-1,1]) {
        const angle=s*(.014+.107*sin(b*PI*1.7));
        const x=sin(angle)*r, y=-cos(angle)*r, c=s===1?1:0;
        line(c,2.3,.52,x,y, x*1.4+s*16,y-20, x*.6+s*14,y-34, 0,y-42);
        point(x,y,27,c,.95);
      }
    }
  },

  // Two horizontal lobes exchange light along a continuous figure eight.
  ajna({g,t,b,point,line}) {
    const w=181+79*b, h=55+32*b;
    for(const side of [-1,1]) {
      line(0,1.25,.21,0,0,side*w*.74,-h*2,side*w,-h,side*w,0);
      line(1,1.25,.21,0,0,side*w*.74,h*2,side*w,h,side*w,0);
      for(let j=0;j<2;j++){
        const u=t*.82+j*PI/2;
        const x=side*w*sin(u), y=side*h*sin(2*u);
        point(x,y,42,j,.97);
        point(x,y,94,j,.21);
        point(x*.83,-y*.69,17,1-j,.83);
      }
    }
    point(0,0,98,1,.32+.19*cos(1.64*t));
  },

  // Fifty paths follow the Crown's concentric rings in a field of starlight.
  sahasrara({g,t,b,point}) {
    g.rotate(t*.068);
    for(let i=0;i<50;i++){
      g.rotate(tau/50);
      const u=(t*.112+(i%5)*.2)%1;
      const r=47+u*225;
      const twist=(u-.5)*.62;
      point(r*sin(twist),-r*cos(twist),12+10*b,i%2,.82*sin(PI*u));
      const crest=83+154*b+12*cos(t*1.1+i*tau/5);
      point(0,-crest,15,1,.49);
    }
  }
};

export function createTrails(canvas) {
  const out=canvas.getContext('2d');
  if (!out) return null;
  let front=buffer(1), back=buffer(1);
  const bloom=buffer(80), haze=bloom.getContext('2d');
  let id, palette, sprites, previous, voice=0, gain=1, g;
  const view = {
    point(x,y,r,color,power) {
      g.globalAlpha=Math.min(1,power*gain);
      const spark = power>.4 && r<56;
      r*=.71;
      g.drawImage(sprites[color],x-r,y-r,2*r,2*r);
      if (spark) {
        // A fine, bright leading edge stays sharp above the fading stroke.
        g.globalAlpha=Math.min(1,power*1.35*gain);
        const d=Math.min(3.8,r*.20);
        g.fillStyle='#fffae6';
        g.beginPath();
        g.moveTo(x,y-1.85*d);
        g.lineTo(x+.48*d,y-.48*d);
        g.lineTo(x+1.4*d,y);
        g.lineTo(x+.48*d,y+.48*d);
        g.lineTo(x,y+1.85*d);
        g.lineTo(x-.48*d,y+.48*d);
        g.lineTo(x-1.4*d,y);
        g.lineTo(x-.48*d,y-.48*d);
        g.closePath();
        g.fill();
      }
    },
    line(color,width,power,x,y,a,b,c,d,u,v) {
      g.globalAlpha=Math.min(1,power*gain);
      g.strokeStyle=palette[color];
      g.lineWidth=width*1.2;
      g.beginPath();
      g.moveTo(x,y);
      g.bezierCurveTo(a,b,c,d,u,v);
      g.stroke();
    }
  };
  return {
    size(width) {
      const pixels=Math.min(864,Math.ceil(width*Math.min(2,devicePixelRatio)*1.3));
      if (!pixels || pixels===canvas.width) return;
      canvas.width=canvas.height=pixels;
      const n=Math.min(640,pixels);
      front=buffer(n);
      back=buffer(n);
      previous=undefined;
    },
    select(next) {
      if (id===next) return;
      id=next;
      palette=colors[id];
      sprites=palette.map(star);
      front.getContext('2d').clearRect(0,0,front.width,front.height);
      previous=undefined;
      voice=0;
    },
    draw(t,b,level,immersive,sculpted) {
      if (!id) return;
      const dt=previous===undefined ? 1/30 : Math.max(0,Math.min(.1,t-previous));
      previous=t;
      voice+=(level-voice)*(1-Math.exp(-dt*(level>voice?12:3.8)));
      const n=front.width, size=canvas.width;
      if (dt>0) {
        g=back.getContext('2d');
        g.clearRect(0,0,n,n);
        g.save();
        g.translate(n/2,n/2);
        // Reproject only the preceding emission buffer. Decay is time-based.
        const scale=1+dt*(.038+.045*b);
        g.scale(scale,scale);
        g.rotate(dt*.057*sin(t*.55));
        g.globalAlpha=Math.exp(-dt*(id==='sahasrara'?2.35:1.65));
        g.drawImage(front,-n/2,-n/2);
        g.restore();
        g.save();
        g.translate(n/2,n/2);
        const unit=n/806*(sculpted ? .83 : 1);
        g.scale(unit,unit);
        g.globalCompositeOperation='source-over';
        gain=Math.min(1,dt*21)*(1+voice*.42);
        view.t=t; view.b=b; view.g=g;
        patterns[id](view);
        g.restore();
        [front,back]=[back,front];
      }
      out.clearRect(0,0,size,size);
      out.save();
      out.globalAlpha=.75;
      out.drawImage(front,0,0,size,size);
      // A low-resolution copy spreads highlights without a full-size blur.
      haze.globalCompositeOperation='copy';
      haze.drawImage(front,0,0,bloom.width,bloom.height);
      out.globalCompositeOperation='screen';
      out.globalAlpha=.23;
      out.drawImage(bloom,0,0,size,size);
      out.translate(size/2,size/2);
      out.scale(size/806,size/806);
      if(voice>.005) {
        out.globalAlpha=voice*.62;
        out.drawImage(sprites[1],-175,-175,350,350);
        out.lineWidth=1.4;
        out.strokeStyle=palette[0];
        out.globalAlpha=.48*voice;
        out.beginPath();
        out.arc(0,0,110+72*voice,0,tau);
        out.stroke();
      }
      if (immersive) {
        // Stable orbits avoid random flashes on pause, resize or resume.
        for(let i=0;i<66;i++) {
          const a=i*2.39996+t*(.007+.002*(i%7));
          const r=286+(i*43%87)+8*sin(.51*t+i);
          const w=6+i%9;
          out.globalAlpha=(.26+.21*sin(t*.81+i*7))*(1+.34*b);
          out.drawImage(sprites[i%2],cos(a)*r-w,sin(a)*r-w,w*2,w*2);
        }
      }
      out.restore();
    }
  };
}

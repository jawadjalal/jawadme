// The live face: his ink drawing (public/me, cut by scripts/face.py) bent in a fragment shader. Every pixel asks "which
// part of the drawing is under me now?", so the lines stay ink and nothing is redrawn. Units are the drawing's width.

export const VERT = `attribute vec2 a;uniform vec4 box;varying vec2 p;
void main(){vec2 t=a*.5+.5;p=vec2(mix(box.x,box.z,t.x),mix(box.w,box.y,t.y));gl_Position=vec4(a,0.,1.);}`;

export const FRAG = `precision highp float;varying vec2 p;
uniform sampler2D face,iris,mask;
uniform vec4 pull[3];      // where a curl was taken (xy), how far it has gone (zw)
uniform vec2 look,sway;    // where he is looking, how far the hair lags behind
uniform float brow,smile;uniform vec2 lid;

float bell(vec2 q,vec2 c,vec2 r){vec2 d=(q-c)/r;return exp(-dot(d,d));}

// an eyelid is a bow between the eye's two corners; k bends it from open to shut
float bow(float x,vec4 e,float k){float t=clamp((x-e.x)/(e.z-e.x),0.,1.);return mix(e.y,e.w,t)+k*4.*t*(1.-t);}

void eye(vec2 u,vec4 e,vec2 k,vec2 c,float r,float shut,float open,inout float ink){
  vec2 q=(u-c-look*vec2(.02,.012))/(2.*r)+.5;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)ink=min(ink,mix(1.,texture2D(iris,q).r,open));
  if(shut<.02||u.x<e.x-.006||u.x>e.z+.006)return;
  float top=bow(u.x,e,k.x*1.1)-.007,at=bow(u.x,e,mix(k.x*.86,k.y,shut));
  if(u.y>top&&u.y<at)ink=1.;
  float t=clamp((u.x-e.x)/(e.z-e.x),0.,1.),w=.0035+.0075*sqrt(t*(1.-t));
  ink=min(ink,smoothstep(w-.002,w,abs(u.y-at)));
}

void main(){
  vec2 u=p;
  for(int i=0;i<3;i++){
    // a lock stretches: from a root behind the fingers to a tip that has gone all the way, fading out to the sides
    vec2 d=pull[i].zw;
    float l=length(d);
    if(l<5e-4)continue;
    vec2 n=d/l,x=u-pull[i].xy;
    float root=.07+.5*l,s=clamp((dot(x,n)+root)/(l+root),0.,1.),q=dot(x,vec2(-n.y,n.x))/(.085+.12*l*(1.-s));
    vec2 v=u-d*s*exp(-q*q);
    u=mix(u,v,smoothstep(.25,.75,texture2D(mask,clamp(v,0.,1.)).r));
  }
  float hair=texture2D(mask,clamp(u,0.,1.)).r;
  u-=sway*hair*max(0.,.62-u.y)*1.3;
  float dome=max(0.,1.-dot((u-vec2(.5,.52))/.62,(u-vec2(.5,.52))/.62));
  u-=look*vec2(.026,.018)*dome;
  u-=look*vec2(.012,.008)*bell(u,vec2(.555,.69),vec2(.09,.1));
  u.y+=brow*.02*(bell(u,vec2(.44,.475),vec2(.13,.05))+bell(u,vec2(.7,.52),vec2(.1,.05)));
  u+=smile*(vec2(.014,.016)*bell(u,vec2(.455,.79),vec2(.05,.045))+vec2(-.012,.016)*bell(u,vec2(.605,.815),vec2(.05,.045)));

  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(0.);return;}
  float ink=texture2D(face,u).r;
  vec3 m=texture2D(mask,u).rgb;
  eye(u,vec4(.3542,.5533,.4983,.5958),vec2(-.0458,.0256),vec2(.4253,.5617),.0405,lid.x,m.b,ink);
  eye(u,vec4(.6133,.6097,.7411,.6042),vec2(-.0411,.0339),vec2(.6578,.5994),.0393,lid.y,m.b,ink);
  float a=max(m.g,1.-ink);
  gl_FragColor=vec4(mix(vec3(.0706),vec3(1.),ink)*a,a);
}`;

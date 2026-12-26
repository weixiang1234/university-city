// Orthographic key light. The depth atlas is baked once for stationary architecture.
export const depthVertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=3) in mat4 transform;
uniform bool repeated;
uniform mat4 lightView;
void main(){gl_Position=lightView*(repeated?transform*vec4(position,1.):vec4(position,1.));}
`;
export const depthFragment = `#version 300 es
precision highp float;
void main(){}
`;

export const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=3) in mat4 transform;
uniform bool repeated;
layout(location=1) in vec3 tint;
layout(location=2) in float finish;
uniform mat4 model, view, lightView;
out vec3 surface, paint, shadow;
flat out int kind;
void main() {
  vec4 p=(repeated?transform:model)*vec4(position,1.);
  surface=p.xyz;
  shadow=(lightView*p).xyz*.5+.5;
  paint=tint;
  kind=int(finish);
  gl_Position=view*p;
}
`;

export const fragment = `#version 300 es
precision highp float;
uniform vec3 sun, eye;
uniform highp sampler2D depthMap;
uniform float seconds;
uniform highp sampler2D reflectionMap;
uniform vec3 viewport;
uniform bool mirrorPass, hasReflection;
uniform int radius;
in vec3 surface, paint, shadow;
flat in int kind;
out vec4 pixel;

float sunlight(float facing) {
  vec2 unit=1./vec2(textureSize(depthMap,0));
  float test=shadow.z-(.00018+.00056*(1.-facing));
  if (radius==0) return step(test,texture(depthMap,shadow.xy).r);
  float light=0.;
  for(int x=0;x<=radius;x++) for(int y=0;y<=radius;y++) {
    float depth=texture(depthMap,shadow.xy+(vec2(x,y)-float(radius)*.5)*unit).r;
    light+=step(test,depth);
  }
  return light/float((radius+1)*(radius+1));
}

void main(){
  vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
  if (mirrorPass && (surface.y<viewport.z || kind==3)) discard;
  // Derivatives of the original surface reverse winding in the mirror.
  if (mirrorPass) n=-n;
  vec3 sight=mirrorPass ? vec3(eye.x,-eye.y,eye.z) : eye;
  if (kind==7) {
    pixel=vec4(min(paint*1.09+vec3(.05,.02,0.),1.),1.);
    return;
  }
  float wave=0.;
  if (kind==3) {
    wave=sin(surface.z*17.+seconds*1.35+sin(surface.x*3.+seconds*.7))*.5
      +sin(dot(surface.xz,vec2(-4.,12.))-seconds)*.5;
    n=normalize(n+vec3(.03,0.,.075)*wave);
  }
  float facing=max(0.,dot(n,sun));
  float lit=sunlight(facing);
  float sky=n.y*.5+.5;
  float rim=pow(1.-abs(clamp(dot(n,sight),-1.,1.)),3.);
  float bounce=max(0.,dot(n,normalize(vec3(.74,.42,-.75))));
  vec3 ambient=mix(vec3(.055,.072,.14),vec3(.285,.412,.607),sky);
  vec3 direct=vec3(.95,.643,.338)*facing*lit;
  vec3 fill=vec3(.168,.269,.462)*bounce;
  vec3 base=mix(paint,vec3(dot(paint,vec3(.2126,.7152,.0722))),.105);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  float shine=.038;
  if(kind==1) shine=.48;
  if(kind==2 || kind==3) {
    float pane=clamp(reflect(-sight,n).y*.68+.55+wave*.17,0.,1.);
    base=mix(base,vec3(.65,.85,.91),pane*.23+rim*.24);
    shine=.50;
  }
  if(kind==4) base*=1.+.045*sin(103.*surface.y+sin(surface.x*6.));
  if(kind==5) base+=grain*.032;
  if(kind==6) base*=vec3(1.05,1.09,1.);
  float glint=pow(max(dot(n,normalize(sun+sight)),0.),kind==1?32.:72.);
  float openSky=.7+.30*lit;
  vec3 color=base*sqrt(ambient*openSky+direct+fill)*.91+vec3(1.,.82,.57)*shine*glint*lit;
  color+=vec3(.37,.61,.77)*rim*(.065+.29*shine)+grain*.006;
  if (kind==3 && hasReflection && !mirrorPass) {
    vec2 uv=gl_FragCoord.xy/viewport.xy;
    vec4 reflected=texture(reflectionMap,uv+vec2(.002,.009)*wave);
    float amount=.27+.29*rim;
    color=color*(1.-amount*reflected.a)+reflected.rgb*amount;
  }
  // Soft shoulder keeps the ivory roof profiles readable in raking light.
  color=mix(color, .77+.23*(1.-exp(-4.35*max(color-.77,0.))),step(.77,color));
  pixel=vec4(color,1.);
}
`;

"use strict";
// 以解析光场代替大量逐像素点光源。共用两张图集和静态建筑坐标。
const uni = {
  atlas: { value: paint },
  letters: { value: titles },
  boost: { value: 1 },
  reflectMap: { value: null },
  mirrorVP: { value: new T.Matrix4() },
  hasReflection: { value: 0 },
};
const vert = `
attribute vec3 tint, params;
varying vec3 P,N,C,B;
varying vec2 U;
void main(){ P=(modelMatrix*vec4(position,1.)).xyz; N=mat3(modelMatrix)*normal; C=tint; B=params; U=uv;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const header = `
varying vec3 P,N,C,B;
varying vec2 U;
uniform sampler2D atlas, letters,reflectMap;
uniform float boost,hasReflection;
uniform mat4 mirrorVP;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
vec3 sampleMat(float i,vec2 t){
 vec2 tile=vec2(mod(i,4.),3.-floor(i/4.));
 return texture2D(atlas,(tile+.004+fract(t)*.992)*.25).rgb;
}
vec3 haze(vec3 c,float d){float f=1.-exp(-.000032*d*d);return mix(c,vec3(.16,.254,.33),min(.99,f));}
`;
const frag =
  header +
  `
void main(){
 float t=floor(B.x+.5),zone=floor(B.y+.5),x=P.x,y=P.y,z=abs(P.z),dx=x-B.z;
 vec3 D=cameraPosition-P;float dist=length(D);D/=dist;vec3 n=normalize(N);
 vec3 a=abs(n);vec2 uv=a.y>.64?P.xz:vec2(a.x>.6?P.z:P.x,y);
 vec3 base=C;float alpha=1.;
 #ifdef PRINT
 vec4 tex=texture2D(letters,U); if(tex.a<.4)discard;base*=tex.rgb;
 #else
 if(t>=0.){
 vec2 st=uv*.31;
 if(t==2.)st=uv/2.4;
 if(t==3.)st=uv/1.6;
 if(t==4.)st=uv*vec2(.7,1.8);
 if(t==5.||t==11.)st=uv*1.1;
 if(t==7.||t==8.||t==13.)st=U;
 if(t==14.)st=uv*.76;
 base*=sampleMat(t,st)*(t==6.?1.05:1.24);
 }
 #endif
 vec3 outC;
 if(t==-2.||t==-5.||t==7.||t==8.||t==13.)outC=base;
 else{
 vec3 L=vec3(.16,.235,.335)*(.78+n.y*.29)+vec3(.24,.314,.39)*max(dot(n,vec3(-.56,.63,.54)),0.);
 float ao=1.,sheen=0.;vec3 spec=vec3(0.);
 if(zone<.5){
 float f=mod(y+.02,3.2);
 if(z>8.55&&z<10.2&&y<19.2&&abs(x)>3.6){
 L*=.79+.27*smoothstep(0.,.92,min(f,3.2-f));
 L+=vec3(.045,.075,.08)*sat(n.z);
 }
 float entrance=exp(-sq(x*.26)-sq((y-2.)*.46)-sq((z-10.)*.38));
 L+=vec3(1.26,.76,.38)*entrance;
 float lx=x-clamp(floor(x/18.+.5),-2.,2.)*18.;
 float lamp=exp(-.044*(lx*lx+sq(z-15.))-.08*sq(y-2.));
 L+=vec3(.93,.66,.35)*lamp;
 if(y<.01)L*=.67;
 if(t==6.){
 vec3 grit=sampleMat(6.,P.xz*.19);
 float wet=smoothstep(.31,.63,grit.r);
 vec3 ref=vec3(.1,.16,.22);
 if(hasReflection>.5){
 vec4 q=mirrorVP*vec4(P,1.);vec2 r=q.xy/q.w*.5+.5;
 r+=vec2((grit.r-.5)*.028,(sampleMat(10.,P.xz*vec2(.45,2.)).x-.5)*.084);
 ref=texture2D(reflectMap,r).rgb;
 }
 spec+=ref*(.11+.525*wet)*(.85-.65*abs(D.y));
 spec+=vec3(.85,.53,.27)*smoothstep(11.,15.,z)*exp(-sq(lx*.84)-.038*sq(z-16.))*(.12+wet*.52);
 }
 }else{
 float edge=clamp(min(y,3.05-y),0.,1.);
 ao*=.69+.31*smoothstep(0.,.43,edge);
 vec3 lp=vec3(0.,2.87,0.);
 vec3 hue=vec3(.76,1.,.88);
 vec3 amb=vec3(.155,.215,.265);
 float fall=.23,power=1.07;
 if(zone<1.5){
 float nearX=floor((x+3.075)/6.15)*6.15;
 lp.x=nearX;
 power=mix(mod(abs(nearX)/6.15+.1,4.)>3.? .18:1.54,.96,smoothstep(1.77,3.075,abs(x-nearX)));
 amb=vec3(.095,.155,.198);fall=.29;
 if(a.y>.6)ao*=.53+.47*smoothstep(0.,.5,1.3-z);
 if(y<.032&&a.y>.75){
 float k=mod(x+3.075,6.15)-3.075;
 spec+=vec3(.21,.32,.29)*exp(-sq(P.z*3.)-sq(k*.83))*power*sampleMat(6.,P.xz*.9).x;
 }
 }else if(zone<3.5){
 lp.x=B.z;lp.z=sign(P.z)*4.93;
 amb=vec3(.22,.276,.35);fall=.16;power=1.16;
 if(zone>2.5){hue=vec3(.63,.89,.92);power=1.32;}
 if(a.y>.6)ao*=.56+.44*smoothstep(0.,.51,min(1.99-abs(dx),min(z-1.46,8.66-z)));
 if(a.z>.8)ao*=.66+.34*smoothstep(0.,.45,1.99-abs(dx));
 if(a.x>.8)ao*=.6+.4*smoothstep(0.,.4,min(z-1.46,8.66-z));
 if(zone<2.5){
 if(y<.1){
 ao*=.41+.59*smoothstep(-1.28,-.63,dx);
 if(z>2.9&&z<4.9)ao*=1.-.55*smoothstep(1.16,1.55,dx);
 if(z>7.4)ao*=.7+.3*smoothstep(7.4,7.8,z);
 }
 if(dx<-.96&&y<1.53)ao*=.58+.42*(1.-smoothstep(1.,1.85,-dx));
 if(dx>1.33&&z>2.7&&z<5.1&&y<2.)ao*=.9;
 }
 amb+=vec3(.04,.16,.32)*smoothstep(5.,8.7,z);
 }else if(zone<4.5){
 lp=vec3(B.z-.72,1.34,-2.12);amb=vec3(.26,.29,.35);hue=vec3(1.,.568,.234);fall=.55;power=1.53;
 amb+=vec3(.34,.235,.116)*exp(-sq((dx-1.7)*.48)-sq((z-4.4)*.4));
 }else if(zone<5.5){
 lp=vec3(0.,2.75,5.4);hue=vec3(1.,.72,.46);power=1.32;fall=.126;
 amb+=vec3(.56,.26,.08)*exp(-sq(x*.5)-sq((P.z+1.)*.52));
 }else{lp=vec3(B.z,3.8,-5.7);power=1.6;fall=.094;ao=1.;}
 vec3 delta=lp-P;float atten=power/(.67+fall*dot(delta,delta));vec3 l=normalize(delta);
 L=amb+hue*atten*(.57+.6*max(0.,dot(n,l)));
 spec+=hue*atten*.23*pow(max(0.,dot(n,normalize(l+D))),22.);
 if(y<.05&&a.y>.9)spec+=hue*atten*.1;
 }
 outC=(base*L*ao+spec)*boost;
 if(t==-3.){outC=vec3(.22,.37,.43)+.25*pow(1.-abs(dot(D,n)),3.);alpha=.145+.13*(1.-abs(dot(D,n)));}
 }
 float mist=zone>.5?min(dist*2.,max(0.,dist-3.)*2.9):dist;
 gl_FragColor=vec4(haze(outC,mist),alpha);
}`;
const material = (fragmentShader, opt = {}) =>
  new T.ShaderMaterial({ uniforms: uni, vertexShader: vert, fragmentShader, ...opt });
const mats = {
  solid: material(frag),
  print: material(frag, { defines: { PRINT: 1 } }),
  glass: material(frag, { transparent: true, depthWrite: false, side: T.DoubleSide }),
  shadow: material(
    header +
      `void main(){vec2 v=abs(2.*U-1.);float a=1.-smoothstep(.35,1.,max(v.x,v.y));gl_FragColor=vec4(.008,.014,.025,C.r*a);}`,
    { transparent: true, depthWrite: false },
  ),
  aura: material(
    header + `void main(){float d=length(U-.5)*2.;float f=pow(max(0.,1.-d),3.5);gl_FragColor=vec4(C,f);}`,
    { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending },
  ),
};

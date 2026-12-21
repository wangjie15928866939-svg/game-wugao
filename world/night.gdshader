shader_type spatial;
render_mode unshaded, cull_back;
uniform sampler2D atlas : filter_linear_mipmap;
uniform sampler2D letters : filter_linear;
uniform bool is_label=false;
uniform float boost=1.18;
uniform float height_offset=0.0;
uniform vec3 building_origin=vec3(0.0);
varying vec3 world_pos;
varying vec3 world_normal;
void vertex(){world_pos=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz; world_normal=mat3(MODEL_MATRIX)*NORMAL;}
float sat(float x){return clamp(x,0.0,1.0);}
float sq(float x){return x*x;}
vec3 sampleMat(float i,vec2 t){
 vec2 tile=vec2(mod(i,4.0),3.0-floor(i/4.0));
 return texture(atlas,vec2(0.0,1.0)+vec2(1.0,-1.0)*(tile+.004+fract(t)*.992)*.25).rgb;
}
vec3 haze(vec3 c,float d){float f=1.0-exp(-.000032*d*d);return mix(c,vec3(.16,.254,.33),min(.99,f));}
void fragment(){
 vec3 P=world_pos; vec3 N=world_normal; vec3 C=COLOR.rgb; vec3 B=vec3(COLOR.a*255.0-32.0, UV2); vec2 U=UV;
 vec3 D=CAMERA_POSITION_WORLD-P;float dist=length(D);D/=dist;vec3 n=normalize(N);
 P-=building_origin+vec3(0.0,height_offset,0.0);
 float t=floor(B.x+.5),zone=floor(B.y+.5),x=P.x,y=P.y,z=abs(P.z),dx=x-B.z;
 vec3 a=abs(n);vec2 uv=a.y>.64?P.xz:vec2(a.x>.6?P.z:P.x,y);
 vec3 base=C;float alpha=1.0;
 if (is_label) {
 vec4 tex=texture(letters,vec2(U.x,1.0-U.y)); if(tex.a<.4)discard;base*=tex.rgb;
 } else {
 if(t>=0.0){
 vec2 st=uv*.31;
 if(t==2.0)st=uv/2.4;
 if(t==3.0)st=uv/1.6;
 if(t==4.0)st=uv*vec2(.7,1.8);
 if(t==5.0||t==11.0)st=uv*1.1;
 if(t==7.0||t==8.0||t==13.0)st=U;
 if(t==14.0)st=uv*.76;
 base*=sampleMat(t,st)*(t==6.0?1.05:1.24);
 }
 }
 vec3 outC;
 if(t==-2.0||t==-5.0||t==7.0||t==8.0||t==13.0)outC=base;
 else{
 vec3 L=vec3(.16,.235,.335)*(.78+n.y*.29)+vec3(.24,.314,.39)*max(dot(n,vec3(-.56,.63,.54)),0.0);
 float ao=1.0,sheen=0.0;vec3 spec=vec3(0.0);
 if(zone<.5){
 float f=mod(y+.02,3.2);
 if(z>8.55&&z<10.2&&y<19.2&&abs(x)>3.6){
 L*=.79+.27*smoothstep(0.0,.92,min(f,3.2-f));
 L+=vec3(.045,.075,.08)*sat(n.z);
 }
 float entrance=exp(-sq(x*.26)-sq((y-2.0)*.46)-sq((z-10.0)*.38));
 L+=vec3(1.26,.76,.38)*entrance;
 float lx=x-clamp(floor(x/18.0+.5),-2.0,2.0)*18.0;
 float lamp=exp(-.044*(lx*lx+sq(z-15.0))-.08*sq(y-2.0));
 L+=vec3(.93,.66,.35)*lamp;
 if(y<.01)L*=.67;
 if(t==6.0){
 vec3 grit=sampleMat(6.0,P.xz*.19);
 float wet=smoothstep(.31,.63,grit.r);
 vec3 ref=vec3(.1,.16,.22);
 
 spec+=ref*(.11+.525*wet)*(.85-.65*abs(D.y));
 spec+=vec3(.85,.53,.27)*smoothstep(11.0,15.0,z)*exp(-sq(lx*.84)-.038*sq(z-16.0))*(.12+wet*.52);
 }
 }else{
 float edge=clamp(min(y,3.05-y),0.0,1.0);
 ao*=.69+.31*smoothstep(0.0,.43,edge);
 vec3 lp=vec3(0.0,2.87,0.0);
 vec3 hue=vec3(.76,1.0,.88);
 vec3 amb=vec3(.155,.215,.265);
 float fall=.23,power=1.07;
 if(zone<1.5){
 float nearX=floor((x+3.075)/6.15)*6.15;
 lp.x=nearX;
 power=mix(mod(abs(nearX)/6.15+.1,4.0)>3.0? .18:1.54,.96,smoothstep(1.77,3.075,abs(x-nearX)));
 amb=vec3(.095,.155,.198);fall=.29;
 if(a.y>.6)ao*=.53+.47*smoothstep(0.0,.5,1.3-z);
 if(y<.032&&a.y>.75){
 float k=mod(x+3.075,6.15)-3.075;
 spec+=vec3(.21,.32,.29)*exp(-sq(P.z*3.0)-sq(k*.83))*power*sampleMat(6.0,P.xz*.9).x;
 }
 }else if(zone<3.5){
 lp.x=B.z;lp.z=sign(P.z)*4.93;
 amb=vec3(.22,.276,.35);fall=.16;power=1.16;
 if(zone>2.5){hue=vec3(.63,.89,.92);power=1.32;}
 if(a.y>.6)ao*=.56+.44*smoothstep(0.0,.51,min(1.99-abs(dx),min(z-1.46,8.66-z)));
 if(a.z>.8)ao*=.66+.34*smoothstep(0.0,.45,1.99-abs(dx));
 if(a.x>.8)ao*=.6+.4*smoothstep(0.0,.4,min(z-1.46,8.66-z));
 if(zone<2.5){
 if(y<.1){
 ao*=.41+.59*smoothstep(-1.28,-.63,dx);
 if(z>2.9&&z<4.9)ao*=1.0-.55*smoothstep(1.16,1.55,dx);
 if(z>7.4)ao*=.7+.3*smoothstep(7.4,7.8,z);
 }
 if(dx<-.96&&y<1.53)ao*=.58+.42*(1.0-smoothstep(1.0,1.85,-dx));
 if(dx>1.33&&z>2.7&&z<5.1&&y<2.0)ao*=.9;
 }
 amb+=vec3(.04,.16,.32)*smoothstep(5.0,8.7,z);
 }else if(zone<4.5){
 lp=vec3(-.72,1.34,-2.12);amb=vec3(.26,.29,.35);hue=vec3(1.0,.568,.234);fall=.55;power=1.53;
 amb+=vec3(.34,.235,.116)*exp(-sq((x-1.7)*.48)-sq((z-4.4)*.4));
 }else if(zone<5.5){
 lp=vec3(0.0,2.75,5.4);hue=vec3(1.0,.72,.46);power=1.32;fall=.126;
 amb+=vec3(.56,.26,.08)*exp(-sq(x*.5)-sq((P.z+1.0)*.52));
 }else{lp=vec3(B.z,3.8,-5.7);power=0.96;fall=.115;ao=1.0;}
 vec3 delta=lp-P;float atten=power/(.67+fall*dot(delta,delta));vec3 l=normalize(delta);
 L=amb+hue*atten*(.57+.6*max(0.0,dot(n,l)));
 spec+=hue*atten*.23*pow(max(0.0,dot(n,normalize(l+D))),22.0);
 if(y<.05&&a.y>.9)spec+=hue*atten*.1;
 }
 outC=(base*L*ao+spec)*boost;
 if(zone==1.0 && abs(x)<3.6 && P.z< -1.12)outC*=0.68;
 if(t==-3.0){outC=vec3(.22,.37,.43)+.25*pow(1.0-abs(dot(D,n)),3.0);alpha=.145+.13*(1.0-abs(dot(D,n)));}
 }
 float mist=zone>.5?min(dist*2.0,max(0.0,dist-3.0)*2.9):dist;
 if(zone>0.5 && t!=-5.0)outC=min(outC,vec3(0.72))+0.26*(1.0-exp(-max(outC-vec3(0.72),vec3(0.0))*2.9));
 ALBEDO=haze(outC,mist);
}

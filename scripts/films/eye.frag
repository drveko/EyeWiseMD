#version 330 core
// Orthographic macro camera. The cornea and iris use separate spherical and
// recessed surfaces. The moving lids occlude both and cast an upper shadow.
uniform vec4 camera;  // width in model units, camera centre xy, lateral hood view
uniform vec4 shape;   // top, bottom, blink, fold
uniform vec4 detail;  // bags, brow displacement, complexion, iris
uniform vec4 gaze;    // gaze x/y, lash direction, outer closure
uniform vec4 skin;    // upper swelling, lower swelling, corner height, skin overhang
out vec4 frag;
float sat(float x){return clamp(x,0.,1.);}
float S(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
float g(float x,float r){return exp(-x*x/(r*r));}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 x){
 vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float N(vec2 p){return noise(p)-.5;}
float fb(vec2 p){return N(p)+.47*N(p*2.117)+.24*N(p*4.07)+.12*N(p*9.1);}
float top(float x){
 float m=clamp(x/14.0,-1.,1.),arc=pow(max(.0,1.-m*m),.76);
 return mix(-shape.x*(1.-.11*m),2.85,shape.z)*arc-.67*m+skin.z*1.24*m*m;
}
float bottom(float x){
 float m=clamp(x/14.,-1.,1.);
 return mix(shape.y,2.85,shape.z)*pow(max(0.,1.-m*m),.84)-.67*m+skin.z*1.24*m*m;
}
float brow(float x){
 float medial=skin.w*detail.y*S(1.,-11.,x);
 return -13.4+detail.y-.82*medial+.025*(x-4.)*(x-4.)+1.2*S(10.,17.,x);
}
float profile(vec2 p){
 float x=p.x,y=p.y;
 float a=top(x)-y, b=y-bottom(x), f=shape.w;
 float stretch=1.-shape.z;
 float fold=a-(4.32-2.27*f+1.04*shape.z+.48*sin(.25*x));
 float socket=3.7*g(x,11.8)*g(y,9.8)+1.1*g(x+1.,16.)*g(y,15.);
 float cheek=2.45*g(x-6.,14.)*g(y-15.,6.);
 float nose=4.5*g(x+22.,6.)*(.8+.34*tanh(y*.2));
 float ridge=1.15*g(y-brow(x),3.)*g(x,14.);
 float lid=.32*g(a-.36,.39)+.18*g(b-.49,.44);
 lid+=g(x,12.)*(.74*g(a-1.1,1.94)+(.66+f)*g(fold-1.96,2.35)-(.42+.33*f)*g(fold,.58))*mix(.48,1.,stretch);
 float pads=.45+detail.x*.82;
 lid+=pads*g(x+1.4,10.2)*g(b-2.98,2.24);
 lid-=pads*.3*g(b-5.7+.095*x,1.)*g(x,10.);
 return socket+cheek+nose+ridge+lid;
}
vec3 complexion(float tone) {
 return mix(vec3(.995,.798,.666),vec3(.591,.333,.232),tone);
}
vec3 shade(vec2 p){
 float x=p.x,y=p.y;
 vec2 e=vec2(.052,0);
 vec2 slope=vec2(profile(p+e)-profile(p-e),profile(p+e.yx)-profile(p-e.yx))/.104;
 vec3 normal=normalize(vec3(-slope,1.42)),light=normalize(vec3(-.35,-.72,.86));
 float nt=dot(normal,light);
 vec2 q=p+vec2(0.,.35*shape.z*g(x,13.)*g(y+1.,6.));
 float mottled=fb(q*1.07);
 float pores=fb(q*6.3);
 float dust=fb(q*2.37);
 float spec=pow(max(0.,dot(normal,normalize(light+vec3(0,0,1)))),24.);
 float a=top(x)-y,b=y-bottom(x);
 float upper=a-(4.32-2.27*shape.w+1.04*shape.z+.48*sin(.25*x));
 float lower=b-5.66+.095*x;
 float orbital=g(x,14.)*g(y,9.);
 vec3 color=complexion(detail.z)*(.8+.225*nt+.033*spec-.092*orbital);
 color+=vec3(.038,.052,.052)*mottled+vec3(.026,.039,.044)*dust+.052*pores;
 color+=vec3(.045,-.004,-.02)*fb(q*.4);
 float occlusion=g(x,12.)*(g(upper,.19)*.24+g(upper,.72)*.1)*(1.-.81*shape.z);
 occlusion+=g(x,10.5)*(.072*g(lower,.65)+.042*g(lower+1.43,.24));
 color*=1.-occlusion;
 if(shape.w>1.03){
  float weight=S(1.03,1.49,shape.w)*S(.65,.1,shape.z)*g(x,11.);
  float ridge=a-.39-.15*cos(x*.7);
  color*=1.+weight*(.099*g(ridge-1.31,1.22)-.4*g(ridge,.28)-.13*g(ridge-.12,.7));
 }
 float wrinkles=0.;
 for(int i=0;i<7;i++){
  float j=float(i);
  float w=y-(x-12.)*(.24*j-.44)-j*.56+1.4+N(vec2(x*.46,j))*.25;
  wrinkles+=(g(w,.072)-.68*g(w+.14,.12))*g(x-16.3,4.)*S(11.,15.,x);
 }
 color-=.12*wrinkles;
 color*=1.-.085*g(a+.45,.55)*g(x,13.);
 float inner=g(x+13.1,3.1)*g(y,4.);
 color=mix(color,vec3(.69,.275,.215),inner*.28);
 color-=vec3(.068,.064,.048)*g(x,12.)*g(b-2.96,3.);
 color+=vec3(.022,-.036,-.03)*g(x,12.)*g(a-2.,2.);
 color=mix(color,vec3(.53,.227,.252),.44*g(x,11.)*(skin.x*g(a-3.,4.)+skin.y*g(b-2.,3.)));
 float br=y-brow(x);
 float browMask=S(-14.,-9.,x)*S(17.,10.,x)*g(br,1.68-.037*x);
 color*=1.-.32*browMask;
 if(abs(br)<4.5){
  float strand=0.;
  for(int i=0;i<13;i++){
    float k=float(i);
    float offset=br+.23*x+.36*sin(x*.31+k)+.35*fb(vec2(x*.15,br*.6+k));
    float lane=offset*.72+k*1.54;
    float root=floor(lane);float m=hash(vec2(root,k));
    float line=fract(lane)-.5-.27*sin(x*.27+m*8.);
    strand+=g(line,.046)*S(.65,.13,abs(fract(x*.15+k*2.25+m)-.5))*(.31+m);
  }
  color=mix(color,vec3(.105,.064,.052),min(.96,strand*browMask));
 }
 return color;
}
vec3 globe(vec2 p, float dt, float db){
 vec2 q=p-gaze.xy;
 float x=p.x,y=p.y,r=length(q);
 float zz=sqrt(max(0.,1.-dot(p,p)/196.));
 float red=g(abs(x)-12.,3.5);
 vec3 white=mix(vec3(.915,.906,.871),vec3(.818,.473,.423),.75*red);
 if(abs(x)>4.){
 for(int i=0;i<9;i++){
  float k=float(i);
  float fine=y+1.25*fb(vec2(x*.83,k*3.))+(k-4.)*(.52+abs(x)*.05);
  white-=vec3(.018,.115,.09)*g(fine,.036)*S(5.5,11.,abs(x));
 }}
 vec3 color=white*(.74+.26*zz);
 float a=atan(q.y,q.x),d=r/5.72;
 if(d<1.05) {
   float spoke=fb(vec2(a*55.,d*4.));
   float curl=fb(vec2(a*18.+spoke*.61,d*7.));
   float flecks=fb(vec2(142.*a,9.*d));
   float rings=g(d-.55-.06*curl-.04*spoke,.045);
   vec3 pigment=mix(vec3(.23,.492,.463), vec3(.507,.304,.156), detail.w);
   vec3 iris=pigment*(.81+.63*spoke+.53*curl+.32*flecks+.14*d);
   iris=mix(iris,vec3(.612,.407,.171),(.48*rings+.42*g(d-.46,.1))*(.94+curl));
   iris*=1.-.55*S(.83,1.,d+.04*curl);
   iris=mix(vec3(.045,.050,.054),iris,S(.382,.407,d+.023*spoke));
   color=mix(color,iris,S(1.028,.963,d+.02*curl));
 }
 color=mix(color,vec3(.778,.344,.297),S(-10.5,-12.6,x+.41*cos(3.*y)));
 color+=.45*g(x+12.,.78)*g(y-.11,.16);
 color*=.58+.42*S(-.27,2.,dt);
 color*=.82+.18*S(0.,1.4,db);
 // Gloss on the convex cornea, plus a low tear-line reflection.
 vec3 cornea=normalize(vec3(q,sqrt(max(.1,8.7*8.7-r*r))));
 vec3 refl=reflect(vec3(0,0,-1),cornea);
 float l=pow(max(0.,dot(refl,normalize(vec3(-.53,-.67,1)))),12.);
 float glint=g(length(q-vec2(-1.76,-2.55)),.72);
 vec2 w=abs(refl.xy-vec2(-.44,-.52));float window=S(.162,.129,w.x)*S(.178,.15,w.y)*S(.1,.34,refl.z)*S(.003,.013,w.x);
 color+=.152*l+.06*g(r-4.74,.5)*g(y-3.,2.4)+.21*glint+.65*window;
 color+=.49*g(length(q-vec2(2.29,2.51)),.29);
 color+=.31*g(db-.135,.049)*(.72+sin(x*2.)*.3);
 return color;
}
// The skin hangs independently from the lid margin, particularly at the temple.
float lateralFold(float x,float hood){
 float resting=-4.7+1.65*S(-9.,1.,x)+3.55*S(-1.,11.5,x)
               +.016*(x-2.)*(x-2.)*S(1.,-10.,x)-.16*cos(.59*x);
 return mix(top(x)-4.,resting+1.23*g(x,5.3),hood);
}
void main(){
 vec2 p=(gl_FragCoord.xy-vec2(410.,310.))*(camera.x/820.)+camera.yz;
 float x=p.x,y=p.y;
 float t=top(x),b=bottom(x);
 float lim=S(13.99,10.75,x)*S(-14.,-11.5,x);
 float dt=y-t,db=b-y;
 float edge=min(dt,db);
 float aa=camera.x/820.;
 vec3 color=shade(p);
 if(abs(x)<14.&&edge>-.18)color=mix(color,globe(p,dt,db),S(-aa,aa,edge)*S(.008,.08,b-t));
 float moist=g(db+.18,.23)*lim*(1.-shape.z);
 color=mix(color,vec3(.788,.379,.353),moist*.74);
 color+=.19*lim*g(db+.34,.067)*(1.-shape.z);
 color=mix(color,vec3(.15,.082,.063),.91*g(dt+.02,.216)*lim);
 float hood=skin.w*(1.-shape.z);
 // Tapered lashes grow from the lid rim. They move as each eyelid closes.
 if(abs(x)<15.&&abs(edge)<5.){
   for(int k=0;k<2;k++){
     float row=float(k);
     float pitch=mix(.286,.52,row);
     float strand=0.;
     float dir=mix(-1.+1.86*shape.z,gaze.z,row);
     float wid=mix(.044,.028,row);
     for(int i=-10;i<=10;i++){
       float h=floor(x/pitch)+float(i);
       float seed=hash(vec2(h+7.,row+1.));
       float root=(h+.83*seed)*pitch;
       float start=mix(top(root),bottom(root)+.52,row);
       float length=(.97+2.04*seed)*(1.+root*.027)*mix(1.,.53,row)*S(14.3,11.,abs(root));
       float direction=dir;
       if(camera.w>.5 && k==0){
         // The fold presses the outer lashes down. Only their tips project past it.
         float lip=lateralFold(root,hood);
         float contact=S(-.98,.35,lip-start)*S(-12.,-5.,root);
         start+=max(0.,lip-start-.15)*contact;
         direction=mix(dir,.38+.22*seed,contact);
         length*=1.-(.19+.38*S(8.,13.,root))*contact;
       }else length*=1.-.48*skin.w*(1.-row)*g(root-9.,5.6);
       float u=(y-start)/(length*direction+.0001);
       if(u<0.||u>1.)continue;
       float position=root+u*length*(root*.026+.16+hash(vec2(h,4.))*.31-.21)+.58*u*u;
       float lash=g(x-position,(wid+.018*seed)*(1.-.7*u)+.39*aa);
       strand=max(strand,lash*S(1.,.69,u)*S(-13.,-9.,root)*S(14.,12.,root));
     }
     color=mix(color,vec3(.13,.071,.061),strand*(row>.5?.51:.81));
   }
 }
 // The loose fold sits in front of the lashes and is fullest on the outer lid.
 // Its shadow and texture travel with the skin as the fold is lifted.
 if(hood>.001){
   float span=S(-13.,-6.,x)*S(14.8,11.8,x);
   float rim=t-3.6+hood*(2.92+1.35*g(x-7.,5.7)+.12*cos(x*.68));
   if(camera.w>.5){
     span=S(-13.,-7.,x)*S(18.8,13.3,x);
     rim=lateralFold(x,hood);
   }
   float d=rim-y;
   float weight=span*S(.03,camera.w>.5?.39:.63,hood)*S(1.1,3.6,y-brow(x));
   vec2 uv=vec2(x,d);
   vec3 fold=complexion(detail.z)*(.82+.11*g(d-1.76,1.49)-.27*g(d,.58));
   fold*=1.-.075*g(d-2.83-.21*cos(.52*x),.23);
   if(camera.w>.5){
     float roll=hood*S(-7.,5.,x);
     float crease=d-4.05-.62*sin(.31*x-1.3);
     fold*=1.+roll*(.085*g(d-2.25,1.32)-.18*g(d-.27,.65)-.115*g(crease,.48));
   }
   fold+=vec3(.038,.052,.052)*fb(uv*1.07)+.035*fb(uv*2.37)+.052*fb(uv*6.3);
   fold+=vec3(.045,-.004,-.02)*fb(uv*.4);
   color*=1.-weight*(.42*g(d+.10,.25)+.18*g(d+.29,.64));
   float fullness=camera.w*hood*S(-8.,6.,x);
   color=mix(color,fold,weight*S(-.06,.12,d)*S(4.5+1.6*hood+2.*fullness,1.6+2.42*hood*hood+1.28*fullness,d));
 }
 frag=vec4(clamp(color,0.,1.),1.);
}

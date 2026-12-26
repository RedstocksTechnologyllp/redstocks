/*
  The Earth, the shock front and the factory photograph, drawn on the graphics card.
  Preparing all of it at once takes many seconds on some laptops, so it is cut into parts
  (SHOT, AIR, WALL, SHOCK) and painter.ts builds three smaller versions from them.
*/
export const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export const FRAGMENT = `precision highp float;
uniform vec2 R;
uniform vec4 C,K,S[4];
uniform float T,A,Q;
uniform sampler2D B,N,M,P,Y,O,X,D;
uniform float W;
uniform vec2 F;
uniform float E;
uniform vec4 V;
uniform vec3 J;
uniform float G;
uniform vec4 I,Z;
uniform float L;
uniform vec3 H;
uniform vec2 U;
uniform vec3 SUN;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);
return fract(p.x*p.y);}
float n2(vec2 p){
vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){
float a=.5,s=0.;
for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}
return s;}

#ifdef SHOT
vec3 plume(vec3 c,vec2 u,vec2 a,vec2 b,float r0,float r1,float sp){
vec2 ab=b-a;
float t=clamp(dot(u-a,ab)/dot(ab,ab),0.,1.),dd=length((u-a-ab*t)*vec2(1.5,1.)),r=mix(r0,r1,t),m=smoothstep(r,r*.45,dd)*smoothstep(.02,.16,t);
if(m<=0.)return c;
float p1=fract(T*sp),p2=fract(p1+.5);
vec2 n=vec2(n2(u*22.+T*.1),n2(u*22.+9.-T*.1))-.5,dv=(ab*.17+n*.022)*m;
return mix(texture2D(P,u-dv*(p1-.5)).rgb,texture2D(P,u-dv*(p2-.5)).rgb,abs(2.*p1-1.));}
vec3 shot(vec2 s){
vec2 u=(s-V.xy)/V.zw;
float g=max(0.,u.y-.217);{
vec2 v=u;
for(int i=0;i<3;i++){
float z=texture2D(D,clamp(v,.003,.997)).r-.52;v=u+vec2(J.x*z,0.)+(u-vec2(.5,.217))*vec2(1.,.8)*G*z;}u=v;}
vec2 u0=u;
float dz=texture2D(D,clamp(u,.003,.997)).g,yv=mix(.217,1.,dz),gj=max(0.,(J.y-.217)/.783),dq=yv-J.y,on=J.z*smoothstep(0.,.05,gj)*smoothstep(1.12,.9,J.y),gr=step(.217,u.y);
float hg=.05+.42*gj,up=(J.y-u.y)/hg,rl=on>0.&&up>-.02&&up<1.5?fb(vec2(u.x*(3.+3./(.25+gj)),up*1.7-T*.55)+vec2(T*.12,0.)):0.,wl=on*smoothstep(-.002,.010,-dq)*smoothstep(-.02,.10,up)*pow(max(1.-up/(.55+.9*rl),0.),1.4)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);
u+=vec2(rl-.5,(rl-.5)*.6)*.026*wl;
float w=.006+.045*gj*gj,cr=on*(dq>0.?exp(-dq*dq/(w*w)):exp(dq/(w*2.4)));
vec2 uc=clamp(u,.003,.997);
vec3 c=texture2D(P,uc).rgb;
c=plume(c,uc,vec2(.289,.325),vec2(.53,.215),.014,.075,.13);
c=plume(c,uc,vec2(.515,.475),vec2(.76,.235),.03,.11,.09);
float lu=dot(c,vec3(.3,.6,.1));c*=1.+smoothstep(.55,.95,lu)*.3*(n2(u*40.+T*1.3)-.5);
float gone=smoothstep(.0,-.10,dq)*max(gr,.35)*J.z;
c=mix(c,vec3(lu)*vec3(.47,.37,.35)+c*vec3(.20,.12,.09),gone*.78);
{
float fk=smoothstep(.42,.62,n2(u0*vec2(26.,17.)+floor(T*10.)*3.7)),nr=smoothstep(.02,-.02,dq)*smoothstep(-.20,-.0,dq)*gr*J.z;c*=1.-nr*.6*fk*smoothstep(.12,.5,lu);c+=cr*vec3(1.,.93,.84)*(.010+lu*.75);
vec2 lp=(u0-vec2(.47,.56))*vec2(1.5,2.2);
float gw=exp(-dot(lp,lp)*5.)+.5*exp(-dot(u0-vec2(.70,.45),(u0-vec2(.70,.45))*vec2(14.,20.)));
float body=smoothstep(.18,.75,rl+.25*(1.-up));
c=mix(c,vec3(.075,.085,.105)+vec3(.60,.52,.42)*gw*(.45+.8*rl)+c*.35,clamp(wl*body*1.25,0.,.82));}
c=pow(c,vec3(1.04))*vec3(1.02,1.,.96);
float e=smoothstep(0.,.17,u.x)*smoothstep(1.,.83,u.x)*smoothstep(1.,.8,u.y)*smoothstep(-.02,.16,u.y);
return mix(vec3(.018,.026,.043),c,e);}
#else
vec3 shot(vec2 s){return vec3(0.);}
#endif

#ifdef AIR
vec3 air(vec3 o,vec2 s){
float cz=K.w;
if(cz<=0.)return o;
float as=R.x/R.y,fit=1./max(1.,as/1.7778);
vec2 c=(s-R*.5)/R.y*fit,wb=vec2(n2(c*4.+T*.07),n2(c*4.+7.-T*.06))-.5;
vec2 u1=vec2(.62,.655)+vec2(c.x/1.7778,c.y)/mix(1.5,2.7,W)+wb*.012,u2=vec2(.36,.62)+vec2(c.x/1.7778,c.y)*vec2(1.,1.)/mix(1.5,4.6,W)+vec2(T*.0016,0.)+wb*.03,u3=vec2(.66,.4)+vec2(c.x/1.7778,-c.y)/mix(1.2,2.6,W)-vec2(T*.0011,0.)+wb*.02;
vec3 a=texture2D(O,u1).rgb,f1=texture2D(O,u2,4.6).rgb,f2=texture2D(O,u3,3.8).rgb;
float dn=dot(f1+f2,vec3(.33))*2.1+(fb(c*3.+T*.02+W*1.4)-.47)*.55,al=smoothstep(1.2-cz*1.75,2.-cz*1.75,dn);
al=mix(al,1.,smoothstep(.85,1.,cz));
vec3 f=a*.82+f1*.24+f2*.06;f*=.62+.75*dot(f,vec3(.33));f=mix(vec3(.018,.026,.043),f*vec3(.92,.95,1.02),smoothstep(-.35,.5,dn+.2));
return mix(o,f,al);}
#else
vec3 air(vec3 o,vec2 s){return o;}
#endif
// how far round from the line to the company: the front is strongest along it
float fan(vec3 p,vec3 a){
vec3 t=normalize(p-a*dot(p,a)),h=normalize(H-a*dot(H,a));
return mix(1.,smoothstep(.2,.96,dot(t,h)),smoothstep(3.,9.,S[0].w));}
// the front stands up in the air: a thin curtain, brightest where we look along it

#ifdef WALL
float wall(vec3 ro,vec3 d,float tm){
if(Z.x<=0.||L<=0.)return 0.;
vec3 a=S[0].xyz,o=ro/57.2958;
float ct=cos(radians(S[0].w)),c2=ct*ct,da=dot(d,a),oa=dot(o,a),A1=da*da-c2,B1=da*oa-c2*dot(o,d),C1=oa*oa-c2*dot(o,o),q=B1*B1-A1*C1,v=0.;
if(q<=0.)return 0.;
float sf=smoothstep(0.,.012,q);q=sqrt(q);
for(int i=0;i<2;i++){
float t=(-B1+(i==0?q:-q))/A1;
if(t<=0.||t>tm/57.2958+.0005)continue;
vec3 p=o+d*t;
float pa=dot(p,a);
if(pa*ct<0.)continue;
float al=(length(p)-1.)*57.2958;
if(al<-.05||al>4.)continue;al=max(al,0.);
vec3 n=normalize(a*pa-c2*p),h=normalize(H-a*dot(H,a)),tp=normalize(p-a*pa);
float ph=atan(dot(tp,cross(a,h)),dot(tp,h))*S[0].w,k=fan(p/length(p),a);
float bl=.45+.95*fb(vec2(ph*.55,al*.8-T*.05)),tp2=.32+.40*n2(vec2(ph*.35+4.,T*.05));v+=k*bl*exp(-al/tp2)*min(1./max(abs(dot(n,d)),.16),4.5)*smoothstep(0.,.06,al+.03);}
return v*Z.x*L*sf;}
#else
float wall(vec3 ro,vec3 d,float tm){return 0.;}
#endif
void fin(vec3 o,vec2 s){
if(E>0.&&K.w<1.)o=mix(o,shot(s),E);
o=air(o,s);
vec2 vg=gl_FragCoord.xy/R-.5;o*=1.06*(1.-dot(vg,vg)*.42);gl_FragColor=vec4(o+(hs(gl_FragCoord.xy+fract(T)*61.)-.5)*.013,1.);}
void main(){
vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
if(E>=.999||K.w>=1.){fin(vec3(0.),s);
return;}
float dd=C.w,f=C.z*dd,cp=K.x,sn=sqrt(max(0.,1.-cp*cp));const float RE=57.2958;
vec3 dir=vec3((s.x-C.x)/f,sn+(C.y-s.y)/f*cp,-cp+(C.y-s.y)/f*sn),ro=vec3(0.,-dd*sn,dd*cp+RE);
float dl=length(dir);
vec3 dn3=dir/dl;
float b=dot(ro,dn3),h2=dot(ro,ro)-b*b,disc=RE*RE-h2;
float alt=sqrt(max(h2,0.))-RE;
vec3 hz=vec3(.040,.060,.092);
if(disc<=0.||b>0.){ // space: the lit rim of air, the faint airglow above it, and stars
vec3 np=normalize(ro-dn3*b);
float ds=smoothstep(-.22,.32,dot(np,SUN)),ha=max(alt,0.);
vec3 sk=vec3(.0022,.0032,.0062)+mix(vec3(.07,.12,.21),vec3(.52,.74,1.),ds)*exp(-ha/.22)+mix(vec3(.018,.034,.07),vec3(.11,.27,.62),ds)*exp(-ha/.85)+vec3(.012,.035,.095)*ds*exp(-ha/2.6)+(1.-ds)*vec3(.050,.046,.024)*exp(-pow((alt-.92)/.13,2.));
vec3 sd=dn3;sd.xy=mat2(K.y,-K.z,K.z,K.y)*sd.xy;
float sa=smoothstep(.9,3.2,alt);
float mw=dot(sd,normalize(vec3(.35,.45,.62))),bn=exp(-mw*mw*22.),du=fb(sd.xy*7.+sd.z*4.),d3=fb(sd.yz*17.+3.);sk+=sa*bn*mix(vec3(.020,.022,.032),vec3(.052,.044,.040),d3)*smoothstep(.28,.70,du)*0.;
for(int k=0;k<3;k++){
float q=k==0?90.:k==1?170.:310.;
vec3 st=sd*q,si=floor(st),sf=fract(st)-.5;
float r1=fract(sin(dot(si,vec3(12.99,78.23,37.72)))*43758.5);
vec3 so=(vec3(fract(r1*17.),fract(r1*31.),fract(r1*53.))-.5)*.6;
float ds2=length(sf-so)*f/q,th=k==0?.982:k==1?.975:.955-.05*bn;
float mg=smoothstep(th,1.,r1);mg*=mg;sk+=sa*mg*exp(-ds2*ds2/(k==0?.9:.55))*mix(vec3(.62,.74,1.),vec3(1.,.86,.68),fract(r1*91.))*(k==0?2.6:k==1?1.7:1.);}
sk+=vec3(.60,.72,.92)*.115*wall(ro,dn3,1e4);fin(sk,s);
return;}
float tt=(-b-sqrt(disc))/dl;
vec3 hp=(ro+dir*tt)/RE;
float mu=clamp(-dot(dn3,hp),0.,1.),q=tt/dd,px=f/tt;
vec2 en=vec2(hp.x*K.y+hp.y*K.z,-hp.x*K.z+hp.y*K.y);
float S0=I.z,C0=I.w;
float sl0=clamp(hp.z*S0+en.y*C0,-.9999,.9999);
vec2 d=vec2(degrees(atan(en.x,hp.z*C0-en.y*S0)),degrees(.5*log((1.+sl0)/(1.-sl0))))-vec2(0.,I.y);
vec2 g=d+I.xy;
float wo=(fb(g*.9+T*.03)-.47)*.20+(fb(g*3.7-T*.06)-.47)*.05,ed0=0.,cr0=0.;
if(Z.x>0.){
vec3 sd=S[0].xyz;ed0=S[0].w-degrees(atan(length(cross(hp,sd)),dot(hp,sd)))+wo;cr0=fan(hp,sd);
// the ground seems to bend as the front goes over it, then settles in smaller waves
vec2 r=normalize(d-U);
float bend=exp(-pow(ed0/.30,2.))*.20-exp(-pow((ed0-.62)/.34,2.))*.10+exp(-pow((ed0-1.3)/.4,2.))*.05;g-=r*bend*Z.x*cr0;}
vec2 u=vec2((g.x-28.125)/78.75,(50.625-g.y)/61.875);
vec3 c=texture2D(B,clamp(u,.001,.999)).rgb;
float m=texture2D(M,clamp(u,.001,.999)).r;
vec2 w=vec2((g.x-61.875)/18.28125,(33.75-g.y)/19.6875),e=min(w,1.-w);
float nk=smoothstep(0.,.13,min(e.x,e.y))*Q;
if(nk>0.)c=mix(c,texture2D(N,clamp(w,0.,1.)).rgb,nk);
float L0a=smoothstep(.475,.525,m),L=L0a,nd=dot(hp,SUN),dy=smoothstep(-.10,.20,nd);
{
float l0=dot(c,vec3(.3,.59,.11)),s0=dot(c,vec3(.2,.5,.3));
vec3 dk=mix(pow(vec3(s0),vec3(1.15))*vec3(.26,.45,.62)+vec3(.010,.020,.034),pow(max(mix(vec3(l0),c,.72),0.),vec3(1.35))*vec3(.60,.50,.43)+vec3(.012,.017,.026),L0a);
vec3 sc=mix(vec3(1.06,.76,.56),vec3(1.05,1.02,.97),smoothstep(.02,.34,nd));
vec3 dl2=pow(c,vec3(.94))*sc*(.22+1.08*pow(max(nd,0.),.55));
c=mix(dk,dl2,dy);}
float lu=dot(c,vec3(.3,.6,.1));
vec3 ld=c*(K.w>.25?1.:.93+.14*fb(g*5.));
// water: long swell that keeps its size on screen at any height
float lo=log2(px/26.),fl=floor(lo),fr=lo-fl;
vec2 fw=g*exp2(fl)+vec2(-T*.05,T*.03);
#define SW(p) (fb(p)-fb(p+vec2(.16,.12)))
float sl=L0a<.98&&K.w<.6?mix(SW(fw*1.3),SW(fw*2.6+3.),fr):0.;
float gz=pow(1.-mu,1.6);
vec3 wa=c*(1.+sl*.7);wa+=vec3(.30,.33,.38)*(.012+.10*gz*gz)*smoothstep(-.02,.2,sl);
{
vec3 hv=normalize(SUN-dn3);
float sp=max(dot(hp,hv),0.);wa+=vec3(1.,.86,.66)*(pow(sp,260.)*.42+pow(sp,30.)*.07)*dy*(1.+sl*2.);}
vec3 o=mix(wa,ld,L);
// the shock
vec3 fire=vec3(0.);
float hush=0.,lit=1.;
float fp=tt*dl/f/max(mu,.07);

#ifdef SHOCK
if(Z.x>0.){
float ed=ed0,a=Z.x*cr0,wd=max(.045,fp*.85),bk=.35+1.15*fb(g*1.5+vec2(T*.03,0.)),fl=smoothstep(.4,.62,n2(g*5.+floor(T*10.)*3.7)),p0=smoothstep(-.05,.12,ed),nw=p0*exp(-max(ed,0.)/1.2),tex=mix(.75+sl*2.4,.5+lu*2.2,L);
// a hard leading edge with a soft back, then a train of weaker waves
float lead=ed<0.?exp(-ed*ed/(wd*wd)):exp(-ed/(wd*3.2)),w2=wd*1.6+.03,tn=.42*exp(-pow((ed-.55)/w2,2.))+.26*exp(-pow((ed-1.15)/(w2*1.3),2.))+.15*exp(-pow((ed-1.85)/(w2*1.7),2.)),tr=ed>0.?exp(-ed/3.4):0.,sh=ed>0.?pow(fb(g*vec2(1.7,1.7)+normalize(d-U)*T*.10),2.2)*2.4:0.;
hush=a*tr*.9;
lit*=1.-a*p0*.64;
lit*=1.-a*nw*(.10+.7*fl);
lit+=a*exp(-pow(ed/(wd*2.+.10),2.))*1.7;
float far=min(1.,.09/wd+.42);
fire+=a*(lead*bk*far*(.20+.55*tex)*vec3(.95,.93,.90)+tn*bk*(.05+.30*tex)*vec3(.72,.78,.90)+tr*(.05+sh*.13)*tex*vec3(.40,.33,.28)+exp(-abs(ed)/(wd*6.+.12))*(.03+.16*tex)*vec3(.70,.70,.76));}
#endif
for(int i=1;i<4;i++){
float zw=i==1?Z.y:i==2?Z.z:Z.w;
if(zw<=0.)continue;
float ed=S[i].w-degrees(atan(length(cross(hp,S[i].xyz)),dot(hp,S[i].xyz)))+wo*1.6;
if(ed<-1.2||ed>6.)continue;
float wd=max(.12,fp),bk=.15+1.3*fb(g*1.1+float(i)*7.),lead=ed<0.?exp(-ed*ed/(wd*wd)):exp(-ed/(wd*4.));
lit+=zw*(exp(-pow(ed/.3,2.))*1.3-(ed>0.?exp(-ed/1.6)*.55:0.));
fire+=zw*bk*(lead*.62+exp(-pow((ed-.7)/.25,2.))*.22+exp(-pow((ed-1.4)/.32,2.))*.10)*mix(vec3(.55,.66,.80)*(.5+sl*2.),vec3(.8,.76,.7)*(.35+lu*2.),L);}
fire+=vec3(.60,.72,.92)*.085*wall(ro,dn3,tt*dl);
o=o*(1.-.08*clamp(hush,0.,1.))+fire;
if(F.x>.003){
float n1=texture2D(Y,u).r,n3=texture2D(Y,u,2.5).r,n5=texture2D(Y,u,4.5).r,tw=.86+.28*n2(g*9.+T*.5);
if(nk>0.){n1=mix(n1,texture2D(X,w).r*mix(1.,(.34+.62*n2(g*62.)*(.55+.9*n2(g*23.+4.))),smoothstep(40.,120.,px)),nk);n3=mix(n3,texture2D(X,w,3.6).r*.62,nk);n5*=1.-.4*nk;}
vec3 lc=mix(vec3(1.,.72,.40),vec3(.95,.56,.32),clamp(1.-lit,0.,1.)*.6);o+=F.x*(1.-smoothstep(.15,.75,dy))*max(lit,0.)*(lc*(pow(n1,1.25)*1.25*tw+n3*n3*.55+n5*.22)+vec3(1.,.93,.8)*pow(n1,5.)*.6);}
o*=1.-smoothstep(-1.,-9.,g.y)*.5;{
vec2 ue=min(u,1.-u);
o=mix(mix(hz,vec3(.13,.20,.30),dy),o,smoothstep(0.,.07,min(ue.x,ue.y)));}o*=mix(vec3(1.),vec3(.62,.74,.9),smoothstep(.45,.05,mu));
o=mix(o,mix(vec3(.070,.115,.185),vec3(.36,.55,.82),dy),1.-exp(-mix(.016,.040,dy)/max(mu,.018)));o+=mix(vec3(.06,.11,.19),vec3(.22,.40,.72),dy)*pow(1.-mu,7.)*.9;fin(o,s);}`;

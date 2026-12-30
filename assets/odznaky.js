/* Odznaky achievementů. Kreslí je grafická karta (WebGL2) do <canvas data-i="číslo odznaku" data-ne="1, když ještě není získaný" data-taj="1 u skrytých">.
   Pomalu se otáčí halo s hvězdičkami, při najetí přijde odlesk, mírný náklon a silnější halo. Motiv stojí kromě tří: Šprrrt má živý plamen, Plný počet jdoucí ručičky a oči u Druhého páru očí sledují ukazatel. */
(()=>{
'use strict';
const BARVY=['f0a552 c06a22 26140a f7ad45 d5502c','aed06c 5f8f2e 131f0b a3cf43 1f8258','f0c25a c18717 281b07 f8c746 dc5a25','74cb9d 22835a 08201a 4bcf9e 0f6a80','86b6f4 2f66c0 0a1631 5aa6f7 2c41b8','ee8f88 b23844 290b11 f4695f 98205f','eba3c5 ab4a7c 270e1c f58cc8 7a3fce','f2a27a c25229 290f09 f68a42 bd2857','bda3ec 6846b2 160d2d a57af2 4727b4','87d3c9 1f847d 082221 58d8c9 176b9c','9ad1ec 2b7eae 081f2d 82d6f5 2b67cc','c2beef 5b55b8 110f29 7fdcf0 e078c8','c3c8d2 6f7886 191c22 8a919e 3b414d'],
STUPEN=[1,2,3,2,2,2,2,3,3,1,1,4,2],NAP=['#1','#7','#30','30/30','25/25','30/30','43','85','200','7+','1','SZZ 2027','?'];
const FS=ID=>`#version 300 es
precision highp float;precision highp int;
#define ID ${ID}
#define PASKA ${[6,8,9,10,12].includes(ID)?0:1}
#define BILA ${[0,1,6,9,10,12].includes(ID)?1:0}
uniform float T,PX,NE,LT,H,S;uniform vec2 M,E;uniform vec3 C1,C2,C3,G1,G2;uniform int TR;uniform sampler2D TX;out vec4 O;
const float PI=3.14159265;vec3 K;vec2 P;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float smin(float a,float b,float k){return -smax(-a,-b,k);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.));}
float cap2(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,c=b-a;float h=clamp(dot(q,c)/dot(c,c),0.,1.);return length(q-c*h)-mix(r,s,h);}
float ngon(vec2 p,float r,float n,float o){float k=2.*PI/n,a=atan(p.x,p.y)+o*k*.5;a=mod(a+k*.5,k)-k*.5;vec2 q=length(p)*vec2(sin(a),cos(a));q.y-=r;float h=r*tan(k*.5);q.x-=clamp(q.x,-h,h);return length(q)*sign(q.y);}
float kapka(vec2 p,float r1,float r2,float h){p.x=abs(p.x);float b=(r1-r2)/h,a=sqrt(1.-b*b),k=dot(p,vec2(-b,a));if(k<0.)return length(p)-r1;if(k>a*h)return length(p-vec2(0,h))-r2;return dot(p,vec2(a,b))-r1;}
float eli(vec2 p,vec2 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/max(l,1e-4);}
float kos(vec2 p,vec2 b){p=abs(p);return dot(p-vec2(b.x,0),normalize(vec2(b.y,b.x)));}
float hv(vec2 p,float r,float n,float m){float an=PI/n,en=PI/m;vec2 ac=vec2(cos(an),sin(an)),ec=vec2(cos(en),sin(en));float bn=mod(atan(p.x,p.y),2.*an)-an;p=length(p)*vec2(cos(bn),abs(sin(bn)));p-=r*ac;p+=ec*clamp(-dot(p,ec),0.,r*ac.y/ec.y);return length(p)*sign(p.x);}
float cocka(vec2 p,float o,float r){return smax(length(vec2(p.x,p.y+o))-r,length(vec2(p.x,p.y-o))-r,.05);}
vec2 rep(vec2 p,float n,out float i){float k=2.*PI/n,a=atan(p.x,p.y);i=floor(a/k+.5);a-=i*k;i=mod(i,n);return length(p)*vec2(sin(a),cos(a));}
vec3 duha(float x){return .68+.26*cos(2.*PI*(x+vec3(0.,.33,.67)));}
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float zrno(vec2 p){return fract(sin(dot(floor(p*150.),vec2(12.99,78.23)))*43758.5453)-.5;}
float aa(float d){return smoothstep(PX*.8,-PX*.8,d);}
vec2 gr(float d){vec2 g=vec2(dFdx(d),dFdy(d))/PX;return g/max(length(g),1.);}
float pas(vec2 p){if(S<0.)return 0.;float q=dot(p,vec2(.86,.51))-mix(-1.5,1.5,S);return exp(-q*q*22.)*sin(S*PI);}
float tvar(vec2 p){float a=atan(p.x,p.y),l=length(p);vec2 q=vec2(abs(p.x),p.y);
 return ${['(l-(.9+.028*cos(12.*a)))*.95','ngon(p,.76,7.,1.)-.1','smax(smax(q.x-.8,q.y-.84,.2),length(vec2(q.x+.55,q.y-.25))-1.35,.12)','smax(q.y>.06?length(p-vec2(0,.06))-.84:q.x-.84,-p.y-.86,.16)','smax(box(p,vec2(.86),.1),.24-length(abs(p)-.86),.06)','smax(smax(q.x-.8,q.y-.84,.12),dot(q,vec2(.667,-.745))-.75,.12)','box(p,vec2(.83),.44)','ngon(p,.86,12.,1.)-.05','ngon(p,.74,6.,0.)-.11','ngon(R(PI/4.)*p,.6,4.,0.)-.13','cocka(p,.42,1.14)','hv(p,.95,8.,3.1)-.04','l-.9'][ID]};}
vec3 kov(vec2 n){vec3 a,b,c;
 if(TR==1){a=vec3(.36,.18,.09);b=vec3(.78,.50,.30);c=vec3(1.,.86,.70);}else if(TR==2){a=vec3(.30,.33,.40);b=vec3(.68,.72,.79);c=vec3(.97,.98,1.);}else if(TR==3){a=vec3(.44,.27,.07);b=vec3(.88,.68,.31);c=vec3(1.,.94,.74);}
 else{b=duha(atan(P.x,P.y)/(2.*PI)+M.x*.3);a=b*.45;c=mix(b,vec3(1.),.7);}
 float s=.5+.5*dot(n,normalize(vec2(-.5,.87)+M*2.2));return mix(mix(a,b,smoothstep(.0,.5,s)),c,smoothstep(.62,1.,s)*.85)+c*pas(P)*.7;}
const vec3 B1=vec3(1.);
vec3 perl(float t){t=fract(t)*3.;vec3 a=vec3(.52,.95,.93),b=vec3(.68,.64,1.),c=vec3(1.,.66,.86);return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):mix(c,a,t-2.);}
vec3 linka(vec2 n){return kov(n);}
// barva ikony: q místní souřadnice, k světlost dílu
vec3 ikona(vec2 q,float k){float t=smoothstep(-.45,.4,q.y);vec3 v;
#if BILA==0
 v=mix(perl(q.x*.5-q.y*.62+M.x*.4+float(ID)*.17),B1,.16+.62*smoothstep(-.12,.45,q.y));
#else
 v=mix(mix(G1,B1,.5),B1,smoothstep(.0,.62,t));
#endif
 return mix(mix(vec3(.07,.07,.11),G2,.16),v,k);}
void ic(float d,vec2 q,float k){float s=dot(gr(d),normalize(vec2(-.3,.95)+M*1.5));K*=1.-.36*exp(-max(d-.004,0.)*22.);vec3 v=ikona(q,k);v+=B1*.28*max(s,0.)*smoothstep(-.03,-.008,d);v*=1.-.2*max(-s,0.)*smoothstep(-.05,0.,d);K=mix(K,v+pas(P)*.3,aa(d));}
float napis(vec2 u,vec2 r){u=u/r+.5;return u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.?texture(TX,vec2(u.x,u.y*.5+.5)).a:0.;}
float znak(vec2 c,float x,float w,float m){return abs(c.x)<w*m/512.?napis(c-vec2(m*(.5-x/512.),0.),vec2(m,m*.25)):0.;}
void motiv(vec2 p){
 const float CY=ID==9?.03:PASKA==0?0.:ID==11?.13:ID==2?.15:ID==7?.16:.19,SC=ID==10?1.3:ID==9?1.22:ID==8?1.2:ID==5?1.2:ID==4?1.08:ID==3?1.02:ID==6?1.3:ID==12?1.15:ID==11?.86:ID==2?.9:ID==7?1.08:1.;
 vec2 q=(p-vec2(0,CY))/SC,b=vec2(abs(q.x),q.y);float l=length(q),d,i;
#define IC(D,k) ic((D)*SC,q,k)
#if ID==0
 IC(min(seg(q,vec2(-.29,.0),vec2(-.08,-.21)),seg(q,vec2(-.08,-.21),vec2(.32,.24)))-.105,1.);
#elif ID==1
 vec2 u=q/.86;vec2 v[6]=vec2[6](vec2(.17,.56),vec2(-.34,-.07),vec2(-.04,-.07),vec2(-.15,-.56),vec2(.35,.11),vec2(.05,.11));d=dot(u-v[0],u-v[0]);float s=1.;for(int n=0,j=5;n<6;j=n,n++){vec2 e=v[j]-v[n],w=u-v[n],z=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(z,z));bvec3 c=bvec3(u.y>=v[n].y,u.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}IC(s*sqrt(d)*.86-.035,1.);
#elif ID==2
 vec2 f=q-vec2(0,-.13);float w=smoothstep(-.12,.7,f.y);f.y=(f.y+.3)/(1.+.035*sin(T*1.25))-.3;f.x+=.05*sin(f.y*5.)+w*(.075*sin(f.y*4.-T*1.55)+.022*sin(f.y*9.-T*2.7));
 d=kapka(f,.3,.015,.72);vec2 g=R(-.24+.05*sin(T*1.1+1.))*(f-vec2(.19,-.02));d=smin(d,kapka(g,.15,.012,.42+.045*sin(T*1.7)),.05);IC(d,1.);
 vec2 e=f-vec2(0,-.08);e.x+=.03*smoothstep(-.05,.35,e.y)*sin(T*1.9+2.);IC(kapka(e,.15,.01,.36+.035*sin(T*1.45+.6)),.12);
#elif ID==3
 K+=vec3(.75,.95,.9)*.25*max(max(znak(R(.2)*(q-vec2(-.62,-.02)),300.,40.,1.2),znak(R(-.18)*(q-vec2(.03,.56)),385.,40.,1.1)),znak(R(-.2)*(q-vec2(.63,.1)),467.,40.,1.1));
 vec2 u=q*(q.x+q.y>0.?1.:-1.);float an=atan(u.y,u.x);vec2 n=vec2(cos(.62),sin(.62)),w=u-.43*n,h=vec2(abs(dot(w,n)),dot(w,vec2(n.y,-n.x)));
 d=min(max(abs(length(u)-.43)-.03,max(an-1.36,.58-an)*.43),max(dot(h-vec2(.1,0),normalize(vec2(.15,.1))),-h.y))-.008;IC(d,.86);
 vec3 T_=mix(vec3(.07,.07,.11),G2,.16);
 vec2 c=q-vec2(.185,-.19);IC(box(c,vec2(.30,.165),.035),1.);K=mix(K,B1*.97,aa((box(c,vec2(.29,.155),.03))*SC)*.6);
 K=mix(K,T_,aa((abs(box(c,vec2(.262,.127),.02))-.006)*SC)*.4);K=mix(K,T_,aa((length(vec2(abs(c.x)-.195,c.y))-.02)*SC)*.55);K=mix(K,T_,znak(c,215.,40.,1.32));
 c=q-vec2(-.205,.165);IC(length(c)-.245,1.);K=mix(K,T_,aa((abs(length(c)-.205)-.006)*SC)*.4);K=mix(K,T_,znak(c,90.,76.,1.08));
#elif ID==4
 d=min(seg(q,vec2(-.42,-.38),vec2(-.42,.36)),seg(q,vec2(-.42,-.38),vec2(.44,-.38)))-.024;vec2 h=vec2(abs(q.x+.42),q.y-.41);d=min(d,max(dot(h,normalize(vec2(1.,.62))),-h.y-.12));h=vec2(q.x-.49,abs(q.y+.38));d=min(d,max(dot(h,normalize(vec2(.62,1.))),-h.x-.12));IC(d,.8);
 vec2 u=q-vec2(.02,-.01);
 float o=min(max(abs(u.y)-.009,max(u.x,-.42-u.x)),max(abs(u.x)-.009,max(u.y,-.35-u.y)));o=max(o,.022-abs(fract((u.x+u.y)*11.)-.5)*.09);K=mix(K,ikona(q,1.),aa(o*SC)*.55);
 float D=9.,S=9.;vec2 a=vec2(-.31,.33),c=vec2(-.31,-.25);for(int n=1;n<=10;n++){float x=-.31+.066*float(n);vec2 e=vec2(x,-.86*x+.62*x*x),f=vec2(x,.86*x+.62*x*x);if(n==1){a=vec2(-.31,.326);c=vec2(-.31,-.207);}D=min(D,seg(u,a,e));S=min(S,seg(u,c,f));a=e;c=f;}
 IC(S-.037,1.);IC(D-.037,1.);K=mix(K,B1*.97,aa((D-.037)*SC)*.85);
#elif ID==5
 vec2 u=vec2(b.x-.33,q.y);d=min(length(u-vec2(0,.1))-.105,smax(eli(u-vec2(0,-.4),vec2(.2,.335)),-.39-q.y,.03));IC(d,.74);
 d=min(length(q-vec2(0,.21))-.14,smax(eli(q-vec2(0,-.4),vec2(.265,.42)),-.39-q.y,.03));K=mix(K,vec3(.10,.09,.11),aa((d-.04)*SC));IC(d,1.);K=mix(K,B1*.97,aa(d*SC)*.45);
 K=mix(K,mix(vec3(.07,.07,.11),C1,.3),aa((hv(q-vec2(0,-.155),.066,5.,2.9)-.008)*SC)*.5);
#elif ID==6
 vec2 u=rep(R(PI/12.)*q,12.,i);IC(max(abs(l-.385)-.085,abs(u.x)*.966-u.y*.259+.024)-.006,q.x>0.?1.:.2);K=mix(K,ikona(q,1.),napis(q-vec2(-.005,0),vec2(1.76,.44)));
#elif ID==7
 vec2 u=rep(R(PI/12.)*q,12.,i);IC(max(abs(l-.37)-.075,abs(u.x)*.966-u.y*.259+.022)-.006,1.);float t=10.135+max(T-25.9,0.)/40.,A=t*2.*PI,B=A/12.;IC(min(seg(q,vec2(0),.125*vec2(sin(B),cos(B))),seg(q,vec2(0),.195*vec2(sin(A),cos(A))))-.028,1.);IC(l-.045,1.);
#elif ID==8
 vec2 e=R(.1)*(b-vec2(.33,.08));IC(smin(eli(e,vec2(.24,.33)),length(e-vec2(-.05,-.2))-.13,.1),1.);K=mix(K,perl(q.x*.7-q.y*.5+.35+M.x*.4)*.86,aa(smin(eli(e,vec2(.24,.33)),length(e-vec2(-.05,-.2))-.13,.1)*SC)*.72);d=smin(eli(q-vec2(0,.1),vec2(.21,.29)),cap2(q,vec2(0,-.05),vec2(0,-.34),.115,.075),.08);d=smin(d,cap2(q,vec2(0,-.36),vec2(.12,-.42),.07,.05),.04);IC(d-.035>0.?d:d,1.);K=mix(K,ikona(q,.05),aa((length(b-vec2(.1,.09))-.026)*SC));
#elif ID==9
 for(int n=0;n<2;n++){float g=n==0?-1.:1.;vec2 u=vec2(q.x*g,q.y);
  d=smin(cap2(u,vec2(.112,-.08),vec2(.058,.43),.108,.052),cap2(u,vec2(.125,-.12),vec2(.25,-.33),.105,.085),.05);d=smax(d,.006-u.x,.012);IC(d,n==0?.86:1.);
  IC(cap2(u,vec2(.085,-.15),vec2(.05,.09),.05,.036),n==0?.9:1.);
  vec2 w=R(.55)*(u-vec2(.275,-.375));d=box(w,vec2(.15,.062),.035);d=smax(d,.02-u.x,.02);IC(d,1.);K=mix(K,mix(perl(q.x*.9-q.y*.5+.1+M.x*.4),B1,.12),aa(d*SC)*.92);}
#elif ID==10
 for(int n=0;n<2;n++){vec2 u=q-vec2(n==0?-.225:.225,0);IC(eli(u,vec2(.2,.285)),1.);vec2 e=u-E*vec2(.072,.115);d=eli(e,vec2(.115,.15));IC(d,1.);K=mix(K,mix(perl(q.x*.8-q.y*.9+.05+M.x*.4),B1,.05),aa(d*SC));
  K=mix(K,vec3(.06,.06,.10),aa(eli(e,vec2(.075,.105))*SC));K=mix(K,B1,aa((length(e-vec2(.032,.05))-.026)*SC));}
#elif ID==11
 vec2 u=q/1.3;float o=abs(length((u-vec2(-.215,0))*vec2(1.08,1.))-.14)-.06;vec2 g=u-vec2(.215,0);float G=abs(length(g*vec2(1.08,1.))-.14)-.06;G=max(G,-max(-g.x+.025,abs(g.y-.066)-.045));G=min(G,box(g-vec2(.1,-.026),vec2(.092,.042),.012));IC(min(o,G)*1.3,1.);
#else
 vec2 c=q-vec2(0,.12);float a=atan(c.y,c.x);d=abs(length(c)-.18);vec2 A=.18*vec2(cos(2.9),sin(2.9)),B=.18*vec2(cos(-.9),sin(-.9));if(a<-.9||a>2.9)d=min(length(c-A),length(c-B));d=min(d,seg(c,B,vec2(0,-.25)));IC(min(d-.07,length(c-vec2(0,-.45))-.08),1.);
#endif
}
float jis(vec2 p,float s){p=abs(p);return exp(-(p.x*p.y*900./s+dot(p,p)*60./s));}
void main(){vec2 p0=(gl_FragCoord.xy*PX)-1.55,p=p0;vec2 y=M;float z=1.+dot(p,y)*.2;p*=z;p.x/=cos(y.x*1.2);p.y/=cos(y.y*1.2);P=p;
 float d=tvar(p),a=atan(p.x,p.y);const float RW=.036;float tt=clamp(p.y*.56+.5,0.,1.);
 float tx_=smoothstep(-.8,.8,p.x);
#if ID==8
 K=mix(vec3(.40,.41,.46),vec3(.03,.03,.042),tx_)*(.88+.18*tt);
#elif ID==6||ID==2
 K=mix(vec3(.03,.03,.042),vec3(.40,.41,.46),tx_)*(.88+.18*tt);
#else
 K=mix(vec3(.028,.028,.042),vec3(.17,.17,.20),tt);K=mix(K,mix(G2,G1,.35),.62*exp(-pow(max(p.y+.95,0.),2.)*2.4));
#endif
 K+=B1*.035*smoothstep(-.01,.01,dot(p,vec2(-.83,.56))-.12);K*=1.+zrno(p)*.03;
 K*=1.-.22*smoothstep(-.14,-RW,d)*step(p.y,.9);motiv(p-y*.05);
 const float YB=ID==10?-.37:ID==9?-.4:ID==11?-.41:ID==4?-.52:ID==8?-.5:ID==2||ID==5?-.44:-.5,HB=ID==10||ID==9?.12:.135;
 vec2 bp=p-y*.05;float by=bp.y-YB+.035*bp.x*bp.x;float tx=texture(TX,vec2(bp.x/1.16+.5,clamp(by/.29+.5,0.,1.)*.5)).a*step(abs(bp.x),.57)*step(abs(by),.144);
 
 float r=abs(d+RW*.5)-RW*.5;vec2 n=gr(d)*mix(-1.,1.,smoothstep(-RW*.75,-RW*.25,d));K=mix(K,linka(n),aa(r));K+=pas(p)*.1*(C1+.3);

#if PASKA==1
 // páska přes celý obrys, kousek přesahuje
 {float s=max(d-.05,abs(by)-HB),m0=aa(d);K=mix(K,K*.4,exp(-max(s,0.)*22.)*m0);vec3 v;float t=by/HB*.5+.5;
 if(TR==4)v=mix(perl(bp.x*.45+.1+M.x*.4),B1,.18+.3*t);else v=mix(vec3(.80,.47,.09),vec3(1.,.83,.36),smoothstep(0.,.9,t));
 v+=B1*.4*smoothstep(HB-.03,HB-.012,by);v*=1.-.3*smoothstep(-.03,.03,d);v+=pas(P)*.45;K=mix(K,v,aa(s));K=mix(K,vec3(.17,.09,.03),tx*.94);d=min(d,s);}
#endif
 float m=aa(d);
 // hvězdičky: pomalu obíhají spolu s halem
 vec3 js=vec3(0);vec2 pr=R(T*.17)*p0;for(int i=0;i<7;i++){float n=float(i)+float(ID)*9.,v=.11+.06*hash(n),t=fract(T*v+hash(n+3.)),u=6.2832*hash(n+floor(T*v+hash(n+3.))*1.7),q=.98+.36*hash(n+5.);vec2 c=R(-T*.17)*(vec2(sin(u),cos(u))*q);js+=jis(p0-c,.12+.24*hash(n+7.))*sin(t*PI)*mix(vec3(1.),C1,.35);}js*=(1.-m)*(.8+.3*H);
 // halo
 float ro=atan(pr.x,pr.y),ra=.5+.5*sin(ro*5.)*sin(ro*3.+1.3),gd=max(ID==4?box(p,vec2(.84),.2):d,0.);float g=(exp(-gd*4.6)*.5+exp(-gd*15.)*.2)*(.5+.85*ra)*(.88+.745*H);g*=smoothstep(1.53,1.1,length(p0));
 vec3 gc=mix(G2,G1,.55);
#if ID==11
 gc=duha(ro/(2.*PI));
#endif
 g=clamp(g,0.,.95);
 if(NE>.5){float l=pow(clamp(dot(K,vec3(.3,.55,.15)),0.,1.),.8);vec3 q=LT>.5?vec3(.7+.24*l):vec3(.115+.24*l)*vec3(.97,.98,1.04);O=vec4(q*m,m)*(LT>.5?.9:1.);return;}
 vec3 rgb=clamp(K,0.,1.)*m+gc*g*(1.-m);float A=m+g*(1.-m);rgb=clamp(rgb+js,0.,1.);A=max(A,max(js.r,max(js.g,js.b)));O=vec4(min(rgb,vec3(A)),A);}
`;
const h3=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255);
let nove=0,ztr=0,g,c,P={},tx={},pol=[],bezi=0,klid=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();
function init(){c=document.createElement('canvas');g=c.getContext('webgl2',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)return 0;c.addEventListener('webglcontextlost',e=>{e.preventDefault();ztr=1});c.addEventListener('webglcontextrestored',()=>{P={};tx={};ztr=0;plocha();pol.forEach(o=>o.st='');bez()});plocha();return 1}
function plocha(){g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW)}
function prog(i){if(P[i])return P[i];const p=g.createProgram();for(const[t,z]of[[g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,FS(i)]]){const h=g.createShader(t);g.shaderSource(h,z);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error('odznak '+i+': '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);const u={};for(const n of['T','PX','NE','LT','H','S','M','E','C1','C2','C3','G1','G2','TR','TX'])u[n]=g.getUniformLocation(p,n);return P[i]={p,u}}
function napis(i){if(tx[i])return tx[i];const k=document.createElement('canvas');k.width=512;k.height=256;const x=k.getContext('2d');x.font='800 88px -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif';x.textAlign='center';x.textBaseline='middle';if(i===11)x.font=x.font.replace('88px','78px');x.fillText(NAP[i],256,197);const ik={6:'½'}[i];if(i===3){x.font='800 104px -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif';x.fillText('Kč',90,68);x.fillText('$',215,68);x.fillText('€',300,68);x.fillText('£',385,68);x.fillText('¥',467,68)}if(ik){x.font='800 112px -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif';x.fillText(ik,256,68)}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,k);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);return tx[i]=t}
function kresli(o,T){const e=o.e,i=e.dataset.taj==='1'&&e.dataset.ne==='1'?12:+e.dataset.i,ne=e.dataset.ne==='1',n=Math.round(e.clientWidth*Math.min(devicePixelRatio||1,2));if(!n)return;if(!P[i]){if(nove)return false;nove=1}if(e.width!==n||e.height!==n)e.width=e.height=n;if(c.width!==n||c.height!==n)c.width=c.height=n;
 const{p,u}=prog(i);g.viewport(0,0,n,n);g.useProgram(p);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const b=BARVY[i].split(' ').map(h3);g.uniform1f(u.T,ne?0:T);g.uniform1f(u.PX,3.1/n);g.uniform1f(u.NE,ne?1:0);g.uniform1f(u.LT,document.documentElement.dataset.theme==='light'?1:0);g.uniform1f(u.H,ne?0:o.h);g.uniform1f(u.S,ne?-1:o.s);g.uniform2f(u.M,ne?0:o.x,ne?0:o.y);g.uniform2f(u.E,o.gx,o.gy);g.uniform3fv(u.C1,b[0]);g.uniform3fv(u.C2,b[1]);g.uniform3fv(u.C3,b[2]);g.uniform3fv(u.G1,b[3]);g.uniform3fv(u.G2,b[4]);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,napis(i));g.uniform1i(u.TX,0);g.uniform1i(u.TR,STUPEN[i]);
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);const x=e.getContext('2d');x.clearRect(0,0,n,n);x.drawImage(c,0,0);e.classList.add('hotov')}
// kam se dívají oči: směr od odznaku k ukazateli, blízko odznaku se vracejí doprostřed
let mys=null;
const pohled=o=>{let x=-.9,y=-.13;if(mys){const r=o.e.getBoundingClientRect(),a=mys[0]-r.x-r.width/2,b=mys[1]-r.y-r.height/2,k=Math.hypot(a,b)+r.width*.3;x=a/k;y=-b/k}o.gx+=(x-o.gx)*.16;o.gy+=(y-o.gy)*.16};
for(const u of['pointermove','pointerdown'])addEventListener(u,v=>{mys=[v.clientX,v.clientY]},{passive:true});
document.documentElement.addEventListener('pointerleave',v=>{if(v.pointerType!=='touch')mys=null});
let posl=0,krok=22,min=0;
function smycka(t){bezi=0;if(document.hidden||ztr)return;if(t-posl>krok){if(posl&&!nove){min=min*.9+(t-posl)*.1;if(min>55)krok=60}const dt=Math.min(t-posl,60);posl=t;nove=0;
 for(const o of pol){o.x+=(o.cx-o.x)*.13;o.y+=(o.cy-o.y)*.13;o.h+=(o.ch-o.h)*.1;if(o.s>=0){o.s+=dt/1150;if(o.s>1)o.s=-1}if(!o.vid||!o.e.clientWidth)continue;if(o.e.dataset.i==='10'&&!klid)pohled(o);const st=[o.e.dataset.ne,o.e.dataset.taj,o.e.clientWidth,document.documentElement.dataset.theme].join();if((o.e.dataset.ne==='1'||klid)&&o.st===st)continue;try{if(kresli(o,klid?2.2:(t-t0)/1000+o.f)!==false)o.st=st}catch(x){if(ztr)return;console.error(x);o.vid=false;o.e.parentNode.classList.add('nahrada');o.e.remove()}}}
 if(pol.some(o=>o.vid))bez()}
function bez(){if(!bezi){bezi=1;requestAnimationFrame(smycka)}}
const odlesk=o=>{if(!klid&&o.s<0)o.s=0};
document.addEventListener('visibilitychange',bez);
window.Odznaky={pridej(els){if(!g&&!init())return false;pol=pol.filter(o=>{if(!o.e.isConnected)o.io.unobserve(o.e);return o.e.isConnected});const io=new IntersectionObserver(z=>{z.forEach(q=>{const o=pol.find(o=>o.e===q.target);if(o)o.vid=q.isIntersecting});bez()},{rootMargin:'60px'});els.forEach(e=>{const o={e,io,x:0,y:0,cx:0,cy:0,h:0,ch:0,s:-1,gx:-.9,gy:-.13,vid:false,f:+e.dataset.i*3.7};pol.push(o);io.observe(e);if(klid)return;const l=e.closest('[data-plocha]')||e,pryc=()=>{o.cx=o.cy=o.ch=0};
 l.addEventListener('pointerenter',v=>{if(v.pointerType!=='touch'){o.ch=1;odlesk(o)}});l.addEventListener('pointermove',v=>{if(v.pointerType==='touch')return;const r=e.getBoundingClientRect();if(!r.width)return;o.cx=Math.max(-1,Math.min(1,(v.clientX-r.x)/r.width*2-1))*.375;o.cy=-Math.max(-1,Math.min(1,(v.clientY-r.y)/r.height*2-1))*.3});l.addEventListener('pointerleave',pryc);
 l.addEventListener('click',()=>{if(!matchMedia('(hover:none)').matches)return;odlesk(o);o.ch=1;o.cx=.22;setTimeout(()=>o.cx=-.15,350);setTimeout(pryc,900)})});bez();return true},
 odlesk(els){els.forEach(e=>{const o=pol.find(o=>o.e===e);if(o){o.s=-1;odlesk(o)}});bez()},test(){const r=[];for(let i=0;i<13;i++)try{prog(i)}catch(e){r.push(String(e).slice(0,300))}return r}};
})();

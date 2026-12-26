const w=new Map;export const loadDadHead=(d,i=!1)=>{const s=String(d||new URL(i?"./dadhead-phone.bin":"./dadhead.bin",import.meta.url));return w.has(s)||w.set(s,fetch(s).then(r=>r.ok?r.arrayBuffer():i&&!d?loadDadHead():Promise.reject(new Error("no dad head file")))),w.get(s)};export async function buildDadHead(d,{phone:i=!1,url:s}={}){const r=d,u=await loadDadHead(s,i),y=new DataView(u).getUint32(0,!0),c=JSON.parse(new TextDecoder().decode(new Uint8Array(u,4,y))),k=4+y,n=(e,[a,t])=>new e(u,k+a,t/e.BYTES_PER_ELEMENT),h=async(e,a)=>{const t=new r.Texture(await createImageBitmap(new Blob([n(Uint8Array,c.tex[e])],{type:"image/jpeg"}),{colorSpaceConversion:"none"}));return t.flipY=!1,a&&(t.colorSpace=r.SRGBColorSpace),t.generateMipmaps=!0,t.minFilter=r.LinearMipmapLinearFilter,t.anisotropy=i?2:4,t.needsUpdate=!0,t},[S,_,B]=await Promise.all([h("color",!0),h("bump"),h("aux")]),p=new r.MeshStandardMaterial({map:S,bumpMap:_,bumpScale:i?.05:.07,roughness:1,metalness:0});p.onBeforeCompile=e=>{e.uniforms.stubble={value:B},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vAt; attribute vec4 lid; varying vec2 vLid;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
vLid = vec2(0.);
#ifdef USE_MORPHTARGETS
float shutK = clamp(morphTargetInfluences[0], 0., 1.); objectNormal = normalize(objectNormal + 2. * lid.xyz * shutK); vLid = vec2(lid.w, 1.) * shutK;
#endif`).replace("#include <begin_vertex>",`#include <begin_vertex>
vAt = position / 2.7;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vAt; varying vec2 vLid; uniform sampler2D stubble;
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
 return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`).replace("#include <map_fragment>",`#include <map_fragment>
{ vec3 d = sqrt(max(diffuseColor.rgb, 0.)); float l = dot(d, vec3(.30, .55, .15)); vec3 c = d - l;   /* his skin in this kitchen: a cooler tan, the pink kept */
  float orange = clamp((d.r - d.b) * 2.4 - .35, 0., 1.); c *= mix(vec3(1.), vec3(.80, .84, .88), orange); d = (l + c) * vec3(.955, .962, .925); diffuseColor.rgb = d * d; }
diffuseColor.rgb *= (1. + .14 * vLid.x) * (1. - .30 * texture2D(stubble, vMapUv).b * vLid.y);   /* a shut lid catches the light; the smile's lines come with it */
float st = texture2D(stubble, vMapUv).r; vec3 q = vAt + 40.; float near = 1. - smoothstep(.45, 1.5, length(fwidth(vAt * 50.)));
float g1 = n3(q * vec3(24., 15., 24.)), g2 = .6 * n3(q * vec3(74., 46., 74.) + 3.1) + .4 * n3(q * vec3(113., 66., 113.) + 5.), g3 = .6 * n3(q * vec3(82., 50., 82.) + 7.3) + .4 * n3(q * vec3(121., 70., 121.) + 1.7);     /* salt and pepper: soft clumps, dark hairs, silver ones */
diffuseColor.rgb *= 1. + st * (.16 * (g1 - .5) - mix(.0, .30 * smoothstep(.40, .90, g2), near));
float graze = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.rgb *= 1. - .62 * graze * graze * smoothstep(.02, .3, st) * smoothstep(1.9, 2.9, vAt.y);     /* short hairs close up at the edge of the head */
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .32, .315), st * mix(.04, .20 * smoothstep(.40, .90, g3), near));`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(texture2D(stubble, vMapUv).g, .88, st);`)};const A={value:new r.Matrix3},v=new r.MeshStandardMaterial({color:16777215,roughness:.62,metalness:0,envMapIntensity:.25});v.onBeforeCompile=e=>{e.uniforms.turn=A,e.uniforms.irisR={value:.295/c.marks.ball},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vE;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vE = position;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vE; uniform mat3 turn; uniform float irisR;
float eh(float n){ return fract(sin(n * 91.7) * 4373.1); }
float en(float x, float w){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(eh(mod(i, w)), eh(mod(i + 1., w)), f); }
float eyeWet;`).replace("#include <map_fragment>",`
vec3 ed = normalize(vE), eo = turn * ed; float er = ed.z > 0. ? length(ed.xy) / irisR : 9., ea = (atan(ed.y, ed.x) / 6.28318 + .5), aa = fwidth(er) + .012;
float sp = .6 * en(ea * 46., 46.) + .4 * en(ea * 113., 113.), side = abs(eo.x);
vec3 white = mix(vec3(.40, .33, .27), vec3(.26, .145, .108), smoothstep(.30, .66, side));
vec3 iris = mix(vec3(.044, .0185, .0072), vec3(.020, .0088, .0045), smoothstep(.45, .95, er)) * (.75 + .5 * sp);
iris = mix(iris, vec3(.066, .028, .0098), (1. - smoothstep(.40, .70, er)) * .5 * sp); iris *= 1. + .55 * smoothstep(.15, -.75, eo.y / irisR);   /* light through the lower half */
iris *= 1. - .82 * smoothstep(.80, 1., er);
vec3 ec = mix(vec3(.0035, .0028, .0026), iris, smoothstep(.40 - aa, .44 + aa, er));
ec = mix(ec, white, smoothstep(.965 - aa, 1.02 + aa * 1.6, er));
float lid = smoothstep(-.02, .27, eo.y + .10 * side * side); ec *= mix(1., .34, lid);           /* the lid's shadow */
ec *= mix(1., .86, smoothstep(-.12, -.28, eo.y));
diffuseColor.rgb = ec; eyeWet = 1. - smoothstep(.95, 1.05, er);`).replace("#include <opaque_fragment>",`
{ vec2 g = (eo.xy - vec2(-.085, .050)) / vec2(.066, .060); float w = 1. - smoothstep(.55, 1.15, length(g)); vec2 g2 = (eo.xy - vec2(.12, -.13)) / vec2(.05, .032); w += .16 * (1. - smoothstep(.2, 1.2, length(g2)));
  outgoingLight += vec3(.95, .97, 1.) * w * step(0., eo.z) + vec3(.30, .20, .13) * eyeWet * .10 * smoothstep(.05, -.22, eo.y) * smoothstep(.45, .8, er); }
#include <opaque_fragment>`)};const M=new r.MeshBasicMaterial({color:1838346});p.name="dad-skin",v.name="dad-eye",M.name="dad-dark";const o=new r.Group,g=[],f=c.meshes.desk;o.name="dadHead";const x=e=>{const a=new r.BufferGeometry;a.setAttribute("position",new r.BufferAttribute(n(Float32Array,e.p),3));const t=n(Int8Array,e.n),b=new Float32Array(t.length);for(let m=0;m<b.length;m++)b[m]=t[m]/127;return a.setAttribute("normal",new r.BufferAttribute(b,3)),e.uv&&a.setAttribute("uv",new r.BufferAttribute(n(Float32Array,e.uv),2)),e.lid&&a.setAttribute("lid",new r.BufferAttribute(n(Int8Array,e.lid),4,!0)),e.close&&(a.morphAttributes.position=[new r.BufferAttribute(n(Float32Array,e.close),3)],a.morphTargetsRelative=!0),a.setIndex(new r.BufferAttribute(n(Uint16Array,e.i),1)),a},l=new r.Mesh(x(f.skin),p);l.name="dad-skin",l.castShadow=l.receiveShadow=!0,l.updateMorphTargets(),o.add(l);const E=x(f.eye);for(const[e,a]of[["left",c.marks.eyeL],["right",c.marks.eyeR]]){const t=new r.Mesh(E,v);t.name="dad-eye-"+e,t.position.fromArray(a),g.push(t),o.add(t)}if(f.mouth){const e=new r.Mesh(x(f.mouth),M);e.name="dad-mouth",o.add(e)}o.userData.marks=c.marks;const z=0,D=.2,L=.085;return o.userData.look=(e=0,a=0)=>{g.forEach(t=>{t.rotation.set(-a-L,e,0),t.updateMatrix()}),A.value.setFromMatrix4(g[0].matrix)},o.userData.blink=(e=0)=>{const a=l.morphTargetInfluences,t=z+D*(1-Math.min(1,a[1]||0));a[0]=t+e*(1-t)},o.userData.blink(0),o.userData.look(0,0),o}

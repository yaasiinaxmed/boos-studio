import * as T from "three";

// Metric coordinates keep masonry courses and wood grain consistent across meshes.
export function facadeMaterial() {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
  });
  material.onBeforeCompile = (shader) => {
    const shared =
      "varying vec3 surfacePos; varying vec3 surfaceNormal; varying float surfaceId;\n";
    shader.vertexShader =
      shared +
      "attribute float finishId;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 surfacePos=position;surfaceNormal=normal;surfaceId=finishId;`,
      );
    shader.fragmentShader =
      shared +
      `
 float grain(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 ` +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
 vec3 q=surfacePos;
 vec3 nn=normalize(surfaceNormal);
 vec2 st=abs(nn.y)>.8?q.xz:vec2(abs(nn.x)>.7?q.z:q.x,q.y);
 float noiseV=grain(floor(st*95.));
 if(surfaceId>.5&&surfaceId<2.5){
 bool stone=surfaceId<1.5;
 vec2 tile=st/(stone?vec2(.57,.265):vec2(.32,.105));
 tile.x+=.5*mod(floor(tile.y),2.);
 if(stone)tile.x+=grain(vec2(floor(tile.y)))*.7;
 vec2 edge=abs(fract(tile)-.5);
 float grout=smoothstep(.46,.5,max(edge.x,edge.y));
 diffuseColor.rgb=mix(diffuseColor.rgb*(.68+.46*grain(floor(tile))+.17*noiseV),vec3(.48,.44,.38),grout*.77);
 }else if(surfaceId>2.5&&surfaceId<3.5){
 float board=floor(st.y*6.);
 diffuseColor.rgb*=.7+.35*grain(vec2(board))+.09*sin(st.y*290.+sin(st.x*3.))-.42*step(.95,fract(st.y*6.));
 }else if(surfaceId>3.5&&surfaceId<4.5){
 diffuseColor.rgb*=.88+.14*noiseV+.06*grain(floor(st/1.2));
 }else if(surfaceId>4.5&&surfaceId<5.5){
 vec3 reflected=reflect(normalize(q-cameraPosition),nn);
 float sky=smoothstep(-.6,.44,reflected.y+q.y*.004);
 float variation=grain(floor(vec2((q.x+q.z)*.7,q.y/3.2)));
 float clouds=.5+.5*sin(reflected.x*8.+reflected.z*3.+q.y*.17);
 diffuseColor.rgb*=.51+.86*variation;
 diffuseColor.rgb+=vec3(.08,.26,.46)*sky*(.19+.48*clouds);
 diffuseColor.rgb+=vec3(.048,.04,.021)*exp(-abs(reflected.y)*9.);
 }else if(surfaceId>5.5){
 vec2 rib=fract(st*vec2(8.,4.));
 diffuseColor.rgb*=.83+.17*sin(rib.x*6.28)-.15*step(.92,rib.y);
 }else diffuseColor.rgb*=.964+.07*noiseV;
 diffuseColor.rgb*=.74+.26*smoothstep(0.,.85,q.y);
 `,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
 if(surfaceId>4.5 && surfaceId<5.5)roughnessFactor=.22;`,
        );
  };
  return material;
}

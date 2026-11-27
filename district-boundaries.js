"use strict";
(function(){
  const regions=typeof module==="object"?require("./regions.js"):window.PoliticsRegions;
  const municipalityCache=new Map();
  const validDay=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
    Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
  const editionKeys=["edition","retrieved_on","source_sha256"];
  const validEdition=data=>validDay(data?.edition)&&validDay(data.retrieved_on)&&data.retrieved_on>=data.edition&&
    /^[a-f0-9]{64}$/.test(data.source_sha256);
  const sameEdition=(data,metadata)=>editionKeys.every(key=>data?.[key]===metadata[key]);
  function publicLink(value){
    try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password&&!url.port}
    catch{return false}
  }
  function inspectGeometry(geometry){
    const polygons=geometry?.type==="Polygon"?[geometry.coordinates]:geometry?.type==="MultiPolygon"?geometry.coordinates:null;
    if(!Array.isArray(polygons)||!polygons.length)throw Error("district geometry");
    for(const polygon of polygons){
      if(!Array.isArray(polygon)||!polygon.length)throw Error("district polygon");
      for(const ring of polygon){
        if(!Array.isArray(ring)||ring.length<4)throw Error("district ring");
        let signedArea=0;
        for(const [index,point] of ring.entries()){
          if(!Array.isArray(point)||point.length!==2||!Number.isFinite(point[0])||!Number.isFinite(point[1])||
             point[0]<5||point[0]>16||point[1]<46||point[1]>56)throw Error("district coordinate");
          if(index){const previous=ring[index-1];signedArea+=previous[0]*point[1]-point[0]*previous[1]}
        }
        if(Math.abs(signedArea)<1e-12)throw Error("empty district ring");
        const first=ring[0],last=ring[ring.length-1];
        if(first[0]!==last[0]||first[1]!==last[1])throw Error("open district ring");
      }
    }
  }
  function prepare({directory,boundaries,municipalities:municipalAreas},loadedRegistry){
    const edition=directory?.provenance?.dataset_date;
    if(directory?.schema!==2||!Array.isArray(directory.nodes)||directory.nodes.length>25000||
       !validDay(edition)||edition!==directory.defaults?.territorial_date||
       !validDay(directory.defaults.checked_on)||directory.defaults.checked_on<edition||!publicLink(directory.defaults.source_url)||
       !validEdition(boundaries)||boundaries.type!=="FeatureCollection"||!Array.isArray(boundaries.features)||
       !boundaries.features.length)throw Error("regional edition");
    const registry=loadedRegistry||regions.load(directory),states=new Set(),districts=new Map(),municipalities=new Set();
    if(registry.issues.length||!regions.byId(registry.nodes,"DE"))throw Error("regional directory");
    for(const node of registry.nodes){
      if(typeof node.name!=="string"||node.name.length>240||!publicLink(node.source_url)||
         node.institution_url!=null&&!publicLink(node.institution_url))throw Error("regional record");
      const code=node.official_code,parent=regions.byId(registry.nodes,node.parent_id);
      switch(node.level){
        case "country":
          if(node.id!=="DE"||node.feed_region!=="DE")throw Error("region root");
          break;
        case "state":
          if(!/^\d{2}$/.test(code)||states.has(code)||parent?.id!=="DE")throw Error("state code");
          states.add(code);break;
        case "district":
          if(!/^\d{5}$/.test(code)||districts.has(code)||!code.startsWith(parent.official_code))throw Error("district code");
          districts.set(code,node);break;
        case "municipality":
          if(!/^\d{8}$/.test(code)||municipalities.has(code)||!code.startsWith(parent.official_code))throw Error("municipality code");
          municipalities.add(code);break;
      }
    }
    const emptyParent=registry.nodes.some(node=>(node.level==="state"||node.level==="district")&&
      !regions.children(registry.nodes,node.id).length);
    if(emptyParent||states.size!==16||!municipalities.size||districts.size!==boundaries.features.length)throw Error("district coverage");
    const features=new Map();
    for(const feature of boundaries.features){
      const code=feature?.properties?.ags;
      if(feature?.type!=="Feature"||!districts.has(code)||features.has(code))throw Error("district join");
      inspectGeometry(feature.geometry);
      features.set(code,feature);
    }
    const model={registry,features,districts,edition:boundaries.edition,year:boundaries.retrieved_on.slice(0,4)};
    const revisions={directory:edition,boundaries:boundaries.edition};
    const dates=[directory.defaults.checked_on,boundaries.retrieved_on];
    if(municipalAreas!==undefined){
      const prepared=prepareMunicipalityEdition(municipalAreas,states,municipalities);
      model.loadMunicipalities=prepared.load;
      revisions.municipalityBoundaries=prepared.edition;
      dates.push(prepared.retrieved_on);
    }
    return {model,revisions,day:dates.sort().at(-1)};
  }
  function prepareMunicipalityEdition(data,states,codes){
    if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).length!==states.size)
      throw Error("municipality states");
    const metadata=data[[...states][0]];
    if(!validEdition(metadata))throw Error("municipality edition");
    let count=0;
    for(const state of states){
      if(!sameEdition(data[state],metadata))throw Error("mixed municipality editions");
      const {features}=prepareMunicipalities(data[state],state);
      for(const code of features.keys()){
        if(!codes.has(code))throw Error("municipality directory join");
      }
      count+=features.size;
    }
    if(count!==codes.size)throw Error("incomplete municipality coverage");
    let currentState,currentModel;
    async function load(state){
      if(state!==currentState){
        currentModel=prepareMunicipalities(data[state],state);
        currentState=state;
      }
      return currentModel;
    }
    return {load,edition:metadata.edition,retrieved_on:metadata.retrieved_on};
  }
  function decodeRing(encoded){
    if(typeof encoded!=="string"||!encoded.length||encoded.length>500000)throw Error("municipality ring");
    const points=[],position=[0,0];
    let axis=0,shift=0,value=0;
    for(let i=0;i<encoded.length;i++){
      const digit=encoded.charCodeAt(i)-63;
      if(digit<0||digit>63||shift>20)throw Error("municipality coordinate encoding");
      value|=(digit&31)<<shift;
      if(digit&32){shift+=5;continue;}
      position[axis]+=(value>>>1)^-(value&1);
      value=shift=0;
      axis=1-axis;
      if(axis===0)points.push(position.map(coordinate=>coordinate/10000));
    }
    if(shift||axis)throw Error("truncated municipality ring");
    return points;
  }
  function prepareMunicipalities(data,state){
    if(!/^(0[1-9]|1[0-6])$/.test(state)||data?.schema!==1||data.state!==state||
       !validEdition(data)||!data.geometries||
       typeof data.geometries!=="object"||Array.isArray(data.geometries))throw Error("municipality edition");
    const entries=Object.entries(data.geometries),features=new Map();
    if(!entries.length||entries.length>4000)throw Error("municipality coverage");
    for(const [code,polygons] of entries){
      if(!/^\d{8}$/.test(code)||!code.startsWith(state)||!Array.isArray(polygons))throw Error("municipality join");
      const coordinates=polygons.map(rings=>{
        if(!Array.isArray(rings))throw Error("municipality polygon");
        return rings.map(decodeRing);
      });
      const geometry={type:"MultiPolygon",coordinates};
      inspectGeometry(geometry);
      features.set(code,{geometry});
    }
    return {features,edition:data.edition,year:data.edition.slice(0,4)};
  }
  async function loadMunicipalities(state,fetcher=fetch,metadata){
    if(!/^(0[1-9]|1[0-6])$/.test(state))throw Error("municipality state");
    const cached=municipalityCache.get(state);
    if(cached){
      municipalityCache.delete(state);
      municipalityCache.set(state,cached);
      return cached;
    }
    const request=fetcher("data/geo/germany-municipalities/"+state+".json").then(async response=>{
      if(!response.ok)throw Error("municipality geometry unavailable");
      const data=await response.json();
      if(metadata&&!sameEdition(data,metadata))throw Error("municipality edition mismatch");
      return prepareMunicipalities(data,state);
    }).catch(error=>{
      if(municipalityCache.get(state)===request)municipalityCache.delete(state);
      throw error;
    });
    municipalityCache.set(state,request);
    if(municipalityCache.size>2)municipalityCache.delete(municipalityCache.keys().next().value);
    return request;
  }
  const api=Object.freeze({prepare,prepareMunicipalities,loadMunicipalities,validEdition});
  if(typeof module==="object")module.exports=api;else window.PoliticsDistricts=api;
})();

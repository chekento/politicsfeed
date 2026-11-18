"use strict";
(function(){
  const regions=typeof module==="object"?require("./regions.js"):window.PoliticsRegions;
  const validDay=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
    Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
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
  function prepare({directory,boundaries},loadedRegistry){
    const edition=directory?.provenance?.dataset_date;
    if(directory?.schema!==2||!Array.isArray(directory.nodes)||directory.nodes.length>25000||
       !validDay(edition)||edition!==directory.defaults?.territorial_date||
       !validDay(directory.defaults.checked_on)||directory.defaults.checked_on<edition||!publicLink(directory.defaults.source_url)||
       !validDay(boundaries?.edition)||!validDay(boundaries.retrieved_on)||boundaries.retrieved_on<boundaries.edition||
       boundaries.type!=="FeatureCollection"||!Array.isArray(boundaries.features)||!boundaries.features.length||
       !/^[a-f0-9]{64}$/.test(boundaries.source_sha256))throw Error("regional edition");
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
    return {model:{registry,features,districts,edition:boundaries.edition,year:boundaries.retrieved_on.slice(0,4)},
      revisions:{directory:edition,boundaries:boundaries.edition},
      day:[directory.defaults.checked_on,boundaries.retrieved_on].sort().at(-1)};
  }
  const api=Object.freeze({prepare});
  if(typeof module==="object")module.exports=api;else window.PoliticsDistricts=api;
})();

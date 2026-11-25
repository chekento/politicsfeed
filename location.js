"use strict";
/* Never calls a geolocation service. Country polygons are bundled locally; GPS coordinates are discarded. */
(function(){
  function ringContains(point,ring){
    const [x,y]=point;let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j];
      if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])
        inside=!inside;
    }
    return inside;
  }
  function polygonContains(point,rings){
    return Array.isArray(rings)&&rings.length>0&&ringContains(point,rings[0])
      &&!rings.slice(1).some(r=>ringContains(point,r));
  }
  function countryFromCoordinates(latitude,longitude,geo,allowed=[]){
    // A coarse outline may cover an enclave whose detailed polygon failed to load.
    if(geo?.detailMissing)return null;
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude<-90||latitude>90||longitude<-180||longitude>180)return null;
    for(const feature of geo?.features||[]){
      const geometry=feature.geometry||{},code=feature.properties?.iso_a2;
      if(!allowed.includes(code))continue;
      const shapes=geometry.type==="Polygon"?[geometry.coordinates]:geometry.type==="MultiPolygon"?geometry.coordinates:[];
      if(shapes.some(poly=>polygonContains([longitude,latitude],poly)))return code;
    }
    return null; // Water, unresolved borders or positions outside the supplied features
  }
  function cleanCity(city){
    return typeof city==="string"?city.trim().replace(/\s+/g," ").slice(0,80):"";
  }
  function normalize(input={},countries=[]){
    return {
      country:input.country==="ALL"||countries.includes(input.country)?input.country:"ALL",
      city:cleanCity(input.city),
      method:["none","manual","device"].includes(input.method)?input.method:"none"
    };
  }
  const api=Object.freeze({countryFromCoordinates,cleanCity,normalize});
  if(typeof window!=="undefined")window.PoliticsLocation=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

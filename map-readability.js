function initReadability(map, labelBase) {
  const button = document.getElementById('view-mode')
  let lastPitch = 58
  function syncView() {
    const tilted = map.getPitch() > 0.5
    if (tilted) lastPitch = map.getPitch()
    button.textContent = tilted ? '2D' : '3D'
    button.setAttribute('aria-label', tilted ? '切換至平面地圖' : '切換至立體地圖')
    if (tilted && map.getSource('elevation') && !map.getTerrain()) {
      map.setTerrain({source:'elevation',exaggeration:1})
    } else if (!tilted && map.getTerrain()) {
      map.setTerrain(null)
    }
    map.setLayoutProperty('towers','visibility',tilted?'visible':'none')
  }
  button.onclick = () => map.easeTo({
    pitch:map.getPitch()>0.5?0:lastPitch,
    duration:420
  })
  map.on('pitchend',syncView)
  syncView()

  let selectedMarker, selectedPanel
  map.on('hkmap:point-selected',({panel,point,name})=>{
    selectedMarker?.remove()
    const label=document.createElement('div')
    label.className='selected-map-point'
    label.textContent=name
    selectedMarker=new maplibregl.Marker({element:label,anchor:'bottom',offset:[0,-11]})
      .setLngLat(point).addTo(map)
    selectedPanel=panel
  })
  map.on('hkmap:point-cleared',({panel})=>{
    if (panel!==selectedPanel) return
    selectedMarker?.remove()
    selectedMarker=undefined
    selectedPanel=undefined
  })

  async function addLabels() {
    const response=await fetch(labelBase+'/resources/styles/root.json',{signal:AbortSignal.timeout(12000)})
    if (!response.ok) throw Error('LandsD label style unavailable')
    const style=await response.json()
    map.addSource('hk-labels',{
      type:'vector',tiles:[labelBase+'/tile/{z}/{y}/{x}.pbf'],
      minzoom:9,maxzoom:15,bounds:style.sources.esri.bounds
    })
    for (const layer of style.layers) {
      if (layer.type!=='symbol' || !/^(StreetCentreLines|SS_Regions|SS_PlaceName)/.test(layer['source-layer'])) continue
      const {layout,paint,...rest}=layer
      const labels={...layout,'text-allow-overlap':false,'text-pitch-alignment':'viewport','text-font':['CYanHeiHK Bold']}
      delete labels['icon-image']
      map.addLayer({...rest,id:'hk-label-'+layer.id,source:'hk-labels',
        layout:labels,paint:{...paint,'text-color':'#243842','text-halo-color':'#fffef8','text-halo-width':1.5}})
    }
  }
  addLabels().catch(error=>console.warn(error))
}

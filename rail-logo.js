function addRailStationLogo(map, stationLayer, source, isLightRail=false) {
  const iconLayer=stationLayer+'-logo'
  const add=()=>{
    if (!map.getLayer(stationLayer)||map.getLayer(iconLayer)) return
    map.addLayer({id:iconLayer,type:'symbol',source,
      filter:isLightRail?['==',['geometry-type'],'Point']:undefined,
      layout:{visibility:map.getLayoutProperty(stationLayer,'visibility')||'visible',
        'icon-image':'hk-mtr-logo','icon-size':['interpolate',['linear'],['zoom'],9,0.47,15,0.82],
        'icon-allow-overlap':true,'icon-ignore-placement':true}})
  }
  if (map.hasImage('hk-mtr-logo')) {add();return}
  const img=new Image()
  img.crossOrigin='anonymous'
  img.onload=()=>{
    if (!map.hasImage('hk-mtr-logo')) {
      const canvas=document.createElement('canvas')
      canvas.width=24
      canvas.height=24
      const context=canvas.getContext('2d')
      context.fillStyle='#fff'
      context.beginPath()
      context.arc(12,12,12,0,Math.PI*2)
      context.fill()
      context.drawImage(img,1,3,22,18)
      map.addImage('hk-mtr-logo',context.getImageData(0,0,24,24))
    }
    add()
  }
  img.src='https://upload.wikimedia.org/wikipedia/commons/8/87/HK_MTR_logo.png'
}

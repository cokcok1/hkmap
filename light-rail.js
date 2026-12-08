function initLightRail(map) {
  const get = id => document.getElementById(id)
  const toggle = get('light-rail')
  const select = get('station-select')
  const panel = get('arrivals')
  const body = get('arrival-body')
  let stations, selected, timer, request, nearby, loading
  const nearbyButton = get("nearby-station")

  map.on("hkmap:show-mtr",close)

  function close() {
    selected = undefined
    clearInterval(timer)
    request?.abort()
    panel.hidden = true
    map.fire("hkmap:point-cleared",{panel})
  }

  async function refresh() {
    if (request && !request.signal.aborted) return
    const station = selected
    const controller = new AbortController()
    request = controller
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const response = await fetch(
        'https://rt.data.gov.hk/v1/transport/mtr/lrt/getSchedule?station_id=' + station.id,
        {signal: controller.signal, cache: 'no-store'}
      )
      if (!response.ok) throw Error('ETA request failed')
      const data = await response.json()
      if (selected !== station || request !== controller) return
      body.replaceChildren()
      const platforms = Array.isArray(data.platform_list) ? data.platform_list : []
      if (Number(data.status) !== 1 || !platforms.length) {
        body.textContent = '港鐵暫無本站到站資料。'
      } else {
        for (const platform of [...platforms].sort((a,b)=>a.platform_id-b.platform_id)) {
          const title = document.createElement('h3')
          title.textContent = platform.platform_id + ' 號月台'
          const list = document.createElement('ul')
          for (const train of platform.route_list || []) {
            const row = document.createElement('li')
            const route = document.createElement('span')
            const time = document.createElement('strong')
            route.textContent = train.route_no + ' 往 ' + (train.dest_ch || train.dest_en || '—')
            time.textContent = train.time_ch || train.time_en || '—'
            row.append(route,time)
            list.append(row)
          }
          if (!list.children.length) {
            const row = document.createElement('li')
            row.textContent = '暫無班次資料'
            list.append(row)
          }
          body.append(title,list)
        }
      }
      get('arrival-time').textContent = data.system_time ? '香港時間 ' + data.system_time : ''
    } catch {
      if (selected === station && request === controller) {
        body.textContent = '暫時讀取唔到港鐵到站資料，稍後會重試。'
        get('arrival-time').textContent = ''
      }
    } finally {
      clearTimeout(timeout)
      if (request === controller) request = undefined
    }
  }

  function openStation(id, fly) {
    const feature = stations.get(String(id))
    if (!feature) return
    close()
    map.fire("hkmap:show-light-rail")
    selected = feature.properties
    select.value = selected.id
    get('arrival-title').textContent = selected.name + '站'
    get('arrival-time').textContent = ''
    body.textContent = '正在讀取到站時間…'
    panel.hidden = false
    map.fire("hkmap:point-selected",{panel,point:feature.geometry.coordinates,name:selected.name+"站"})
    get("layers").open = false
    if (fly) map.flyTo({center: feature.geometry.coordinates, zoom: 15, pitch: 36, bearing: 0})
    refresh()
    timer = setInterval(refresh, 20000)
  }

  get('close-arrivals').onclick = close
  select.onchange = () => openStation(select.value,true)
  const layerIds = ['lr-track-outline','lr-track','lr-stations','lr-stations-logo']
  async function changeLayer(showOverview = true) {
    if (!toggle.checked) {
      layerIds.forEach(id => { if (map.getLayer(id)) map.setLayoutProperty(id,'visibility','none') })
      select.hidden = true
      nearbyButton.hidden = true
      if (nearby) map.removeFeatureState({source:'light-rail',id:nearby},'nearby')
      nearby = undefined
      get('rail-note').textContent = ''
      close()
      return
    }
    if (!stations) {
      toggle.disabled = true
      get('rail-note').textContent = '正在載入輕鐵…'
      try {
        const response = await fetch('./light-rail.geojson')
        if (!response.ok) throw Error('Light rail network unavailable')
        const data = await response.json()
        const stops = data.features.filter(f=>f.geometry.type==='Point')
        stations = new Map(stops.map(f=>[String(f.properties.id),f]))
        select.add(new Option('選擇車站',''))
        stops.sort((a,b)=>a.properties.name.localeCompare(b.properties.name,'zh-HK'))
          .forEach(f=>select.add(new Option(f.properties.name+'站',f.properties.id)))
        map.addSource('light-rail',{type:'geojson',data,promoteId:'id', attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · 港鐵公開數據'})
        for (const [id,width,color] of [['lr-track-outline',6,'#fff'],['lr-track',3.5,'#9832c6']]) {
          map.addLayer({id,source:'light-rail',type:'line',filter:['==',['geometry-type'],'LineString'],
            layout:{'line-cap':'round','line-join':'round'},paint:{'line-width':width,'line-color':color}},'towers')
        }
        map.addLayer({id:'lr-stations',source:'light-rail',type:'circle',
          filter:['==',['geometry-type'],'Point'],
          paint:{'circle-radius':['interpolate',['linear'],['zoom'],9,4,15,9],
            'circle-color':['case',['boolean',['feature-state','nearby'],false],'#006c65','#672397'],'circle-stroke-color':'#fff','circle-stroke-width':2}})
        addRailStationLogo(map,'lr-stations','light-rail',true)
        map.on('click','lr-stations',event=>openStation(event.features[0].properties.id,false))
        map.on('mouseenter','lr-stations',()=>map.getCanvas().style.cursor='pointer')
        map.on('mouseleave','lr-stations',()=>map.getCanvas().style.cursor='')
      } catch {
        stations = undefined
        toggle.checked = false
        get('rail-note').textContent = '未能載入輕鐵，請再試。'
        return
      } finally {
        toggle.disabled = false
      }
    }
    layerIds.forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility','visible')})
    select.hidden = false
    select.value = ''
    get('rail-note').textContent = '紫線為輕鐵路軌，撳站點睇班次。'
    if (showOverview) map.fitBounds([[113.951,22.36],[114.036,22.48]],{padding:55,pitch:0,bearing:0,duration:1100})
  }
  toggle.onchange = () => {
    loading = changeLayer().finally(() => { loading = undefined })
  }
  nearbyButton.onclick = () => openStation(nearby,true)
  map.on('hkmap:gps',async ({point,accuracy})=>{
    if (loading) await loading
    if (!toggle.checked) {
      toggle.checked = true
      loading = changeLayer(false).finally(() => { loading = undefined })
      await loading
    }
    if (!stations || !toggle.checked) return
    if (nearby) map.removeFeatureState({source:'light-rail',id:nearby},'nearby')
    nearby = undefined
    nearbyButton.hidden = true
    const position = new maplibregl.LngLat(...point)
    const candidates = [...stations.values()].map(feature=>({
      feature,distance:position.distanceTo(feature.geometry.coordinates)
    })).sort((a,b)=>a.distance-b.distance)
    const closest = candidates[0]
    if (!closest || closest.distance > 100 || accuracy > 100) return
    nearby = closest.feature.properties.id
    map.setFeatureState({source:'light-rail',id:nearby},{nearby:true})
    nearbyButton.textContent = '附近：' + closest.feature.properties.name + '站 · 約 ' +
      Math.round(closest.distance) + ' 米'
    nearbyButton.hidden = false
    get('layers').open = true
  })
}

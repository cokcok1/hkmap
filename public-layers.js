function initPublicLayers(map) {
  const q = id => document.getElementById(id)
  const panel = q('public-info')
  const body = q('public-body')
  const state = new Map()
  const companies = {kmb:'九巴／龍運',ctb:'城巴',nlb:'新大嶼山巴士',lrtfeeder:'港鐵巴士'}
  const government = 'https://resource.data.one.gov.hk/td/carpark/'
  const stopsById = new Map()
  let busStops, active, clock
  function text(tag, value) {
    const element = document.createElement(tag)
    element.textContent = value
    return element
  }
  async function fetchData(url, format = 'json') {
    const response = await fetch(url, {signal:AbortSignal.timeout(15000)})
    if (!response.ok) throw Error('Data unavailable')
    return format==='buffer' ? response.arrayBuffer() : response.json()
  }
  const point = (id,x,y)=>({type:'Feature',properties:{id},geometry:{type:'Point',coordinates:[x,y]}})
  function close() {
    active = undefined
    panel.hidden = true
    map.fire("hkmap:point-cleared",{panel})
    clearInterval(clock)
    if (map.getSource('bus-preview')) map.getSource('bus-preview').setData({type:'FeatureCollection',features:[]})
  }
  q('public-close').onclick = close
  map.on('hkmap:show-mtr',close)
  map.on('hkmap:show-light-rail',close)

  async function parkingInfo() {
    const payload = await fetchData(government+'basic_info_all.json')
    return payload.car_park.map(p=>({id:p.park_id,name:p.name_tc,x:p.longitude,y:p.latitude,address:p.displayAddress_tc,height:p.height}))
  }
  async function cameraInfo() {
    const buffer = await fetchData('https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_Tc.csv','buffer')
    const bytes = new Uint8Array(buffer)
    const encoding = bytes[0]===255 && bytes[1]===254 ? 'utf-16le' : 'utf-8'
    return new TextDecoder(encoding).decode(buffer).trim().split(/\r?\n/).slice(1).map(row=>{
      const [id,region,district,name,,,latitude,longitude,url] = row.split('\t')
      return {id,name,address:[region,district].join(' · '),x:Number(longitude),y:Number(latitude),url}
    })
  }
  async function busInfo() {
    const data = await fetchData('https://data.hkbus.app/routeFareList.min.json')
    busStops = data.stopList
    const grouped = new Map()
    for (const route of Object.values(data.routeList)) {
      for (const [company,ids] of Object.entries(route.stops)) {
        if (!Object.hasOwn(companies,company) || !ids.length) continue
        const entry = {company,number:String(route.route),dest:route.dest.zh || route.dest.en,ids}
        for (const id of new Set(ids)) {
          const stop = busStops[id]
          if (!stop) continue
          const key = company+':'+id
          if (!grouped.has(key)) grouped.set(key,{id:key,name:stop.name.zh || stop.name.en,x:stop.location.lng,y:stop.location.lat,members:[]})
          grouped.get(key).members.push(entry)
        }
      }
    }
    return [...grouped.values()]
  }
  const ha = 'https://www.ha.org.hk/opendata/'
  async function healthcare(kind) {
    const rows = await fetchData(ha + (kind==='ae'?'facility-hosp.json':'facility-fmc.json'))
    return rows.filter(row=>kind==='clinic'||row.with_AE_service_tc==='是').map(row=>({
      id:row.institution_tc,name:row.institution_tc,x:Number(row.longitude),y:Number(row.latitude),
      address:row.address_tc,cluster:row.cluster_tc
    }))
  }
  function external(label,href) {
    const link=text('a',label)
    link.href=href
    link.target='_blank'
    link.rel='noopener'
    return link
  }
  function clinic(value) {
    return [text('p',value.address),text('p',value.cluster),
      external('醫管局家庭醫學診所預約方式','https://www.ha.org.hk/haho/ho/hacp/IVAS_intro_txt_b5.pdf')]
  }
  async function ae(value) {
    const content=[text('p',value.address)]
    try {
      const data=await fetchData(ha+'aed/aedwtdata2-tc.json')
      const row=data.waitTime.find(item=>item.hospName===value.name)
      if (row) {
        content.push(text('h3','急症室估計輪候時間'))
        const list=document.createElement('ul')
        for (const [label,median,majority] of [['緊急（第 III 類）',row.t3p50,row.t3p95],['次緊急／非緊急（第 IV–V 類）',row.t45p50,row.t45p95]]) {
          list.append(text('li',label+' · '+(median||'—')+'（約半數） · '+(majority||'—')+'（大部分）'))
        }
        content.push(list,text('small','香港時間 '+data.updateTime),text('p','時間只供參考，急症室按病情分流。'))
      } else content.push(text('p','暫無輪候資料。'))
    } catch {content.push(text('p','暫時未能讀取輪候資料。'))}
    content.push(external('醫管局急症室輪候時間','https://www3.ha.org.hk/aedwt/index.html?Lang=CHI'))
    return content
  }
  function addMarkerIcon(kind, color) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 26
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(13,13,12,0,Math.PI*2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = '#fff'
    if (kind === 'health') {
      ctx.fillRect(10,5,6,16)
      ctx.fillRect(5,10,16,6)
    } else if (kind === 'camera') {
      ctx.fillRect(6,9,14,10)
      ctx.fillRect(9,7,6,3)
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(13,14,3.2,0,Math.PI*2)
      ctx.fill()
    } else {
      ctx.font = 'bold 17px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(kind==='meter'?'M':kind==='ev'?'ϟ':'P',13,19)
    }
    map.addImage(kind+'-marker',ctx.getImageData(0,0,26,26))
  }

  async function meterInfo() {
    const raw = await fetchData('https://resource.data.one.gov.hk/td/psiparkingspaces/spaceinfo/parkingspaces.csv','buffer')
    const poles = new Map()
    const rows = new TextDecoder().decode(raw).split(/\r?\n/)
    for (const line of rows) {
      const cells = line.match(/(?:"(?:[^"]|"")*"|[^,"])*(?:,|$)/g)
      if (!cells) continue
      const row = cells.map(value=>value.replace(/,$/,'').replace(/^"|"$/g,'').replace(/""/g,'"'))
      const [id,space] = row
      const x = Number(row[18]), y = Number(row[17])
      if (!id || !space || !(x>113 && x<115 && y>22 && y<23)) continue
      if (!poles.has(id)) poles.set(id,{id,x,y,name:row[12]+' · 咪錶 '+id,address:row[15],spaces:[]})
      poles.get(id).spaces.push(space)
    }
    if (!poles.size) throw Error('未能讀取咪錶位置')
    return [...poles.values()]
  }

  let meterRequest, meterTime = 0
  async function meter(item) {
    const output = [text('p',item.address)]
    try {
      if (!meterRequest || Date.now()-meterTime>25000) {
        meterTime = Date.now()
        meterRequest = fetchData('https://resource.data.one.gov.hk/td/psiparkingspaces/occupancystatus/occupancystatus.csv','buffer').then(raw=>{
          const statuses = new Map()
          for (const line of new TextDecoder().decode(raw).split(/\r?\n/)) {
            const [space,mode,occupied] = line.split(',')
            if (mode==='N') statuses.set(space,occupied)
          }
          return statuses
        }).catch(error=>{meterRequest=null;throw error})
      }
      const statuses = await meterRequest
      for (const space of item.spaces) {
        const status = statuses.get(space)
        const label = status==='V'?'空置':status==='O'?'已佔用':'暫無可用資料'
        output.push(text('p',space+'　'+label))
      }
      output.push(text('small','讀取時間 '+new Date(meterTime).toLocaleTimeString('zh-HK',{timeZone:'Asia/Hong_Kong'})+'（香港）'))
    } catch {
      output.push(text('p','暫時無法取得車位狀態'))
    }
    return output
  }

  async function evInfo() {
    const data = await fetchData('https://portal.csdi.gov.hk/server/services/common/epd_rcd_1631080339740_69941/MapServer/WFSServer?service=WFS&version=2.0.0&request=GetFeature&typeNames=csdi:geotagging&outputFormat=geojson&srsName=EPSG:4326')
    const sites = new Map()
    for (const feature of data.features) {
      if (!feature.geometry) continue
      const [x,y] = feature.geometry.coordinates
      const id = x+','+y
      const details = feature.properties
      if (!sites.has(id)) sites.set(id,{id,x,y,name:details.LOCATION_TC || details.LOCATION_EN,records:[]})
      sites.get(id).records.push(details)
    }
    if (!sites.size) throw Error('未能讀取充電站')
    return [...sites.values()]
  }

  function ev(item) {
    const output = []
    for (const site of item.records) {
      if (item.records.length>1) output.push(text('h3',site.LOCATION_TC || site.LOCATION_EN))
      output.push(text('p',site.ADDRESS_TC || site.ADDRESS_EN))
      for (const [key,count] of Object.entries(site)) {
        if (!key.endsWith('_no') || !(Number(count)>0)) continue
        const plug = key.slice(0,-3).replaceAll('_',' ').trim()
        output.push(text('p',plug+' × '+count))
      }
    }
    output.push(text('small','數字為充電設備數量，實際空位請向營辦商查詢。'))
    return output
  }

  const layers = {
    meter:{icon:true,color:'#245487',load:meterInfo},
    ev:{icon:true,color:'#00786b',load:evInfo},
    health:{color:'#ad2942',icon:true,load:async()=>{
      const kinds = ['ae','clinic']
      const groups = await Promise.all(kinds.map(async kind =>
        (await healthcare(kind)).map(item=>({...item,id:kind+':'+item.id,kind}))))
      return groups.flat()
    }},
    bus:{label:'巴士',color:'#126a86',load:busInfo},
    camera:{icon:true,label:'交通鏡頭',color:'#a74316',load:cameraInfo},
    parking:{icon:true,label:'停車場',color:'#145f44',load:parkingInfo}
  }
  for (const [kind,layer] of Object.entries(layers)) {
    const toggle = q('show-'+kind)
    const ids = [kind+'-cluster',kind+'-count',kind+'-points']
    if (layer.icon) addMarkerIcon(kind,layer.color)
    toggle.onchange = async ()=>{
      if (map.getSource(kind)) {
        ids.forEach(id=>map.setLayoutProperty(id,'visibility',toggle.checked?'visible':'none'))
        if (!toggle.checked && active?.kind===kind) close()
        return
      }
      toggle.disabled = true
      const note = q(kind+'-status')
      note.textContent = '載入中…'
      try {
        const entries = (await layer.load()).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))
        const index = new Map(entries.map(p=>[p.id,p]))
        state.set(kind,index)
        map.addSource(kind,{type:'geojson',cluster:true,clusterRadius:34,clusterMaxZoom:15,
          data:{type:'FeatureCollection',features:entries.map(p=>point(p.id,p.x,p.y))}})
        const cluster = ['has','point_count']
        map.addLayer({id:ids[0],source:kind,type:'circle',filter:cluster,paint:{
          'circle-color':layer.color,'circle-radius':16,'circle-stroke-color':'white','circle-stroke-width':2}})
        map.addLayer({id:ids[1],source:kind,type:'symbol',filter:cluster,layout:{
          'text-field':['get','point_count_abbreviated'],'text-font':['Noto Sans Regular'],'text-size':11,'text-allow-overlap':true},
          paint:{'text-color':'white'}})
        const points = {id:ids[2],source:kind,filter:['!',cluster]}
        if (layer.icon) {
          map.addLayer({...points,type:'symbol',layout:{
            'icon-image':kind+'-marker','icon-allow-overlap':true,'icon-ignore-placement':true}})
        } else {
          map.addLayer({...points,type:'circle',paint:{
            'circle-color':layer.color,'circle-radius':7,'circle-stroke-color':'white','circle-stroke-width':2}})
        }
        map.on('click',ids[0],async e=>{
          const feature=e.features[0]
          const zoom=await map.getSource(kind).getClusterExpansionZoom(feature.properties.cluster_id)
          map.easeTo({center:feature.geometry.coordinates,zoom})
        })
        map.on('click',ids[2],e=>open(kind,e.features[0].properties.id))
        for (const id of [ids[0],ids[2]]) {
          map.on('mouseenter',id,()=>map.getCanvas().style.cursor='pointer')
          map.on('mouseleave',id,()=>map.getCanvas().style.cursor='')
        }
        note.textContent = entries.length.toLocaleString('zh-HK')+' 個點位'
      } catch(error) {
        console.warn(error)
        toggle.checked = false
        note.textContent = '載入失敗，請重試'
      } finally {toggle.disabled = false}
    }
  }

  function camera(value) {
    const url = new URL(value.url)
    if (url.hostname!=='tdcctv.data.one.gov.hk') throw Error('Unknown camera')
    url.protocol = 'https:'
    url.searchParams.set('t',String(Date.now()))
    const img = document.createElement('img')
    img.alt = value.name+' 最新交通快拍'
    img.onerror = ()=>img.replaceWith(text('p','暫時未能載入快拍。'))
    img.src = url.href
    const updated = text('small','開啟時間 '+new Date().toLocaleTimeString('zh-HK',{timeZone:'Asia/Hong_Kong'})+'（香港）')
    return [text('p',value.address),img,updated]
  }

  let vacancyRequest, vacancyLoaded = 0
  async function parking(value) {
    if (!vacancyRequest || Date.now()-vacancyLoaded>45000) {
      vacancyLoaded=Date.now()
      vacancyRequest=fetchData(government+'vacancy_all.json').catch(error=>{vacancyRequest=undefined;throw error})
    }
    const data=await vacancyRequest
    const byPark=data.car_park.find(p=>p.park_id===value.id)
    const items=byPark?.vehicle_type.find(v=>v.type==='P')?.service_category || []
    const hourly=items.find(v=>v.category==='HOURLY')
    let availability='暫無私家車時租空位資料'
    if (hourly?.vacancy_type==='C') availability='停車場暫停開放'
    if (hourly?.vacancy_type==='B' && [0,1].includes(Number(hourly.vacancy))) {
      availability=Number(hourly.vacancy)===1?'有位（未提供數字）':'已滿'
    }
    if (hourly?.vacancy_type==='A' && hourly.vacancy!=null && Number(hourly.vacancy)>=0) {
      availability='私家車時租：剩 '+hourly.vacancy+' 位'
    }
    return [text('strong',availability),text('p',value.address || ''),
      text('p',value.height>0?'限高 '+value.height+' 米':'未提供限高'),
      text('small',hourly?.lastupdate?'資料時間（香港） '+hourly.lastupdate:'')]
  }

  function showRoute(route) {
    const coordinates=route.ids.map(id=>busStops[id]?.location).filter(Boolean).map(p=>[p.lng,p.lat])
    if (coordinates.length<2) return
    const feature={type:'Feature',properties:{},geometry:{type:'LineString',coordinates}}
    if (!map.getSource('bus-preview')) {
      map.addSource('bus-preview',{type:'geojson',data:feature})
      map.addLayer({id:'bus-preview',type:'line',source:'bus-preview',paint:{
        'line-color':'#126a86','line-width':3,'line-dasharray':[2,2]}},'towers')
    } else map.getSource('bus-preview').setData(feature)
    const bounds=new maplibregl.LngLatBounds()
    coordinates.forEach(p=>bounds.extend(p))
    map.fitBounds(bounds,{padding:65,maxZoom:15,pitch:0,bearing:0})
  }

  async function bus(stop) {
    const [company,id]=stop.id.split(':')
    const url=company==='kmb'
      ? 'https://data.etabus.gov.hk/v1/transport/kmb/stop-eta/'+id
      : 'https://rt.data.gov.hk/v1/transport/batch/stop-eta/'+company.toUpperCase()+'/'+id
    let arrivals=[], note='暫無到站預報'
    if (company!=='lrtfeeder') {
      try {
        const payload=await fetchData(url)
        arrivals=(payload.data || []).filter(row=>row.eta && Number.isFinite(Date.parse(row.eta)))
      } catch {note='暫時讀取唔到到站預報'}
    } else note='港鐵巴士站點及路線資料'
    const fragment=[text('p',companies[company])]
    if (!arrivals.length) fragment.push(text('p',note))
    else {
      const list=document.createElement('ul')
      arrivals.sort((a,b)=>Date.parse(a.eta)-Date.parse(b.eta))
      for (const eta of arrivals) {
        const when=new Date(eta.eta).toLocaleTimeString('zh-HK',{timeZone:'Asia/Hong_Kong',hour:'2-digit',minute:'2-digit',hour12:false})
        const mins=Math.ceil((Date.parse(eta.eta)-Date.now())/60000)
        const wait=mins<=0?'即將到站':mins+' 分鐘'
        list.append(text('li',eta.route+' 往 '+(eta.dest_tc || eta.dest_en || '')+' · '+wait+'（'+when+'）'))
      }
      fragment.push(text('h3','預計到站（香港時間）'),list)
    }
    const details=document.createElement('details')
    details.append(text('summary','途經路線 · 睇站序'))
    const list=document.createElement('ul')
    const unique=new Set()
    for (const route of stop.members) {
      const label=route.number+' 往 '+route.dest
      if (unique.has(label)) continue
      unique.add(label)
      const li=document.createElement('li')
      const button=text('button',label)
      button.onclick=()=>showRoute(route)
      li.append(button)
      list.append(li)
    }
    details.append(text('small','虛線連接各站，表示站序。'),list)
    fragment.push(details)
    return fragment
  }

  function open(kind,id) {
    const item=state.get(kind)?.get(id)
    if (!item) return
    const service = item.kind || kind
    close()
    map.fire('hkmap:show-mtr')
    map.fire('hkmap:show-light-rail')
    q('layers').open=false
    const ticket={kind,id}
    active=ticket
    panel.hidden=false
    map.fire("hkmap:point-selected",{panel,point:[item.x,item.y],name:item.name})
    q('public-title').textContent=item.name
    q('public-source').textContent=kind==='ev'?'資料來源：環境保護署':kind==='bus'?'站點及路線：HKBus.APP · 到站：營辦商開放數據':kind==='health'?'資料來源：醫院管理局':'資料來源：香港運輸署'
    body.textContent='載入中…'
    async function update() {
      try {
        const content=await ({bus,parking,camera,clinic,ae,meter,ev}[service])(item)
        if (active!==ticket) return
        const routeOpen=body.querySelector('details')?.open
        if (kind==='health') content.unshift(text('p',service==='ae'?'急症室':'政府診所'))
        body.replaceChildren(...content)
        if (routeOpen) body.querySelector('details').open=true
      } catch {if (active===ticket) body.textContent='暫時未能載入，請稍後再試。'}
    }
    update()
    if (service!=='clinic' && service!=='ev') clock=setInterval(update,service==='ae'?900000:kind==='camera'?120000:kind==='parking'?60000:30000)
  }
}

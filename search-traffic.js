function initSearchAndTraffic(map) {
  const get = id => document.getElementById(id)
  const make = (tag, text) => {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }
  async function request(url, signal) {
    const response = await fetch(url, {signal, cache:'no-store'})
    if (!response.ok) throw Error('資料暫時未能載入')
    return response
  }

  const form = get('place-search')
  const input = get('search-query')
  const results = get('search-results')
  let marker, searchRequest
  const grid = '+proj=tmerc +lat_0=22.31213333333334 +lon_0=114.1785555555556 +k=1 +x_0=836694.05 +y_0=819069.8 +ellps=intl +towgs84=-162.619,-276.959,-161.764,-0.067753,2.243648,1.158828,-1.094246 +units=m +no_defs'
  function clearSearch() {
    searchRequest?.abort()
    results.hidden = true
    results.replaceChildren()
    marker?.remove()
    marker = undefined
    input.value = ''
  }
  get('search-clear').onclick = clearSearch
  get('reset-view').addEventListener('click',clearSearch)
  form.onsubmit = async event => {
    event.preventDefault()
    const query = input.value.trim()
    if (query.length < 2) return
    searchRequest?.abort()
    const controller = new AbortController()
    searchRequest = controller
    const timeout = setTimeout(()=>controller.abort(),12000)
    results.hidden = false
    results.textContent = '搜尋中…'
    try {
      const url = 'https://www.map.gov.hk/gs/api/v1.0.0/locationSearch?q=' + encodeURIComponent(query)
      const response = await request(url,controller.signal)
      const rows = await response.json()
      if (searchRequest!==controller || results.hidden) return
      results.replaceChildren()
      for (const row of rows.slice(0,12)) {
        if (!Number.isFinite(Number(row.x)) || !Number.isFinite(Number(row.y)) || !row.x || !row.y) continue
        const chinese = /[\u3400-\u9fff]/.test(query)
        const name = (chinese?row.nameZH:row.nameEN) || row.nameZH || row.nameEN || row.addressZH || row.addressEN
        const address = (chinese?row.addressZH:row.addressEN) || row.addressZH || row.addressEN
        if (!name) continue
        const button = make('button','')
        button.type = 'button'
        button.append(make('strong',name))
        if (address && address!==name) button.append(make('small',address))
        button.onclick = () => {
          const xy = proj4(grid,'EPSG:4326',[Number(row.x),Number(row.y)])
          marker?.remove()
          marker = new maplibregl.Marker({color:'#08787b'}).setLngLat(xy)
            .setPopup(new maplibregl.Popup({offset:24,closeButton:false,closeOnClick:true,className:'place-label'}).setText(name)).addTo(map)
          input.blur(); marker.togglePopup()
          results.hidden = true
          input.value = name
          input.blur()
          map.flyTo({center:xy,zoom:16,duration:800})
        }
        results.append(button)
      }
      if (!results.children.length) results.textContent = '搵唔到相符地點'
    } catch {
      if (searchRequest===controller && !results.hidden) results.textContent = '暫時未能搜尋，請稍後再試。'
    } finally {clearTimeout(timeout)}
  }

  const toggle = get('show-traffic')
  const panel = get('traffic-info')
  const content = get('traffic-body')
  const empty = {type:'FeatureCollection',features:[]}
  let timer, loading, messages = []
  map.addSource('traffic-news',{type:'geojson',data:empty})
  map.addLayer({id:'traffic-news',source:'traffic-news',type:'circle',paint:{
    'circle-radius':9,'circle-color':'#df9418','circle-stroke-width':2,'circle-stroke-color':'#fff'
  }})
  function card(item) {
    const section = document.createElement('article')
    section.append(make('h3',item.location || item.heading || '交通消息'))
    const sub = [item.heading,item.direction && '往 '+item.direction,item.time && item.time.replace('T',' ')+'（香港時間）'].filter(Boolean)
    if (sub.length) section.append(make('small',sub.join(' · ')))
    section.append(make('p',item.body))
    if (item.point) {
      const button = make('button','移到事故位置')
      button.onclick = ()=>map.flyTo({center:item.point,zoom:15,duration:750})
      section.append(button)
    }
    return section
  }
  function render(item) {
    panel.hidden = false
    content.replaceChildren()
    if (item) content.append(card(item))
    else if (messages.length) content.append(...messages.map(card))
    else content.textContent = '運輸署目前冇發布交通消息。'
  }
  map.on('click','traffic-news',event=>{
    const item = messages[Number(event.features[0].properties.index)]
    if (item) render(item)
  })
  get('traffic-close').onclick = ()=>{panel.hidden=true}
  get('traffic-open').onclick = ()=>{
    get('layers').open=false
    if (loading) {panel.hidden=false;return}
    render()
    refresh()
  }
  async function refresh() {
    if (loading || !toggle.checked) return
    const controller = new AbortController()
    loading = controller
    const timeout = setTimeout(()=>controller.abort(),12000)
    try {
      const response = await request('https://www.td.gov.hk/tc/special_news/trafficnews.xml',controller.signal)
      const xml = new DOMParser().parseFromString(await response.text(),'application/xml')
      if (xml.querySelector('parsererror') || xml.documentElement.localName!=='list') throw Error('Invalid traffic feed')
      if (loading!==controller || !toggle.checked) return
      messages = [...xml.querySelectorAll('message')].map(node=>{
        const field = key=>node.querySelector(key)?.textContent.trim() || ''
        const lat=Number(field('LATITUDE')), lng=Number(field('LONGITUDE'))
        const point=lat>=22.06 && lat<=22.65 && lng>=113.65 && lng<=114.65 ? [lng,lat] : null
        return {point,location:field('LOCATION_CN'),direction:field('DIRECTION_CN'),
          heading:field('INCIDENT_DETAIL_CN') || field('INCIDENT_HEADING_CN'),
          time:field('ANNOUNCEMENT_DATE'),body:field('CONTENT_CN')}
      })
      map.getSource('traffic-news').setData({type:'FeatureCollection',features:messages.flatMap((item,index)=>
        item.point?[{type:'Feature',properties:{index},geometry:{type:'Point',coordinates:item.point}}]:[])})
      get('traffic-open').textContent = '查看交通消息（'+messages.length+'）'
      if (!panel.hidden) render()
    } catch {
      if (loading!==controller || !toggle.checked) return
      content.textContent = '暫時未能讀取運輸署交通消息，請稍後再試。'
    } finally {
      clearTimeout(timeout)
      if (loading===controller) loading=undefined
    }
  }
  toggle.onchange = ()=>{
    get('traffic-open').hidden=!toggle.checked
    if (toggle.checked) {
      panel.hidden=false
      get('layers').open=false
      content.textContent='載入運輸署交通消息…'
      refresh()
      timer=setInterval(refresh,120000)
    } else {
      clearInterval(timer)
      loading?.abort()
      loading=undefined
      panel.hidden=true
      messages=[]
      map.getSource('traffic-news').setData(empty)
    }
  }
}

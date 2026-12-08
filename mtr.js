function initMtr(map) {
  const stations = [{"id":"AWE","name":"博覽館","en":"AsiaWorld-Expo","lines":["AEL"],"xy":[113.942221,22.321988]},{"id":"AIR","name":"機場","en":"Airport","lines":["AEL"],"xy":[113.936584,22.315897]},{"id":"TSY","name":"青衣","en":"Tsing Yi","lines":["AEL","TCL"],"xy":[114.106753,22.358497]},{"id":"KOW","name":"九龍","en":"Kowloon","lines":["AEL","TCL"],"xy":[114.1616,22.304925]},{"id":"HOK","name":"香港","en":"Hong Kong","lines":["AEL","TCL"],"xy":[114.158375,22.285027]},{"id":"SUN","name":"欣澳","en":"Sunny Bay","lines":["DRL","TCL"],"xy":[114.028915,22.331984]},{"id":"DIS","name":"迪士尼","en":"Disneyland Resort","lines":["DRL"],"xy":[114.045142,22.315538]},{"id":"LOW","name":"羅湖","en":"Lo Wu","lines":["EAL"],"xy":[114.113339,22.528177]},{"id":"SHS","name":"上水","en":"Sheung Shui","lines":["EAL"],"xy":[114.128033,22.501162]},{"id":"FAN","name":"粉嶺","en":"Fanling","lines":["EAL"],"xy":[114.138681,22.492107]},{"id":"TWO","name":"太和","en":"Tai Wo","lines":["EAL"],"xy":[114.161218,22.450979]},{"id":"TAP","name":"大埔墟","en":"Tai Po Market","lines":["EAL"],"xy":[114.170635,22.444651]},{"id":"UNI","name":"大學","en":"University","lines":["EAL"],"xy":[114.210103,22.413569]},{"id":"FOT","name":"火炭","en":"Fo Tan","lines":["EAL"],"xy":[114.198276,22.395392]},{"id":"SHT","name":"沙田","en":"Sha Tin","lines":["EAL"],"xy":[114.187636,22.382846]},{"id":"TAW","name":"大圍","en":"Tai Wai","lines":["EAL","TML"],"xy":[114.178646,22.372956]},{"id":"KOT","name":"九龍塘","en":"Kowloon Tong","lines":["EAL","KTL"],"xy":[114.175859,22.337002]},{"id":"MKK","name":"旺角東","en":"Mong Kok East","lines":["EAL"],"xy":[114.17255,22.322089]},{"id":"HUH","name":"紅磡","en":"Hung Hom","lines":["EAL","TML"],"xy":[114.182248,22.302901]},{"id":"EXC","name":"會展","en":"Exhibition Centre","lines":["EAL"],"xy":[114.17569,22.281613]},{"id":"ADM","name":"金鐘","en":"Admiralty","lines":["EAL","ISL","TWL","SIL"],"xy":[114.165694,22.278834]},{"id":"LMC","name":"落馬洲","en":"Lok Ma Chau","lines":["EAL"],"xy":[114.065675,22.514469]},{"id":"CHW","name":"柴灣","en":"Chai Wan","lines":["ISL"],"xy":[114.237044,22.264453]},{"id":"HFC","name":"杏花邨","en":"Heng Fa Chuen","lines":["ISL"],"xy":[114.23972,22.276673]},{"id":"SKW","name":"筲箕灣","en":"Shau Kei Wan","lines":["ISL"],"xy":[114.228891,22.279067]},{"id":"SWH","name":"西灣河","en":"Sai Wan Ho","lines":["ISL"],"xy":[114.222289,22.28163]},{"id":"TAK","name":"太古","en":"Tai Koo","lines":["ISL"],"xy":[114.216322,22.284637]},{"id":"QUB","name":"鰂魚涌","en":"Quarry Bay","lines":["ISL","TKL"],"xy":[114.208992,22.288165]},{"id":"NOP","name":"北角","en":"North Point","lines":["ISL","TKL"],"xy":[114.200753,22.290909]},{"id":"FOH","name":"炮台山","en":"Fortress Hill","lines":["ISL"],"xy":[114.193315,22.287563]},{"id":"TIH","name":"天后","en":"Tin Hau","lines":["ISL"],"xy":[114.191917,22.282277]},{"id":"CAB","name":"銅鑼灣","en":"Causeway Bay","lines":["ISL"],"xy":[114.184011,22.280085]},{"id":"WAC","name":"灣仔","en":"Wan Chai","lines":["ISL"],"xy":[114.17286,22.277584]},{"id":"CEN","name":"中環","en":"Central","lines":["ISL","TWL"],"xy":[114.158604,22.281687]},{"id":"SHW","name":"上環","en":"Sheung Wan","lines":["ISL"],"xy":[114.152156,22.286531]},{"id":"SYP","name":"西營盤","en":"Sai Ying Pun","lines":["ISL"],"xy":[114.142642,22.285435]},{"id":"HKU","name":"香港大學","en":"HKU","lines":["ISL"],"xy":[114.135507,22.283976]},{"id":"KET","name":"堅尼地城","en":"Kennedy Town","lines":["ISL"],"xy":[114.128381,22.281225]},{"id":"TIK","name":"調景嶺","en":"Tiu Keng Leng","lines":["KTL","TKL"],"xy":[114.25237,22.304075]},{"id":"YAT","name":"油塘","en":"Yau Tong","lines":["KTL","TKL"],"xy":[114.237159,22.297788]},{"id":"LAT","name":"藍田","en":"Lam Tin","lines":["KTL"],"xy":[114.232957,22.306715]},{"id":"KWT","name":"觀塘","en":"Kwun Tong","lines":["KTL"],"xy":[114.226417,22.312221]},{"id":"NTK","name":"牛頭角","en":"Ngau Tau Kok","lines":["KTL"],"xy":[114.219172,22.315375]},{"id":"KOB","name":"九龍灣","en":"Kowloon Bay","lines":["KTL"],"xy":[114.214086,22.323468]},{"id":"CHH","name":"彩虹","en":"Choi Hung","lines":["KTL"],"xy":[114.209202,22.334831]},{"id":"DIH","name":"鑽石山","en":"Diamond Hill","lines":["KTL","TML"],"xy":[114.201439,22.339757]},{"id":"WTS","name":"黃大仙","en":"Wong Tai Sin","lines":["KTL"],"xy":[114.194155,22.341702]},{"id":"LOF","name":"樂富","en":"Lok Fu","lines":["KTL"],"xy":[114.187233,22.338023]},{"id":"SKM","name":"石硤尾","en":"Shek Kip Mei","lines":["KTL"],"xy":[114.168858,22.332011]},{"id":"PRE","name":"太子","en":"Prince Edward","lines":["KTL","TWL"],"xy":[114.168302,22.324455]},{"id":"MOK","name":"旺角","en":"Mong Kok","lines":["KTL","TWL"],"xy":[114.169381,22.319251]},{"id":"YMT","name":"油麻地","en":"Yau Ma Tei","lines":["KTL","TWL"],"xy":[114.170656,22.31307]},{"id":"HOM","name":"何文田","en":"Ho Man Tin","lines":["KTL","TML"],"xy":[114.182673,22.309414]},{"id":"WHA","name":"黃埔","en":"Whampoa","lines":["KTL"],"xy":[114.189646,22.304901]},{"id":"WKS","name":"烏溪沙","en":"Wu Kai Sha","lines":["TML"],"xy":[114.24387,22.42915]},{"id":"MOS","name":"馬鞍山","en":"Ma On Shan","lines":["TML"],"xy":[114.231788,22.424848]},{"id":"HEO","name":"恆安","en":"Heng On","lines":["TML"],"xy":[114.225734,22.41746]},{"id":"TSH","name":"大水坑","en":"Tai Shui Hang","lines":["TML"],"xy":[114.222775,22.408485]},{"id":"SHM","name":"石門","en":"Shek Mun","lines":["TML"],"xy":[114.208488,22.387832]},{"id":"CIO","name":"第一城","en":"City One","lines":["TML"],"xy":[114.20373,22.383061]},{"id":"STW","name":"沙田圍","en":"Sha Tin Wai","lines":["TML"],"xy":[114.195342,22.378026]},{"id":"CKT","name":"車公廟","en":"Che Kung Temple","lines":["TML"],"xy":[114.186096,22.374759]},{"id":"HIK","name":"顯徑","en":"Hin Keng","lines":["TML"],"xy":[114.170746,22.363814]},{"id":"KAT","name":"啟德","en":"Kai Tak","lines":["TML"],"xy":[114.199278,22.330253]},{"id":"SUW","name":"宋皇臺","en":"Sung Wong Toi","lines":["TML"],"xy":[114.191398,22.325954]},{"id":"TKW","name":"土瓜灣","en":"To Kwa Wan","lines":["TML"],"xy":[114.187649,22.316975]},{"id":"ETS","name":"尖東","en":"East Tsim Sha Tsui","lines":["TML"],"xy":[114.175072,22.295561]},{"id":"AUS","name":"柯士甸","en":"Austin","lines":["TML"],"xy":[114.166601,22.304236]},{"id":"NAC","name":"南昌","en":"Nam Cheong","lines":["TML","TCL"],"xy":[114.153583,22.326355]},{"id":"MEF","name":"美孚","en":"Mei Foo","lines":["TML","TWL"],"xy":[114.137868,22.338409]},{"id":"TWW","name":"荃灣西","en":"Tsuen Wan West","lines":["TML"],"xy":[114.110045,22.368198]},{"id":"KSR","name":"錦上路","en":"Kam Sheung Road","lines":["TML"],"xy":[114.063425,22.434793]},{"id":"YUL","name":"元朗","en":"Yuen Long","lines":["TML"],"xy":[114.03464,22.445652]},{"id":"LOP","name":"朗屏","en":"Long Ping","lines":["TML"],"xy":[114.025434,22.447673]},{"id":"TIS","name":"天水圍","en":"Tin Shui Wai","lines":["TML"],"xy":[114.006044,22.4494]},{"id":"SIH","name":"兆康","en":"Siu Hong","lines":["TML"],"xy":[113.978271,22.41201]},{"id":"TUM","name":"屯門","en":"Tuen Mun","lines":["TML"],"xy":[113.973107,22.393822]},{"id":"TUC","name":"東涌","en":"Tung Chung","lines":["TCL"],"xy":[113.941374,22.289245]},{"id":"LAK","name":"茘景","en":"Lai King","lines":["TCL","TWL"],"xy":[114.126102,22.348382]},{"id":"OLY","name":"奧運","en":"Olympic","lines":["TCL"],"xy":[114.160282,22.317672]},{"id":"POA","name":"寶琳","en":"Po Lam","lines":["TKL"],"xy":[114.257967,22.322537]},{"id":"HAH","name":"坑口","en":"Hang Hau","lines":["TKL"],"xy":[114.264678,22.314587]},{"id":"TKO","name":"將軍澳","en":"Tseung Kwan O","lines":["TKL"],"xy":[114.259971,22.307379]},{"id":"LHP","name":"康城","en":"LOHAS Park","lines":["TKL"],"xy":[114.268752,22.295559]},{"id":"TSW","name":"荃灣","en":"Tsuen Wan","lines":["TWL"],"xy":[114.117642,22.373738]},{"id":"TWH","name":"大窩口","en":"Tai Wo Hau","lines":["TWL"],"xy":[114.125118,22.370748]},{"id":"KWH","name":"葵興","en":"Kwai Hing","lines":["TWL"],"xy":[114.131189,22.363026]},{"id":"KWF","name":"葵芳","en":"Kwai Fong","lines":["TWL"],"xy":[114.127791,22.356821]},{"id":"LCK","name":"茘枝角","en":"Lai Chi Kok","lines":["TWL"],"xy":[114.148414,22.337396]},{"id":"CSW","name":"長沙灣","en":"Cheung Sha Wan","lines":["TWL"],"xy":[114.15616,22.335507]},{"id":"SSP","name":"深水埗","en":"Sham Shui Po","lines":["TWL"],"xy":[114.162423,22.330595]},{"id":"JOR","name":"佐敦","en":"Jordan","lines":["TWL"],"xy":[114.171699,22.3051]},{"id":"TST","name":"尖沙咀","en":"Tsim Sha Tsui","lines":["TWL"],"xy":[114.172224,22.297181]},{"id":"OCP","name":"海洋公園","en":"Ocean Park","lines":["SIL"],"xy":[114.174207,22.248185]},{"id":"WCH","name":"黃竹坑","en":"Wong Chuk Hang","lines":["SIL"],"xy":[114.167512,22.247864]},{"id":"LET","name":"利東","en":"Lei Tung","lines":["SIL"],"xy":[114.156061,22.241913]},{"id":"SOH","name":"海怡半島","en":"South Horizons","lines":["SIL"],"xy":[114.149141,22.24238]}]
  const lines = {"AEL":"機場快綫","DRL":"迪士尼綫","EAL":"東鐵綫","ISL":"港島綫","KTL":"觀塘綫","SIL":"南港島綫","TCL":"東涌綫","TKL":"將軍澳綫","TML":"屯馬綫","TWL":"荃灣綫"}
  const toggle = document.querySelector('#mtr-toggle')
  const picker = document.querySelector('#mtr-picker')
  const panel = document.querySelector('#mtr-arrivals')
  const title = panel.querySelector('h2')
  const results = panel.querySelector('.results')
  let timer, controller
  picker.add(new Option('選擇港鐵車站', ''))
  for (const station of [...stations].sort((a,b)=>a.name.localeCompare(b.name,'zh-HK'))) {
    picker.add(new Option(station.name+'站',station.id))
  }
  function close() {
    controller?.abort()
    clearInterval(timer)
    panel.hidden = true
    map.fire("hkmap:point-cleared",{panel})
  }
  panel.querySelector('button').onclick = close
  map.on('hkmap:show-light-rail',close)
  function openStation(id, fly) {
    const station = stations.find(s=>s.id===id)
    if (!station) return
    close()
    map.fire('hkmap:show-mtr')
    document.querySelector('#layers').open = false
    panel.hidden = false
    map.fire("hkmap:point-selected",{panel,point:station.xy,name:station.name+"站"})
    picker.value = id
    title.textContent = station.name+'站'
    results.textContent = '正在讀取港鐵班次…'
    if (fly) map.flyTo({center:station.xy,zoom:15,pitch:35,bearing:0})
    async function update() {
      controller?.abort()
      const active = new AbortController()
      controller = active
      const timeout = setTimeout(()=>active.abort(),12000)
      const groups = await Promise.all(station.lines.map(async line=>{
        const key = line+'-'+id
        const group = document.createElement('section')
        const heading = document.createElement('h3')
        heading.textContent = lines[line]
        group.append(heading)
        const list = document.createElement('ul')
        group.append(list)
        function row(label,time) {
          const li = document.createElement('li')
          const name = document.createElement('span')
          const value = document.createElement('strong')
          name.textContent = label
          value.textContent = time
          li.append(name,value)
          list.append(li)
        }
        try {
          const response = await fetch('https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line='+line+'&sta='+id,{signal:active.signal,cache:'no-store'})
          if (!response.ok) throw Error('Unavailable')
          const payload = await response.json()
          const info = payload.data?.[key]
          const trains = [...(info?.UP || []), ...(info?.DOWN || [])]
          if (Number(payload.status)!==1 || !trains.length) row('暫無到站資料','')
          else for (const train of trains) {
            const destination = stations.find(s=>s.id===train.dest)?.name || train.dest || '—'
            const platform = train.plat ? train.plat+' 號月台 · ' : ''
            const minutes = /^[0-9]+$/.test(String(train.ttnt)) ? Number(train.ttnt) : null
            row(platform+'往 '+destination+(train.route==='RAC'?'（經馬場）':''),minutes===null?'—':minutes===0?'即將抵達':minutes+' 分鐘')
          }
        } catch {row('暫時讀取唔到班次','')}
        return group
      }))
      clearTimeout(timeout)
      if (controller===active && !panel.hidden) results.replaceChildren(...groups)
    }
    update()
    timer = setInterval(update,30000)
  }
  picker.onchange = ()=>openStation(picker.value,true)
  toggle.onchange = ()=>{
    picker.hidden = !toggle.checked
    if (!toggle.checked) close()
    if (map.getLayer('mtr-stations')) {
      for(const id of ['mtr-stations','mtr-stations-logo']) if(map.getLayer(id)) map.setLayoutProperty(id,'visibility',toggle.checked?'visible':'none')
      return
    }
    if (!toggle.checked) return
    map.addSource('mtr-stations',{type:'geojson',data:{type:'FeatureCollection',features:stations.map(s=>({
      type:'Feature',properties:{id:s.id},geometry:{type:'Point',coordinates:s.xy}
    }))}})
    map.addLayer({id:'mtr-stations',source:'mtr-stations',type:'circle',paint:{
      'circle-radius':['interpolate',['linear'],['zoom'],8,4,15,9],
      'circle-color':'#c5283f','circle-stroke-color':'white','circle-stroke-width':2}})
    addRailStationLogo(map,'mtr-stations','mtr-stations')
    map.on('click','mtr-stations',e=>openStation(e.features[0].properties.id,false))
    map.on('mouseenter','mtr-stations',()=>map.getCanvas().style.cursor='pointer')
    map.on('mouseleave','mtr-stations',()=>map.getCanvas().style.cursor='')
  }
}

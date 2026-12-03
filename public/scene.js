let scene; // 保存 Three.js 場景
let camera; // 保存透視攝影機
let renderer; // 保存 WebGL 渲染器
let cameraTarget; // 保存攝影機平滑追蹤目標
let cameraFollowTarget; // 重複使用的攝影機追蹤向量
let viewSize = 30; // 保存滑鼠滾輪控制的攝影機距離（一進入就拉近一點）
let cameraYaw = Math.atan2(0.72, 0.68); // 保存攝影機水平旋轉角度
let cameraElevation = 38 * Math.PI / 180; // 保存攝影機初始俯視角度
let isCameraDragging = false; // 記錄左鍵是否正在拖曳攝影機
let lastPointerX = 0; // 保存上一次滑鼠水平位置
let lastPointerY = 0; // 保存上一次滑鼠垂直位置
let cameraDragStartX = 0; // 保存左鍵拖曳起始水平位置
let cameraDragStartY = 0; // 保存左鍵拖曳起始垂直位置
let cameraDragMoved = false; // 記錄左鍵移動是否已構成攝影機拖曳
let animatedPeople = []; // 保存需要逐格更新的行人與腳踏車
let walkableSurfaces = []; // 保存玩家可以點擊移動的平台與橋面
let movementObstacles = []; // 保存玩家移動時需避開的場景障礙
let walkableRaycaster; // 保存玩家地面支撐檢查射線
let playerCharacter; // 保存玩家角色群組
let playerAvatar; // 保存可替換外觀的人物模型
let playerNameTag; // 保存玩家暱稱標籤
let playerNameCanvas; // 保存玩家暱稱繪圖畫布
let playerNameTexture; // 保存玩家暱稱材質貼圖
let playerDestination = null; // 保存玩家目前移動目的地
let playerPhase = 0; // 保存玩家四肢動畫相位
let playerStatus; // 保存玩家移動狀態文字
let stampProgressElement; // 保存左上角集章進度文字
let stampCompleteMessage; // 保存全部集章完成提示
const SERVER_URL = "https://cfchen58.synology.me:3443"; // 老師的全班共用伺服器
let remotePlayers = new Map(); // 保存同房間的其他玩家角色
let remoteAppearance = new Map(); // 保存其他玩家的造型設定
const MAP_VERSION = "floating-park-v4"; // 地圖版本：平台位置改過時要換新編號，不同版本的玩家座標對不上，就不顯示
let knownRemoteIds = new Set(); // 已經見過的其他玩家
let appearanceResendTimer = null; // 重新傳送造型的計時器
let mpNameTimer = null; // 節流暱稱更新
let mpInitialized = false; // mp.js 是否已完成連線初始化
let quizPanel; // 保存英語單字選擇題面板
let quizQuestionElement; // 保存目前題目文字
let quizOptionsElement; // 保存四個答案選項
let quizFeedbackElement; // 保存作答結果提示
let activeQuizMarker = null; // 保存目前等待回答的集章點
let stampSites = []; // 保存五個集章地點與狀態
let selectedStampId = null; // 保存目前選取的集章地點編號
let playerSettings = { nickname: "玩家", gender: "female", age: "child", hairStyle: "ponytail", hairColor: 0x3a2a22, shirtColor: 0x7cc6ff, skirt: true, pantsColor: 0xf7a8c4, hat: "none", pet: "none", backpack: false, glasses: false }; // 保存玩家可調整的角色設定（預設是綁馬尾的小女生）
let quizBadgeElement; // 保存題目上方的紅色題號標籤
let quizContinueButton; // 保存作答後的「繼續」按鈕
let quizLaterButton; // 保存作答前的「稍後再答」按鈕
let quizOptionButtons = []; // 保存四個答案按鈕
const vocabularyWords = [ // 國中常見 1200 字級英語單字、中文意思、詞性與例句
  { english: "apple", chinese: "蘋果", pos: "n.", example: "I eat an apple every morning.", exampleZh: "我每天早上吃一顆蘋果。" },
  { english: "arrive", chinese: "到達", pos: "v.", example: "We arrive at school at seven thirty.", exampleZh: "我們七點半到達學校。" },
  { english: "borrow", chinese: "借入", pos: "v.", example: "Can I borrow your pen?", exampleZh: "我可以跟你借筆嗎？" },
  { english: "careful", chinese: "小心的", pos: "adj.", example: "Be careful when you cross the street.", exampleZh: "過馬路時要小心。" },
  { english: "choose", chinese: "選擇", pos: "v.", example: "You can choose one gift.", exampleZh: "你可以選一個禮物。" },
  { english: "delicious", chinese: "美味的", pos: "adj.", example: "This cake is delicious.", exampleZh: "這個蛋糕很美味。" },
  { english: "different", chinese: "不同的", pos: "adj.", example: "My sister and I like different colors.", exampleZh: "我和妹妹喜歡不同的顏色。" },
  { english: "enough", chinese: "足夠的", pos: "adj.", example: "We have enough time to finish it.", exampleZh: "我們有足夠的時間完成它。" },
  { english: "famous", chinese: "有名的", pos: "adj.", example: "Taipei 101 is a famous building.", exampleZh: "台北 101 是一棟有名的建築。" },
  { english: "future", chinese: "未來", pos: "n.", example: "I want to be a teacher in the future.", exampleZh: "我未來想當老師。" },
  { english: "healthy", chinese: "健康的", pos: "adj.", example: "Vegetables keep us healthy.", exampleZh: "蔬菜讓我們保持健康。" },
  { english: "invite", chinese: "邀請", pos: "v.", example: "I will invite my friends to my party.", exampleZh: "我會邀請朋友來我的派對。" },
  { english: "journey", chinese: "旅程", pos: "n.", example: "The journey to Tainan took three hours.", exampleZh: "去台南的旅程花了三小時。" },
  { english: "library", chinese: "圖書館", pos: "n.", example: "I read books in the library.", exampleZh: "我在圖書館看書。" },
  { english: "message", chinese: "訊息", pos: "n.", example: "She sent me a message last night.", exampleZh: "她昨晚傳了一則訊息給我。" },
  { english: "practice", chinese: "練習", pos: "v.", example: "I practice the piano every day.", exampleZh: "我每天練習彈鋼琴。" },
  { english: "remember", chinese: "記得", pos: "v.", example: "Do you remember my name?", exampleZh: "你記得我的名字嗎？" },
  { english: "season", chinese: "季節", pos: "n.", example: "Spring is my favorite season.", exampleZh: "春天是我最喜歡的季節。" },
  { english: "vacation", chinese: "假期", pos: "n.", example: "We went to the beach on summer vacation.", exampleZh: "我們暑假去了海邊。" },
  { english: "weather", chinese: "天氣", pos: "n.", example: "The weather is sunny today.", exampleZh: "今天天氣晴朗。" },
  { english: "wonder", chinese: "想知道", pos: "v.", example: "I wonder where my cat is.", exampleZh: "我想知道我的貓在哪裡。" },
  { english: "yesterday", chinese: "昨天", pos: "adv.", example: "It rained yesterday.", exampleZh: "昨天下雨了。" },
  { english: "believe", chinese: "相信", pos: "v.", example: "I believe you can do it.", exampleZh: "我相信你做得到。" },
  { english: "between", chinese: "在……之間", pos: "prep.", example: "The park is between the school and the library.", exampleZh: "公園在學校和圖書館之間。" }
];

function initializeThreeScene() { // 建立完整的 3D 公園場景
  if (typeof THREE === "undefined") { // 確認 Three.js 已載入
    throw new Error("Three.js 尚未載入，請檢查網路連線與 script 載入順序。"); // 明確指出載入錯誤
  } // 結束載入檢查
  scene = new THREE.Scene(); // 建立新的場景容器
  scene.background = new THREE.Color(0xb7e5ed); // 設定淡藍色天空背景
  cameraTarget = new THREE.Vector3(0, 0, 0); // 初始化攝影機追蹤目標
  cameraFollowTarget = new THREE.Vector3(); // 建立可重複使用的追蹤向量
  walkableRaycaster = new THREE.Raycaster(); // 建立地面支撐檢查射線
  camera = new THREE.PerspectiveCamera(window.innerWidth / window.innerHeight < 0.75 ? 72 : 42, window.innerWidth / window.innerHeight, 0.1, 180); // 建立並依螢幕比例調整透視攝影機
  updateCameraPosition(); // 依初始俯視角度設定攝影機位置
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); // 建立抗鋸齒 WebGL 渲染器
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); // 限制像素比例以平衡畫質與效能
  renderer.setSize(window.innerWidth, window.innerHeight); // 設定渲染器尺寸
  renderer.shadowMap.enabled = true; // 啟用柔和陰影
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 使用柔和陰影濾鏡
  renderer.outputEncoding = THREE.sRGBEncoding; // 使用 sRGB 色彩輸出
  renderer.domElement.id = "three-scene"; // 設定渲染畫布識別名稱
  renderer.domElement.style.cursor = "grab"; // 顯示可拖曳攝影機的游標
  document.body.appendChild(renderer.domElement); // 將 3D 畫布加入網頁
  renderer.domElement.addEventListener("pointerdown", handleCameraPointerDown); // 啟用左鍵按下攝影機控制
  renderer.domElement.addEventListener("pointermove", handleCameraPointerMove); // 啟用滑鼠拖曳旋轉攝影機
  renderer.domElement.addEventListener("pointerup", handleCameraPointerUp); // 停止左鍵拖曳攝影機
  renderer.domElement.addEventListener("pointercancel", handleCameraPointerUp); // 在指標操作取消時停止拖曳
  addLighting(); // 加入環境光與方向光
  addWater(); // 建立淡藍色水面
  const platforms = [ // 定義三座平台的位置與色彩主題
    { x: -12.74, z: 4.03, color: 0x8d6b4a, theme: "forest" }, // 設定三角形左側平台：森林草地
    { x: 9.49, z: 8.97, color: 0xe8cda5, theme: "garden" }, // 設定三角形頂端平台：花園廣場
    { x: 3.25, z: -13, color: 0xc99a62, theme: "seaside" } // 設定三角形右側平台：海濱觀景台
  ]; // 結束平台資料
  platforms.forEach((platform, index) => { // 依序建立三座平台
    addPlatform(platform, index); // 建立平台主體與斜紋側面
    addThemeGround(platform); // 依主題鋪上草地、地磚或木頭甲板
    addParkObjects(platform, index); // 在平台上配置樹木、長椅與路燈
    addThemeDecor(platform); // 依主題加入裝飾與會動的動物
    addBenchSitters(platform, index); // 在長椅上放坐著休息的人
  }); // 結束平台建立迴圈
  addBridge(platforms[0], platforms[1]); // 連接左後方與中央平台
  addBridge(platforms[1], platforms[2]); // 連接中央與右前方平台
  addBridge(platforms[2], platforms[0]); // 連接右前方與左後方平台以形成三角環
  addPedestrians(platforms); // 加入步行與騎腳踏車的路人
  createStampSites(platforms); // 在三座平台上建立五個集章點
  createPlayerCharacter(platforms[1]); // 在中央平台建立玩家角色
  initializeMultiplayer(); // 連接全班共用伺服器並同步玩家
  buildPlayerSettingsPanel(); // 建立玩家暱稱與角色外觀設定面板
  window.addEventListener("wheel", handleWheel, { passive: false }); // 啟用滾輪縮放
  scene.updateMatrixWorld(true); // 確保第一次 p5 更新即可正確射中平台與橋面
} // 結束場景初始化

function addLighting() { // 設定場景柔和照明
  const ambient = new THREE.HemisphereLight(0xffffff, 0x7ca9af, 0.45); // 建立柔和的天空與地面環境光
  scene.add(ambient); // 將環境光加入場景
  const sunlight = new THREE.DirectionalLight(0xfff4dc, 0.55); // 建立暖色柔和方向光
  sunlight.position.set(-14, 24, 12); // 設定陽光由左上方照射
  sunlight.castShadow = true; // 啟用方向光投影
  sunlight.shadow.mapSize.set(2048, 2048); // 提高陰影貼圖解析度
  sunlight.shadow.camera.left = -35; // 設定陰影攝影機左界
  sunlight.shadow.camera.right = 35; // 設定陰影攝影機右界
  sunlight.shadow.camera.top = 35; // 設定陰影攝影機上界
  sunlight.shadow.camera.bottom = -35; // 設定陰影攝影機下界
  sunlight.shadow.bias = -0.0004; // 減少陰影表面瑕疵
  sunlight.shadow.radius = 5; // 增加陰影柔和程度
  scene.add(sunlight); // 將方向光加入場景
} // 結束照明設定

function addWater() { // 建立廣闊的淡藍色水面
  const waterGeometry = new THREE.PlaneGeometry(180, 180, 1, 1); // 建立大型平面幾何
  const waterMaterial = new THREE.MeshStandardMaterial({ color: 0x66c6d9, roughness: 0.48, metalness: 0.04 }); // 設定水面材質
  const water = new THREE.Mesh(waterGeometry, waterMaterial); // 建立水面網格
  water.rotation.x = -Math.PI / 2; // 將平面轉為水平
  water.position.y = -1.35; // 將水面置於平台下方
  water.receiveShadow = true; // 讓水面接收柔和陰影
  scene.add(water); // 將水面加入場景
} // 結束水面建立

function addPlatform(platform, index) { // 建立方形浮台與警示斜紋
  const size = 10; // 設定浮台邊長
  const topY = 0.35; // 設定平台頂面高度
  const baseGeometry = new THREE.BoxGeometry(size, 0.8, size); // 建立厚實方形平台
  const baseMaterial = new THREE.MeshStandardMaterial({ color: platform.color, roughness: 0.8 }); // 設定平台本體材質
  const base = new THREE.Mesh(baseGeometry, baseMaterial); // 建立平台本體網格
  base.position.set(platform.x, -0.05, platform.z); // 將平台放在指定位置
  base.castShadow = true; // 讓平台投射陰影
  base.receiveShadow = true; // 讓平台接收陰影
  scene.add(base); // 將平台加入場景
  walkableSurfaces.push(base); // 設定平台頂面為玩家可點擊移動區域
  addStripedEdges(platform, size, topY, index); // 在平台四側加入黃黑斜紋
  platform.topY = topY; // 保存平台頂面高度供其他物件使用
} // 結束平台建立

function addStripedEdges(platform, size, topY, index) { // 在平台側面繪製斜向警示條紋
  const stripeWidth = 0.72; // 設定警示條紋寬度
  const stripeHeight = 0.72; // 設定警示條紋高度
  const half = size / 2; // 計算平台半徑
  const count = Math.ceil(half / stripeWidth); // 計算每側由中心至邊緣的條紋數量
  const yellowMaterial = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.72, side: THREE.DoubleSide }); // 建立黃色條紋材質
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x242a2c, roughness: 0.85, side: THREE.DoubleSide }); // 建立深色條紋材質
  for (let side = 0; side < 4; side += 1) { // 逐一處理平台四個側面
    for (let stripe = -count; stripe <= count; stripe += 1) { // 沿側面排列斜紋
      const center = stripe * stripeWidth; // 計算斜紋中心位置
      const material = (stripe + index) % 2 === 0 ? yellowMaterial : darkMaterial; // 交錯選用黃黑材質
      const geometry = createSideStripeGeometry(side, center, half, topY, stripeWidth, stripeHeight); // 建立單一斜紋幾何
      const mark = new THREE.Mesh(geometry, material); // 建立斜紋網格
      mark.position.set(platform.x, 0, platform.z); // 將斜紋定位於平台
      mark.castShadow = false; // 避免斜紋造成多餘陰影
      scene.add(mark); // 將斜紋加入場景
    } // 結束單側條紋迴圈
  } // 結束四側斜紋迴圈
} // 結束平台斜紋建立

function createSideStripeGeometry(side, center, half, topY, width, height) { // 依側面方向建立斜四邊形
  const lower = -0.43; // 設定斜紋底部高度
  const upper = lower + height; // 設定斜紋頂部高度
  const lean = 0.43; // 設定斜紋水平傾斜量
  const a = Math.max(-half, center - width / 2); // 限制斜紋左下端位置
  const b = Math.min(half, center + width / 2); // 限制斜紋右上端位置
  const points = [new THREE.Vector3(a, lower, 0), new THREE.Vector3(b, lower, 0), new THREE.Vector3(Math.min(half, b - lean), upper, 0), new THREE.Vector3(Math.max(-half, a - lean), upper, 0)]; // 建立斜四邊形頂點
  const positions = []; // 準備三角形頂點資料
  const localPoints = points.map((point) => { // 將頂點映射到平台側面
    if (side === 0) return new THREE.Vector3(point.x, point.y, half + 0.006); // 映射至前側
    if (side === 1) return new THREE.Vector3(point.x, point.y, -half - 0.006); // 映射至後側
    if (side === 2) return new THREE.Vector3(half + 0.006, point.y, point.x); // 映射至右側
    return new THREE.Vector3(-half - 0.006, point.y, point.x); // 映射至左側
  }); // 結束頂點映射
  const triangles = [0, 1, 2, 0, 2, 3]; // 將四邊形拆成兩個三角形
  triangles.forEach((pointIndex) => { // 依序寫入三角形頂點座標
    positions.push(localPoints[pointIndex].x, localPoints[pointIndex].y + topY - 0.35, localPoints[pointIndex].z); // 加入頂點座標
  }); // 結束頂點寫入
  const geometry = new THREE.BufferGeometry(); // 建立緩衝幾何
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3)); // 設定頂點位置屬性
  geometry.computeVertexNormals(); // 計算表面法線
  return geometry; // 傳回斜紋幾何
} // 結束斜紋幾何建立

function addBridge(start, end) { // 建立兩平台間帶黃色欄杆的橋（斜接的橋兩側也會確實接到平台，不留水縫）
  const dx = end.x - start.x; // 計算平台中心的水平距離
  const dz = end.z - start.z; // 計算平台中心的深度距離
  const angle = Math.atan2(dz, dx); // 計算橋梁朝向角度
  const ux = Math.cos(angle); // 橋梁前進方向 X
  const uz = Math.sin(angle); // 橋梁前進方向 Z
  const centerX = (start.x + end.x) / 2; // 橋梁中心 X
  const centerZ = (start.z + end.z) / 2; // 橋梁中心 Z
  const onPlatform = (platform, along, side) => Math.abs(centerX + ux * along - uz * side - platform.x) <= 5 && Math.abs(centerZ + uz * along + ux * side - platform.z) <= 5; // 判斷橋上某一點是否已經在平台上
  const entry = (platform, side, direction) => { let along = 0; while (!onPlatform(platform, along, side) && Math.abs(along) < 40) along += direction * 0.02; return along; }; // 沿著橋往外找到碰到平台邊緣的位置
  const deckStart = Math.min(entry(start, -1.5, -1), entry(start, 0, -1), entry(start, 1.5, -1)) - 0.3; // 橋面起點：左右兩側都要伸進出發平台
  const deckEnd = Math.max(entry(end, -1.5, 1), entry(end, 0, 1), entry(end, 1.5, 1)) + 0.3; // 橋面終點：左右兩側都要伸進目的平台
  const bridge = new THREE.Group(); // 建立橋梁群組
  bridge.position.set(centerX, 0.25, centerZ); // 設定橋梁中心位置
  bridge.rotation.y = -angle; // 讓橋梁沿兩平台方向旋轉
  const deck = new THREE.Mesh(new THREE.BoxGeometry(deckEnd - deckStart, 0.28, 3.0), new THREE.MeshStandardMaterial({ color: 0xe6bb79, roughness: 0.78 })); // 建立橋面
  deck.position.set((deckStart + deckEnd) / 2, -0.02, 0); // 將橋面放在兩個平台之間
  deck.castShadow = true; // 讓橋面投射陰影
  deck.receiveShadow = true; // 讓橋面接收陰影
  bridge.add(deck); // 將橋面加入群組
  walkableSurfaces.push(deck); // 設定橋面為玩家可點擊移動區域
  const railMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc37, roughness: 0.52 }); // 建立黃色欄杆材質
  const railSpans = []; // 保存兩側欄杆的起訖位置
  [-1, 1].forEach((side) => { // 在橋梁兩側建立護欄
    const railStart = entry(start, side * 1.38, -1) - 0.15; // 這一側欄杆從出發平台邊緣開始
    const railEnd = entry(end, side * 1.38, 1) + 0.15; // 這一側欄杆到目的平台邊緣結束
    const railLength = railEnd - railStart; // 欄杆長度
    railSpans.push({ side: side, start: railStart, end: railEnd }); // 保存欄杆位置
    const rail = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.14, 0.14), railMaterial); // 建立水平欄杆
    rail.position.set((railStart + railEnd) / 2, 0.95, side * 1.38); // 設定欄杆高度與側向位置
    rail.castShadow = true; // 讓欄杆投射陰影
    bridge.add(rail); // 將欄杆加入橋梁
    const postCount = Math.max(3, Math.floor(railLength / 1.8)); // 計算欄杆支柱數量
    for (let postIndex = 0; postIndex <= postCount; postIndex += 1) { // 沿欄杆排列支柱
      const x = railStart + (railLength * postIndex) / postCount; // 計算支柱位置
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), railMaterial); // 建立直立支柱
      post.position.set(x, 0.47, side * 1.38); // 設定支柱位置
      post.castShadow = true; // 讓支柱投射陰影
      bridge.add(post); // 將支柱加入橋梁
    } // 結束支柱建立
  }); // 結束兩側欄杆建立
  scene.add(bridge); // 將橋梁加入場景
  bridge.updateMatrixWorld(true); // 更新橋梁位置以計算欄杆的世界座標
  railSpans.forEach((span) => { // 登記左右兩側欄杆
    const a = new THREE.Vector3(span.start, 0, span.side * 1.38).applyMatrix4(bridge.matrixWorld); // 欄杆起點的世界座標
    const b = new THREE.Vector3(span.end, 0, span.side * 1.38).applyMatrix4(bridge.matrixWorld); // 欄杆終點的世界座標
    railSegments.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z }); // 保存欄杆線段供碰撞檢查
  }); // 結束欄杆登記
} // 結束橋梁建立

function addParkObjects(platform, index) { // 在平台上安排樹木、長椅與路燈
  const offsets = index === 1 ? [[-3.1, -3.1], [3.2, -3.1], [-3.3, 3.2], [3.3, 3.2]] : [[-3.0, -3.0], [3.0, -3.1], [-3.0, 3.0], [3.0, 3.0]]; // 設定四角樹木位置
  offsets.forEach((offset, treeIndex) => { // 逐一放置平台樹木
    if (platform.theme === "seaside") { addPalmTree(platform.x + offset[0], platform.topY, platform.z + offset[1]); return; } // 海濱平台改種椰子樹
    const palette = platform.theme === "forest" ? 0 : 1 + (treeIndex % 2); // 森林用綠色樹，花園用紫色與粉紅色樹
    addTree(platform.x + offset[0], platform.topY, platform.z + offset[1], palette); // 建立多面體樹木
  }); // 結束樹木放置
  addBench(platform.x - 0.35, platform.topY, platform.z, index % 2 === 0); // 在平台中央附近放置長椅
  addStreetLamp(platform.x + 1.9, platform.topY, platform.z + 1.7); // 在平台上放置路燈
} // 結束公園物件配置

function addTree(x, groundY, z, palette) { // 使用圓柱樹幹與五顆多面球建立低多邊形樹
  registerMovementObstacle(x, z, 0.72); // 將樹幹與樹冠底部加入玩家碰撞範圍
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x86552f, roughness: 0.9 }); // 建立樹幹材質
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.7, 7), trunkMaterial); // 建立低多邊形圓柱樹幹
  trunk.position.set(x, groundY + 0.85, z); // 將樹幹放在平台上
  trunk.castShadow = true; // 讓樹幹投射陰影
  scene.add(trunk); // 將樹幹加入場景
  const greens = [0x55a86b, 0x438e60, 0x72ba73, 0x39845c, 0x8bc978]; // 定義五種綠色樹冠
  const purples = [0x8f6ac6, 0x7653ad, 0xa184d7, 0x694b9b, 0xb08be0]; // 定義五種紫色樹冠
  const pinks = [0xe989aa, 0xd96e97, 0xf1a6bb, 0xc95e8a, 0xf5b4c6]; // 定義五種粉紅色樹冠
  const colors = palette === 1 ? purples : palette === 2 ? pinks : greens; // 依平台配置選用樹冠色系
  const crownPositions = [[0, 2.25, 0], [-0.62, 2.02, 0.1], [0.62, 2.03, -0.08], [-0.2, 2.85, -0.18], [0.38, 2.72, 0.2]]; // 設定五顆樹冠位置
  crownPositions.forEach((position, index) => { // 建立五顆不同大小的多面樹冠
    const radius = [0.82, 0.61, 0.64, 0.55, 0.58][index]; // 設定每顆樹冠半徑
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 0), new THREE.MeshStandardMaterial({ color: colors[index], roughness: 0.88, flatShading: true })); // 建立低多邊形球狀樹冠
    crown.position.set(x + position[0], groundY + position[1], z + position[2]); // 將樹冠放在樹幹上方
    crown.castShadow = true; // 讓樹冠投射陰影
    crown.receiveShadow = true; // 讓樹冠接收陰影
    scene.add(crown); // 將樹冠加入場景
  }); // 結束五顆樹冠建立
} // 結束樹木建立

function addBench(x, groundY, z, rotated) { // 使用方塊組合公園長椅
  registerMovementObstacle(x, z, 1.15); // 避免玩家穿過長椅
  const group = new THREE.Group(); // 建立長椅零件群組
  group.position.set(x, groundY, z); // 設定長椅位置
  group.rotation.y = rotated ? Math.PI / 2 : 0; // 交錯安排長椅朝向
  const wood = new THREE.MeshStandardMaterial({ color: 0xb87943, roughness: 0.82 }); // 建立木質椅面材質
  const metal = new THREE.MeshStandardMaterial({ color: 0x4e6970, roughness: 0.65 }); // 建立金屬椅腳材質
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.72), wood); // 建立椅面
  seat.position.y = 0.72; // 設定椅面高度
  seat.castShadow = true; // 讓椅面投射陰影
  group.add(seat); // 將椅面加入長椅
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.82, 0.16), wood); // 建立椅背
  back.position.set(0, 1.18, -0.29); // 設定椅背位置
  back.castShadow = true; // 讓椅背投射陰影
  group.add(back); // 將椅背加入長椅
  [-0.78, 0.78].forEach((legX) => { // 建立長椅兩側支架
    const support = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.55), metal); // 建立支撐腳
    support.position.set(legX, 0.36, 0); // 設定支撐腳位置
    support.castShadow = true; // 讓支撐腳投射陰影
    group.add(support); // 將支撐腳加入長椅
  }); // 結束支架建立
  scene.add(group); // 將長椅加入場景
} // 結束長椅建立

function addStreetLamp(x, groundY, z) { // 使用圓柱與球體建立路燈
  registerMovementObstacle(x, z, 0.42); // 避免玩家穿過燈柱
  const group = new THREE.Group(); // 建立路燈零件群組
  group.position.set(x, groundY, z); // 設定路燈位置
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x465b63, roughness: 0.62 }); // 建立深色燈柱材質
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 3.5, 7), darkMetal); // 建立多邊形圓柱燈柱
  post.position.y = 1.75; // 將燈柱放置於地面
  post.castShadow = true; // 讓燈柱投射陰影
  group.add(post); // 將燈柱加入路燈
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), darkMetal); // 建立燈具橫臂
  arm.position.set(0.36, 3.34, 0); // 設定橫臂位置
  group.add(arm); // 將橫臂加入路燈
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff0a8, emissive: 0xffd76b, emissiveIntensity: 0.45, roughness: 0.45 })); // 建立球形燈罩
  shade.position.set(0.73, 3.2, 0); // 將燈罩放在橫臂末端
  shade.castShadow = true; // 讓燈罩投射陰影
  group.add(shade); // 將燈罩加入路燈
  scene.add(group); // 將路燈加入場景
} // 結束路燈建立

function addPedestrians(platforms) { // 建立各年齡層的路人：家庭、長輩、騎車的人
  const routes = [ // 每座橋兩條車道（lane 正負代表左右側），speed 是每秒走幾格
    { from: 0, to: 1, lane: 0.65, speed: 1.0, members: [{ side: -0.28, look: { gender: "male", age: "adult", shirtColor: 0x3a8f6b, hat: "cap" } }, { side: 0.28, look: { gender: "male", age: "child", shirtColor: 0xffb347, hairColor: 0x5a3a2a } }] }, // 爸爸牽兒子散步
    { from: 0, to: 1, lane: -0.65, speed: 2.2, cyclist: true, look: { gender: "female", age: "adult", shirtColor: 0xe66f54, hairColor: 0x6a3828, hairStyle: "ponytail", skirt: false, bikeColor: 0x4fc3f7 } }, // 綁馬尾的姊姊騎腳踏車
    { from: 1, to: 2, lane: 0.65, speed: 0.95, members: [{ side: -0.28, look: { gender: "female", age: "adult", shirtColor: 0xb48cff, pantsColor: 0xf7a8c4, hairStyle: "long", hairColor: 0x4a2f25 } }, { side: 0.28, look: { gender: "female", age: "child", shirtColor: 0xffd93d, pantsColor: 0xff9fc6, hairStyle: "ponytail", hairColor: 0x4a2f25 } }] }, // 媽媽牽女兒散步
    { from: 1, to: 2, lane: -0.65, speed: 1.8, cyclist: true, look: { gender: "male", age: "child", shirtColor: 0x3a6fd8, hat: "cap", bikeColor: 0xff6b6b } }, // 戴棒球帽的小男孩騎腳踏車
    { from: 2, to: 0, lane: 0.65, speed: 0.55, members: [{ side: 0, look: { gender: "female", age: "elder", shirtColor: 0xf4a6b8, pantsColor: 0x8a6bd1, hairStyle: "bun" } }] }, // 奶奶拄著拐杖慢慢走
    { from: 2, to: 0, lane: -0.65, speed: 0.6, members: [{ side: -0.3, look: { gender: "male", age: "elder", shirtColor: 0x8d6e63, hat: "straw", pet: "dog" } }] } // 爺爺戴草帽帶小狗散步
  ]; // 結束路人資料
  routes.forEach((route, index) => { // 依資料建立路人
    route.path = createBridgeLane(platforms[route.from], platforms[route.to], route.lane); // 計算只走橋面的路線
    const length = Math.hypot(route.path.end.x - route.path.start.x, route.path.end.z - route.path.start.z); // 路線長度
    route.progressSpeed = route.speed / (2 * length); // 換算成來回一趟的進度速度
    route.stepRate = route.cyclist ? 6 : 6 * route.speed + 1.5; // 走越慢步伐越慢
    const group = route.cyclist ? createCyclist(route.look) : createWalkingGroup(route.members); // 建立騎士或一組行人
    const widest = route.cyclist ? 0.45 : Math.max(...route.members.map((member) => Math.abs(member.side) + (member.look.pet ? 0.62 : 0))) + 0.4; // 計算這組人占多寬
    route.radius = widest; // 記錄碰撞半徑
    scene.add(group); // 加入場景
    animatedPeople.push({ group: group, route: route, progress: index * 0.17, phase: index * Math.PI, heading: null }); // 註冊動畫
  }); // 結束路人建立
} // 結束路人建立

function addBenchSitters(platform, index) { // 在長椅上放坐著休息的人
  const sitters = [ // 每座平台長椅上的人
    [{ side: -0.5, look: { gender: "female", age: "elder", shirtColor: 0x6bcb77, hairStyle: "curly", pantsColor: 0x5a6b8a } }, { side: 0.5, look: { gender: "female", age: "child", shirtColor: 0xff9fc6, hairStyle: "ponytail", hairColor: 0x8a5a3a, skirt: false }, swing: true }], // 森林：外婆和小孫女
    [{ side: -0.5, look: { gender: "male", age: "adult", shirtColor: 0x2a9d8f, hairColor: 0x1f1a1a } }, { side: 0.5, look: { gender: "female", age: "adult", shirtColor: 0xff7f6b, hairStyle: "bun", hairColor: 0x5a3a2a, skirt: false } }], // 花園：年輕夫妻
    [{ side: -0.5, look: { gender: "male", age: "elder", shirtColor: 0x4d7ea8, hat: "beanie" } }, { side: 0.5, look: { gender: "male", age: "child", shirtColor: 0xffd93d, hat: "cap" }, swing: true }] // 海濱：爺爺和小孫子
  ][index]; // 依平台挑選
  const bench = new THREE.Group(); // 和長椅同位置、同方向的群組
  bench.position.set(platform.x - 0.35, platform.topY, platform.z); // 與長椅相同位置
  bench.rotation.y = index % 2 === 0 ? Math.PI / 2 : 0; // 與長椅相同方向
  scene.add(bench); // 加入場景
  sitters.forEach((sitter, sitterIndex) => { // 建立每個坐著的人
    const person = new THREE.Group(); // 人物群組
    const limbs = createCharacterModel(person, sitter.look, "sit"); // 建立坐姿人物
    const scale = getAgeScale(sitter.look.age); // 取得身高比例
    person.position.set(sitter.side, 0.81 - 0.94 * scale, 0.06); // 讓屁股剛好坐在椅面上
    bench.add(person); // 坐到長椅上
    animateCharacterLimbs(limbs, 0, false, false); // 套用坐姿
    themedAnimators.push((time) => { // 坐著時的小動作
      if (sitter.swing) limbs.filter((limb) => limb.type === "leg").forEach((limb, legIndex) => { limb.upper.rotation.x = limb.baseUpper + Math.sin(time * 4 + legIndex * Math.PI) * 0.25; }); // 小孩開心地晃腳
      person.position.y = 0.81 - 0.94 * scale + Math.max(0, Math.sin(time * 1.5 + sitterIndex * 2 + index)) * 0.015; // 輕輕呼吸起伏
    }); // 結束小動作
  }); // 結束坐著的人
} // 結束長椅人物建立

function createBridgeLane(from, to, laneOffset) { // 計算兩平台之間沿橋面中心線的往返路線
  const dx = to.x - from.x; // 計算兩平台中心的水平距離
  const dz = to.z - from.z; // 計算兩平台中心的深度距離
  const distance = Math.hypot(dx, dz); // 計算兩平台中心直線距離
  const ux = dx / distance; // 計算前進方向的 X 分量
  const uz = dz / distance; // 計算前進方向的 Z 分量
  const angle = Math.atan2(dz, dx); // 計算橋梁方向角度
  const edgeDistance = 5 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))); // 計算平台中心到橋頭的距離
  const inset = edgeDistance - 0.4; // 只走進平台 0.4 單位就掉頭，不會撞到平台上的樹
  const sideX = -uz * laneOffset; // 計算車道往側邊偏移的 X 量
  const sideZ = ux * laneOffset; // 計算車道往側邊偏移的 Z 量
  return { // 傳回起點與終點
    start: { x: from.x + ux * inset + sideX, z: from.z + uz * inset + sideZ }, // 起點：出發平台的橋頭空地
    end: { x: to.x - ux * inset + sideX, z: to.z - uz * inset + sideZ } // 終點：目的平台的橋頭空地
  }; // 結束路線資料
} // 結束橋面路線計算

function createStampSites(platforms) { // 在三座平台建立五個可互動集章點
  const definitions = [ // 定義五個集章地點的平台與相對位置
    { number: 1, name: "樹蔭步道", platformIndex: 0, offsetX: -1.6, offsetZ: 1.5 }, // 設定第一個集章地點
    { number: 2, name: "湖畔休憩角", platformIndex: 0, offsetX: 1.6, offsetZ: -1.8 }, // 設定第二個集章地點
    { number: 3, name: "中央花園", platformIndex: 1, offsetX: -1.6, offsetZ: 1.5 }, // 設定第三個集章地點
    { number: 4, name: "黃金小橋", platformIndex: 1, offsetX: 1.6, offsetZ: -1.8 }, // 設定第四個集章地點
    { number: 5, name: "遠方觀景台", platformIndex: 2, offsetX: 0, offsetZ: -1.8 } // 設定第五個集章地點
  ]; // 結束集章點資料
  definitions.forEach((definition) => { // 依資料建立地面圓圈與標籤位置
    const platform = platforms[definition.platformIndex]; // 取得集章點所屬平台
    const x = platform.x + definition.offsetX; // 計算集章點世界水平座標
    const z = platform.z + definition.offsetZ; // 計算集章點世界深度座標
    const palette = stampPalettes[platform.theme] || stampPalettes.garden; // 依平台地面挑選集章點配色
    const marker = { id: definition.number, number: String(definition.number).padStart(2, "0"), name: definition.name, x: x, z: z, groundY: platform.topY, triggerRadius: 1.08, color: palette.main, lightColor: palette.light, cssColor: palette.css, labelPosition: new THREE.Vector3(x, platform.topY + 2.9, z), screenBounds: null, stamped: false, lastAnswerCorrect: null, awaitingReentry: false, lastQuestionWord: null, lastQuestionDirection: null, currentQuestion: null }; // 保存集章點、配色與答題狀態
    buildStampMarker(marker); // 建立一眼就看得到的集章點（地面圓盤、光柱、旋轉徽章）
    stampSites.push(marker); // 加入集章點清單
  }); // 結束集章點建立
} // 結束集章點建立

function drawStampOverlay(p) { // 使用 p5.js 將集章標籤繪製在 3D 地點上方
  if (!camera || stampSites.length === 0) return; // 場景或集章點尚未建立時不繪製
  camera.updateMatrixWorld(true); // 更新攝影機矩陣以取得正確投影位置
  stampSites.forEach((marker) => { // 逐一投影並繪製集章地點標籤
    const projected = marker.labelPosition.clone().project(camera); // 將集章點標籤位置投影到畫面座標
    const anchorX = (projected.x + 1) * p.width / 2; // 計算集章地點錨點的水平畫面座標
    const labelOffsetX = marker.id === 1 || marker.id === 3 ? -54 : marker.id === 2 || marker.id === 4 ? 54 : 0; // 水平錯開相鄰標籤避免重疊
    const screenX = anchorX + labelOffsetX; // 計算錯開後的標籤水平畫面座標
    const screenY = (1 - projected.y) * p.height / 2; // 計算標籤垂直畫面座標
    if (projected.z < -1 || projected.z > 1 || screenX < -160 || screenX > p.width + 160 || screenY < -100 || screenY > p.height + 100) { // 檢查標籤是否位於攝影機視野外
      marker.screenBounds = null; // 清除不可見標籤的點擊範圍
      return; // 略過目前不可見的集章標籤
    } // 結束標籤視野檢查
    const labelText = marker.name; // 標籤文字只放地點名稱，編號放在左邊彩色圓圈
    p.textSize(14); // 設定標籤文字大小
    const labelWidth = Math.max(112, p.textWidth(labelText) + 52); // 依地點文字加上編號圓圈計算白色膠囊寬度
    const labelHeight = 30; // 設定白色膠囊標籤高度
    marker.screenBounds = { left: screenX - labelWidth / 2, right: screenX + labelWidth / 2, top: screenY - labelHeight / 2, bottom: screenY + labelHeight / 2 }; // 保存標籤點擊範圍
    p.push(); // 保存 p5.js 繪圖狀態
    p.rectMode(p.CENTER); // 將標籤矩形定位方式設為中心點
    p.textAlign(p.CENTER, p.CENTER); // 將標籤文字水平與垂直置中
    if (labelOffsetX !== 0) { // 確認標籤已水平錯開集章點
      p.stroke(255, 230); // 設定標籤連接線顏色
      p.strokeWeight(1.5); // 設定標籤連接線寬度
      p.line(anchorX, screenY, screenX - Math.sign(labelOffsetX) * (labelWidth / 2 - 2), screenY); // 繪製標籤與地點錨點的連接線
    } // 結束標籤連接線繪製
    p.noStroke(); // 移除標籤外框
    p.fill(255, 248); // 設定白色膠囊標籤填色
    p.rect(screenX, screenY, labelWidth, labelHeight, 15); // 繪製白色膠囊標籤
    p.fill(marker.stamped ? "#43b96b" : marker.cssColor); // 編號圓圈使用平台配色，答對後變綠色
    p.circle(screenX - labelWidth / 2 + 16, screenY, 22); // 繪製左側編號圓圈
    p.fill(255); // 設定編號文字為白色
    p.textSize(12); // 設定編號文字大小
    p.text(marker.stamped ? "✓" : String(marker.id), screenX - labelWidth / 2 + 16, screenY + 1); // 繪製編號或打勾
    p.textSize(14); // 還原地點名稱文字大小
    p.fill(marker.stamped ? p.color(43, 125, 68) : p.color(42, 59, 66)); // 設定已集章或未集章文字顏色
    p.text(labelText, screenX + 12, screenY); // 繪製地點名稱
    if (selectedStampId === marker.id) drawStampDescription(p, marker, screenX, screenY, labelWidth, labelHeight); // 在選取地點標籤下方顯示地點說明
    p.pop(); // 還原 p5.js 繪圖狀態
  }); // 結束集章標籤繪製
} // 結束 p5.js 集章標籤繪製

function drawStampDescription(p, marker, screenX, screenY, labelWidth, labelHeight) { // 在集章膠囊標籤下方繪製地點說明
  const cardWidth = Math.max(labelWidth, 190); // 設定地點說明卡寬度
  const cardHeight = 48; // 設定地點說明卡高度
  const minCardX = Math.min(cardWidth / 2 + 252, p.width - cardWidth / 2 - 8); // 避免說明卡遮住左上角設定面板
  const maxCardX = Math.max(minCardX, p.width - cardWidth / 2 - 8); // 避免說明卡超出畫面右側
  const cardX = Math.max(minCardX, Math.min(screenX, maxCardX)); // 將說明卡限制在可見範圍
  const cardY = screenY + labelHeight / 2 + cardHeight / 2 + 5; // 計算說明卡中心位置
  p.rectMode(p.CENTER); // 將說明卡矩形定位方式設為中心點
  p.textAlign(p.CENTER, p.CENTER); // 將地點說明文字置中
  p.noStroke(); // 移除說明卡外框
  p.fill(255, 238); // 設定白色半透明說明卡填色
  p.rect(cardX, cardY, cardWidth, cardHeight, 8); // 在標籤下方繪製說明卡
  p.fill(47, 65, 72); // 設定地點說明文字顏色
  p.textSize(12); // 設定地點說明文字大小
  const description = marker.stamped ? "答題完成！" : "抵達後回答英語單字題即可集章。"; // 說明集章點答題規則或完成狀態
  p.text(description, cardX, cardY, cardWidth - 14, cardHeight - 8); // 繪製目前集章地點的說明文字
} // 結束地點說明卡繪製

function selectStampLabelAt(screenX, screenY) { // 判定左鍵是否點擊集章膠囊標籤
  const marker = stampSites.find((site) => site.screenBounds && screenX >= site.screenBounds.left && screenX <= site.screenBounds.right && screenY >= site.screenBounds.top && screenY <= site.screenBounds.bottom); // 尋找滑鼠命中的集章標籤
  if (!marker) return false; // 沒有命中標籤時交由一般場景點擊處理
  selectedStampId = marker.id; // 選取集章地點並顯示說明
  playerDestination = new THREE.Vector3(marker.x, marker.groundY + 0.01, marker.z); // 將玩家移動目標設為集章圓圈中心
  playerStatus.textContent = "前往集章點：" + marker.name; // 顯示目前前往的集章地點
  return true; // 表示已處理集章標籤點擊
} // 結束集章標籤點擊處理

function createPlayerCharacter(platform) { // 在指定平台建立可自訂的玩家角色
  playerCharacter = new THREE.Group(); // 建立玩家角色根群組
  playerCharacter.position.set(platform.x, platform.topY + 0.01, platform.z + 1.6); // 將玩家放在中央平台的空曠位置
  updatePlayerAppearance(); // 依目前設定建立玩家外觀
  playerNameCanvas = document.createElement("canvas"); // 建立繪製玩家暱稱的畫布
  playerNameCanvas.width = 512; // 設定暱稱畫布寬度
  playerNameCanvas.height = 128; // 設定暱稱畫布高度
  const context = playerNameCanvas.getContext("2d"); // 取得暱稱畫布繪圖環境
  if (!context) throw new Error("無法建立玩家暱稱畫布。"); // 明確指出暱稱畫布建立失敗
  playerNameTexture = new THREE.CanvasTexture(playerNameCanvas); // 將暱稱畫布轉為 Three.js 貼圖
  playerNameTexture.encoding = THREE.sRGBEncoding; // 設定暱稱貼圖色彩空間
  const material = new THREE.SpriteMaterial({ map: playerNameTexture, transparent: true, depthTest: false }); // 建立暱稱透明材質
  playerNameTag = new THREE.Sprite(material); // 建立面向攝影機的暱稱標籤
  playerNameTag.scale.set(2.4, 0.6, 1); // 設定暱稱標籤大小
  playerNameTag.position.y = playerAvatar.userData.characterHeight + 0.45; // 依身高把名牌放在頭頂
  playerNameTag.renderOrder = 2; // 讓暱稱標籤顯示在場景物件上方
  playerCharacter.add(playerNameTag); // 將暱稱標籤加入玩家
  updatePlayerNameTag(); // 繪製初始玩家暱稱
  scene.add(playerCharacter); // 將玩家角色加入場景
} // 結束玩家角色建立

function updatePlayerAppearance() { // 依玩家設定更新人物模型與可選配件
  if (playerAvatar) { // 確認玩家已有舊的人物模型
    playerCharacter.remove(playerAvatar); // 從玩家群組移除舊人物模型
    disposeSceneObject(playerAvatar); // 釋放舊人物模型使用的幾何與材質
  } // 結束舊人物模型清理
  playerAvatar = new THREE.Group(); // 建立新的玩家外觀群組
  playerAvatar.userData.limbs = createCharacterModel(playerAvatar, Object.assign({}, playerSettings, { isPlayer: true }), false); // 依設定重建球形頭部與關節膠囊四肢
  if (playerSettings.pet && playerSettings.pet !== "none") addPetCompanion(playerAvatar, playerSettings.pet); // 依設定加入玩家的小動物
  playerCharacter.add(playerAvatar); // 將新人物外觀加入玩家群組
  if (playerNameTag) playerNameTag.position.y = playerAvatar.userData.characterHeight + 0.45; // 依身高調整名牌位置
} // 結束玩家外觀更新

function disposeSceneObject(object) { // 釋放替換角色時不再使用的 Three.js 資源
  object.traverse((child) => { // 遞迴檢查角色子物件
    if (!child.isMesh) return; // 跳過非網格物件
    child.geometry.dispose(); // 釋放角色幾何資源
    const materials = Array.isArray(child.material) ? child.material : [child.material]; // 正規化單一或多個材質
    materials.forEach((material) => material.dispose()); // 釋放角色材質資源
  }); // 結束角色資源釋放
} // 結束角色資源清理

function updatePlayerNameTag() { // 更新玩家暱稱標籤文字
  if (!playerNameCanvas || !playerNameTexture) return; // 暱稱標籤尚未建立時不更新
  const context = playerNameCanvas.getContext("2d"); // 取得暱稱畫布繪圖環境
  if (!context) throw new Error("無法繪製玩家暱稱。"); // 明確指出暱稱繪製失敗
  context.clearRect(0, 0, playerNameCanvas.width, playerNameCanvas.height); // 清除舊暱稱內容
  context.fillStyle = "rgba(28, 48, 56, 0.82)"; // 設定暱稱標籤底色
  context.beginPath(); // 開始繪製圓角標籤底板
  context.moveTo(28, 12); // 移至底板左上角
  context.lineTo(484, 12); // 繪製底板上邊
  context.quadraticCurveTo(500, 12, 500, 28); // 繪製底板右上圓角
  context.lineTo(500, 100); // 繪製底板右側
  context.quadraticCurveTo(500, 116, 484, 116); // 繪製底板右下圓角
  context.lineTo(28, 116); // 繪製底板下邊
  context.quadraticCurveTo(12, 116, 12, 100); // 繪製底板左下圓角
  context.lineTo(12, 28); // 繪製底板左側
  context.quadraticCurveTo(12, 12, 28, 12); // 繪製底板左上圓角
  context.closePath(); // 封閉底板路徑
  context.fill(); // 填滿暱稱底板
  context.font = "bold 48px sans-serif"; // 設定暱稱文字字型
  context.textAlign = "center"; // 將暱稱文字水平置中
  context.textBaseline = "middle"; // 將暱稱文字垂直置中
  context.strokeStyle = "rgba(20, 32, 36, 0.9)"; // 設定暱稱文字描邊色
  context.lineWidth = 5; // 設定暱稱文字描邊寬度
  context.strokeText(playerSettings.nickname, 256, 64, 450); // 繪製暱稱文字描邊
  context.fillStyle = "#ffffff"; // 設定暱稱文字顏色
  context.fillText(playerSettings.nickname, 256, 64, 450); // 繪製玩家暱稱
  playerNameTexture.needsUpdate = true; // 更新 Three.js 暱稱貼圖
} // 結束暱稱標籤更新

function getMultiplayerAppearance() { // 把本機角色造型整理成可同步的資料
  return {
    gender: playerSettings.gender,
    age: playerSettings.age,
    hairStyle: playerSettings.hairStyle,
    hairColor: playerSettings.hairColor,
    shirtColor: playerSettings.shirtColor,
    bottom: playerSettings.skirt ? "skirt" : "pants",
    skirt: playerSettings.skirt,
    pantsColor: playerSettings.pantsColor,
    hat: playerSettings.hat,
    pet: playerSettings.pet,
    mapVersion: MAP_VERSION // 告訴別人自己用的是哪一版地圖
  };
} // 結束多人造型整理

function sendMultiplayerAppearance() { // 廣播暱稱與角色造型
  if (typeof MP === "undefined") return;
  MP.send("look", getMultiplayerAppearance());
} // 結束造型廣播

function createRemoteNameTag(name) { // 建立其他玩家的暱稱標籤
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(28, 48, 56, 0.82)";
  context.beginPath();
  context.moveTo(28, 12);
  context.lineTo(484, 12);
  context.quadraticCurveTo(500, 12, 500, 28);
  context.lineTo(500, 100);
  context.quadraticCurveTo(500, 116, 484, 116);
  context.lineTo(28, 116);
  context.quadraticCurveTo(12, 116, 12, 100);
  context.lineTo(28, 12);
  context.closePath();
  context.fill();
  context.font = "bold 48px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.strokeStyle = "rgba(20, 32, 36, 0.9)";
  context.lineWidth = 5;
  context.strokeText(name, 256, 64, 450);
  context.fillStyle = "#ffffff";
  context.fillText(name, 256, 64, 450);
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(2.4, 0.6, 1);
  sprite.renderOrder = 2;
  return sprite;
} // 結束遠端名牌建立

function normalizeRemoteAppearance(appearance) { // 補齊遠端造型預設值
  return Object.assign({
    gender: "female",
    age: "child",
    hairStyle: "ponytail",
    hairColor: 0x3a2a22,
    shirtColor: 0x7cc6ff,
    skirt: true,
    pantsColor: 0xf7a8c4,
    hat: "none",
    pet: "none",
    isPlayer: false
  }, appearance || {});
} // 結束遠端造型正規化

function createRemotePlayer(player) { // 建立一位其他玩家角色
  const group = new THREE.Group();
  group.visible = false; // 先隱藏，確認站在安全位置、地圖版本相同才顯示
  group.userData.playerId = player.id;
  group.userData.name = player.name || "玩家";
  group.userData.appearance = normalizeRemoteAppearance(remoteAppearance.get(player.id));
  group.userData.avatar = new THREE.Group();
  group.userData.avatar.userData.limbs = createCharacterModel(group.userData.avatar, group.userData.appearance, false);
  if (group.userData.appearance.pet && group.userData.appearance.pet !== "none") {
    addPetCompanion(group.userData.avatar, group.userData.appearance.pet);
  }
  group.add(group.userData.avatar);
  group.userData.nameTag = createRemoteNameTag(group.userData.name);
  if (group.userData.nameTag) {
    group.userData.nameTag.position.y = group.userData.avatar.userData.characterHeight + 0.45;
    group.add(group.userData.nameTag);
  }
  scene.add(group);
  remotePlayers.set(player.id, group);
  return group;
} // 結束遠端角色建立

function rebuildRemotePlayer(player) { // 外觀變更時重建遠端角色
  const old = remotePlayers.get(player.id);
  if (old) {
    scene.remove(old);
    disposeSceneObject(old);
  }
  createRemotePlayer(player);
} // 結束遠端角色重建

function updateRemotePlayers(players) { // 依 MP.on('players') 更新所有遠端角色
  const currentIds = new Set();
  players.forEach((player) => {
    if (player.me) return;
    currentIds.add(player.id);
    let group = remotePlayers.get(player.id);
    if (!group) group = createRemotePlayer(player);
    const nameChanged = group.userData.name !== player.name;
    if (nameChanged) {
      group.userData.name = player.name || "玩家";
      if (group.userData.nameTag) {
        group.remove(group.userData.nameTag);
        disposeSceneObject(group.userData.nameTag);
      }
      group.userData.nameTag = createRemoteNameTag(group.userData.name);
      if (group.userData.nameTag) {
        group.userData.nameTag.position.y = group.userData.avatar.userData.characterHeight + 0.45;
        group.add(group.userData.nameTag);
      }
    }
    const remoteX = Number(player.x) || 0;
    const remoteZ = Number(player.z) || 0;
    const remoteGroundY = getWalkableHeight(remoteX, remoteZ); // 其他玩家腳下的地面高度
    const remoteSafe = remoteGroundY !== null && !railSegments.some((rail) => distanceToSegment(remoteX, remoteZ, rail) < 0.25); // 水上安全：要在平台或橋面上，而且不在欄杆上
    const remoteLook = remoteAppearance.get(player.id); // 這位玩家傳來的造型與地圖版本
    const sameMap = Boolean(remoteLook && remoteLook.mapVersion === MAP_VERSION); // 舊版網頁的平台位置不同，座標會跑到水上
    group.visible = remoteSafe && sameMap; // 不在平台或橋面上、或地圖版本不同時先隱藏
    if (remoteSafe) group.position.set(remoteX, remoteGroundY + 0.01, remoteZ); // 站在地面上
    group.rotation.y = Number(player.r) || 0;
  });
  remotePlayers.forEach((group, id) => {
    if (!currentIds.has(id)) {
      scene.remove(group);
      disposeSceneObject(group);
      remotePlayers.delete(id);
    }
  });
} // 結束遠端角色同步

function initializeMultiplayer() { // 使用 mp.js 連接老師的全班共用伺服器
  if (mpInitialized) return;
  if (typeof MP === "undefined") {
    setTimeout(initializeMultiplayer, 100);
    return;
  }
  mpInitialized = true;
  MP.on("status", (status, text) => { // 連線狀態顯示在右上角的線上玩家面板，不和答題進度擠在一起
    updateOnlineStatus(status, text);
  });
  MP.on("players", (players) => { // 收到玩家名單時：更新場景中的角色，也更新右上角清單
    let someoneNew = false; // 是否有新玩家加入
    players.forEach((player) => { if (!player.me && !knownRemoteIds.has(player.id)) { knownRemoteIds.add(player.id); someoneNew = true; } }); // 找出新加入的玩家
    if (someoneNew) { clearTimeout(appearanceResendTimer); appearanceResendTimer = setTimeout(sendMultiplayerAppearance, 400); } // 有人加入時重新送一次自己的造型，新玩家才看得到正確外觀
    updateRemotePlayers(players);
    updateOnlinePlayersPanel(players);
  });
  MP.onMessage("look", (appearance, sender) => {
    if (!sender) return;
    const normalized = normalizeRemoteAppearance(appearance);
    const senderId = typeof sender === "object" ? (sender.id || sender.playerId) : sender;
    if (!senderId) return;
    remoteAppearance.set(senderId, normalized);
    const player = MP.players && MP.players.get(senderId);
    if (player) rebuildRemotePlayer(player);
  });
  MP.on("welcome", () => {
    MP._lastPos = ""; MP._last = 0; // 重新連線（例如改名字）後強制重送一次真實位置，否則伺服器會一直以為你還在出生點（水面上）
    if (playerCharacter) MP.move(playerCharacter.position.x, playerCharacter.position.z, playerCharacter.rotation.y); // 立刻回報自己站在平台上的位置
    sendMultiplayerAppearance();
    const done = stampSites.filter((site) => site.stamped).length; // 重新連線（例如改名）時補回答題進度
    if (done > 0) MP.progress(done, 1); // 讓排行榜維持正確題數
  });
  MP.on("chat", handleChatMessage); // 聊天室訊息
  MP.onMessage("news", (news, sender) => { // 其他玩家的狀態廣播
    const senderId = sender && typeof sender === "object" ? (sender.id || sender.playerId) : sender; // 取得送出者
    if (senderId && senderId === MP.me) return; // 自己送的已經顯示過
    if (news && news.name) addChatLine(BROADCAST_NAME, newsText(news), true); // 由鴨鴨廣播站播報
  });
  MP.connect(SERVER_URL, { name: playerSettings.nickname, look: 0, room: "" });
} // 結束多人連線初始化

let settingsOpen = true; // 角色設定視窗是否開著（開著時玩家不能移動）
let settingsOverlay; // 開場說明與角色設定視窗
let settingsStartButton; // 開始冒險按鈕
const characterChoices = { // 角色設定下拉選單的選項
  gender: { label: "🧒 性別", options: [["female", "女生"], ["male", "男生"]] },
  age: { label: "🎂 年齡", options: [["child", "小孩"], ["adult", "大人（爸爸媽媽）"], ["elder", "長輩（爺爺奶奶）"]] },
  hairStyle: { label: "💇 髮型", options: [["short", "短髮"], ["long", "長髮"], ["ponytail", "馬尾"], ["bun", "包包頭"], ["curly", "捲髮"]] },
  hairColor: { label: "🎨 髮色", options: [["3812898", "深棕色"], ["2038298", "黑色"], ["9067066", "栗子色"], ["14923099", "金色"], ["14277081", "灰白色"]] },
  shirtColor: { label: "👕 上衣", options: [["8177407", "天空藍"], ["16739179", "草莓紅"], ["16767293", "檸檬黃"], ["7064439", "薄荷綠"], ["11832575", "薰衣草紫"], ["16752582", "櫻花粉"]] },
  bottom: { label: "👖 下身", options: [["pants", "褲子"], ["skirt", "裙子"]] },
  hat: { label: "🎩 帽子", options: [["none", "不戴帽子"], ["straw", "草帽"], ["cap", "棒球帽"], ["beanie", "毛帽"]] },
  pet: { label: "🐾 隨行小動物", options: [["none", "不帶小動物"], ["dog", "小狗"], ["cat", "小貓"], ["rabbit", "兔子"]] }
}; // 結束選項

function buildPlayerSettingsPanel() { // 建立左上角狀態卡、開場說明與角色設定視窗、題目卡
  buildGameHud(); // 左上角狀態卡
  buildWelcomeSettings(); // 開場說明與角色設定
  buildQuizPanel(); // 英語單字題目卡
} // 結束介面建立

let onlinePanel; // 右上角多人連線面板
let onlineCountElement; // 線上人數
let onlineStatusElement; // 連線狀態小字
let onlineListElement; // 線上玩家名單
let leaderboardElement; // 排行榜
let chatLogElement; // 聊天紀錄
let chatInputElement; // 聊天輸入框
const BROADCAST_NAME = "🦆 鴨鴨廣播站"; // 聊天室裡「系統」的名字（公園湖上的小鴨負責播報），想換名字改這裡就好
const TOTAL_STAMPS = 5; // 總題數

function makePanelSection(parent, titleText) { // 建立面板裡的一個小區塊標題
  const title = document.createElement("div"); // 區塊標題
  title.textContent = titleText; // 標題文字
  Object.assign(title.style, { margin: "14px 0 6px", fontSize: "17px", fontWeight: "bold", color: "#263b42" }); // 粗體
  parent.appendChild(title); // 加入面板
  return title; // 傳回標題
} // 結束區塊標題

function buildOnlinePanel() { // 建立右上角「多人連線」面板：線上玩家、排行榜、聊天室
  onlinePanel = document.createElement("section"); // 面板容器
  onlinePanel.setAttribute("aria-label", "多人連線"); // 無障礙名稱
  Object.assign(onlinePanel.style, { position: "fixed", top: "14px", right: "14px", zIndex: "20", width: "330px", maxHeight: "calc(100vh - 28px)", overflowY: "auto", padding: "18px 20px", borderRadius: "18px", background: "rgba(255, 255, 255, 0.95)", boxShadow: "0 6px 22px rgba(34, 69, 78, 0.2)", color: "#263b42", font: "16px/1.55 sans-serif", boxSizing: "border-box" }); // 白色圓角卡片
  const header = document.createElement("div"); Object.assign(header.style, { display: "flex", justifyContent: "space-between", alignItems: "baseline" }); // 標題列
  const title = document.createElement("strong"); title.textContent = "🌐 多人連線"; title.style.fontSize = "20px"; header.appendChild(title); // 面板標題
  onlineCountElement = document.createElement("span"); onlineCountElement.textContent = "0 位"; Object.assign(onlineCountElement.style, { color: "#26804a", fontWeight: "bold", fontSize: "18px" }); header.appendChild(onlineCountElement); // 線上人數
  onlinePanel.appendChild(header); // 加入標題列
  onlineStatusElement = document.createElement("div"); onlineStatusElement.textContent = "連線中…"; Object.assign(onlineStatusElement.style, { fontSize: "14px", color: "#7a8d92" }); onlinePanel.appendChild(onlineStatusElement); // 連線狀態
  makePanelSection(onlinePanel, "👥 線上玩家"); // 線上玩家區塊
  onlineListElement = document.createElement("div"); Object.assign(onlineListElement.style, { display: "flex", flexWrap: "wrap", gap: "6px" }); onlinePanel.appendChild(onlineListElement); // 名字小標籤
  makePanelSection(onlinePanel, "🏆 排行榜"); // 排行榜區塊
  leaderboardElement = document.createElement("div"); Object.assign(leaderboardElement.style, { display: "grid", gap: "4px" }); leaderboardElement.textContent = "等待玩家加入…"; onlinePanel.appendChild(leaderboardElement); // 排行榜內容
  makePanelSection(onlinePanel, "💬 聊天室"); // 聊天室區塊
  chatLogElement = document.createElement("div"); // 聊天紀錄
  Object.assign(chatLogElement.style, { height: "190px", overflowY: "auto", padding: "8px 10px", borderRadius: "12px", background: "#f4f7f8", fontSize: "15px", lineHeight: "1.5", wordBreak: "break-word" }); // 可捲動的灰底區塊
  onlinePanel.appendChild(chatLogElement); // 加入面板
  const chatRow = document.createElement("div"); Object.assign(chatRow.style, { display: "flex", gap: "8px", marginTop: "8px" }); // 輸入列
  chatInputElement = document.createElement("input"); chatInputElement.type = "text"; chatInputElement.maxLength = 80; chatInputElement.placeholder = "輸入訊息，按 Enter 送出"; // 聊天輸入框
  Object.assign(chatInputElement.style, { flex: "1", minWidth: "0", padding: "10px 12px", border: "2px solid #d6e4e7", borderRadius: "10px", font: "15px sans-serif" }); // 輸入框外觀
  const sendButton = document.createElement("button"); sendButton.type = "button"; sendButton.textContent = "送出"; // 送出按鈕
  Object.assign(sendButton.style, { padding: "0 16px", border: "0", borderRadius: "10px", background: "#1f7fd1", color: "#ffffff", font: "bold 15px sans-serif", cursor: "pointer" }); // 藍色按鈕
  const sendChat = () => { const text = chatInputElement.value.trim(); if (!text) return; if (typeof MP !== "undefined" && MP.joined) { MP.chat(text); chatInputElement.value = ""; } else addChatLine(BROADCAST_NAME, "還沒連上伺服器，訊息送不出去喔 😢", true); }; // 送出訊息
  sendButton.addEventListener("click", sendChat); // 點按鈕送出
  chatInputElement.addEventListener("keydown", (event) => { event.stopPropagation(); if (event.key === "Enter") { event.preventDefault(); sendChat(); } }); // 按 Enter 送出，打字時不觸發遊戲按鍵
  chatRow.appendChild(chatInputElement); chatRow.appendChild(sendButton); onlinePanel.appendChild(chatRow); // 加入輸入列
  document.body.appendChild(onlinePanel); // 加入網頁
  addChatLine(BROADCAST_NAME, "歡迎來到漂浮平台公園！呱呱～有什麼消息我會第一時間廣播 📣", true); // 開場廣播
} // 結束多人連線面板

function addChatLine(name, text, isBroadcast) { // 在聊天室加一行訊息
  if (!chatLogElement) return; // 面板還沒建立時不處理
  const line = document.createElement("div"); // 一行訊息
  const who = document.createElement("strong"); who.textContent = name + "："; who.style.color = isBroadcast ? "#d9822b" : "#1f7fd1"; // 名字：廣播橘色、玩家藍色
  const body = document.createElement("span"); body.textContent = text; body.style.color = isBroadcast ? "#8a5a1f" : "#263b42"; // 訊息內容（用 textContent 避免被插入程式碼）
  line.appendChild(who); line.appendChild(body); // 組合
  if (isBroadcast) Object.assign(line.style, { background: "#fff4e0", borderRadius: "8px", padding: "2px 6px", margin: "2px 0" }); // 廣播用淺橘底
  const nearBottom = chatLogElement.scrollHeight - chatLogElement.scrollTop - chatLogElement.clientHeight < 40; // 原本是否看在最下面
  chatLogElement.appendChild(line); // 加入訊息
  while (chatLogElement.children.length > 80) chatLogElement.removeChild(chatLogElement.firstChild); // 最多保留 80 則
  if (nearBottom) chatLogElement.scrollTop = chatLogElement.scrollHeight; // 自動捲到最新
} // 結束聊天訊息

function pick(list) { return list[Math.floor(Math.random() * list.length)]; } // 隨機挑一句

function rewriteServerNotice(text) { // 把伺服器的系統訊息改成輕鬆有趣的說法
  const clean = String(text || "").replace(/島嶼小鎮/g, "漂浮平台公園"); // 換成我們的公園名稱
  const joined = clean.match(/^(.+?)\s*加入了/); // 有人加入
  if (joined) return pick(["🎉 " + joined[1] + " 搭著小船抵達公園啦！大家揮揮手～", "🛬 歡迎 " + joined[1] + " 降落漂浮平台公園！", "🐰 兔子們通報：" + joined[1] + " 來玩囉！"]); // 加入的有趣說法
  const left = clean.match(/^(.+?)\s*離開了/); // 有人離開
  if (left) return pick(["👋 " + left[1] + " 揮揮手回家囉，下次見！", "🚲 " + left[1] + " 騎著腳踏車先走一步～", "🌙 " + left[1] + " 下線休息去了，晚安！"]); // 離開的有趣說法
  return clean; // 其他訊息照原文
} // 結束系統訊息改寫

function handleChatMessage(message) { // 收到伺服器的聊天訊息
  if (!message) return; // 沒內容不處理
  if (message.sys) addChatLine(BROADCAST_NAME, rewriteServerNotice(message.text), true); // 系統訊息由鴨鴨廣播站播報
  else addChatLine(message.name || "玩家", message.text || "", false); // 玩家聊天
} // 結束聊天訊息處理

function broadcastNews(kind, data) { // 廣播自己的遊戲狀態給同房間的人（也顯示在自己的聊天室）
  const name = playerSettings.nickname || "玩家"; // 自己的名字
  const payload = Object.assign({ kind: kind, name: name }, data); // 要送出的資料
  addChatLine(BROADCAST_NAME, newsText(payload), true); // 自己先看到
  if (typeof MP !== "undefined" && MP.joined) MP.send("news", payload); // 送給其他人
} // 結束狀態廣播

function newsText(news) { // 把狀態變成有趣的廣播句子
  if (news.kind === "finish") return pick(["🏆 " + news.name + " 集滿 5 枚章！全場起立鼓掌 👏👏", "🎊 號外號外！" + news.name + " 全部答對，成為今日單字王！", "🌟 " + news.name + " 完成探索！鴨鴨們開心地拍翅膀～"]); // 全部完成
  if (news.kind === "correct") return pick(["✨ " + news.name + " 在「" + news.site + "」答對了！目前 " + news.n + "/5", "🎯 " + news.name + " 一題命中「" + news.site + "」，進度 " + news.n + "/5", "📗 " + news.name + " 又蓋到一枚章（" + news.site + "），" + news.n + "/5 加油！"]); // 答對一題
  return news.name + " 有新消息！"; // 預設
} // 結束廣播句子

function updateOnlineStatus(status, text) { // 更新連線狀態小字
  if (!onlineStatusElement) return; // 面板還沒建立時不處理
  onlineStatusElement.textContent = text || (status === "online" ? "已連線" : "連線中…"); // 顯示狀態文字
  onlineStatusElement.style.color = status === "online" ? "#26804a" : status === "error" ? "#c0392b" : "#7a8d92"; // 綠色已連上、紅色錯誤、灰色其他
} // 結束連線狀態

function updateOnlinePlayersPanel(players) { // 更新線上玩家與排行榜
  if (!onlineListElement) return; // 面板還沒建立時不處理
  const list = []; // 整理成陣列
  players.forEach((player) => list.push(player)); // 名單可能是陣列或 Map
  onlineCountElement.textContent = list.length + " 位"; // 人數
  onlineListElement.textContent = ""; // 清空名字標籤
  list.slice().sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0)).forEach((player) => { // 自己排第一
    const look = player.me ? null : remoteAppearance.get(player.id); // 其他玩家的造型資料
    const note = player.me ? "（你）" : !look ? "（同步中…）" : look.mapVersion !== MAP_VERSION ? "（舊版，請對方重新整理）" : ""; // 版本不同時提示
    const tag = document.createElement("span"); tag.textContent = (player.name || "玩家") + note; // 名字
    Object.assign(tag.style, { padding: "4px 10px", borderRadius: "999px", background: player.me ? "#e3f6e7" : "#eaf6f7", fontSize: "14px", fontWeight: player.me ? "bold" : "normal" }); // 膠囊標籤
    onlineListElement.appendChild(tag); // 加入
  }); // 結束名字標籤
  leaderboardElement.textContent = ""; // 清空排行榜
  if (list.length === 0) { leaderboardElement.textContent = "等待玩家加入…"; return; } // 沒人時顯示提示
  const ranked = list.slice().sort((a, b) => (Number(b.n) || 0) - (Number(a.n) || 0) || String(a.name).localeCompare(String(b.name))); // 依答對題數排序
  const medals = ["🥇", "🥈", "🥉"]; // 前三名獎牌
  ranked.slice(0, 10).forEach((player, index) => { // 最多顯示 10 名
    const count = Math.min(Number(player.n) || 0, TOTAL_STAMPS); // 答對題數
    const row = document.createElement("div"); // 一列
    Object.assign(row.style, { display: "flex", justifyContent: "space-between", padding: "5px 10px", borderRadius: "8px", background: player.me ? "#e3f6e7" : index % 2 ? "#ffffff" : "#f4f7f8", fontWeight: player.me ? "bold" : "normal", fontSize: "15px" }); // 自己淺綠底
    const left = document.createElement("span"); left.textContent = (medals[index] || (index + 1) + ".") + " " + (player.name || "玩家") + (player.me ? "（你）" : ""); // 名次與名字
    const right = document.createElement("span"); right.textContent = count + "/" + TOTAL_STAMPS + (count >= TOTAL_STAMPS ? " 🎉" : ""); right.style.color = count >= TOTAL_STAMPS ? "#26804a" : "#536a70"; // 題數
    row.appendChild(left); row.appendChild(right); leaderboardElement.appendChild(row); // 加入排行榜
  }); // 結束排行榜
} // 結束線上玩家與排行榜

function buildGameHud() { // 建立左上角的小狀態卡
  const hud = document.createElement("section"); // 狀態卡
  hud.setAttribute("aria-label", "遊戲狀態"); // 無障礙名稱
  Object.assign(hud.style, { position: "fixed", top: "14px", left: "14px", zIndex: "20", width: "310px", padding: "18px 20px", borderRadius: "18px", background: "rgba(255, 255, 255, 0.95)", boxShadow: "0 6px 22px rgba(34, 69, 78, 0.2)", color: "#263b42", font: "17px/1.55 sans-serif", boxSizing: "border-box" }); // 白色圓角卡片
  const title = document.createElement("h2"); title.textContent = "🌳 漂浮平台公園"; Object.assign(title.style, { margin: "0 0 8px", fontSize: "23px" }); hud.appendChild(title); // 標題
  stampProgressElement = document.createElement("p"); Object.assign(stampProgressElement.style, { margin: "0 0 4px", fontWeight: "bold" }); hud.appendChild(stampProgressElement); // 答題進度
  stampCompleteMessage = document.createElement("p"); stampCompleteMessage.textContent = "🎉 全部答對！完成探索！"; Object.assign(stampCompleteMessage.style, { display: "none", margin: "0 0 4px", color: "#26804a", fontWeight: "bold" }); hud.appendChild(stampCompleteMessage); // 完成訊息
  playerStatus = document.createElement("p"); playerStatus.textContent = "先設定你的角色吧！"; Object.assign(playerStatus.style, { margin: "0 0 12px", fontSize: "15px", color: "#536a70" }); hud.appendChild(playerStatus); // 移動提示
  const settingsButton = document.createElement("button"); settingsButton.type = "button"; settingsButton.textContent = "🎨 角色設定與說明"; // 重新開啟設定的按鈕
  Object.assign(settingsButton.style, { width: "100%", padding: "11px", border: "0", borderRadius: "12px", background: "#1f2a30", color: "#ffffff", font: "bold 16px sans-serif", cursor: "pointer" }); // 深色按鈕
  settingsButton.addEventListener("click", () => openSettings(true)); // 點擊後打開設定
  hud.appendChild(settingsButton); // 加入狀態卡
  document.body.appendChild(hud); // 加入網頁
  buildOnlinePanel(); // 建立右上角線上玩家面板
  updateStampProgress(); // 顯示初始進度
} // 結束狀態卡

function buildWelcomeSettings() { // 建立開場說明與角色設定視窗
  settingsOverlay = document.createElement("div"); // 半透明背景遮罩
  Object.assign(settingsOverlay.style, { position: "fixed", inset: "0", zIndex: "40", display: "flex", alignItems: "center", justifyContent: "center", padding: "14px", background: "rgba(40, 52, 60, 0.35)", boxSizing: "border-box" }); // 置中顯示
  const card = document.createElement("section"); // 白色卡片
  card.setAttribute("aria-label", "操作說明與角色設定"); // 無障礙名稱
  Object.assign(card.style, { width: "min(780px, 100%)", maxHeight: "94vh", overflowY: "auto", padding: "30px 34px", borderRadius: "24px", background: "#ffffff", boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)", color: "#263b42", font: "17px/1.65 sans-serif", boxSizing: "border-box" }); // 圓角卡片
  const badge = document.createElement("span"); badge.textContent = "漂浮平台公園｜英語單字集章"; Object.assign(badge.style, { display: "inline-block", padding: "3px 14px", borderRadius: "999px", background: "#e2534a", color: "#ffffff", fontSize: "15px", fontWeight: "bold" }); card.appendChild(badge); // 紅色標籤
  const title = document.createElement("h2"); title.innerHTML = "歡迎來到漂浮平台公園！<br>走訪三座主題平台，完成 5 題英文單字挑戰。"; Object.assign(title.style, { margin: "14px 0 14px", fontSize: "25px", lineHeight: "1.5" }); card.appendChild(title); // 歡迎標題
  const tips = [ // 功能說明
    "🔴 走進<b>彩色光柱</b>集章點會跳出英文單字題，答對後變成 🟢 <b>綠色</b>",
    "🌳 三座平台各有主題：<b>森林草地</b>、<b>花園廣場</b>、<b>海濱觀景台</b>，動物會到處走動",
    "🏷️ 點擊集章點上方的<b>名牌</b>，角色會自動走過去",
    "👨‍👩‍👧 公園裡有爸爸媽媽、小朋友和爺爺奶奶，走路時記得不要撞到他們",
    "🎨 隨時按左上角「<b>角色設定與說明</b>」可以重新打開這個畫面"
  ]; // 結束說明
  const tipList = document.createElement("div"); tips.forEach((tip) => { const line = document.createElement("p"); line.innerHTML = tip; line.style.margin = "4px 0"; tipList.appendChild(line); }); card.appendChild(tipList); // 說明清單
  const heading = document.createElement("h3"); heading.textContent = "先來打造你的冒險角色！"; Object.assign(heading.style, { margin: "22px 0 12px", fontSize: "22px" }); card.appendChild(heading); // 角色區標題
  const nameLabel = document.createElement("label"); nameLabel.textContent = "✏️ 角色名稱"; Object.assign(nameLabel.style, { display: "block", fontSize: "16px", fontWeight: "bold", marginBottom: "6px" }); card.appendChild(nameLabel); // 名稱標題
  const nameInput = document.createElement("input"); nameInput.type = "text"; nameInput.maxLength = 12; nameInput.placeholder = "輸入你的角色名稱"; nameInput.value = playerSettings.nickname === "玩家" ? "" : playerSettings.nickname; // 名稱輸入欄
  Object.assign(nameInput.style, { width: "100%", padding: "12px 14px", border: "2px solid #f2d9e3", borderRadius: "12px", background: "#fff8fb", font: "17px sans-serif", boxSizing: "border-box", marginBottom: "14px" }); // 粉色邊框
  nameInput.addEventListener("input", () => {
    playerSettings.nickname = nameInput.value.trim() || "玩家";
    updatePlayerNameTag();
    clearTimeout(mpNameTimer);
    mpNameTimer = setTimeout(() => {
      sendMultiplayerAppearance();
      if (typeof MP !== "undefined") MP.rename(playerSettings.nickname);
    }, 300);
  }); // 即時更新名牌與暱稱造型同步
  card.appendChild(nameInput); // 加入卡片
  const grid = document.createElement("div"); Object.assign(grid.style, { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px" }); card.appendChild(grid); // 下拉選單排成格子
  const selects = {}; // 保存每個下拉選單
  Object.keys(characterChoices).forEach((key) => { // 建立每個下拉選單
    const choice = characterChoices[key]; // 取得選項資料
    const field = document.createElement("label"); Object.assign(field.style, { display: "grid", gap: "6px", fontSize: "16px", fontWeight: "bold" }); field.textContent = choice.label; // 欄位標題
    const select = document.createElement("select"); Object.assign(select.style, { width: "100%", padding: "10px 12px", border: "2px solid #f2d9e3", borderRadius: "10px", background: "#fff8fb", font: "16px sans-serif", cursor: "pointer" }); // 下拉選單外觀
    choice.options.forEach((option) => { const item = document.createElement("option"); item.value = option[0]; item.textContent = option[1]; select.appendChild(item); }); // 加入選項
    select.value = getSettingValue(key); // 顯示目前設定
    select.addEventListener("change", () => { // 選擇後立刻套用
      if (key === "gender") { selects.bottom.value = select.value === "female" ? "skirt" : "pants"; selects.hairStyle.value = select.value === "female" ? (selects.age.value === "elder" ? "bun" : "long") : "short"; } // 換性別時自動換上合適的下身與髮型
      if (key === "age" && select.value === "elder") { selects.hairColor.value = "14277081"; glassesBox.checked = true; } // 選長輩時自動換灰白頭髮並戴眼鏡
      applyCharacterForm(selects, backpackBox, glassesBox); // 套用到角色
    }); // 結束選擇事件
    field.appendChild(select); grid.appendChild(field); selects[key] = select; // 加入格子
  }); // 結束下拉選單
  const checks = document.createElement("div"); Object.assign(checks.style, { display: "flex", gap: "24px", margin: "16px 0 6px", fontSize: "17px" }); card.appendChild(checks); // 勾選項目
  const makeCheck = (text, checked) => { const label = document.createElement("label"); Object.assign(label.style, { display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }); const box = document.createElement("input"); box.type = "checkbox"; box.checked = checked; Object.assign(box.style, { width: "20px", height: "20px", cursor: "pointer" }); label.appendChild(box); label.appendChild(document.createTextNode(text)); checks.appendChild(label); return box; }; // 建立勾選框
  const backpackBox = makeCheck("🎒 背背包", playerSettings.backpack); // 背包勾選
  const glassesBox = makeCheck("👓 戴眼鏡", playerSettings.glasses); // 眼鏡勾選
  [backpackBox, glassesBox].forEach((box) => box.addEventListener("change", () => applyCharacterForm(selects, backpackBox, glassesBox))); // 勾選後立刻套用
  const controls = document.createElement("div"); controls.innerHTML = "⌨️ 方向鍵移動・點地面走過去・左鍵拖曳旋轉視角・滾輪縮放<br>📝 答題時按 1～4 選答案、Enter 繼續"; Object.assign(controls.style, { margin: "14px 0", padding: "14px 16px", borderRadius: "12px", background: "#f4f2ec", color: "#5c6b70", fontSize: "16px" }); card.appendChild(controls); // 操作說明
  settingsStartButton = document.createElement("button"); settingsStartButton.type = "button"; settingsStartButton.textContent = "開始冒險"; // 開始按鈕
  Object.assign(settingsStartButton.style, { padding: "14px 32px", border: "0", borderRadius: "14px", background: "#1f2a30", color: "#ffffff", font: "bold 18px sans-serif", cursor: "pointer" }); // 深色按鈕
  settingsStartButton.addEventListener("click", () => openSettings(false)); // 點擊後關閉視窗開始遊戲
  card.appendChild(settingsStartButton); // 加入卡片
  settingsOverlay.appendChild(card); // 卡片放進遮罩
  document.body.appendChild(settingsOverlay); // 加入網頁
} // 結束開場說明與角色設定

function getSettingValue(key) { // 把目前設定轉成下拉選單的值
  if (key === "bottom") return playerSettings.skirt ? "skirt" : "pants"; // 下身
  const value = playerSettings[key]; // 讀取設定
  return typeof value === "number" ? String(value) : value; // 顏色轉成文字
} // 結束設定值轉換

function applyCharacterForm(selects, backpackBox, glassesBox) { // 讀取表單並更新玩家外觀
  playerSettings.gender = selects.gender.value; // 性別
  playerSettings.age = selects.age.value; // 年齡
  playerSettings.hairStyle = selects.hairStyle.value; // 髮型
  playerSettings.hairColor = Number(selects.hairColor.value); // 髮色
  playerSettings.shirtColor = Number(selects.shirtColor.value); // 上衣顏色
  playerSettings.skirt = selects.bottom.value === "skirt"; // 是否穿裙子
  playerSettings.pantsColor = playerSettings.skirt ? 0xf7a8c4 : 0x394b60; // 裙子粉紅色、褲子深藍色
  playerSettings.hat = selects.hat.value; // 帽子
  playerSettings.pet = selects.pet.value; // 隨行小動物
  playerSettings.backpack = backpackBox.checked; // 背包
  playerSettings.glasses = glassesBox.checked; // 眼鏡
  updatePlayerAppearance(); // 重建玩家外觀
  sendMultiplayerAppearance(); // 同步更新後的角色造型
} // 結束表單套用

function openSettings(open) { // 打開或關閉角色設定視窗
  settingsOpen = open; // 記錄狀態
  settingsOverlay.style.display = open ? "flex" : "none"; // 顯示或隱藏
  if (open) { settingsStartButton.textContent = "繼續冒險"; playerDestination = null; } // 再次打開時按鈕改成繼續冒險
  else {
    playerStatus.textContent = "點擊平台或橋面移動，走進光柱挑戰單字！";
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (typeof MP !== "undefined") {
      if (!MP.joined) MP.connect(SERVER_URL, { name: playerSettings.nickname, look: 0, room: "" });
      else MP.rename(playerSettings.nickname);
      sendMultiplayerAppearance();
    }
  } // 關閉後顯示操作提示並同步暱稱與造型
} // 結束設定視窗開關

function buildQuizPanel() { // 建立英語單字選擇題面板
  quizPanel = document.createElement("section"); // 建立題目容器
  quizPanel.setAttribute("aria-label", "英語集章題目"); // 設定題目面板無障礙名稱
  Object.assign(quizPanel.style, { position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: "30", width: "min(460px, calc(100vw - 32px))", padding: "22px", borderRadius: "16px", background: "rgba(255, 255, 255, 0.98)", boxShadow: "0 10px 32px rgba(34, 69, 78, 0.3)", color: "#263b42", font: "16px/1.5 sans-serif", boxSizing: "border-box" }); // 設定置中的白色圓角卡片
  quizPanel.hidden = true; // 初始隱藏題目
  quizBadgeElement = document.createElement("span"); // 建立紅色題號標籤
  Object.assign(quizBadgeElement.style, { display: "inline-block", padding: "3px 12px", borderRadius: "999px", background: "#e2534a", color: "#ffffff", fontSize: "13px", fontWeight: "bold" }); // 設定紅色膠囊題號外觀
  quizPanel.appendChild(quizBadgeElement); // 將題號標籤加入題目面板
  quizQuestionElement = document.createElement("p"); // 建立單字題目
  Object.assign(quizQuestionElement.style, { margin: "12px 0 16px", fontSize: "21px", fontWeight: "bold", color: "#1f2f35", lineHeight: "1.5" }); // 題目文字
  quizPanel.appendChild(quizQuestionElement); // 將題目加入題目面板
  quizOptionsElement = document.createElement("div"); // 建立四個選項的容器
  Object.assign(quizOptionsElement.style, { display: "grid", gap: "10px" }); // 讓四個選項上下排列
  quizPanel.appendChild(quizOptionsElement); // 將選項容器加入題目面板
  quizFeedbackElement = document.createElement("div"); // 建立答題結果與解析區
  quizFeedbackElement.setAttribute("aria-live", "polite"); // 讓螢幕閱讀器讀出答題結果
  Object.assign(quizFeedbackElement.style, { display: "none", marginTop: "14px", padding: "12px 14px", borderRadius: "10px", fontSize: "15px", lineHeight: "1.6" }); // 設定解析區外觀（作答後才顯示）
  quizPanel.appendChild(quizFeedbackElement); // 將解析區加入題目面板
  quizContinueButton = document.createElement("button"); // 建立「繼續」按鈕
  quizContinueButton.type = "button"; // 避免按鈕觸發表單提交
  quizContinueButton.textContent = "繼續"; // 設定按鈕文字
  Object.assign(quizContinueButton.style, { display: "none", marginTop: "14px", padding: "10px 22px", border: "0", borderRadius: "10px", background: "#1f2a30", color: "#ffffff", font: "bold 15px sans-serif", cursor: "pointer" }); // 設定深色圓角按鈕外觀
  quizContinueButton.addEventListener("click", closeStampQuiz); // 點擊後關閉題目
  quizPanel.appendChild(quizContinueButton); // 將按鈕加入題目面板
  quizLaterButton = document.createElement("button"); // 建立「稍後再答」按鈕
  quizLaterButton.type = "button"; // 避免按鈕觸發表單提交
  quizLaterButton.textContent = "稍後再答"; // 設定按鈕文字
  Object.assign(quizLaterButton.style, { display: "none", marginTop: "16px", padding: "10px 22px", border: "0", borderRadius: "10px", background: "#1f2a30", color: "#ffffff", font: "bold 15px sans-serif", cursor: "pointer" }); // 與繼續按鈕相同的深色圓角樣式
  quizLaterButton.addEventListener("click", skipStampQuiz); // 點擊後先跳過這題
  quizPanel.appendChild(quizLaterButton); // 將按鈕加入題目面板
  document.body.appendChild(quizPanel); // 將題目面板加入網頁
  document.addEventListener("keydown", (event) => { // 支援用鍵盤 1～4 作答、Enter 繼續
    if (!activeQuizMarker || quizPanel.hidden) return; // 沒有題目時不處理
    if (quizContinueButton.style.display !== "none" && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); closeStampQuiz(); return; } // 作答後按 Enter 或空白鍵繼續
    if (quizLaterButton.style.display !== "none" && event.key === "Escape") { skipStampQuiz(); return; } // 作答前按 Esc 稍後再答
    const number = Number.parseInt(event.key, 10); // 讀取按下的數字
    if (number >= 1 && number <= 4 && quizOptionButtons[number - 1] && !quizOptionButtons[number - 1].disabled) quizOptionButtons[number - 1].click(); // 用數字鍵選答案
  }); // 結束鍵盤作答監聽
} // 結束英語選擇題面板建立

function createVocabularyQuestion(marker) { // 為集章點產生不重複的英語單字題
  const availableWords = vocabularyWords.filter((word) => word.english !== marker.lastQuestionWord); // 排除該點上一次出現的單字
  const word = availableWords[Math.floor(Math.random() * availableWords.length)]; // 隨機抽取國中常見單字
  const askEnglish = marker.lastQuestionDirection === null ? marker.id % 2 === 0 : !marker.lastQuestionDirection; // 首題交錯方向，重答時切換中英翻譯方向
  const correctAnswer = askEnglish ? word.chinese : word.english; // 依題目方向取得正確答案
  const distractors = vocabularyWords.filter((entry) => entry !== word).map((entry) => askEnglish ? entry.chinese : entry.english); // 取得其他單字作為干擾選項
  for (let index = distractors.length - 1; index > 0; index -= 1) { // 隨機打亂干擾選項
    const swapIndex = Math.floor(Math.random() * (index + 1)); // 選擇交換位置
    [distractors[index], distractors[swapIndex]] = [distractors[swapIndex], distractors[index]]; // 交換兩個選項
  } // 結束干擾選項洗牌
  const options = [correctAnswer].concat(distractors.slice(0, 3)); // 建立一個正確答案與三個干擾選項
  for (let index = options.length - 1; index > 0; index -= 1) { // 隨機打亂四個答案選項
    const swapIndex = Math.floor(Math.random() * (index + 1)); // 選擇交換位置
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]]; // 交換兩個答案選項
  } // 結束答案選項洗牌
  return {
    word: word.english,
    askEnglish: askEnglish,
    options: options,
    answerIndex: options.indexOf(correctAnswer)
  }; // 傳回題目、四個答案與正確答案索引
} // 結束英語單字題產生

function styleQuizOption(button, state) { // 依作答狀態設定選項外觀：normal 一般、correct 綠色、wrong 紅色
  const colors = { normal: { border: "#e3ddd2", background: "#faf8f4", badge: "#1f2a30" }, correct: { border: "#5fb36b", background: "#ecf7ee", badge: "#5fb36b" }, wrong: { border: "#d9534f", background: "#fdf0ef", badge: "#d9534f" } }[state]; // 三種狀態的配色
  button.style.border = "2px solid " + colors.border; // 設定選項邊框顏色
  button.style.background = colors.background; // 設定選項底色
  button.querySelector("span").style.background = colors.badge; // 設定左側數字圓圈顏色
} // 結束選項外觀設定

function showStampQuiz(marker) { // 顯示集章點對應的英語單字題
  const question = createVocabularyQuestion(marker); // 產生該集章點下一題
  marker.lastQuestionWord = question.word; // 保存單字以避免下次重複出題
  marker.lastQuestionDirection = question.askEnglish; // 保存翻譯方向以便下次切換
  marker.currentQuestion = question; // 保存目前題目的正確答案
  activeQuizMarker = marker; // 設定目前作答的集章點
  quizBadgeElement.textContent = "第 " + marker.id + " 題・" + marker.name; // 在紅色標籤顯示題號與地點
  const entry = vocabularyWords.find((item) => item.english === question.word); // 取得這個單字的完整資料
  question.entry = entry; // 保存單字資料供解析使用
  quizQuestionElement.textContent = question.askEnglish ? "英文單字 \"" + entry.english + "\" 的中文意思是？" : "中文「" + entry.chinese + "」的英文單字是？"; // 考中文：英文單字加引號問中文意思；考英文：中文加引號問英文單字
  quizFeedbackElement.style.display = "none"; // 隱藏上一次的解析
  quizContinueButton.style.display = "none"; // 隱藏繼續按鈕
  quizLaterButton.style.display = "inline-block"; // 作答前顯示稍後再答
  quizOptionsElement.textContent = ""; // 清除上一次題目的選項
  quizOptionButtons = []; // 清空選項按鈕清單
  question.options.forEach((option, index) => { // 依序建立四個答案按鈕
    const button = document.createElement("button"); // 建立單一答案按鈕
    button.type = "button"; // 避免按鈕觸發表單提交
    Object.assign(button.style, { display: "flex", alignItems: "center", gap: "12px", width: "100%", padding: "12px 14px", borderRadius: "12px", color: "#263b42", font: "16px sans-serif", textAlign: "left", cursor: "pointer", boxSizing: "border-box" }); // 設定橫向圓角選項外觀
    const badge = document.createElement("span"); // 建立左側數字圓圈
    badge.textContent = String(index + 1); // 顯示選項編號 1～4
    Object.assign(badge.style, { display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "0 0 26px", width: "26px", height: "26px", borderRadius: "50%", color: "#ffffff", fontSize: "13px", fontWeight: "bold" }); // 設定黑色圓形編號
    const label = document.createElement("span"); // 建立選項文字
    label.textContent = option; // 顯示答案內容
    button.appendChild(badge); // 將編號加入按鈕
    button.appendChild(label); // 將文字加入按鈕
    styleQuizOption(button, "normal"); // 套用一般狀態外觀
    button.addEventListener("click", () => submitStampAnswer(marker, index)); // 處理答案選擇
    quizOptionsElement.appendChild(button); // 將答案按鈕加入題目面板
    quizOptionButtons.push(button); // 保存按鈕供作答後上色
  }); // 結束答案按鈕建立
  quizPanel.hidden = false; // 顯示題目面板
  playerStatus.style.color = "#536a70"; // 還原移動狀態提示顏色
  playerStatus.textContent = "挑戰單字中：" + marker.name; // 在左上角顯示正在作答
} // 結束英語單字題顯示

function submitStampAnswer(marker, selectedIndex) { // 檢查答案、上色並顯示解析
  if (activeQuizMarker !== marker || !marker.currentQuestion) return; // 忽略非目前題目或已作答的點擊
  const question = marker.currentQuestion; // 取得目前題目
  const correct = selectedIndex === question.answerIndex; // 判定是否答對
  quizOptionButtons.forEach((button) => { button.disabled = true; button.style.cursor = "default"; }); // 作答後鎖住所有選項
  styleQuizOption(quizOptionButtons[question.answerIndex], "correct"); // 正確答案一律顯示綠色
  if (!correct) styleQuizOption(quizOptionButtons[selectedIndex], "wrong"); // 選錯的答案顯示紅色
  const entry = question.entry; // 取得單字資料
  quizFeedbackElement.textContent = ""; // 清除舊解析
  const title = document.createElement("strong"); // 建立結果標題
  title.textContent = correct ? "✅ 答對了！集章點已變成綠色！" : "❌ 答錯了！離開圓圈再回來挑戰新題。"; // 依結果顯示標題
  title.style.display = "block"; // 讓標題獨立一行
  const detail = document.createElement("div"); // 建立解析內容
  detail.textContent = entry.english + " (" + entry.pos + ") 是「" + entry.chinese + "」。例句：" + entry.example + "（" + entry.exampleZh + "）"; // 顯示詞性、意思與例句
  quizFeedbackElement.appendChild(title); // 將標題加入解析區
  quizFeedbackElement.appendChild(detail); // 將解析加入解析區
  quizFeedbackElement.style.background = correct ? "#ecf7ee" : "#fdf0ef"; // 答對淺綠底、答錯淺紅底
  quizFeedbackElement.style.color = correct ? "#24553a" : "#7a2620"; // 答對深綠字、答錯深紅字
  quizFeedbackElement.style.display = "block"; // 顯示解析區
  quizContinueButton.style.display = "inline-block"; // 顯示繼續按鈕
  quizLaterButton.style.display = "none"; // 作答後隱藏稍後再答
  marker.currentQuestion = null; // 清除題目，避免重複作答
  marker.lastAnswerCorrect = correct; // 保存結果供左上角顯示勾叉
  if (correct) { // 答對時完成集章
    marker.stamped = true; // 標記集章點答題完成
    setStampMarkerState(marker, "done"); // 答對的集章點變成綠色並顯示打勾
    playerStatus.style.color = "#26804a"; // 將狀態文字設為綠色
    playerStatus.textContent = "✓ 答對了！已完成集章：" + marker.name; // 顯示答對提示
    const completedCount = stampSites.filter((site) => site.stamped).length;
    if (typeof MP !== "undefined") MP.progress(completedCount, 1); // 回報答對集章進度
    broadcastNews(completedCount >= stampSites.length ? "finish" : "correct", { site: marker.name, n: completedCount }); // 在聊天室廣播答題喜訊
  } else { // 答錯時要求重新進入
    marker.awaitingReentry = true; // 要求玩家離開集章點後才能再出新題
    setStampMarkerState(marker, "wrong"); // 答錯的集章點暫時變成紅色
    playerStatus.style.color = "#c0392b"; // 將狀態文字設為紅色
    playerStatus.textContent = "✗ 答錯了，離開後再回來挑戰新題。"; // 顯示答錯提示
  } // 結束結果處理
  selectedStampId = marker.id; // 選取目前集章點
  updateStampProgress(); // 更新左上角答題符號
  quizContinueButton.focus(); // 讓 Enter 可以直接繼續
} // 結束答案檢查

function skipStampQuiz() { // 按下稍後再答：先關閉題目，不算答錯
  const marker = activeQuizMarker; // 取得目前題目的集章點
  if (!marker || !marker.currentQuestion) return; // 已作答或沒有題目時不處理
  marker.currentQuestion = null; // 清除這題，下次回來出新題
  marker.awaitingReentry = true; // 先離開圓圈，再走回來才會重新出題
  activeQuizMarker = null; // 清除目前作答題目
  quizPanel.hidden = true; // 收起題目面板
  playerDestination = null; // 停止先前的移動目標
  playerStatus.style.color = "#536a70"; // 一般提示顏色
  playerStatus.textContent = "已先跳過「" + marker.name + "」，離開後再回來就能作答"; // 提示之後可以再回來
} // 結束稍後再答

function closeStampQuiz() { // 按下繼續後關閉題目、讓玩家可以移動
  if (activeQuizMarker && !activeQuizMarker.stamped) setStampMarkerState(activeQuizMarker, "idle"); // 答錯的集章點關閉後恢復平台配色，等待再次挑戰
  activeQuizMarker = null; // 清除目前作答題目
  quizPanel.hidden = true; // 收起題目面板
  playerDestination = null; // 停止先前的移動目標
} // 結束題目關閉
function updateStampProgress() { // 更新左上角集章數量與完成提示
  if (!stampProgressElement || !stampCompleteMessage) return; // 集章面板尚未建立時不更新
  const completedCount = stampSites.filter((marker) => marker.stamped).length; // 計算已完成集章數量
  const indicators = stampSites.map((marker) => marker.stamped ? "✓" : marker.lastAnswerCorrect === false ? "✗" : "○").join(" "); // 依各題狀態顯示勾、叉或未作答圓點
  stampProgressElement.textContent = "答題進度：" + indicators + "（" + completedCount + " / " + stampSites.length + "）"; // 更新左上角答題符號與完成數量
  stampCompleteMessage.style.display = completedCount === stampSites.length ? "block" : "none"; // 集滿所有地點時顯示完成訊息
} // 結束集章進度更新
function normalizeLook(options, pose) { // 整理人物外觀設定，補上預設值
  const gender = options.gender || "male"; // 性別：male 男生、female 女生
  const age = options.age || "adult"; // 年齡：child 小孩、adult 大人、elder 長輩
  return { // 傳回完整外觀
    gender: gender, // 性別
    age: age, // 年齡
    shirtColor: options.shirtColor !== undefined ? options.shirtColor : 0x4c79c7, // 上衣顏色
    pantsColor: options.pantsColor !== undefined ? options.pantsColor : 0x394b60, // 褲子或裙子顏色
    hairColor: options.hairColor !== undefined ? options.hairColor : age === "elder" ? 0xd9d9d9 : 0x3a2a22, // 長輩預設灰白頭髮
    hairStyle: options.hairStyle || (gender === "female" ? (age === "elder" ? "bun" : "long") : "short"), // 女生預設長髮、奶奶預設包包頭
    hat: options.hat || (options.wearHat ? "straw" : "none"), // 帽子種類
    skirt: options.skirt !== undefined ? options.skirt : gender === "female", // 女生預設穿裙子
    glasses: options.glasses !== undefined ? options.glasses : age === "elder", // 長輩預設戴眼鏡
    cane: options.cane !== undefined ? options.cane : age === "elder" && pose === "stand", // 長輩走路拿拐杖
    mustache: options.mustache !== undefined ? options.mustache : gender === "male" && age === "elder", // 爺爺有鬍子
    backpack: Boolean(options.backpack), // 是否背背包
    isPlayer: Boolean(options.isPlayer) // 是否為玩家
  }; // 結束外觀資料
} // 結束外觀整理

function getAgeScale(age) { // 依年齡決定身高比例
  return age === "child" ? 0.72 : age === "elder" ? 0.94 : 1; // 小孩比較矮、長輩稍微矮一點
} // 結束身高比例

function createCharacterModel(parent, options, seated) { // 建立 Q 版大頭人物，支援男女與小孩、大人、長輩
  const pose = seated === true ? "bike" : seated || "stand"; // 姿勢：stand 站立走路、bike 騎車、sit 坐長椅
  const look = normalizeLook(options, pose); // 整理外觀設定
  const root = new THREE.Group(); // 建立人物根群組（用來縮放身高）
  const ageScale = pose === "bike" ? 1 : getAgeScale(look.age); // 騎車時由腳踏車整組縮放
  root.scale.setScalar(ageScale); // 套用身高比例
  parent.add(root); // 將人物加入外層群組
  parent.userData.characterHeight = 1.9 * ageScale; // 記錄人物身高，給名牌定位用
  const shirtMaterial = new THREE.MeshStandardMaterial({ color: look.shirtColor, roughness: 0.84 }); // 上衣材質
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xf6d2b8, roughness: 0.9 }); // 膚色材質
  const hairMaterial = new THREE.MeshStandardMaterial({ color: look.hairColor, roughness: 0.92 }); // 頭髮材質
  const pantsMaterial = new THREE.MeshStandardMaterial({ color: look.pantsColor, roughness: 0.88 }); // 褲子材質
  const shoeMaterial = new THREE.MeshStandardMaterial({ color: look.age === "child" ? 0xff8fa3 : 0xf4eee0, roughness: 0.8 }); // 小孩穿粉紅鞋、大人穿米白鞋
  const lift = pose === "stand" ? 0 : 0.55; // 騎車或坐著時身體抬高
  const hipY = 0.5 + lift; // 髖關節高度
  const bodyCenterY = 0.8 + lift; // 身體中心高度
  const shoulderY = 1.0 + lift; // 肩膀高度
  const headCenterY = 1.45 + lift; // 頭中心高度
  const hunch = look.age === "elder" && pose === "stand" ? 0.14 : 0; // 長輩走路微微駝背
  const body = createCapsuleMesh(0.27, 0.3, shirtMaterial, 12); // 圓胖的身體
  body.position.y = bodyCenterY; // 放在雙腳上方
  body.rotation.x = pose === "bike" ? 0.15 : hunch; // 騎車或長輩身體往前傾
  root.add(body); // 加入人物
  if (look.skirt && pose === "stand") { const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.43, 0.38, 16), pantsMaterial); skirt.position.y = 0.6; skirt.castShadow = true; root.add(skirt); } // 女生站立時穿蓬蓬裙
  const head = new THREE.Group(); // 頭部群組
  head.position.set(0, headCenterY, pose === "bike" ? 0.08 : hunch * 0.6); // 騎車或駝背時頭往前
  root.add(head); // 加入人物
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), skinMaterial); // 大圓臉
  face.castShadow = true; // 投射陰影
  head.add(face); // 加入頭部
  const eyeSize = look.isPlayer ? 0.085 : look.age === "child" ? 0.08 : look.age === "elder" ? 0.06 : 0.072; // 玩家與小孩的眼睛比較大
  const irisMaterial = new THREE.MeshStandardMaterial({ color: look.isPlayer ? 0x6f8fe0 : look.gender === "female" ? 0x8a6bd1 : 0x5aa9d6, roughness: 0.4 }); // 眼珠顏色
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x26304a, roughness: 0.5 }); // 瞳孔與睫毛顏色
  const shineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff }); // 眼睛反光
  [-1, 1].forEach((side) => { // 建立左右眼
    const eyeX = side * 0.13; // 眼睛水平位置
    const iris = new THREE.Mesh(new THREE.SphereGeometry(eyeSize, 12, 10), irisMaterial); iris.position.set(eyeX, 0.02, 0.35); iris.scale.set(1, 1.15, 0.8); head.add(iris); // 大眼珠
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(eyeSize * 0.45, 8, 6), darkMaterial); pupil.position.set(eyeX, 0.01, 0.405); head.add(pupil); // 瞳孔
    const shine = new THREE.Mesh(new THREE.SphereGeometry(eyeSize * 0.25, 6, 5), shineMaterial); shine.position.set(eyeX + 0.025, 0.05, 0.425); head.add(shine); // 大反光點
    const shineSmall = new THREE.Mesh(new THREE.SphereGeometry(eyeSize * 0.12, 5, 4), shineMaterial); shineSmall.position.set(eyeX - 0.02, -0.02, 0.425); head.add(shineSmall); // 小反光點
    if (look.gender === "female") { for (let lash = 0; lash < 2; lash += 1) { const eyelash = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.014), darkMaterial); eyelash.position.set(eyeX + side * (0.055 + lash * 0.02), 0.09 - lash * 0.025, 0.37); eyelash.rotation.z = side * (0.5 + lash * 0.4); head.add(eyelash); } } // 女生有兩根翹睫毛
  }); // 結束眼睛
  const blushMaterial = new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: look.isPlayer || look.age === "child" ? 0.85 : 0.6 }); // 腮紅
  [-1, 1].forEach((side) => { const blush = new THREE.Mesh(new THREE.CircleGeometry(look.isPlayer ? 0.07 : 0.06, 14), blushMaterial); blush.position.set(side * 0.22, -0.08, 0.305); blush.rotation.y = side * 0.62; head.add(blush); }); // 左右腮紅
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 5, 16, Math.PI), new THREE.MeshStandardMaterial({ color: look.gender === "female" ? 0xd9576b : 0x8a4b42, roughness: 0.8 })); // 微笑嘴巴（女生偏粉紅）
  mouth.position.set(0, -0.13, 0.355); mouth.rotation.z = Math.PI; head.add(mouth); // 放在臉下方
  if (look.mustache) { [-1, 1].forEach((side) => { const whisker = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), hairMaterial); whisker.scale.set(1.2, 0.5, 0.6); whisker.position.set(side * 0.055, -0.08, 0.36); whisker.rotation.z = side * -0.3; head.add(whisker); }); } // 爺爺的八字鬍
  if (look.glasses) { const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.5 }); [-1, 1].forEach((side) => { const lens = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.013, 6, 18), frameMaterial); lens.position.set(side * 0.13, 0.02, 0.43); head.add(lens); }); const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.015), frameMaterial); bridge.position.set(0, 0.04, 0.44); head.add(bridge); } // 圓框眼鏡
  addCharacterHair(head, look, hairMaterial); // 依髮型加上頭髮
  if (look.hat !== "none") addCharacterHat(head, look.hat); // 依設定戴帽子
  if (look.backpack) addCharacterBackpack(root, bodyCenterY); // 依設定背背包
  const limbs = []; // 四肢動畫資料
  const armBase = pose === "bike" ? -1.15 : pose === "sit" ? -0.35 : 0; // 騎車手往前握車把、坐著手放腿上
  [-1, 1].forEach((side, index) => { // 建立左右手臂
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.34, shoulderY, hunch * 0.3); // 肩關節
    const arm = createCapsuleMesh(0.085, 0.24, shirtMaterial, 8); arm.position.y = -0.16; shoulder.add(arm); // 短手臂
    const hand = new THREE.Group(); hand.position.y = -0.34; addJointSphere(hand, 0.085, skinMaterial); shoulder.add(hand); // 圓手掌
    if (look.cane && side === 1) { const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.8 })); cane.position.set(0.02, -0.3, 0.06); hand.add(cane); const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.022, 6, 12, Math.PI), cane.material); handle.position.set(0.02, 0.02, 0.06); handle.rotation.y = Math.PI / 2; hand.add(handle); } // 長輩右手拿拐杖
    root.add(shoulder); // 加入人物
    limbs.push({ type: "arm", upper: shoulder, lower: hand, phase: index * Math.PI, baseUpper: armBase, baseLower: 0 }); // 註冊手臂動畫
  }); // 結束手臂
  const legBase = pose === "bike" ? -0.25 : pose === "sit" ? -1.5 : 0; // 騎車腳往前踩、坐著腳伸直往前
  const footBase = pose === "bike" ? 0.2 : pose === "sit" ? 1.4 : 0; // 坐著時腳掌往下垂
  [-1, 1].forEach((side, index) => { // 建立左右腿
    const hip = new THREE.Group(); hip.position.set(side * 0.13, hipY, 0); // 髖關節
    const leg = createCapsuleMesh(0.11, 0.3, pantsMaterial, 8); leg.position.y = -0.205; hip.add(leg); // 短腿
    const foot = new THREE.Group(); foot.position.y = -0.3; // 腳掌樞紐
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), shoeMaterial); shoe.scale.set(1, 0.6, 1.35); shoe.position.set(0, -0.13, 0.05); shoe.castShadow = true; foot.add(shoe); // 圓頭鞋
    hip.add(foot); root.add(hip); // 組合腿部
    limbs.push({ type: "leg", upper: hip, lower: foot, phase: index * Math.PI, baseUpper: legBase, baseLower: footBase }); // 註冊腿部動畫
  }); // 結束腿部
  return limbs; // 傳回四肢資料
} // 結束人物模型建立

function addCharacterHair(head, look, hairMaterial) { // 依髮型建立頭髮
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), hairMaterial); // 蓋住頭頂的頭髮
  cap.position.set(0, 0.03, -0.03); cap.rotation.x = -0.25; cap.castShadow = true; head.add(cap); // 瀏海稍微往前
  if (look.hairStyle === "long") { // 長髮：後髮加兩側髮束
    const back = createCapsuleMesh(0.34, 0.45, hairMaterial, 10); back.position.set(0, -0.28, -0.2); head.add(back); // 後面長髮
    [-1, 1].forEach((side) => { const lock = createCapsuleMesh(0.1, 0.42, hairMaterial, 8); lock.position.set(side * 0.31, -0.28, 0.05); head.add(lock); }); // 兩側髮束
  } else if (look.hairStyle === "ponytail") { // 馬尾：後腦綁起來
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hairMaterial); tie.position.set(0, 0.16, -0.38); head.add(tie); // 綁頭髮的地方
    const tail = createCapsuleMesh(0.12, 0.3, hairMaterial, 8); tail.position.set(0, -0.12, -0.47); tail.rotation.x = 0.35; head.add(tail); // 垂下來的馬尾
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 6, 12), new THREE.MeshStandardMaterial({ color: 0xff5f8f })); ribbon.position.set(0, 0.16, -0.44); head.add(ribbon); // 粉紅髮圈
  } else if (look.hairStyle === "bun") { // 包包頭
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), hairMaterial); bun.position.set(0, 0.4, -0.15); bun.castShadow = true; head.add(bun); // 頭頂圓圓的包包
  } else if (look.hairStyle === "curly") { // 捲髮：一顆一顆蓬蓬的
    for (let index = -2; index <= 2; index += 1) { const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), hairMaterial); puff.position.set(index * 0.15, 0.33 - Math.abs(index) * 0.06, -0.05); head.add(puff); } // 頭頂捲毛
    [-1, 1].forEach((side) => { const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), hairMaterial); puff.position.set(side * 0.36, 0.05, -0.06); head.add(puff); }); // 兩側捲毛
  } // 短髮只有頭頂那一層
} // 結束頭髮建立

function addCharacterHat(head, hatType) { // 依種類建立帽子
  if (hatType === "cap") { // 棒球帽
    const capMaterial = new THREE.MeshStandardMaterial({ color: 0x3a6fd8, roughness: 0.7 }); // 藍色帽子
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), capMaterial); crown.position.y = 0.06; crown.castShadow = true; head.add(crown); // 帽頂
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.3), capMaterial); brim.position.set(0, 0.1, 0.45); head.add(brim); // 往前的帽簷
  } else if (hatType === "beanie") { // 毛帽
    const knit = new THREE.MeshStandardMaterial({ color: 0xe0483e, roughness: 0.95 }); // 紅色毛線
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), knit); crown.scale.y = 1.15; crown.position.y = 0.05; crown.castShadow = true; head.add(crown); // 帽身
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.06, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })); band.rotation.x = Math.PI / 2; band.position.y = 0.08; head.add(band); // 白色反摺
    const pompom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), band.material); pompom.position.y = 0.56; head.add(pompom); // 頂端毛球
  } else { // 草帽
    const straw = new THREE.MeshStandardMaterial({ color: 0xffd45c, roughness: 0.76 }); // 黃色草帽
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 16), straw); brim.position.y = 0.22; brim.castShadow = true; head.add(brim); // 寬帽沿
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), straw); crown.position.y = 0.2; head.add(crown); // 帽冠
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.06, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xe0483e, side: THREE.DoubleSide })); ribbon.position.y = 0.25; head.add(ribbon); // 紅色緞帶
  } // 結束帽子種類
} // 結束帽子建立

function addPetCompanion(parent, kind) { // 在人物身旁加入牽繩小動物（dog 小狗、cat 小貓、rabbit 兔子）
  const petKind = kind === true || !kind ? "dog" : kind; // 舊設定 true 代表小狗
  const pet = new THREE.Group(); // 寵物群組
  pet.position.set(0.62, 0, 0.05); // 放在人物右側
  const furColor = petKind === "cat" ? 0xa3a3ad : petKind === "rabbit" ? 0xf6f1ea : 0xd49b5c; // 毛色
  const fur = new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.92 }); // 毛皮材質
  const body = createCapsuleMesh(0.12, petKind === "rabbit" ? 0.12 : 0.26, fur, 8); body.rotation.x = Math.PI / 2; body.position.set(0, 0.24, 0); pet.add(body); // 身體
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), fur); head.position.set(0, 0.36, 0.22); head.castShadow = true; pet.add(head); // 頭
  makeEyes(pet, 0.055, 0.39, 0.34, 0.022); // 眼睛
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), new THREE.MeshBasicMaterial({ color: petKind === "dog" ? 0x222222 : 0xff8fa3 })); nose.position.set(0, 0.34, 0.36); pet.add(nose); // 鼻子
  if (petKind === "dog") { [-1, 1].forEach((side) => { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8a5a32 })); ear.scale.set(0.6, 1.3, 0.5); ear.position.set(side * 0.13, 0.33, 0.2); pet.add(ear); }); } // 小狗下垂耳朵
  if (petKind === "cat") { [-1, 1].forEach((side) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 4), fur); ear.position.set(side * 0.08, 0.5, 0.2); pet.add(ear); }); const tail = createCapsuleMesh(0.025, 0.25, fur, 6); tail.position.set(0, 0.42, -0.26); tail.rotation.x = -0.4; pet.add(tail); } // 小貓尖耳朵與翹尾巴
  if (petKind === "rabbit") { [-1, 1].forEach((side) => { const ear = createCapsuleMesh(0.035, 0.18, fur, 6); ear.position.set(side * 0.05, 0.58, 0.18); ear.rotation.z = side * -0.15; pet.add(ear); }); } // 兔子長耳朵
  [-1, 1].forEach((side) => { [-1, 1].forEach((frontBack) => { const leg = createCapsuleMesh(0.035, 0.08, fur, 6); leg.position.set(side * 0.08, 0.1, frontBack * 0.12); pet.add(leg); }); }); // 四隻短腿
  parent.add(pet); // 加入人物群組
  const leash = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), new THREE.MeshStandardMaterial({ color: 0xe0483e, roughness: 0.8 })); leash.position.set(0.47, 0.5, 0.12); leash.rotation.z = -0.6; parent.add(leash); // 紅色牽繩
} // 結束寵物建立

function createWalker(characterOptions) { // 建立一位步行人物
  const person = new THREE.Group(); // 人物群組
  person.userData.limbs = createCharacterModel(person, characterOptions, false); // 建立人物模型
  if (characterOptions.pet && characterOptions.pet !== "none") addPetCompanion(person, characterOptions.pet); // 依設定牽小動物
  return person; // 傳回人物
} // 結束步行人物建立

function createWalkingGroup(members) { // 建立一起走路的一組人（例如爸爸牽小孩）
  const group = new THREE.Group(); // 整組群組
  group.userData.limbs = []; // 收集所有人的四肢
  members.forEach((member, index) => { const person = createWalker(member.look); person.position.x = member.side; group.add(person); person.userData.limbs.forEach((limb) => { group.userData.limbs.push(Object.assign({}, limb, { phase: limb.phase + index * 1.3 })); }); }); // 每個人左右排開，步伐錯開
  return group; // 傳回整組
} // 結束一組人建立

function createCyclist(characterOptions) { // 建立騎腳踏車的人
  const cyclist = new THREE.Group(); // 騎士群組
  const bike = new THREE.Group(); // 腳踏車群組
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x273b42, roughness: 0.78 }); // 輪胎材質
  const wheelGeometry = new THREE.TorusGeometry(0.43, 0.065, 6, 10); // 輪胎形狀
  [-0.78, 0.78].forEach((wheelX) => { const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial); wheel.position.set(wheelX, 0.47, 0); wheel.castShadow = true; bike.add(wheel); }); // 前後輪
  const frameMaterial = new THREE.MeshStandardMaterial({ color: characterOptions.bikeColor || 0xffcb43, roughness: 0.64 }); // 車架顏色
  addBikeBar(bike, frameMaterial, [-0.78, 0.47, 0], [-0.15, 0.47, 0]); // 後下叉
  addBikeBar(bike, frameMaterial, [-0.15, 0.47, 0], [0.43, 0.47, 0]); // 下管
  addBikeBar(bike, frameMaterial, [-0.78, 0.47, 0], [0.05, 0.98, 0]); // 上管
  addBikeBar(bike, frameMaterial, [0.05, 0.98, 0], [0.43, 0.47, 0]); // 前斜管
  addBikeBar(bike, wheelMaterial, [0.78, 0.47, 0], [0.42, 1.38, 0]); // 前叉
  addBikeBar(bike, wheelMaterial, [0.42, 1.38, -0.42], [0.42, 1.38, 0.42]); // 橫向車把
  addBikeBar(bike, frameMaterial, [-0.15, 0.47, 0], [-0.1, 1.02, 0]); // 座管
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.24), wheelMaterial); saddle.position.set(-0.08, 1.04, 0); bike.add(saddle); // 座墊
  bike.rotation.y = -Math.PI / 2; // 車頭朝前
  cyclist.add(bike); // 加入騎士群組
  cyclist.userData.limbs = createCharacterModel(cyclist, characterOptions, true); // 坐上腳踏車
  const scale = characterOptions.age === "child" ? 0.78 : 1; // 小孩騎小台腳踏車
  cyclist.scale.setScalar(scale); // 套用大小
  cyclist.userData.characterHeight = 2.4 * scale; // 記錄高度
  return cyclist; // 傳回騎士
} // 結束騎士建立

function createCapsuleGeometry(radius, cylinderLength, radialSegments) { // 以旋轉曲線建立完整膠囊幾何
  const profile = []; // 建立膠囊側面輪廓點
  for (let index = 0; index <= 4; index += 1) { // 取樣下半球輪廓
    const angle = -Math.PI / 2 + (Math.PI / 2) * (index / 4); // 計算下半球角度
    profile.push(new THREE.Vector2(radius * Math.cos(angle), -cylinderLength / 2 + radius * Math.sin(angle))); // 加入下半球輪廓點
  } // 結束下半球取樣
  for (let index = 0; index <= 4; index += 1) { // 取樣上半球輪廓
    const angle = (Math.PI / 2) * (index / 4); // 計算上半球角度
    profile.push(new THREE.Vector2(radius * Math.cos(angle), cylinderLength / 2 + radius * Math.sin(angle))); // 加入上半球輪廓點
  } // 結束上半球取樣
  const geometry = new THREE.LatheGeometry(profile, radialSegments); // 將輪廓旋轉成膠囊表面
  geometry.computeVertexNormals(); // 計算法線以呈現平滑膠囊表面
  return geometry; // 傳回膠囊幾何
} // 結束膠囊幾何建立

function createCapsuleMesh(radius, cylinderLength, material, radialSegments) { // 建立可直接加入人物的膠囊網格
  const mesh = new THREE.Mesh(createCapsuleGeometry(radius, cylinderLength, radialSegments), material); // 建立膠囊網格
  mesh.castShadow = true; // 讓膠囊部位投射陰影
  mesh.receiveShadow = true; // 讓膠囊部位接收陰影
  return mesh; // 傳回膠囊網格
} // 結束膠囊網格建立

function addJointSphere(group, radius, material) { // 在關節群組中心加入球狀關節
  const joint = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), material); // 建立球形關節
  joint.castShadow = true; // 讓關節投射陰影
  group.add(joint); // 將關節球加入樞紐群組
} // 結束關節球建立
function addCharacterBackpack(parent, bodyCenterY) { // 依設定在人物背後建立背包
  const backpackMaterial = new THREE.MeshStandardMaterial({ color: 0x806344, roughness: 0.9 }); // 建立背包材質
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), backpackMaterial); // 建立背包本體
  backpack.position.set(0, bodyCenterY, -0.3); // 將背包放在軀幹後方
  backpack.castShadow = true; // 讓背包投射陰影
  parent.add(backpack); // 將背包加入人物
  [-1, 1].forEach((side) => { // 建立背包肩帶
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.055), backpackMaterial); // 建立單側背帶
    strap.position.set(side * 0.17, bodyCenterY, -0.19); // 將背帶繞過肩膀
    parent.add(strap); // 將背帶加入人物
  }); // 結束肩帶建立
} // 結束背包建立
function addBikeBar(group, material, start, end) { // 依兩端點建立腳踏車桿件
  const from = new THREE.Vector3(start[0], start[1], start[2]); // 建立桿件起點向量
  const to = new THREE.Vector3(end[0], end[1], end[2]); // 建立桿件終點向量
  const direction = new THREE.Vector3().subVectors(to, from); // 計算桿件方向
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, direction.length(), 6), material); // 建立細圓柱桿件
  bar.position.copy(from).add(to).multiplyScalar(0.5); // 將桿件放在兩點中間
  bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()); // 將圓柱旋轉至兩點方向
  bar.castShadow = true; // 讓桿件投射陰影
  group.add(bar); // 將桿件加入腳踏車
} // 結束腳踏車桿件建立

function handleWheel(event) { // 以滑鼠滾輪調整攝影機縮放
  if (settingsOpen) return; // 設定視窗開著時讓視窗自己捲動
  event.preventDefault(); // 避免頁面跟著滾動
  viewSize = THREE.MathUtils.clamp(viewSize + event.deltaY * 0.025, 17, 60); // 限制縮放距離範圍
  updateCameraPosition(); // 依新距離與目前角度更新攝影機位置
} // 結束滾輪縮放

function updateCameraPosition() { // 依水平角度與俯視角度計算攝影機位置
  const horizontalDistance = Math.cos(cameraElevation) * viewSize; // 計算攝影機水平距離
  camera.position.set(cameraTarget.x + Math.sin(cameraYaw) * horizontalDistance, cameraTarget.y + Math.sin(cameraElevation) * viewSize, cameraTarget.z + Math.cos(cameraYaw) * horizontalDistance); // 更新攝影機環繞追蹤目標的位置
  camera.lookAt(cameraTarget); // 讓攝影機注視追蹤目標
} // 結束攝影機位置更新

function handleCameraPointerDown(event) { // 左鍵按下時開始攝影機拖曳
  if (event.button !== 0) return; // 忽略非左鍵的滑鼠按鍵
  isCameraDragging = true; // 設定攝影機為拖曳狀態
  lastPointerX = event.clientX; // 記錄拖曳起始水平位置
  lastPointerY = event.clientY; // 記錄拖曳起始垂直位置
  cameraDragStartX = event.clientX; // 記錄辨識點擊與拖曳的水平起點
  cameraDragStartY = event.clientY; // 記錄辨識點擊與拖曳的垂直起點
  cameraDragMoved = false; // 重設本次左鍵操作的拖曳狀態
  renderer.domElement.style.cursor = "grabbing"; // 顯示正在拖曳的游標
  renderer.domElement.setPointerCapture(event.pointerId); // 持續接收畫布外的拖曳移動
  event.preventDefault(); // 避免拖曳時選取頁面內容
} // 結束左鍵按下處理

function handleCameraPointerMove(event) { // 依滑鼠拖曳方向旋轉攝影機
  if (!isCameraDragging) return; // 未按住左鍵時不旋轉攝影機
  let deltaX = event.clientX - lastPointerX; // 計算滑鼠水平移動距離
  let deltaY = event.clientY - lastPointerY; // 計算滑鼠垂直移動距離
  if (!cameraDragMoved) { // 確認目前操作是否仍可能是單純點擊
    const totalX = event.clientX - cameraDragStartX; // 計算自按下左鍵起的水平位移
    const totalY = event.clientY - cameraDragStartY; // 計算自按下左鍵起的垂直位移
    if (totalX * totalX + totalY * totalY < 16) { // 忽略四像素以內的手部微小晃動
      lastPointerX = event.clientX; // 更新目前水平位置
      lastPointerY = event.clientY; // 更新目前垂直位置
      return; // 保留這次操作為點擊
    } // 結束點擊位移判定
    cameraDragMoved = true; // 標記本次操作為攝影機拖曳
    deltaX = totalX; // 將起始水平位移納入攝影機旋轉
    deltaY = totalY; // 將起始垂直位移納入攝影機俯視角調整
  } // 結束拖曳門檻判定
  lastPointerX = event.clientX; // 更新上一次水平位置
  lastPointerY = event.clientY; // 更新上一次垂直位置
  cameraYaw -= deltaX * 0.005; // 依水平拖曳旋轉攝影機
  cameraElevation = THREE.MathUtils.clamp(cameraElevation - deltaY * 0.005, THREE.MathUtils.degToRad(15), THREE.MathUtils.degToRad(50)); // 依垂直拖曳調整俯視角並限制在十五至五十度
  updateCameraPosition(); // 套用新的攝影機方向
} // 結束攝影機拖曳移動

function handleCameraPointerUp(event) { // 左鍵放開或指標取消時結束拖曳
  if (!isCameraDragging) return; // 若目前沒有拖曳則不需處理
  const shouldMovePlayer = event.type === "pointerup" && !cameraDragMoved; // 判定本次操作是否為玩家移動點擊
  isCameraDragging = false; // 清除攝影機拖曳狀態
  renderer.domElement.style.cursor = "grab"; // 恢復可拖曳游標
  if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId); // 釋放滑鼠指標控制權
  cameraDragMoved = false; // 清除本次操作的拖曳狀態
  if (shouldMovePlayer && !activeQuizMarker && !selectStampLabelAt(event.clientX, event.clientY)) movePlayerToScreenPoint(event.clientX, event.clientY); // 題目未顯示時才接受場景點擊移動
} // 結束左鍵放開處理

function movePlayerToScreenPoint(screenX, screenY) { // 將玩家移動至滑鼠點擊的平台或橋面
  const bounds = renderer.domElement.getBoundingClientRect(); // 取得 Three.js 畫布在頁面中的位置
  const pointer = new THREE.Vector2((screenX - bounds.left) / bounds.width * 2 - 1, -((screenY - bounds.top) / bounds.height) * 2 + 1); // 將滑鼠座標轉換為標準裝置座標
  const raycaster = new THREE.Raycaster(); // 建立場景射線投射器
  camera.updateMatrixWorld(true); // 更新攝影機世界矩陣
  scene.updateMatrixWorld(true); // 更新平台與橋面的世界矩陣
  raycaster.setFromCamera(pointer, camera); // 依攝影機與滑鼠位置建立射線
  const intersections = raycaster.intersectObjects(walkableSurfaces, false); // 僅檢查平台與橋面可行走區
  if (intersections.length === 0) { // 確認點擊位置是否落在可行走區域
    playerStatus.textContent = "請點擊平台或橋面移動"; // 提示玩家選擇可行走地面
    return; // 不將角色移至水面或場景外
  } // 結束可行走區域檢查
  const destination = intersections[0].point; // 取得最近的地面交點
  playerDestination = new THREE.Vector3(destination.x, destination.y + 0.01, destination.z); // 設定角色移動目標位置
  playerStatus.textContent = "玩家正在前往指定位置"; // 顯示角色移動狀態
} // 結束滑鼠點擊移動

function registerMovementObstacle(x, z, radius) { // 註冊玩家移動時需避開的圓形障礙
  movementObstacles.push({ x: x, z: z, radius: radius }); // 保存障礙中心與半徑
} // 結束障礙註冊

function getWalkableHeight(x, z) { // 以垂直射線確認角色下方的平台或橋面
  walkableRaycaster.ray.origin.set(x, 8, z); // 將射線起點放在場景上方
  walkableRaycaster.ray.direction.set(0, -1, 0); // 讓射線垂直向下
  walkableRaycaster.near = 0; // 允許由射線起點開始檢查
  walkableRaycaster.far = 12; // 限制射線只檢查平台高度範圍
  const intersections = walkableRaycaster.intersectObjects(walkableSurfaces, false); // 僅檢查平台與橋面
  return intersections.length ? intersections[0].point.y : null; // 傳回最近可行走表面的高度
} // 結束地面支撐檢查

const FOOT_CHECK_POINTS = [[0, 0]].concat(Array.from({ length: 16 }, (_, index) => [Math.cos(index * Math.PI / 8) * 0.25, Math.sin(index * Math.PI / 8) * 0.25])); // 腳底一圈 17 個檢查點（半徑 0.25）

function hasGroundUnderFeet(x, z) { // 水上安全：腳底整圈都要踩在平台或橋面上，不能有一半懸在水面
  return FOOT_CHECK_POINTS.every((offset) => getWalkableHeight(x + offset[0], z + offset[1]) !== null); // 每個檢查點底下都要有地面
} // 結束腳底地面檢查

function isMovementPositionClear(x, z) { // 檢查目標位置是否仍有地面且沒有撞到障礙
  if (!hasGroundUnderFeet(x, z)) return false; // 禁止角色走到水面或半個身體懸在平台邊緣
  const playerRadius = 0.32; // 為角色保留碰撞半徑
  if (railSegments.some((rail) => distanceToSegment(x, z, rail) < playerRadius)) return false; // 不能穿過橋梁欄杆
  const nowX = playerCharacter.position.x; // 目前玩家水平位置
  const nowZ = playerCharacter.position.z; // 目前玩家深度位置
  const blockedByMoving = getMovingObstacles().some((obstacle) => { const limit = obstacle.radius + playerRadius; const next = Math.hypot(x - obstacle.x, z - obstacle.z); const now = Math.hypot(nowX - obstacle.x, nowZ - obstacle.z); return next < limit && next < now; }); // 不能走進路人或動物，但被靠近時可以往外走開
  if (blockedByMoving) return false; // 碰到會移動的東西就停下
  return !movementObstacles.some((obstacle) => { // 檢查玩家是否進入任一障礙範圍
    const dx = x - obstacle.x; // 計算玩家與障礙的水平距離
    const dz = z - obstacle.z; // 計算玩家與障礙的深度距離
    const radius = obstacle.radius + playerRadius; // 合併障礙與玩家半徑
    return dx * dx + dz * dz < radius * radius; // 判定兩個圓形碰撞範圍是否重疊
  }); // 結束障礙檢查
} // 結束移動位置檢查

function tryMovePlayer(x, z, targetX, targetZ) { // 移動角色並在碰撞時沿障礙邊緣滑行
  const currentX = playerCharacter.position.x; // 保存目前角色水平位置
  const currentZ = playerCharacter.position.z; // 保存目前角色深度位置
  let destination = null; // 保存可行走的候選位置
  if (isMovementPositionClear(x, z)) { // 優先嘗試完整移動向量
    destination = { x: x, z: z }; // 接受完整移動
  } else { // 完整移動受阻時分別測試單一軸向
    const candidates = []; // 保存可沿障礙邊緣滑行的候選位置
    if (isMovementPositionClear(x, currentZ)) candidates.push({ x: x, z: currentZ }); // 嘗試沿 X 軸滑動
    if (isMovementPositionClear(currentX, z)) candidates.push({ x: currentX, z: z }); // 嘗試沿 Z 軸滑動
    candidates.sort((a, b) => (a.x - targetX) ** 2 + (a.z - targetZ) ** 2 - ((b.x - targetX) ** 2 + (b.z - targetZ) ** 2)); // 優先選擇較接近目的地的滑動方向
    destination = candidates[0] || null; // 若兩側都受阻則保持原地
  } // 結束碰撞滑動判定
  if (!destination) return false; // 沒有安全移動位置時回報未移動
  const groundY = getWalkableHeight(destination.x, destination.z); // 取得目標位置的可行走表面高度
  playerCharacter.position.set(destination.x, groundY + 0.01, destination.z); // 將角色限制在平台或橋面上
  return true; // 回報角色已移動
} // 結束碰撞滑行移動

function updatePlayerMovement(delta, p) { // 更新鍵盤或滑鼠目的地移動與步行動畫
  if (!playerCharacter || !playerAvatar) return; // 玩家角色尚未建立時不更新
  if (activeQuizMarker || settingsOpen) { // 題目或設定視窗顯示時暫停玩家移動
    animateCharacterLimbs(playerAvatar.userData.limbs, playerPhase, false, false); // 保持人物站立姿勢
    return; // 等待玩家完成目前題目
  } // 結束答題期間的移動鎖定
  let isWalking = false; // 記錄玩家是否正在移動
  const typing = document.activeElement && ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName); // 在聊天框打字時不移動角色
  const horizontal = typing ? 0 : (p.keyIsDown(p.RIGHT_ARROW) ? 1 : 0) - (p.keyIsDown(p.LEFT_ARROW) ? 1 : 0); // 計算左右鍵輸入
  const vertical = typing ? 0 : (p.keyIsDown(p.UP_ARROW) ? 1 : 0) - (p.keyIsDown(p.DOWN_ARROW) ? 1 : 0); // 計算上下鍵輸入
  if (horizontal || vertical) { // 按住方向鍵時依攝影機視角移動
    playerDestination = null; // 方向鍵操作取消先前滑鼠目的地
    const length = Math.hypot(horizontal, vertical); // 正規化斜向輸入避免加速
    const rightX = Math.cos(cameraYaw); // 計算畫面右方在世界座標中的 X 分量
    const rightZ = -Math.sin(cameraYaw); // 計算畫面右方在世界座標中的 Z 分量
    const forwardX = -Math.sin(cameraYaw); // 計算畫面上方在世界座標中的 X 分量
    const forwardZ = -Math.cos(cameraYaw); // 計算畫面上方在世界座標中的 Z 分量
    const moveX = (rightX * horizontal + forwardX * vertical) / length * 3.2 * delta; // 換算斜視角並計算 X 軸移動量
    const moveZ = (rightZ * horizontal + forwardZ * vertical) / length * 3.2 * delta; // 換算斜視角並計算 Z 軸移動量
    isWalking = tryMovePlayer(playerCharacter.position.x + moveX, playerCharacter.position.z + moveZ, playerCharacter.position.x + moveX, playerCharacter.position.z + moveZ); // 移動並在障礙邊緣滑行
    if (isWalking) playerCharacter.rotation.y = Math.atan2(moveX, moveZ); // 讓人物面向移動方向
  } else if (playerDestination) { // 確認玩家目前有滑鼠移動目標
    const deltaX = playerDestination.x - playerCharacter.position.x; // 計算目標水平距離
    const deltaZ = playerDestination.z - playerCharacter.position.z; // 計算目標深度距離
    const distance = Math.sqrt(deltaX * deltaX + deltaZ * deltaZ); // 計算玩家到目標的平面距離
    if (distance > 0.06) { // 確認玩家尚未抵達目標
      const step = Math.min(distance, 3.2 * delta); // 計算本影格可移動距離
      const moveX = (deltaX / distance) * step; // 計算本影格 X 軸移動量
      const moveZ = (deltaZ / distance) * step; // 計算本影格 Z 軸移動量
      isWalking = tryMovePlayer(playerCharacter.position.x + moveX, playerCharacter.position.z + moveZ, playerDestination.x, playerDestination.z); // 移動並在障礙邊緣滑行
      if (isWalking) playerCharacter.rotation.y = Math.atan2(moveX, moveZ); // 讓人物面向移動方向
      else { playerDestination = null; playerStatus.textContent = "前面是水邊或欄杆，走到這裡就好囉"; } // 被水邊或欄杆擋住時停下來，不會一直卡著
    } else { // 玩家已抵達設定目的地
      playerCharacter.position.x = playerDestination.x; // 對齊目標水平位置
      playerCharacter.position.z = playerDestination.z; // 對齊目標深度位置
      playerCharacter.position.y = playerDestination.y; // 對齊目標平台或橋面高度
      playerDestination = null; // 清除已抵達的移動目標
      playerStatus.textContent = "已抵達，點擊平台或橋面繼續移動"; // 顯示抵達提示
    } // 結束移動距離判定
  } // 結束玩家目標移動
  checkStampArrival(); // 判定玩家是否已走進任一集章圓圈
  if (isWalking) playerPhase += delta * 8; // 僅在行走時推進玩家四肢動畫
  animateCharacterLimbs(playerAvatar.userData.limbs, playerPhase, false, isWalking); // 更新玩家肩肘與髖膝關節
} // 結束玩家移動更新

function checkStampArrival() { // 玩家走進橘色圓圈時顯示英語單字題
  if (activeQuizMarker) return; // 一次只顯示一個集章點題目
  const marker = stampSites.find((site) => { // 尋找玩家所在的未完成集章點
    if (site.stamped) return false; // 略過已答對的集章點
    const deltaX = playerCharacter.position.x - site.x; // 計算玩家與集章點的水平距離
    const deltaZ = playerCharacter.position.z - site.z; // 計算玩家與集章點的深度距離
    const distanceSquared = deltaX * deltaX + deltaZ * deltaZ; // 計算玩家與集章點距離平方
    if (site.awaitingReentry) { // 答錯後需先離開集章點才能重新出題
      if (distanceSquared > (site.triggerRadius + 0.35) ** 2) site.awaitingReentry = false; // 離開緩衝範圍後解除重新出題鎖定
      return false; // 本影格不對仍在離開過程中的玩家出題
    } // 結束重新進入鎖定檢查
    return distanceSquared <= site.triggerRadius * site.triggerRadius; // 檢查玩家是否進入集章圓圈
  }); // 結束集章點搜尋
  if (!marker) return; // 玩家不在未完成集章點範圍時不出題
  playerDestination = null; // 停止前往下一個位置
  selectedStampId = marker.id; // 選取目前答題的集章點
  showStampQuiz(marker); // 顯示該地點的英語選擇題
} // 結束集章判定

function updateScene(delta, p) { // 由 p5.js 主迴圈更新場景動畫
  animatedPeople.forEach((person) => { // 更新每一位移動中的人物
    const route = person.route; // 取得人物路徑設定
    person.phase += delta * route.stepRate; // 推進手腳擺動（長輩走得比較慢）
    person.progress = (person.progress + route.progressSpeed * delta) % 1; // 讓人物沿路徑持續往返
    const forward = person.progress < 0.5; // 判斷人物是否正向前往目的地
    const travel = forward ? person.progress * 2 : (1 - person.progress) * 2; // 計算往返路徑上的移動比例
    const start = route.path.start; // 取得路線起點
    const end = route.path.end; // 取得路線終點
    const position = { x: start.x + (end.x - start.x) * travel, z: start.z + (end.z - start.z) * travel }; // 計算目前在路線上的位置
    person.group.position.set(position.x, 0.36 + Math.sin(travel * Math.PI) * 0.025, position.z); // 沿橋面移動人物
    const moveX = forward ? end.x - start.x : start.x - end.x; // 計算目前前進方向的 X 分量
    const moveZ = forward ? end.z - start.z : start.z - end.z; // 計算目前前進方向的 Z 分量
    const targetHeading = Math.atan2(moveX, moveZ); // 人物臉朝 +Z，所以用 atan2(X, Z) 讓臉和車頭朝前進方向
    if (person.heading === null) person.heading = targetHeading; // 第一次直接面向前進方向
    let turn = targetHeading - person.heading; // 計算需要轉動的角度
    turn = Math.atan2(Math.sin(turn), Math.cos(turn)); // 取最短的轉向方向
    person.heading += turn * Math.min(1, delta * 6); // 掉頭時平滑轉身，不會瞬間翻轉
    person.group.rotation.y = person.heading; // 套用人物面向
    animateCharacterLimbs(person.group.userData.limbs, person.phase, route.cyclist, true); // 更新行人與騎士的關節動畫
  }); // 結束人物動畫更新
  const sceneTime = p.millis() / 1000; // 取得場景經過的秒數
  themedAnimators.forEach((animate) => animate(sceneTime, delta)); // 更新兔子、鴿子、螃蟹、海鷗、帆船等動畫
  updatePlayerMovement(delta, p); // 更新玩家角色的鍵盤/點擊移動與步行動畫
  if (typeof MP !== "undefined") {
    MP.move(playerCharacter.position.x, playerCharacter.position.z, playerCharacter.rotation.y); // 同步位置與面向
  }
  cameraFollowTarget.copy(playerCharacter.position); // 取得玩家目前位置作為攝影機追蹤目標
  cameraFollowTarget.y += 0.4; // 將攝影機焦點調整至玩家身體高度
  cameraTarget.lerp(cameraFollowTarget, 1 - Math.exp(-5 * delta)); // 平滑追蹤玩家並避免攝影機瞬移
  updateCameraPosition(); // 依最新追蹤位置更新攝影機
  renderer.render(scene, camera); // 繪製目前場景
} // 結束場景更新與渲染

function animateCharacterLimbs(limbs, phase, cyclist, moving) { // 依角色移動狀態更新肩肘與髖膝角度
  limbs.forEach((limb) => { // 逐一更新人物四肢關節
    const swing = moving ? Math.sin(phase + limb.phase) * 0.55 : 0; // 計算移動時的交替擺動角度
    if (cyclist && limb.type === "leg") { // 依騎乘姿勢讓騎士腿部踩踏
      limb.upper.rotation.x = limb.baseUpper + swing * 0.7; // 擺動騎士髖關節
      limb.lower.rotation.x = limb.baseLower - swing * 0.55; // 反向擺動騎士膝關節
    } else if (cyclist) { // 固定騎士手臂握把姿勢
      limb.upper.rotation.x = limb.baseUpper + swing * 0.05; // 輕微擺動騎士肩關節
      limb.lower.rotation.x = limb.baseLower; // 維持騎士手肘握把姿勢
    } else if (limb.type === "leg") { // 依步行姿勢擺動大腿與小腿
      limb.upper.rotation.x = limb.baseUpper + swing * 0.72; // 前後擺動髖關節
      limb.lower.rotation.x = limb.baseLower + Math.max(0, -swing) * 0.55; // 在腿部後擺時彎曲膝關節
    } else { // 依步行姿勢擺動上臂與前臂
      limb.upper.rotation.x = limb.baseUpper - swing * 0.58; // 反向前後擺動肩關節
      limb.lower.rotation.x = limb.baseLower + Math.max(0, swing) * 0.28; // 配合手臂擺動彎曲手肘
    } // 結束手腳姿勢分支
  }); // 結束關節動畫更新
} // 結束人物四肢動畫

function resizeThreeScene() { // 配合視窗尺寸調整 Three.js 畫布
  if (!renderer || !camera) return; // 場景尚未初始化時不執行尺寸更新
  camera.aspect = window.innerWidth / window.innerHeight; // 更新攝影機畫面比例
  camera.fov = camera.aspect < 0.75 ? 72 : 42; // 窄螢幕加寬視角以完整顯示場景
  camera.updateProjectionMatrix(); // 套用新的攝影機投影矩陣
  renderer.setSize(window.innerWidth, window.innerHeight); // 更新渲染器尺寸
} // 結束尺寸調整

// ==================== 主題平台：地面花紋、裝飾與會動的動物 ====================
let railSegments = []; // 保存橋梁欄杆線段，避免玩家穿越欄杆
let themedAnimators = []; // 保存每一格要更新的動物與物品動畫
let movingCreatures = []; // 保存會擋住玩家的移動動物

function createGroundTexture(theme) { // 依主題畫出地面花紋貼圖
  const canvas = document.createElement("canvas"); // 建立貼圖畫布
  canvas.width = 256; // 設定貼圖寬度
  canvas.height = 256; // 設定貼圖高度
  const context = canvas.getContext("2d"); // 取得繪圖環境
  let seed = theme.length * 97 + 13; // 設定固定亂數種子，每次花紋都一樣
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // 產生 0～1 的亂數
  if (theme === "forest") { // 森林草地：綠色草皮加深淺草點
    context.fillStyle = "#8cc66a"; // 設定草地底色
    context.fillRect(0, 0, 256, 256); // 塗滿草地底色
    for (let index = 0; index < 520; index += 1) { context.fillStyle = random() < 0.5 ? "#79b659" : "#a3d57f"; context.fillRect(random() * 256, random() * 256, 3 + random() * 4, 3 + random() * 4); } // 點上深淺不同的小草點
  } else if (theme === "garden") { // 花園廣場：米色棋盤地磚
    context.fillStyle = "#f1e5ca"; // 設定地磚底色
    context.fillRect(0, 0, 256, 256); // 塗滿地磚底色
    for (let row = 0; row < 8; row += 1) for (let column = 0; column < 8; column += 1) if ((row + column) % 2 === 0) { context.fillStyle = "#e5d3ae"; context.fillRect(column * 32, row * 32, 32, 32); } // 交錯塗上較深的地磚
    context.strokeStyle = "#cbb68b"; // 設定磚縫顏色
    context.lineWidth = 2; // 設定磚縫寬度
    for (let line = 0; line <= 256; line += 32) { context.beginPath(); context.moveTo(line, 0); context.lineTo(line, 256); context.stroke(); context.beginPath(); context.moveTo(0, line); context.lineTo(256, line); context.stroke(); } // 畫出直橫磚縫
  } else { // 海濱觀景台：木頭甲板
    for (let row = 0; row < 8; row += 1) { context.fillStyle = row % 2 ? "#c99a62" : "#bb8a52"; context.fillRect(0, row * 32, 256, 32); context.fillStyle = "#8a5f36"; context.fillRect(0, row * 32, 256, 2); const offset = (row % 2) * 64; for (let x = offset; x < 256; x += 128) context.fillRect(x, row * 32, 2, 32); } // 畫出交錯排列的木板與木板縫
  } // 結束主題花紋
  const texture = new THREE.CanvasTexture(canvas); // 將畫布轉成 Three.js 貼圖
  texture.encoding = THREE.sRGBEncoding; // 設定貼圖色彩空間
  texture.wrapS = THREE.RepeatWrapping; // 允許水平重複
  texture.wrapT = THREE.RepeatWrapping; // 允許垂直重複
  texture.repeat.set(2, 2); // 在平台上重複兩次讓花紋更細
  return texture; // 傳回地面貼圖
} // 結束地面貼圖建立

function addThemeGround(platform) { // 在平台頂面鋪上主題地面
  const material = new THREE.MeshStandardMaterial({ map: createGroundTexture(platform.theme), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); // 建立地面材質並避免和平台頂面閃爍
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9.96, 9.96), material); // 建立覆蓋平台頂面的平面
  ground.rotation.x = -Math.PI / 2; // 將平面轉成水平
  ground.position.set(platform.x, platform.topY + 0.003, platform.z); // 貼在平台頂面上
  ground.receiveShadow = true; // 讓地面接收陰影
  scene.add(ground); // 將地面加入場景
} // 結束主題地面建立

function addPalmTree(x, groundY, z) { // 建立海濱椰子樹
  registerMovementObstacle(x, z, 0.5); // 將椰子樹幹加入玩家碰撞範圍
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x9a6b3f, roughness: 0.9 }); // 建立椰子樹幹材質
  for (let segment = 0; segment < 6; segment += 1) { const part = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - segment * 0.01, 0.18 - segment * 0.01, 0.5, 7), trunkMaterial); part.position.set(x + segment * 0.06, groundY + 0.25 + segment * 0.47, z); part.rotation.z = -0.1; part.castShadow = true; scene.add(part); } // 疊出微微彎曲的一節一節樹幹
  const top = new THREE.Group(); // 建立樹葉群組
  top.position.set(x + 0.33, groundY + 2.95, z); // 將樹葉放在樹幹頂端
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x3f9a55, roughness: 0.85, flatShading: true }); // 建立椰子葉材質
  for (let leafIndex = 0; leafIndex < 7; leafIndex += 1) { const pivot = new THREE.Group(); pivot.rotation.y = leafIndex * Math.PI * 2 / 7; const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.34), leafMaterial); leaf.position.x = 0.62; leaf.rotation.z = -0.4; leaf.castShadow = true; pivot.add(leaf); top.add(pivot); } // 七片往下垂的椰子葉
  const coconutMaterial = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.8 }); // 建立椰子材質
  for (let index = 0; index < 3; index += 1) { const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), coconutMaterial); coconut.position.set(Math.cos(index * 2.1) * 0.15, -0.12, Math.sin(index * 2.1) * 0.15); top.add(coconut); } // 掛上三顆椰子
  scene.add(top); // 將樹葉加入場景
  themedAnimators.push((time) => { top.rotation.z = Math.sin(time * 1.3 + x) * 0.05; top.rotation.x = Math.cos(time * 1.1 + z) * 0.04; }); // 讓椰子葉隨海風輕輕搖晃
} // 結束椰子樹建立

function addFlowerCluster(x, groundY, z, colors) { // 建立一小叢不會擋路的花
  colors.forEach((color, index) => { const angle = index * 2.4; const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 4), new THREE.MeshStandardMaterial({ color: 0x4f9a4c })); stem.position.set(x + Math.cos(angle) * 0.15, groundY + 0.11, z + Math.sin(angle) * 0.15); scene.add(stem); const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: color, roughness: 0.7 })); bloom.position.set(stem.position.x, groundY + 0.24, stem.position.z); scene.add(bloom); }); // 每朵花由莖和圓形花朵組成
} // 結束花叢建立

function addMushroom(x, groundY, z, scale) { // 建立森林小蘑菇
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.07 * scale, 0.18 * scale, 7), new THREE.MeshStandardMaterial({ color: 0xf5ecd8 })); // 建立蘑菇柄
  stem.position.set(x, groundY + 0.09 * scale, z); // 將蘑菇柄放在地上
  scene.add(stem); // 將蘑菇柄加入場景
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe0483e, roughness: 0.6 })); // 建立紅色蘑菇傘
  cap.position.set(x, groundY + 0.17 * scale, z); // 將蘑菇傘放在柄上
  scene.add(cap); // 將蘑菇傘加入場景
} // 結束蘑菇建立

function makeEyes(parent, x, y, z, size) { // 在動物臉上加一對小黑眼睛
  [-1, 1].forEach((side) => { const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 5), new THREE.MeshBasicMaterial({ color: 0x222222 })); eye.position.set(side * x, y, z); parent.add(eye); }); // 左右各一顆
} // 結束動物眼睛建立

function addHoppingRabbit(platform, centerX, centerZ, radius, speed, phase, color) { // 建立繞圈蹦蹦跳的兔子
  const rabbit = new THREE.Group(); // 建立兔子群組
  const fur = new THREE.MeshStandardMaterial({ color: color, roughness: 0.9 }); // 建立兔子毛色
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), fur); body.scale.set(1, 0.85, 1.25); body.position.y = 0.2; body.castShadow = true; rabbit.add(body); // 圓圓的身體
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), fur); head.position.set(0, 0.38, 0.2); rabbit.add(head); // 圓圓的頭
  [-1, 1].forEach((side) => { const ear = createCapsuleMesh(0.045, 0.18, fur, 6); ear.position.set(side * 0.06, 0.6, 0.16); ear.rotation.z = side * -0.15; rabbit.add(ear); }); // 長長的耳朵
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshStandardMaterial({ color: 0xffffff })); tail.position.set(0, 0.25, -0.26); rabbit.add(tail); // 白色毛球尾巴
  makeEyes(rabbit, 0.07, 0.42, 0.33, 0.025); // 加上眼睛
  scene.add(rabbit); // 將兔子加入場景
  movingCreatures.push({ object: rabbit, radius: 0.3 }); // 讓玩家不會穿過兔子
  themedAnimators.push((time) => { const angle = time * speed + phase; rabbit.position.set(platform.x + centerX + Math.cos(angle) * radius, platform.topY + Math.abs(Math.sin(time * 6 + phase)) * 0.22, platform.z + centerZ + Math.sin(angle) * radius); rabbit.rotation.y = Math.atan2(-Math.sin(angle), Math.cos(angle)) * Math.sign(speed); }); // 繞圈移動並一跳一跳
} // 結束兔子建立

function addButterfly(platform, centerX, centerZ, phase, color) { // 建立飛來飛去的蝴蝶
  const butterfly = new THREE.Group(); // 建立蝴蝶群組
  const wingMaterial = new THREE.MeshStandardMaterial({ color: color, side: THREE.DoubleSide, roughness: 0.6 }); // 建立翅膀材質
  const wings = [-1, 1].map((side) => { const pivot = new THREE.Group(); const wing = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), wingMaterial); wing.position.x = side * 0.1; wing.rotation.x = -Math.PI / 2; pivot.add(wing); butterfly.add(pivot); return pivot; }); // 左右兩片圓翅膀
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 4), new THREE.MeshBasicMaterial({ color: 0x333333 })); body.rotation.x = Math.PI / 2; butterfly.add(body); // 細細的身體
  scene.add(butterfly); // 將蝴蝶加入場景
  themedAnimators.push((time) => { const t = time + phase; const x = platform.x + centerX + Math.sin(t * 0.7) * 1.6; const z = platform.z + centerZ + Math.sin(t * 0.9 + phase) * 1.4; butterfly.position.set(x, platform.topY + 1.3 + Math.sin(t * 2.3) * 0.3, z); butterfly.rotation.y = Math.atan2(Math.cos(t * 0.7) * 0.7, Math.cos(t * 0.9 + phase) * 0.9); const flap = Math.sin(t * 18) * 0.9; wings[0].rotation.z = flap; wings[1].rotation.z = -flap; }); // 飄來飄去並拍動翅膀
} // 結束蝴蝶建立

function addPigeon(platform, centerX, centerZ, radius, speed, phase) { // 建立邊走邊啄地的鴿子
  const pigeon = new THREE.Group(); // 建立鴿子群組
  const feather = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.85 }); // 建立灰色羽毛
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), feather); body.scale.set(0.85, 0.85, 1.3); body.position.y = 0.16; body.castShadow = true; pigeon.add(body); // 胖胖的身體
  const neck = new THREE.Group(); neck.position.set(0, 0.24, 0.1); pigeon.add(neck); // 建立會點頭的脖子
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: 0x5f7f8a, roughness: 0.7 })); head.position.set(0, 0.04, 0.05); neck.add(head); // 帶綠光的頭
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 5), new THREE.MeshStandardMaterial({ color: 0xe5a03a })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.03, 0.13); neck.add(beak); // 橘色小嘴
  makeEyes(neck, 0.045, 0.07, 0.1, 0.014); // 加上眼睛
  scene.add(pigeon); // 將鴿子加入場景
  movingCreatures.push({ object: pigeon, radius: 0.22 }); // 讓玩家不會穿過鴿子
  themedAnimators.push((time) => { const angle = time * speed + phase; pigeon.position.set(platform.x + centerX + Math.cos(angle) * radius, platform.topY, platform.z + centerZ + Math.sin(angle) * radius); pigeon.rotation.y = Math.atan2(-Math.sin(angle), Math.cos(angle)); neck.rotation.x = Math.max(0, Math.sin(time * 7 + phase)) * 0.9; }); // 繞小圈走路並低頭啄地
} // 結束鴿子建立

function addPinwheel(platform, offsetX, offsetZ) { // 建立會轉動的花園風車
  const x = platform.x + offsetX; // 計算風車水平位置
  const z = platform.z + offsetZ; // 計算風車深度位置
  registerMovementObstacle(x, z, 0.2); // 將風車桿加入碰撞範圍
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pole.position.set(x, platform.topY + 0.8, z); pole.castShadow = true; scene.add(pole); // 白色風車桿
  const wheel = new THREE.Group(); wheel.position.set(x, platform.topY + 1.6, z + 0.06); scene.add(wheel); // 建立會旋轉的風車頭
  [0xff6b6b, 0xffd93d, 0x6bcB77, 0x4d96ff].forEach((color, index) => { const blade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 3), new THREE.MeshStandardMaterial({ color: color, flatShading: true, side: THREE.DoubleSide })); blade.scale.z = 0.25; blade.position.set(Math.cos(index * Math.PI / 2) * 0.2, Math.sin(index * Math.PI / 2) * 0.2, 0); blade.rotation.z = index * Math.PI / 2 - Math.PI / 2; wheel.add(blade); }); // 四片彩色扇葉
  themedAnimators.push((time, delta) => { wheel.rotation.z -= delta * 3; }); // 風車不停旋轉
} // 結束風車建立

function addTelescope(platform, offsetX, offsetZ) { // 建立觀景台望遠鏡
  const x = platform.x + offsetX; const z = platform.z + offsetZ; // 計算望遠鏡位置
  registerMovementObstacle(x, z, 0.35); // 將望遠鏡加入碰撞範圍
  const metal = new THREE.MeshStandardMaterial({ color: 0x3e6f8a, roughness: 0.5, metalness: 0.3 }); // 建立藍色金屬材質
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 1.1, 8), metal); post.position.set(x, platform.topY + 0.55, z); post.castShadow = true; scene.add(post); // 望遠鏡支柱
  const head = new THREE.Group(); head.position.set(x, platform.topY + 1.15, z); scene.add(head); // 建立會慢慢轉動的鏡筒
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.6, 10), metal); tube.rotation.x = Math.PI / 2 - 0.25; tube.position.z = 0.1; tube.castShadow = true; head.add(tube); // 斜斜朝向海面的鏡筒
  themedAnimators.push((time) => { head.rotation.y = Math.sin(time * 0.4) * 0.9; }); // 鏡筒左右慢慢轉，像有人在看風景
} // 結束望遠鏡建立

function addBeachUmbrella(platform, offsetX, offsetZ) { // 建立海灘陽傘
  const x = platform.x + offsetX; const z = platform.z + offsetZ; // 計算陽傘位置
  registerMovementObstacle(x, z, 0.35); // 將陽傘桿加入碰撞範圍
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pole.position.set(x, platform.topY + 1, z); scene.add(pole); // 陽傘桿
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xff6b6b, flatShading: true })); canopy.position.set(x, platform.topY + 2.05, z); canopy.castShadow = true; scene.add(canopy); // 紅色傘面
  const stripe = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.46, 8, 1, true, 0, Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true })); stripe.position.copy(canopy.position); scene.add(stripe); // 白色條紋
} // 結束陽傘建立

function addCrab(platform, centerX, centerZ, range, phase) { // 建立橫著走的小螃蟹
  const crab = new THREE.Group(); // 建立螃蟹群組
  const shell = new THREE.MeshStandardMaterial({ color: 0xe5533d, roughness: 0.7 }); // 建立紅色殼
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), shell); body.scale.set(1.3, 0.55, 1); body.position.y = 0.14; body.castShadow = true; crab.add(body); // 扁扁的身體
  const claws = [-1, 1].map((side) => { const claw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), shell); claw.scale.set(1, 0.7, 1.3); claw.position.set(side * 0.27, 0.16, 0.16); crab.add(claw); return claw; }); // 兩隻大鉗子
  const legs = []; // 保存會擺動的腳
  [-1, 1].forEach((side) => { for (let index = 0; index < 3; index += 1) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 4), shell); leg.position.set(side * 0.27, 0.07, -0.08 + index * 0.08); leg.rotation.z = side * 0.9; crab.add(leg); legs.push(leg); } }); // 左右各三隻腳
  [-1, 1].forEach((side) => { const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 4), shell); stalk.position.set(side * 0.07, 0.27, 0.1); crab.add(stalk); }); // 眼睛的小柄
  makeEyes(crab, 0.07, 0.33, 0.1, 0.03); // 加上眼睛
  scene.add(crab); // 將螃蟹加入場景
  movingCreatures.push({ object: crab, radius: 0.3 }); // 讓玩家不會穿過螃蟹
  themedAnimators.push((time) => { crab.position.set(platform.x + centerX + Math.sin(time * 0.6 + phase) * range, platform.topY, platform.z + centerZ); legs.forEach((leg, index) => { leg.rotation.x = Math.sin(time * 14 + index) * 0.4; }); claws.forEach((claw, index) => { claw.position.y = 0.16 + Math.max(0, Math.sin(time * 3 + index * Math.PI)) * 0.08; }); }); // 左右橫著走、腳快速擺動、鉗子輪流舉起
} // 結束螃蟹建立

function addSeagull(platform, radius, height, speed, phase) { // 建立在天空繞圈的海鷗
  const gull = new THREE.Group(); // 建立海鷗群組
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }); // 建立白色羽毛
  const body = createCapsuleMesh(0.08, 0.25, white, 8); body.rotation.x = Math.PI / 2; gull.add(body); // 流線型身體
  const wings = [-1, 1].map((side) => { const pivot = new THREE.Group(); const wing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0xdfe6ea })); wing.position.x = side * 0.26; pivot.add(wing); gull.add(pivot); return pivot; }); // 兩片長翅膀
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 5), new THREE.MeshStandardMaterial({ color: 0xf0a030 })); beak.rotation.x = Math.PI / 2; beak.position.z = 0.25; gull.add(beak); // 黃色鳥嘴
  scene.add(gull); // 將海鷗加入場景
  themedAnimators.push((time) => { const angle = time * speed + phase; gull.position.set(platform.x + Math.cos(angle) * radius, platform.topY + height + Math.sin(time * 1.5 + phase) * 0.3, platform.z + Math.sin(angle) * radius); gull.rotation.y = Math.atan2(-Math.sin(angle), Math.cos(angle)); gull.rotation.z = -0.25; const flap = Math.sin(time * 6 + phase) * 0.5; wings[0].rotation.z = flap; wings[1].rotation.z = -flap; }); // 在天空繞圈飛並拍翅膀
} // 結束海鷗建立

function addSailboat(platform, offsetX, offsetZ, range) { // 建立在海上搖晃的小帆船
  const boat = new THREE.Group(); // 建立帆船群組
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.6), new THREE.MeshStandardMaterial({ color: 0x2f6fb0, roughness: 0.6 })); hull.position.y = 0.15; hull.castShadow = true; boat.add(hull); // 藍色船身
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.5), new THREE.MeshStandardMaterial({ color: 0xf2e3c4 })); deck.position.y = 0.34; boat.add(deck); // 米色甲板
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x8a5f36 })); mast.position.set(0, 1.1, 0); boat.add(mast); // 木頭桅桿
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 3), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })); sail.scale.z = 0.08; sail.position.set(0.3, 1.1, 0); boat.add(sail); // 白色三角帆
  scene.add(boat); // 將帆船加入場景
  themedAnimators.push((time) => { boat.position.set(platform.x + offsetX + Math.sin(time * 0.25) * range, -1.35 + Math.sin(time * 1.6) * 0.06, platform.z + offsetZ); boat.rotation.z = Math.sin(time * 1.3) * 0.07; boat.rotation.y = Math.cos(time * 0.25) > 0 ? 0 : Math.PI; }); // 在海上來回航行並隨浪搖晃
} // 結束帆船建立

function addDuck(platform, radius, speed, phase) { // 建立在湖面繞著平台游泳的小鴨
  const duck = new THREE.Group(); // 建立小鴨群組
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffd84d, roughness: 0.7 }); // 建立黃色羽毛
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), yellow); body.scale.set(0.9, 0.75, 1.3); body.position.y = 0.12; duck.add(body); // 圓圓的身體
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), yellow); head.position.set(0, 0.38, 0.2); duck.add(head); // 圓圓的頭
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.12), new THREE.MeshStandardMaterial({ color: 0xff8c2a })); beak.position.set(0, 0.35, 0.36); duck.add(beak); // 橘色扁嘴
  makeEyes(duck, 0.06, 0.42, 0.31, 0.022); // 加上眼睛
  scene.add(duck); // 將小鴨加入場景
  themedAnimators.push((time) => { const angle = time * speed + phase; duck.position.set(platform.x + Math.cos(angle) * radius, -1.35 + Math.sin(time * 2 + phase) * 0.04, platform.z + Math.sin(angle) * radius); duck.rotation.y = Math.atan2(-Math.sin(angle), Math.cos(angle)); }); // 繞著平台游泳並隨水波浮動
} // 結束小鴨建立

function addThemeDecor(platform) { // 依主題放上裝飾與會動的動物
  if (platform.theme === "forest") { // 森林草地：兔子、蝴蝶、蘑菇、湖上的小鴨
    addHoppingRabbit(platform, -3.0, -0.2, 0.6, 0.9, 0, 0xf4efe6); // 白兔繞圈跳
    addHoppingRabbit(platform, 0.3, 3.4, 0.6, -0.8, 2, 0xc9a27a); // 咖啡色兔子反方向繞圈跳
    addButterfly(platform, 0, -1, 0, 0xffa8d8); // 粉紅蝴蝶
    addButterfly(platform, 1, 1, 2.5, 0xffd84d); // 黃色蝴蝶
    [[-4.2, -1.4], [-1.2, 4.3], [4.2, 0.4], [-4.3, 1.6], [0.8, -4.3]].forEach((spot, index) => addMushroom(platform.x + spot[0], platform.topY, platform.z + spot[1], 0.9 + (index % 2) * 0.4)); // 在邊緣散落小蘑菇
    addDuck(platform, 7.6, 0.18, 0); // 湖面上的小鴨一號
    addDuck(platform, 7.6, 0.18, 0.6); // 跟在後面的小鴨二號
  } else if (platform.theme === "garden") { // 花園廣場：鴿子、風車、花叢、蝴蝶
    addPigeon(platform, 2.6, 0.2, 0.5, 0.7, 0); // 鴿子一號繞小圈啄地
    addPigeon(platform, 2.6, 0.2, 0.5, 0.7, Math.PI); // 鴿子二號在對面繞圈
    addPinwheel(platform, 3.6, -1.0); // 轉動的彩色風車
    addButterfly(platform, -1, -2, 1.2, 0xb48cff); // 紫色蝴蝶
    [[-4.3, -1.6], [-1.3, 4.3], [4.4, 1.0], [0.6, 4.4], [4.4, -4.4]].forEach((spot) => addFlowerCluster(platform.x + spot[0], platform.topY, platform.z + spot[1], [0xff7aa2, 0xffd84d, 0xffffff, 0xb48cff])); // 在邊緣種小花叢
  } else if (platform.theme === "seaside") { // 海濱觀景台：望遠鏡、陽傘、螃蟹、海鷗、帆船
    addTelescope(platform, 3.2, 0.2); // 會轉動的望遠鏡
    addBeachUmbrella(platform, -3.0, 0.3); // 紅白海灘陽傘
    addCrab(platform, 0, -3.9, 1.5, 0); // 橫著走的螃蟹
    addSeagull(platform, 4, 4.5, 0.5, 0); // 海鷗一號
    addSeagull(platform, 5, 5.2, 0.4, 2); // 海鷗二號
    addSailboat(platform, -8, -3, 2.5); // 海上的小帆船
  } // 結束主題分支
} // 結束主題裝飾

function distanceToSegment(x, z, segment) { // 計算一個點到線段的最短距離
  const dx = segment.bx - segment.ax; const dz = segment.bz - segment.az; // 計算線段方向
  const t = Math.max(0, Math.min(1, ((x - segment.ax) * dx + (z - segment.az) * dz) / (dx * dx + dz * dz))); // 找到線段上最近的位置
  return Math.hypot(x - (segment.ax + dx * t), z - (segment.az + dz * t)); // 傳回最短距離
} // 結束線段距離計算

function getMovingObstacles() { // 取得目前所有會移動的障礙（路人與動物）
  const people = animatedPeople.map((person) => ({ x: person.group.position.x, z: person.group.position.z, radius: person.route.radius })); // 路人與騎車的人
  const animals = movingCreatures.map((creature) => ({ x: creature.object.position.x, z: creature.object.position.z, radius: creature.radius })); // 會移動的動物
  return people.concat(animals); // 合併成一個清單
} // 結束移動障礙取得

// ==================== 明顯的集章點：依地面配色的圓盤、光柱與旋轉徽章 ====================
const stampPalettes = { // 依平台地面安排集章點配色
  forest: { main: 0xe0483e, light: 0xfff1e6, css: "#e0483e" }, // 綠色草地配紅白（像森林裡的紅蘑菇），對比最明顯
  garden: { main: 0xd94f9a, light: 0xfff0f7, css: "#d94f9a" }, // 米色地磚配桃紅（和花叢同色系）
  seaside: { main: 0x1f7fd1, light: 0xffffff, css: "#1f7fd1" } // 木頭甲板配海洋藍白（像救生圈）
}; // 結束集章點配色

function createStampFaceTexture(text, cssColor) { // 畫出徽章正面的編號圖案
  const canvas = document.createElement("canvas"); // 建立徽章畫布
  canvas.width = 128; // 設定畫布寬度
  canvas.height = 128; // 設定畫布高度
  const context = canvas.getContext("2d"); // 取得繪圖環境
  context.fillStyle = cssColor; // 設定徽章底色
  context.beginPath(); context.arc(64, 64, 62, 0, Math.PI * 2); context.fill(); // 畫出彩色圓形底
  context.strokeStyle = "#ffffff"; // 設定白色內圈
  context.lineWidth = 8; // 設定內圈粗細
  context.beginPath(); context.arc(64, 64, 50, 0, Math.PI * 2); context.stroke(); // 畫出白色內圈
  context.fillStyle = "#ffffff"; // 設定文字白色
  context.font = "bold 64px sans-serif"; // 設定大號粗體字
  context.textAlign = "center"; // 文字水平置中
  context.textBaseline = "middle"; // 文字垂直置中
  context.fillText(text, 64, 68); // 寫上編號或打勾
  const texture = new THREE.CanvasTexture(canvas); // 轉成 Three.js 貼圖
  texture.encoding = THREE.sRGBEncoding; // 設定色彩空間
  return texture; // 傳回徽章貼圖
} // 結束徽章貼圖建立

function buildStampMarker(marker) { // 建立一眼就看得到的集章點
  const groundY = marker.groundY; // 取得平台頂面高度
  marker.disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ color: marker.lightColor, transparent: true, opacity: 0.75, depthWrite: false })); // 建立淺色圓盤底
  marker.disc.rotation.x = -Math.PI / 2; // 將圓盤平放
  marker.disc.position.set(marker.x, groundY + 0.025, marker.z); // 放在地面上方一點點避免被地面蓋住
  marker.disc.renderOrder = 1; // 先畫圓盤
  scene.add(marker.disc); // 將圓盤加入場景
  marker.ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.1, 48), new THREE.MeshBasicMaterial({ color: marker.color, side: THREE.DoubleSide, depthWrite: false })); // 建立粗的彩色外圈
  marker.ring.rotation.x = -Math.PI / 2; // 將外圈平放
  marker.ring.position.set(marker.x, groundY + 0.035, marker.z); // 放在圓盤上方
  marker.ring.renderOrder = 2; // 外圈畫在圓盤上面
  scene.add(marker.ring); // 將外圈加入場景
  marker.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: marker.color, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })); // 建立淡淡的光柱，遠遠就看得到
  marker.beam.position.set(marker.x, groundY + 1.2, marker.z); // 光柱從地面往上
  marker.beam.renderOrder = 3; // 光柱最後畫
  scene.add(marker.beam); // 將光柱加入場景
  marker.coinSide = new THREE.MeshStandardMaterial({ color: marker.color, roughness: 0.4, metalness: 0.2 }); // 建立徽章側邊材質
  marker.coinFace = new THREE.MeshBasicMaterial({ map: createStampFaceTexture(String(marker.id), marker.cssColor) }); // 建立徽章正反面材質
  marker.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.09, 32), [marker.coinSide, marker.coinFace, marker.coinFace]); // 建立圓形徽章
  marker.coin.rotation.x = Math.PI / 2; // 讓徽章立起來，正面朝前
  marker.coinHolder = new THREE.Group(); // 建立旋轉用的群組
  marker.coinHolder.position.set(marker.x, groundY + 1.6, marker.z); // 徽章浮在集章點上方
  marker.coinHolder.add(marker.coin); // 將徽章放進群組
  scene.add(marker.coinHolder); // 將徽章加入場景
  const phase = marker.id * 1.3; // 每個集章點動畫錯開
  themedAnimators.push((time, delta) => { // 每一格更新集章點動畫
    marker.coinHolder.rotation.y += delta * (marker.stamped ? 0.6 : 1.6); // 徽章持續旋轉，完成後轉慢一點
    marker.coinHolder.position.y = groundY + 1.6 + Math.sin(time * 2 + phase) * 0.12; // 徽章上下漂浮
    const pulse = marker.stamped ? 1 : 1 + Math.sin(time * 3 + phase) * 0.06; // 未完成時外圈一縮一放
    marker.ring.scale.set(pulse, pulse, 1); // 套用外圈脈動
    marker.beam.material.opacity = marker.stamped ? 0.08 : 0.12 + Math.sin(time * 3 + phase) * 0.04; // 光柱輕輕閃爍
  }); // 結束集章點動畫
} // 結束集章點建立

function setStampMarkerState(marker, state) { // 切換集章點狀態：idle 未完成、wrong 答錯、done 答對
  const color = state === "done" ? 0x43b96b : state === "wrong" ? 0xd9534f : marker.color; // 依狀態決定主色
  marker.ring.material.color.setHex(color); // 更新外圈顏色
  marker.beam.material.color.setHex(color); // 更新光柱顏色
  marker.coinSide.color.setHex(color); // 更新徽章側邊顏色
  marker.disc.material.color.setHex(state === "done" ? 0xe3f6e7 : marker.lightColor); // 更新圓盤底色
  const faceColor = state === "done" ? "#43b96b" : state === "wrong" ? "#d9534f" : marker.cssColor; // 決定徽章正面顏色
  const faceText = state === "done" ? "✓" : state === "wrong" ? "✗" : String(marker.id); // 決定徽章正面文字
  if (marker.coinFace.map) marker.coinFace.map.dispose(); // 釋放舊的徽章貼圖
  marker.coinFace.map = createStampFaceTexture(faceText, faceColor); // 換上新的徽章圖案
  marker.coinFace.needsUpdate = true; // 通知材質更新
} // 結束集章點狀態切換

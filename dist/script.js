const container = document.getElementById("solar-system");
const messageBox = document.getElementById("message");

if (!container || !messageBox || typeof THREE === "undefined") {
  throw new Error("Не найден контейнер солнечной системы или библиотека Three.js.");
}

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  48,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);

const overviewPosition = new THREE.Vector3(0, 95, 135);
camera.position.copy(overviewPosition);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

// ОСВЕЩЕНИЕ
scene.add(new THREE.AmbientLight(0x9bb8d8, 0.22));

const sunlight = new THREE.PointLight(0xffe2b0, 3.8, 350);
sunlight.position.set(0, 0, 0);
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight(0x789acb, 0.25);
fillLight.position.set(-80, 35, -60);
scene.add(fillLight);

const sunGlowLight = new THREE.PointLight(0xffa83d, 2.5, 90);
sunGlowLight.position.set(0, 0, 0);
scene.add(sunGlowLight);

// ЗВЁЗДНОЕ НЕБО
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 3500; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 350,
    (Math.random() - 0.5) * 260,
    (Math.random() - 0.5) * 350
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xc8e5ff,
    size: 0.38,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);

// СОЛНЦЕ
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(4.5, 64, 64),
  new THREE.MeshBasicMaterial({ color: 0xffbd55 })
);

scene.add(sun);

function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    128, 128, 5,
    128, 128, 128
  );

  gradient.addColorStop(0, "rgba(255,230,160,0.9)");
  gradient.addColorStop(0.2, "rgba(255,170,70,0.4)");
  gradient.addColorStop(0.55, "rgba(255,120,30,0.12)");
  gradient.addColorStop(1, "rgba(255,100,20,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}

const sunGlow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createGlowTexture(),
    color: 0xffa83d,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);

sunGlow.scale.set(24, 24, 1);
scene.add(sunGlow);

// ТЕКСТУРЫ ПЛАНЕТ
const textureLoader = new THREE.TextureLoader();
const planetTextures = {};
const planetMaterials = {};

const textureFiles = {
  MERCURY: "2k_mercury.jpg",
  VENUS: "2k_venus_surface.jpg",
  EARTH: "2k_earth_daymap.jpg",
  MARS: "2k_mars.jpg",
  JUPITER: "2k_jupiter.jpg",
  SATURN: "2k_saturn.jpg",
  URANUS: "2k_uranus.jpg",
  NEPTUNE: "2k_neptune.jpg"
};

const textureBaseUrl =
  "https://raw.githubusercontent.com/elymas/solar-simulator/main/public/textures/";

Object.entries(textureFiles).forEach(([name, file]) => {
  textureLoader.load(
    textureBaseUrl + file,

    (texture) => {
      texture.encoding = THREE.sRGBEncoding;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

      planetTextures[name] = texture;

      const material = planetMaterials[name];

      if (material) {
        material.map = texture;
        material.color.set(0xffffff);
        material.needsUpdate = true;
      }

      console.log("Загружена текстура:", name);
    },

    undefined,

    (error) => {
      console.warn("Не удалось загрузить текстуру:", name, error);
    }
  );
});

// ДАННЫЕ АРХИВА
const planetsData = [
  {
    name: "MERCURY",
    theme: "THE BEGINNING · NEW CHAPTERS",
    color: 0xaaa9a5,
    size: 0.8,
    distance: 10,
    speed: 0.85,
    message: `Среди бесконечного количества случайностей наши пути однажды пересеклись. И я очень рада, что именно ты стал частью моей истории.

Сегодня начинается ещё одна глава твоей собственной жизни. Я желаю тебе встречать каждый новый день с интересом, не бояться начинать что-то с нуля и никогда не думать, что для каких-то мечтаний уже поздно.

Пусть впереди будет ещё множество прекрасных начал, неожиданных открытий и счастливых событий.`,
    fact: `На Меркурии существует водяной лёд!

Несмотря на близость к Солнцу, в глубоких кратерах возле полюсов планеты есть участки, куда никогда не попадает солнечный свет. Там обнаружены залежи водяного льда, сохранившиеся благодаря постоянной тени.`
  },
  {
    name: "VENUS",
    theme: "LOVE · AFFECTION · HAPPINESS",
    color: 0xe6a75b,
    size: 1.15,
    distance: 16,
    speed: 0.62,
    message: `Я хочу пожелать тебе как можно больше счастья. Такого, которое не зависит от обстоятельств и не требует особенного повода.

Пусть рядом всегда будут люди, с которыми можно быть собой, пусть каждый день приносит хотя бы маленькую причину улыбнуться, а в твоей жизни никогда не заканчивается место для любви, нежности и приятных моментов.

И пусть ты никогда не сомневаешься в том, насколько сильно можешь быть любим.`,
    fact: `На Венере может идти металлический снег!

На вершинах некоторых гор обнаружены необычные яркие отложения. Учёные предполагают, что это могут быть металлические соединения, оседающие из атмосферы. Среди возможных веществ называют соединения свинца и висмута. Это пока научная гипотеза, а не непосредственно наблюдавшийся снег.`
  },
  {
    name: "EARTH",
    theme: "CONNECTION · MEMORIES · HOME",
    color: 0x368bd2,
    size: 1.3,
    distance: 23,
    speed: 0.46,
    message: `Пусть впереди тебя ждут удивительные путешествия, новые впечатления и тысячи моментов, которые захочется сохранить в памяти.

Я надеюсь, что мы ещё создадим множество собственных маленьких историй, которые однажды будем вспоминать с улыбкой.

Желаю тебе увидеть как можно больше этого огромного мира, познакомиться с интересными людьми и найти множество вещей, от которых загораются глаза.

Спасибо, что являешься частью моего мира.`,
    fact: `Земля способна буквально «звенеть» после землетрясений!

После очень мощных землетрясений вся планета продолжает слабо вибрировать на определённых частотах. Эти колебания называются свободными колебаниями Земли. Их можно зарегистрировать специальными приборами, хотя человек не способен услышать их напрямую.`
  },
  {
    name: "MARS",
    theme: "AMBITION · COURAGE · ACHIEVEMENTS",
    color: 0xc75e42,
    size: 1,
    distance: 30,
    speed: 0.35,
    message: `Желаю тебе никогда не отказываться от своих желаний. Пусть у тебя хватает смелости пробовать новое, сил преодолевать трудности и уверенности в собственных способностях.

Пусть даже самые далёкие мечты однажды станут реальностью. Желаю тебе как можно больше поводов гордиться собой и своими достижениями.

И никогда не забывай, что впереди у тебя ещё столько всего интересного!`,
    fact: `На Марсе закаты голубые!

Из-за особенностей рассеивания света марсианской пылью закат возле Солнца приобретает голубоватый оттенок. При этом дневное небо Марса обычно выглядит рыжеватым. Совершенно противоположная картина по сравнению с земными закатами!`
  },
  {
    name: "JUPITER",
    theme: "THE HEART OF THE ARCHIVE",
    color: 0xd5ae83,
    size: 3.4,
    distance: 40,
    speed: 0.23,
    isJupiter: true,
    message: `Мой дорогой Тёмочка!

И вот мы добрались до самой большой планеты нашей Солнечной системы. Но даже Юпитер, со всеми своими размерами, не смог бы вместить всё, что мне хочется тебе сказать.

Сегодня твой день! Ещё один год позади, ещё столько всего впереди. Новые впечатления, открытия, мечты и возможности. И я очень хочу, чтобы этот год принёс тебе много хорошего.

Я желаю тебе быть счастливым. Не просто иногда радоваться мелочам, а по-настоящему чувствовать, что всё в твоей жизни складывается так, как именно ты желаешь. Желаю, чтобы у тебя получалось всё задуманное, а интерес к изучению всего не пропадал.

Я обожаю видеть и слышать, как ты увлечённо рассказываешь о чём-либо. Обожаю каждую мелочь, которая делает тебя тобой. Ты мой идеал.

Я правда очень рада, что ты есть в моей жизни. Ты для меня самый особенный человек в этой галактике и во многих других. Никогда не обесценивай себя, свои способности и всё то, что делает тебя таким, какой ты есть. Ты гораздо интереснее и удивительнее, чем можешь считать.

И знаешь, среди всех возможных миров, звёзд и планет я всё равно выбрала бы тот, где бы однажды встретила тебя.

С днём рождения, моя любовь!

Я люблю тебя. ❤️`,
    fact: `Юпитер — самая большая планета Солнечной системы. Но его удивительность не ограничивается размерами.`
  },
  {
    name: "SATURN",
    theme: "UNIQUENESS · INDIVIDUALITY · ADMIRATION",
    color: 0xd6bd8c,
    size: 2.5,
    distance: 52,
    speed: 0.16,
    message: `Желаю тебе никогда не сравнивать себя с другими и не забывать о собственной ценности.

Мне нравится именно тот человек, которым ты являешься. Не теряй своих особенностей, интересов и всего того, что делает тебя неповторимым.

Пусть в новом году жизни у тебя будет больше поводов гордиться собой, своими решениями и своими успехами.`,
    fact: `Кольца Сатурна невероятно тонкие!

При ширине в сотни тысяч километров основная часть колец имеет толщину порядка 10 метров. Представь огромную космическую систему, которая по вертикали оказывается тоньше многоэтажного здания!`
  },
  {
    name: "URANUS",
    theme: "FREEDOM · ORIGINALITY · CURIOSITY",
    color: 0x83d6df,
    size: 1.8,
    distance: 64,
    speed: 0.12,
    message: `Желаю тебе никогда не терять интереса к познанию мира.

Продолжай задавать вопросы, искать ответы, открывать для себя совершенно новые области и увлекаться тем, что заставляет твои глаза загораться.

Пусть в твоей жизни всегда будет что-то, чему хочется научиться, что хочется исследовать и о чём хочется рассказать.`,
    fact: `На Уране могут идти алмазные дожди!

Учёные предполагают, что внутри ледяных гигантов при огромном давлении углерод может превращаться в алмазы, которые затем опускаются глубже в недра планеты. Подобный процесс воспроизводили в лабораторных экспериментах, но непосредственно на Уране его пока не наблюдали.`
  },
  {
    name: "NEPTUNE",
    theme: "THE FUTURE · INFINITY · NEW HORIZONS",
    color: 0x4269db,
    size: 1.75,
    distance: 76,
    speed: 0.09,
    message: `Пусть впереди тебя ждёт ещё множество прекрасных событий.

Желаю тебе исполнить даже самые смелые желания, увидеть неизведанное и однажды понять, что всё самое интересное ещё впереди.

Пусть жизнь удивляет тебя приятными поворотами, а каждый следующий год приносит ещё больше возможностей, радости и поводов улыбаться.`,
    fact: `Спутник, который движется задом наперёд!

Тритон — крупнейший спутник Нептуна — обращается вокруг планеты в направлении, противоположном её вращению. На его поверхности также обнаружили гейзеры, выбрасывающие азот и тёмные частицы на несколько километров вверх.`
  }
];

// СОЗДАНИЕ ПЛАНЕТ
const planets = [];
const clickableObjects = [];

planetsData.forEach((data) => {
  const orbit = new THREE.Mesh(
    new THREE.RingGeometry(
      data.distance - 0.035,
      data.distance + 0.035,
      180
    ),
    new THREE.MeshBasicMaterial({
      color: 0x6686a3,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    })
  );

  orbit.rotation.x = Math.PI / 2;
  scene.add(orbit);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const material = new THREE.MeshStandardMaterial({
    color: data.color,
    roughness: 0.9,
    metalness: 0.01
  });

  planetMaterials[data.name] = material;

  if (planetTextures[data.name]) {
    material.map = planetTextures[data.name];
    material.color.set(0xffffff);
  }

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(data.size, 64, 64),
    material
  );

  // АТМОСФЕРНАЯ КАЙМА
  if (["EARTH", "VENUS", "URANUS", "NEPTUNE"].includes(data.name)) {
    const atmosphereColors = {
      EARTH: 0x4da6ff,
      VENUS: 0xffc77d,
      URANUS: 0x83eaff,
      NEPTUNE: 0x477bff
    };

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(data.size * 1.045, 64, 64),
      new THREE.MeshBasicMaterial({
        color: atmosphereColors[data.name],
        transparent: true,
        opacity: 0.13,
        side: THREE.BackSide,
        depthWrite: false
      })
    );

    planet.add(atmosphere);
  }

  // ДОПОЛНИТЕЛЬНОЕ СВЕЧЕНИЕ ЮПИТЕРА
  if (data.name === "JUPITER") {
    const cloudGlow = new THREE.Mesh(
      new THREE.SphereGeometry(data.size * 1.012, 64, 64),
      new THREE.MeshBasicMaterial({
        color: 0xffd7a5,
        transparent: true,
        opacity: 0.035,
        side: THREE.BackSide,
        depthWrite: false
      })
    );

    planet.add(cloudGlow);
  }

  planet.position.x = data.distance;
  pivot.add(planet);

  // КОЛЬЦА САТУРНА
  if (data.name === "SATURN") {
    const ringLayers = [
      { inner: 2.65, outer: 2.95, color: 0x76644f, opacity: 0.55 },
      { inner: 3.0, outer: 3.55, color: 0xd6c09a, opacity: 0.9 },
      { inner: 3.58, outer: 3.85, color: 0x85735c, opacity: 0.5 },
      { inner: 3.9, outer: 4.2, color: 0xe8d5ad, opacity: 0.85 },
      { inner: 4.25, outer: 4.5, color: 0x9b8263, opacity: 0.55 }
    ];

    ringLayers.forEach((layer) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(layer.inner, layer.outer, 192),
        new THREE.MeshStandardMaterial({
          color: layer.color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: layer.opacity,
          roughness: 1,
          metalness: 0,
          depthWrite: false
        })
      );

      ring.rotation.x = -0.35;
      planet.add(ring);
    });
  }

  planet.userData.archive = data;

  planets.push({ pivot, planet, data });
  clickableObjects.push(planet);
});

// ОКНО АРХИВА
const planetName = document.getElementById("planet-name");
const planetTheme = document.getElementById("planet-theme");
const planetMessage = document.getElementById("planet-message");
const planetFact = document.getElementById("planet-fact");
const entryNumber = document.getElementById("entry-number");

const factBox = document.querySelector(".fact-box");

const jupiterDatabase = document.createElement("div");
jupiterDatabase.id = "jupiter-database";
jupiterDatabase.className = "fact-box";
jupiterDatabase.style.display = "none";

jupiterDatabase.innerHTML = `
  <div class="eyebrow">JUPITER'S CLASSIFIED DATABASE</div>
  <h3>FOUR EXTRAORDINARY DISCOVERIES</h3>

  <div class="discovery">
    <h4>01. Буря, которая пережила столетия</h4>
    <p>Большое красное пятно — гигантский атмосферный вихрь, который наблюдают уже несколько столетий. Это один из самых известных штормов Солнечной системы.</p>
  </div>

  <div class="discovery">
    <h4>02. Мир непрерывных извержений</h4>
    <p>Ио — спутник Юпитера и самое вулканически активное известное тело Солнечной системы. На его поверхности действуют сотни вулканов.</p>
  </div>

  <div class="discovery">
    <h4>03. Океан подо льдом</h4>
    <p>Под ледяной корой Европы, вероятно, находится глобальный солёный океан. Он может содержать больше воды, чем все земные океаны вместе взятые.</p>
  </div>

  <div class="discovery">
    <h4>04. Планета, которая греет сама себя</h4>
    <p>Юпитер излучает больше энергии, чем получает от Солнца. Одной из причин является медленное гравитационное сжатие его недр.</p>
  </div>
`;

if (factBox) {
  factBox.after(jupiterDatabase);
}

// ОТКРЫТИЕ ПЛАНЕТЫ
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let targetCameraPosition = overviewPosition.clone();
let targetLookAt = new THREE.Vector3(0, 0, 0);

function openPlanet(data, planet) {
  const index = planetsData.indexOf(data) + 1;

  planetName.textContent = data.name;
  planetTheme.textContent = data.theme;
  planetMessage.textContent = data.message;
  planetFact.textContent = data.fact;
  entryNumber.textContent = String(index).padStart(3, "0");

  jupiterDatabase.style.display = data.isJupiter ? "block" : "none";
  messageBox.classList.add("active");

  const worldPosition = new THREE.Vector3();
  planet.getWorldPosition(worldPosition);

  const direction = new THREE.Vector3(0, 0.7, 1).normalize();
  const zoomDistance = data.isJupiter ? 16 : 9;

  targetCameraPosition.copy(
    worldPosition.clone().add(direction.multiplyScalar(zoomDistance))
  );

  targetLookAt.copy(worldPosition);

  messageBox.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(clickableObjects);

  if (hits.length > 0) {
    const planet = hits[0].object;
    openPlanet(planet.userData.archive, planet);
  }
});

// ЗАКРЫТИЕ ОКНА
document.getElementById("close").addEventListener("click", () => {
  messageBox.classList.remove("active");
  jupiterDatabase.style.display = "none";

  targetCameraPosition.copy(overviewPosition);
  targetLookAt.set(0, 0, 0);
});

// КНОПКА НАЧАЛА ПУТЕШЕСТВИЯ
document.getElementById("begin").addEventListener("click", () => {
  document.getElementById("journey").scrollIntoView({
    behavior: "smooth"
  });
});

// АНИМАЦИЯ
const currentLookAt = new THREE.Vector3(0, 0, 0);

function animate() {
  requestAnimationFrame(animate);

  sun.rotation.y += 0.002;

  planets.forEach(({ pivot, planet, data }) => {
    pivot.rotation.y += data.speed * 0.002;
    planet.rotation.y += 0.008;
  });

  stars.rotation.y += 0.00004;

  camera.position.lerp(targetCameraPosition, 0.035);
  currentLookAt.lerp(targetLookAt, 0.035);
  camera.lookAt(currentLookAt);

  renderer.render(scene, camera);
}

animate();

// АДАПТАЦИЯ ПОД ЭКРАН
window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

/* =====================================================
   THE COSMIC ARCHIVE — EXPANSION PACK
   Deep Space / Black Hole / Spacecraft / Birth Sky
   ===================================================== */

// ---------- COSMIC INTERFACE ----------

const cosmicStyle = document.createElement("style");

cosmicStyle.textContent = `
#cosmic-controls {
  position:absolute;
  z-index:20;
  top:16px;
  right:16px;
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-end;
  gap:8px;
  max-width:90%;
}

.cosmic-btn {
  background:rgba(5,18,35,.82);
  color:#b9dcf5;
  border:1px solid rgba(119,181,224,.4);
  padding:10px 14px;
  font:11px monospace;
  letter-spacing:1px;
  cursor:pointer;
  backdrop-filter:blur(10px);
  transition:.25s;
}

.cosmic-btn:hover {
  background:rgba(35,83,120,.8);
  border-color:#a9dcff;
  color:white;
}

#birth-sky-panel {
  position:absolute;
  z-index:30;
  inset:12px;
  display:none;
  overflow:auto;
  background:rgba(3,9,22,.97);
  border:1px solid rgba(130,185,230,.35);
  color:#d8eaff;
  padding:22px;
  text-align:center;
  backdrop-filter:blur(16px);
}

#birth-sky-panel h2 {
  font-family:monospace;
  letter-spacing:3px;
  font-size:clamp(18px,3vw,27px);
}

#birth-sky-panel p {
  color:#91aec9;
  font:12px monospace;
  line-height:1.8;
}

#birth-sky-canvas {
  width:min(100%,560px);
  height:auto;
  display:block;
  margin:18px auto;
}

#cosmic-object-info {
  position:absolute;
  left:16px;
  bottom:16px;
  z-index:10;
  color:#8eabc4;
  font:10px monospace;
  letter-spacing:1.5px;
  pointer-events:none;
}

#birth-sky-panel .cosmic-btn {
  margin:12px;
}

@media(max-width:600px) {
  #cosmic-controls {
    top:8px;
    right:8px;
    gap:5px;
  }
  .cosmic-btn {
    padding:8px;
    font-size:9px;
  }
}
`;

document.head.appendChild(cosmicStyle);
container.style.position = "relative";

const cosmicControls = document.createElement("div");
cosmicControls.id = "cosmic-controls";

cosmicControls.innerHTML = `
  <button class="cosmic-btn" id="deep-space-btn">DEEP SPACE</button>
  <button class="cosmic-btn" id="birth-sky-btn">THE NIGHT YOU WERE BORN</button>
  <button class="cosmic-btn" id="return-solar-btn">SOLAR SYSTEM</button>
`;

container.appendChild(cosmicControls);

const cosmicInfo = document.createElement("div");
cosmicInfo.id = "cosmic-object-info";
cosmicInfo.textContent = "MISSION: ARTEM 27 // SOLAR SYSTEM";
container.appendChild(cosmicInfo);


// ---------- NEBULAE ----------

function createNebulaTexture(colorA, colorB) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    256, 256, 10,
    256, 256, 250
  );

  gradient.addColorStop(0, colorA);
  gradient.addColorStop(0.35, colorB);
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  return new THREE.CanvasTexture(canvas);
}

const nebulae = [
  {
    position: [-65, 25, -80],
    colorA: "rgba(70,110,255,.30)",
    colorB: "rgba(60,35,160,.10)",
    size: 100
  },
  {
    position: [75, -25, -90],
    colorA: "rgba(190,75,180,.22)",
    colorB: "rgba(70,40,160,.10)",
    size: 110
  },
  {
    position: [-25, -45, 65],
    colorA: "rgba(30,150,190,.18)",
    colorB: "rgba(20,65,140,.08)",
    size: 90
  }
];

nebulae.forEach((n) => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNebulaTexture(n.colorA, n.colorB),
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  sprite.position.set(...n.position);
  sprite.scale.set(n.size, n.size, 1);
  scene.add(sprite);
});


// ---------- JUPITER'S FOUR MOONS ----------

const jupiterEntry = planets.find(
  item => item.data.name === "JUPITER"
);

const jupiterMoonSystem = new THREE.Group();
const jupiterMoons = [];

if (jupiterEntry) {
  jupiterEntry.planet.add(jupiterMoonSystem);

  const moonData = [
    { name: "IO", size: 0.24, distance: 5.2, color: 0xe6bd65, speed: 0.018 },
    { name: "EUROPA", size: 0.19, distance: 6.6, color: 0xd9d1b8, speed: 0.013 },
    { name: "GANYMEDE", size: 0.34, distance: 8.3, color: 0x927c68, speed: 0.009 },
    { name: "CALLISTO", size: 0.29, distance: 10.2, color: 0x625b55, speed: 0.006 }
  ];

  moonData.forEach((data) => {
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(data.size, 24, 24),
      new THREE.MeshStandardMaterial({
        color: data.color,
        roughness: 1
      })
    );

    moon.position.x = data.distance;
    jupiterMoonSystem.add(moon);

    jupiterMoons.push({
      mesh: moon,
      speed: data.speed
    });

    const moonOrbit = new THREE.Mesh(
      new THREE.RingGeometry(
        data.distance - 0.012,
        data.distance + 0.012,
        80
      ),
      new THREE.MeshBasicMaterial({
        color: 0x8daac2,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide
      })
    );

    moonOrbit.rotation.x = Math.PI / 2;
    jupiterMoonSystem.add(moonOrbit);
  });
}


// ---------- SPACECRAFT MODELS ----------

function createSatellite() {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.55, 0.75),
    new THREE.MeshStandardMaterial({
      color: 0xc1c9d0,
      metalness: 0.7,
      roughness: 0.35
    })
  );

  group.add(body);

  const panelMaterial = new THREE.MeshStandardMaterial({
    color: 0x245d9b,
    metalness: 0.45,
    roughness: 0.35,
    emissive: 0x102e60
  });

  const leftPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.08, 0.8),
    panelMaterial
  );

  const rightPanel = leftPanel.clone();

  leftPanel.position.x = -1.1;
  rightPanel.position.x = 1.1;

  group.add(leftPanel, rightPanel);

  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xbfcbd5 })
  );

  antenna.position.y = 0.7;
  group.add(antenna);

  return group;
}

const earthEntry = planets.find(
  item => item.data.name === "EARTH"
);

const spacecraft = [];

if (earthEntry) {
  const iss = createSatellite();
  iss.scale.setScalar(0.7);
  iss.position.set(23, 2.7, 0);
  earthEntry.pivot.add(iss);
  spacecraft.push(iss);

  const hubble = createSatellite();
  hubble.scale.setScalar(0.42);
  hubble.position.set(23, -2.5, 0);
  earthEntry.pivot.add(hubble);
  spacecraft.push(hubble);
}

// VOYAGER 1

const voyager = createSatellite();
voyager.scale.setScalar(0.55);
voyager.position.set(85, 12, -12);
scene.add(voyager);
spacecraft.push(voyager);


// ---------- DECORATIVE ROCKET ----------

const rocket = new THREE.Group();

const rocketBody = new THREE.Mesh(
  new THREE.CylinderGeometry(0.24, 0.3, 2.3, 20),
  new THREE.MeshStandardMaterial({
    color: 0xdce4ed,
    metalness: 0.5,
    roughness: 0.4
  })
);

rocket.add(rocketBody);

const rocketTip = new THREE.Mesh(
  new THREE.ConeGeometry(0.24, 0.7, 20),
  new THREE.MeshStandardMaterial({
    color: 0xd94d4d,
    metalness: 0.3
  })
);

rocketTip.position.y = 1.5;
rocket.add(rocketTip);

const rocketFinMaterial = new THREE.MeshStandardMaterial({
  color: 0xb73c48
});

for (let i = 0; i < 3; i++) {
  const fin = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.75, 0.42),
    rocketFinMaterial
  );

  fin.position.set(
    Math.cos(i * Math.PI * 2 / 3) * 0.25,
    -0.8,
    Math.sin(i * Math.PI * 2 / 3) * 0.25
  );

  rocket.add(fin);
}

const flame = new THREE.Mesh(
  new THREE.ConeGeometry(0.19, 0.8, 16),
  new THREE.MeshBasicMaterial({
    color: 0xff8a35,
    transparent: true,
    opacity: 0.85
  })
);

flame.rotation.z = Math.PI;
flame.position.y = -1.45;
rocket.add(flame);

rocket.position.set(-15, 8, 12);
rocket.rotation.z = -0.35;
scene.add(rocket);


// ---------- OBJECT 09: BLACK HOLE ----------

const blackHoleGroup = new THREE.Group();

blackHoleGroup.position.set(0, 0, -105);
scene.add(blackHoleGroup);

// Абсолютно тёмное ядро

const blackHoleCore = new THREE.Mesh(
  new THREE.SphereGeometry(4, 64, 64),
  new THREE.MeshBasicMaterial({
    color: 0x000000
  })
);

blackHoleGroup.add(blackHoleCore);

// Светящийся аккреционный диск

const diskColors = [
  { inner: 4.2, outer: 5.0, color: 0xffe0a0, opacity: 0.95 },
  { inner: 5.0, outer: 6.1, color: 0xffa13d, opacity: 0.8 },
  { inner: 6.1, outer: 7.4, color: 0xe85b30, opacity: 0.48 },
  { inner: 7.4, outer: 8.6, color: 0x8f50d8, opacity: 0.22 }
];

diskColors.forEach((layer) => {
  const disk = new THREE.Mesh(
    new THREE.RingGeometry(layer.inner, layer.outer, 160),
    new THREE.MeshBasicMaterial({
      color: layer.color,
      transparent: true,
      opacity: layer.opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  disk.rotation.x = 1.18;
  blackHoleGroup.add(disk);
});

// Световое кольцо

const photonRing = new THREE.Mesh(
  new THREE.TorusGeometry(4.15, 0.12, 16, 160),
  new THREE.MeshBasicMaterial({
    color: 0xffd28c,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
  })
);

photonRing.rotation.x = 1.18;
blackHoleGroup.add(photonRing);

// Релятивистские джеты

const jetMaterial = new THREE.MeshBasicMaterial({
  color: 0x7ebaff,
  transparent: true,
  opacity: 0.22,
  blending: THREE.AdditiveBlending
});

const upperJet = new THREE.Mesh(
  new THREE.ConeGeometry(0.85, 12, 32),
  jetMaterial
);

upperJet.position.y = 9;
blackHoleGroup.add(upperJet);

const lowerJet = new THREE.Mesh(
  new THREE.ConeGeometry(0.85, 12, 32),
  jetMaterial.clone()
);

lowerJet.rotation.z = Math.PI;
lowerJet.position.y = -9;
blackHoleGroup.add(lowerJet);

// Небольшие частицы вокруг чёрной дыры

const blackHoleParticles = new THREE.Group();
blackHoleGroup.add(blackHoleParticles);

for (let i = 0; i < 160; i++) {
  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(0.045 + Math.random() * 0.07, 8, 8),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0xffc06b : 0x9f8aff
    })
  );

  const angle = Math.random() * Math.PI * 2;
  const radius = 5 + Math.random() * 5;

  particle.position.set(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 1.5,
    Math.sin(angle) * radius
  );

  blackHoleParticles.add(particle);
}

const blackHoleData = {
  name: "OBJECT 09 — EVENT HORIZON",
  theme: "DEEP SPACE · GRAVITY · THE UNKNOWN",
  message: `За пределами привычной Солнечной системы существуют объекты, способные настолько сильно искривлять пространство-время, что даже свет не может покинуть их пределы.

Чёрные дыры — одни из самых загадочных объектов во Вселенной.

Их невозможно увидеть напрямую, но мы можем изучать влияние их гравитации на окружающее вещество и свет.

Пожалуй, это одна из самых удивительных вещей, которые можно встретить в космосе.`,
  fact: `АККРЕЦИОННЫЙ ДИСК — раскалённое вещество, вращающееся вокруг чёрной дыры.

ГОРИЗОНТ СОБЫТИЙ — граница, за которой никакой сигнал не может вернуться наружу.

ГРАВИТАЦИОННОЕ ЛИНЗИРОВАНИЕ — искривление траектории света сильной гравитацией.

РЕЛЯТИВИСТСКИЕ ДЖЕТЫ — мощные струи вещества, которые у некоторых чёрных дыр выбрасываются вдоль оси вращения.`
};

blackHoleCore.userData.archive = blackHoleData;
clickableObjects.push(blackHoleCore);


// ---------- BIRTH SKY: KURSK, 14 DECEMBER 1999 ----------

const birthSkyPanel = document.createElement("div");
birthSkyPanel.id = "birth-sky-panel";

birthSkyPanel.innerHTML = `
  <h2>THE NIGHT YOU WERE BORN</h2>
  <p>14 DECEMBER 1999 · 17:30 · KURSK, RUSSIA</p>
  <canvas id="birth-sky-canvas" width="700" height="700"></canvas>
  <p>
    AN APPROXIMATE RECONSTRUCTION OF THE NIGHT SKY<br>
    TIME IS APPROXIMATE · UTC+3
  </p>
  <p>
    ORION · TAURUS · CASSIOPEIA · PERSEUS · GEMINI · AURIGA
  </p>
  <p>
    «В этот вечер над Землёй было бесчисленное множество звёзд.
    И среди них началась твоя история».
  </p>
  <button class="cosmic-btn" id="close-birth-sky">RETURN TO ARCHIVE</button>
`;

container.appendChild(birthSkyPanel);


// Яркие звёзды и приблизительные координаты J2000.
// RA указано в часах, Dec — в градусах.

const birthStars = [
  {n:"Betelgeuse",ra:5.9195,dec:7.407,c:"ORION"},
  {n:"Bellatrix",ra:5.4189,dec:6.35,c:"ORION"},
  {n:"Rigel",ra:5.2423,dec:-8.202,c:"ORION"},
  {n:"Saiph",ra:5.7959,dec:-9.669,c:"ORION"},
  {n:"Alnitak",ra:5.6793,dec:-1.943,c:"ORION"},
  {n:"Alnilam",ra:5.6036,dec:-1.202,c:"ORION"},
  {n:"Mintaka",ra:5.5334,dec:-0.299,c:"ORION"},

  {n:"Aldebaran",ra:4.5987,dec:16.509,c:"TAURUS"},
  {n:"Elnath",ra:5.4382,dec:28.607,c:"TAURUS"},
  {n:"Zeta Tauri",ra:5.6274,dec:21.143,c:"TAURUS"},
  {n:"Alcyone",ra:3.7914,dec:24.105,c:"TAURUS"},
  {n:"Atlas",ra:3.8194,dec:24.053,c:"TAURUS"},
  {n:"Maia",ra:3.7638,dec:24.367,c:"TAURUS"},

  {n:"Caph",ra:0.1529,dec:59.15,c:"CASSIOPEIA"},
  {n:"Schedar",ra:0.6751,dec:56.537,c:"CASSIOPEIA"},
  {n:"Gamma Cas",ra:0.9451,dec:60.717,c:"CASSIOPEIA"},
  {n:"Ruchbah",ra:1.4303,dec:60.235,c:"CASSIOPEIA"},
  {n:"Segin",ra:1.9066,dec:63.67,c:"CASSIOPEIA"},

  {n:"Mirfak",ra:3.4054,dec:49.861,c:"PERSEUS"},
  {n:"Algol",ra:3.1361,dec:40.955,c:"PERSEUS"},

  {n:"Castor",ra:7.5767,dec:31.888,c:"GEMINI"},
  {n:"Pollux",ra:7.7553,dec:28.026,c:"GEMINI"},

  {n:"Capella",ra:5.2782,dec:45.998,c:"AURIGA"}
];

const birthConstellationLines = [
  ["Betelgeuse","Bellatrix"],
  ["Bellatrix","Mintaka"],
  ["Mintaka","Alnitak"],
  ["Alnitak","Alnilam"],
  ["Alnilam","Mintaka"],
  ["Betelgeuse","Alnitak"],
  ["Betelgeuse","Rigel"],
  ["Rigel","Saiph"],
  ["Saiph","Alnitak"],

  ["Aldebaran","Elnath"],
  ["Aldebaran","Alcyone"],
  ["Alcyone","Atlas"],
  ["Atlas","Maia"],

  ["Caph","Schedar"],
  ["Schedar","Gamma Cas"],
  ["Gamma Cas","Ruchbah"],
  ["Ruchbah","Segin"],

  ["Mirfak","Algol"],
  ["Castor","Pollux"]
];

function drawBirthSky() {
  const canvas = document.getElementById("birth-sky-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const radius = 300;

  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 360);
  bg.addColorStop(0, "#101d39");
  bg.addColorStop(1, "#020611");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Дата и время: 14 декабря 1999, 17:30 UTC+3.
  // Курск: широта 51.7304, долгота 36.1926.
  const utc = Date.UTC(1999, 11, 14, 14, 30);
  const jd = utc / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;

  const gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545) +
    0.000387933 * T * T -
    T * T * T / 38710000;

  const latitude = 51.7304 * Math.PI / 180;
  const longitude = 36.1926;

  const lst = ((gmst + longitude) % 360 + 360) % 360;

  const projectedStars = {};

  birthStars.forEach((star) => {
    const ra = star.ra * 15 * Math.PI / 180;
    const dec = star.dec * Math.PI / 180;
    const hourAngle = lst * Math.PI / 180 - ra;

    const sinAlt =
      Math.sin(latitude) * Math.sin(dec) +
      Math.cos(latitude) * Math.cos(dec) * Math.cos(hourAngle);

    const altitude = Math.asin(
      Math.max(-1, Math.min(1, sinAlt))
    );

    if (altitude <= 0) return;

    const azimuth = Math.atan2(
      -Math.sin(hourAngle) * Math.cos(dec),
      Math.sin(dec) * Math.cos(latitude) -
      Math.cos(dec) * Math.sin(latitude) * Math.cos(hourAngle)
    );

    const altDeg = altitude * 180 / Math.PI;
    const az = azimuth;

    const r = radius * (90 - altDeg) / 90;

    const x = cx - r * Math.sin(az);
    const y = cy - r * Math.cos(az);

    projectedStars[star.n] = {x,y,star};
  });

  // Круг горизонта

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(130,180,220,.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#9bbbd8";
  ctx.font = "16px monospace";
  ctx.textAlign = "center";
  ctx.fillText("N", cx, cy-radius-12);
  ctx.fillText("S", cx, cy+radius+25);
  ctx.fillText("E", cx-radius-18, cy+5);
  ctx.fillText("W", cx+radius+18, cy+5);

  // Линии созвездий

  ctx.strokeStyle = "rgba(120,190,255,.55)";
  ctx.lineWidth = 1.7;

  birthConstellationLines.forEach(([a,b]) => {
    const p1 = projectedStars[a];
    const p2 = projectedStars[b];

    if (!p1 || !p2) return;

    ctx.beginPath();
    ctx.moveTo(p1.x,p1.y);
    ctx.lineTo(p2.x,p2.y);
    ctx.stroke();
  });

  // Звёзды

  Object.values(projectedStars).forEach(({x,y,star}) => {
    const bright = [
      "Betelgeuse","Rigel","Aldebaran",
      "Capella","Pollux","Castor","Mirfak"
    ].includes(star.n);

    ctx.beginPath();
    ctx.arc(x,y,bright ? 5 : 3,0,Math.PI*2);
    ctx.fillStyle = bright ? "#fff0c9" : "#a9d9ff";
    ctx.shadowBlur = bright ? 16 : 7;
    ctx.shadowColor = "#8ccfff";
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = "12px monospace";
    ctx.fillStyle = "#c6dff7";
    ctx.textAlign = "left";
    ctx.fillText(star.n,x+7,y-6);
  });

  ctx.font = "13px monospace";
  ctx.fillStyle = "rgba(180,210,240,.65)";
  ctx.textAlign = "center";
  ctx.fillText("KURSK · 51.7304° N · 36.1926° E",cx,h-18);
}


// ---------- INTERFACE ACTIONS ----------

document.getElementById("deep-space-btn").addEventListener("click", () => {
  messageBox.classList.remove("active");
  birthSkyPanel.style.display = "none";

  targetCameraPosition.set(0, 14, -77);
  targetLookAt.set(0, 0, -105);

  cosmicInfo.textContent = "OBJECT 09 // EVENT HORIZON // DEEP SPACE";
});

document.getElementById("birth-sky-btn").addEventListener("click", () => {
  messageBox.classList.remove("active");
  birthSkyPanel.style.display = "block";
  drawBirthSky();

  cosmicInfo.textContent = "ARCHIVE RECORD // 14 DECEMBER 1999";
});

document.getElementById("close-birth-sky").addEventListener("click", () => {
  birthSkyPanel.style.display = "none";
  targetCameraPosition.copy(overviewPosition);
  targetLookAt.set(0, 0, 0);

  cosmicInfo.textContent = "MISSION: ARTEM 27 // SOLAR SYSTEM";
});

document.getElementById("return-solar-btn").addEventListener("click", () => {
  birthSkyPanel.style.display = "none";
  messageBox.classList.remove("active");

  targetCameraPosition.copy(overviewPosition);
  targetLookAt.set(0, 0, 0);

  cosmicInfo.textContent = "MISSION: ARTEM 27 // SOLAR SYSTEM";
});


// ---------- ANIMATION ADDITIONS ----------

// Используем исходный animate() и добавляем отдельный цикл,
// не меняя существующие вращения планет.

function animateCosmicExpansion() {
  requestAnimationFrame(animateCosmicExpansion);

  if (jupiterMoonSystem) {
    jupiterMoons.forEach((moon) => {
      moon.mesh.rotation.y += 0.006;
    });

    jupiterMoonSystem.rotation.y += 0.004;
  }

  blackHoleGroup.rotation.y += 0.0015;
  blackHoleParticles.rotation.y -= 0.003;
  photonRing.rotation.z += 0.001;

  spacecraft.forEach((craft, index) => {
    craft.rotation.y += index % 2 === 0 ? 0.006 : -0.004;
  });

  voyager.rotation.x += 0.002;
  rocket.rotation.y += 0.002;

  flame.scale.y = 0.8 + Math.random() * 0.45;
}

animateCosmicExpansion();

console.log("THE COSMIC ARCHIVE EXPANSION LOADED");

/* ==========================================
   COSMIC ARCHIVE — EXPANSION 02
   MILKY WAY / COMETS / ASTEROIDS / SHOOTING STARS
   ========================================== */

// ---------- МЛЕЧНЫЙ ПУТЬ ----------

const milkyWayGroup = new THREE.Group();
scene.add(milkyWayGroup);

const milkyWayPositions = [];

for (let i = 0; i < 5500; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 100 + Math.random() * 180;

  // Звёзды образуют широкую изогнутую полосу
  const spread = (Math.random() - 0.5) * 22;

  milkyWayPositions.push(
    Math.cos(angle) * distance,
    spread,
    Math.sin(angle) * distance
  );
}

const milkyWayGeometry = new THREE.BufferGeometry();

milkyWayGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(milkyWayPositions, 3)
);

const milkyWay = new THREE.Points(
  milkyWayGeometry,
  new THREE.PointsMaterial({
    color: 0xa9c8ed,
    size: 0.48,
    transparent: true,
    opacity: 0.48,
    sizeAttenuation: true
  })
);

milkyWay.rotation.x = 0.38;
milkyWay.rotation.z = -0.22;

milkyWayGroup.add(milkyWay);


// ---------- МЕРЦАЮЩИЕ ЗВЁЗДЫ ----------

const twinklingStars = [];

for (let i = 0; i < 90; i++) {
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.08 + Math.random() * 0.12,
      8,
      8
    ),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0xffffff : 0x9bcfff,
      transparent: true,
      opacity: 0.3 + Math.random() * 0.7
    })
  );

  star.position.set(
    (Math.random() - 0.5) * 250,
    (Math.random() - 0.5) * 180,
    (Math.random() - 0.5) * 250
  );

  star.userData.phase = Math.random() * Math.PI * 2;
  star.userData.speed = 0.5 + Math.random() * 1.5;

  scene.add(star);
  twinklingStars.push(star);
}


// ---------- КОМЕТА ----------

const comet = new THREE.Group();
scene.add(comet);

const cometCore = new THREE.Mesh(
  new THREE.SphereGeometry(0.38, 24, 24),
  new THREE.MeshBasicMaterial({
    color: 0xdaf3ff
  })
);

comet.add(cometCore);

const cometGlow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createGlowTexture(),
    color: 0x83cfff,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);

cometGlow.scale.set(5, 5, 1);
comet.add(cometGlow);

// Хвост кометы

const cometTrailPoints = [];

for (let i = 0; i < 50; i++) {
  cometTrailPoints.push(
    new THREE.Vector3(
      0,
      0,
      i * 0.45
    )
  );
}

const cometTrailGeometry = new THREE.BufferGeometry()
  .setFromPoints(cometTrailPoints);

const cometTrail = new THREE.Line(
  cometTrailGeometry,
  new THREE.LineBasicMaterial({
    color: 0x8bd6ff,
    transparent: true,
    opacity: 0.45
  })
);

comet.add(cometTrail);

let cometProgress = 0;

function moveComet() {
  cometProgress += 0.0015;

  if (cometProgress > 1) {
    cometProgress = 0;
  }

  comet.position.set(
    -95 + cometProgress * 190,
    18 + Math.sin(cometProgress * Math.PI * 2) * 12,
    -65 - cometProgress * 35
  );

  comet.rotation.y = -0.5;
}


// ---------- АСТЕРОИДЫ ----------

const asteroidGroup = new THREE.Group();
scene.add(asteroidGroup);

const asteroids = [];

for (let i = 0; i < 160; i++) {
  const size = 0.12 + Math.random() * 0.42;

  const asteroid = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size, 1),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(
        0.08 + Math.random() * 0.05,
        0.12,
        0.35 + Math.random() * 0.25
      ),
      roughness: 1
    })
  );

  const angle = Math.random() * Math.PI * 2;
  const radius = 25 + Math.random() * 8;

  asteroid.position.set(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 2.5,
    Math.sin(angle) * radius
  );

  asteroid.rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    Math.random() * Math.PI
  );

  asteroid.userData.orbitAngle = angle;
  asteroid.userData.orbitRadius = radius;
  asteroid.userData.speed = 0.0003 + Math.random() * 0.0006;
  asteroid.userData.verticalOffset = asteroid.position.y;

  asteroidGroup.add(asteroid);
  asteroids.push(asteroid);
}


// ---------- МЕТЕОРИТЫ ----------

const meteorGroup = new THREE.Group();
scene.add(meteorGroup);

const meteors = [];

function createMeteor() {
  const meteor = new THREE.Group();

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffffff
    })
  );

  meteor.add(head);

  const trail = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 2.8, 8),
    new THREE.MeshBasicMaterial({
      color: 0x6eafff,
      transparent: true,
      opacity: 0.3
    })
  );

  trail.rotation.z = Math.PI / 2;
  trail.position.x = 1.4;
  meteor.add(trail);

  meteor.position.set(
    110 + Math.random() * 30,
    30 + Math.random() * 50,
    -100 + Math.random() * 80
  );

  meteor.userData.velocity = 0.7 + Math.random() * 0.8;

  meteorGroup.add(meteor);
  meteors.push(meteor);

  return meteor;
}

for (let i = 0; i < 7; i++) {
  createMeteor();
}


// ---------- СЛЕД РАКЕТЫ ----------

const rocketTrailPositions = [];

for (let i = 0; i < 35; i++) {
  rocketTrailPositions.push(new THREE.Vector3());
}

const rocketTrailGeometry = new THREE.BufferGeometry();

rocketTrailGeometry.setFromPoints(rocketTrailPositions);

const rocketTrail = new THREE.Line(
  rocketTrailGeometry,
  new THREE.LineBasicMaterial({
    color: 0xffaa66,
    transparent: true,
    opacity: 0.35
  })
);

scene.add(rocketTrail);

let rocketPhase = 0;


// ---------- ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ ----------

const missionStatus = document.createElement("div");

missionStatus.style.cssText = `
  position:absolute;
  left:16px;
  top:16px;
  z-index:15;
  color:rgba(175,210,240,.7);
  font:10px monospace;
  line-height:1.8;
  letter-spacing:1.3px;
  pointer-events:none;
`;

missionStatus.innerHTML = `
  <div>THE COSMIC ARCHIVE</div>
  <div>MISSION STATUS: ACTIVE</div>
  <div id="cosmic-clock">LOCAL TIME: --:--:--</div>
`;

container.appendChild(missionStatus);


// ---------- АНИМАЦИЯ ----------

const cosmicClock = document.getElementById("cosmic-clock");

const rocketTrailHistory = [];

function animateExpansion02() {
  requestAnimationFrame(animateExpansion02);

  // Млечный Путь
  milkyWayGroup.rotation.y += 0.00008;

  // Мерцание звёзд
  twinklingStars.forEach((star) => {
    star.material.opacity =
      0.35 +
      Math.sin(Date.now() * 0.001 * star.userData.speed +
      star.userData.phase) * 0.35;
  });

  // Комета
  moveComet();

  // Астероиды
  asteroids.forEach((asteroid) => {
    asteroid.userData.orbitAngle += asteroid.userData.speed;

    const a = asteroid.userData.orbitAngle;
    const r = asteroid.userData.orbitRadius;

    asteroid.position.x = Math.cos(a) * r;
    asteroid.position.z = Math.sin(a) * r;

    asteroid.rotation.x += 0.003;
    asteroid.rotation.y += 0.002;
  });

  // Метеориты
  meteors.forEach((meteor) => {
    meteor.position.x -= meteor.userData.velocity;
    meteor.position.y -= meteor.userData.velocity * 0.28;

    if (meteor.position.x < -120) {
      meteor.position.set(
        120 + Math.random() * 30,
        30 + Math.random() * 50,
        -100 + Math.random() * 80
      );
    }
  });

  // Полёт ракеты
  rocketPhase += 0.001;

  rocket.position.x = -35 + (rocketPhase % 1) * 70;
  rocket.position.y = 8 + Math.sin(rocketPhase * 10) * 2;
  rocket.position.z = 12 - (rocketPhase % 1) * 20;

  // След ракеты
  rocketTrailHistory.unshift(rocket.position.clone());

  if (rocketTrailHistory.length > 35) {
    rocketTrailHistory.pop();
  }

  if (rocketTrailHistory.length === 35) {
    rocketTrail.geometry.setFromPoints(rocketTrailHistory);
  }

  // Часы интерфейса
  if (cosmicClock) {
    const now = new Date();

    cosmicClock.textContent =
      "LOCAL TIME: " +
      now.toLocaleTimeString("ru-RU");
  }
}

animateExpansion02();

console.log("COSMIC EXPANSION 02 INITIALIZED");

/* ==========================================
   COSMIC ARCHIVE — EXPANSION 03
   INTERACTIVE COSMIC MISSIONS
========================================== */

if (typeof THREE === "undefined" || !scene || !renderer) {
  throw new Error("COSMIC MISSIONS: Three.js scene not found.");
}

// ---------- OBJECTS ----------

const missionObjects = {};

const missionState = {
  supernova: false,
  pulsar: false,
  nebula: false,
  signal: false
};

const missionClock = new THREE.Clock();

// SUPER NOVA

const supernovaGroup = new THREE.Group();
supernovaGroup.position.set(88, 15, 15);
scene.add(supernovaGroup);

const supernovaCore = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffb45c })
);
supernovaGroup.add(supernovaCore);

const supernovaGlow = new THREE.Mesh(
  new THREE.SphereGeometry(3.5, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xff542c,
    transparent: true,
    opacity: 0.22,
    side: THREE.BackSide
  })
);
supernovaGroup.add(supernovaGlow);

const explosionParticles = [];
const explosionGeometry = new THREE.BufferGeometry();
const explosionPositions = new Float32Array(240 * 3);

for (let i = 0; i < 240; i++) {
  const direction = new THREE.Vector3(
    Math.random() - 0.5,
    Math.random() - 0.5,
    Math.random() - 0.5
  ).normalize();

  explosionParticles.push({
    direction,
    speed: 0.3 + Math.random() * 1.4
  });
}

explosionGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(explosionPositions, 3)
);

const explosionMaterial = new THREE.PointsMaterial({
  color: 0xffbd76,
  size: 0.65,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending
});

const explosionPoints = new THREE.Points(
  explosionGeometry,
  explosionMaterial
);
supernovaGroup.add(explosionPoints);

missionObjects.supernova = supernovaGroup;

// PULSAR

const pulsarGroup = new THREE.Group();
pulsarGroup.position.set(-88, 12, 10);
scene.add(pulsarGroup);

const pulsarCore = new THREE.Mesh(
  new THREE.SphereGeometry(1.4, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0x9deaff })
);
pulsarGroup.add(pulsarCore);

const pulsarGlow = new THREE.Mesh(
  new THREE.SphereGeometry(2.3, 24, 24),
  new THREE.MeshBasicMaterial({
    color: 0x258dff,
    transparent: true,
    opacity: 0.25
  })
);
pulsarGroup.add(pulsarGlow);

const beam1 = new THREE.Mesh(
  new THREE.ConeGeometry(2.3, 23, 32, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0x69d8ff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  })
);
beam1.position.y = 12;
pulsarGroup.add(beam1);

const beam2 = new THREE.Mesh(
  new THREE.ConeGeometry(2.3, 23, 32, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0x69d8ff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide
  })
);
beam2.position.y = -12;
beam2.rotation.z = Math.PI;
pulsarGroup.add(beam2);

missionObjects.pulsar = pulsarGroup;

// NEBULA

const nebulaGroup = new THREE.Group();
nebulaGroup.position.set(15, 38, -95);
scene.add(nebulaGroup);

const nebulaPositions = [];

for (let i = 0; i < 1800; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = Math.random() * 16;

  nebulaPositions.push(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 9,
    Math.sin(angle) * radius
  );
}

const nebulaGeometry = new THREE.BufferGeometry();
nebulaGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(nebulaPositions, 3)
);

const missionNebulaMaterial = new THREE.PointsMaterial({
  color: 0x9d73ff,
  size: 0.55,
  transparent: true,
  opacity: 0.35,
  blending: THREE.AdditiveBlending
});

const nebulaPoints = new THREE.Points(
  nebulaGeometry,
  missionNebulaMaterial
);
nebulaGroup.add(nebulaPoints);

const nebulaCore = new THREE.Mesh(
  new THREE.SphereGeometry(4, 24, 24),
  new THREE.MeshBasicMaterial({
    color: 0x8c4fff,
    transparent: true,
    opacity: 0.08
  })
);
nebulaGroup.add(nebulaCore);

missionObjects.nebula = nebulaGroup;

// UNKNOWN SIGNAL

const signalGroup = new THREE.Group();
signalGroup.position.set(0, 55, -125);
scene.add(signalGroup);

const signalCore = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.1, 2),
  new THREE.MeshBasicMaterial({
    color: 0x8fffe4,
    wireframe: true
  })
);
signalGroup.add(signalCore);

const signalRings = [];

for (let i = 0; i < 4; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(4 + i * 1.8, 0.045, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0x62e6df,
      transparent: true,
      opacity: 0.45
    })
  );

  ring.rotation.x = Math.PI / 2 + i * 0.35;
  signalGroup.add(ring);
  signalRings.push(ring);
}

missionObjects.signal = signalGroup;


// ---------- MISSION INTERFACE ----------

const missionStyle = document.createElement("style");

missionStyle.textContent = `
#cosmic-missions {
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 20;
  width: 270px;
  max-width: calc(100% - 32px);
  padding: 16px;
  color: #e7f4ff;
  background: rgba(3, 12, 27, 0.91);
  border: 1px solid rgba(107, 190, 235, 0.35);
  border-radius: 12px;
  backdrop-filter: blur(12px);
  font-family: Inter, sans-serif;
  box-shadow: 0 0 35px rgba(36, 126, 190, 0.12);
}

#cosmic-missions * {
  box-sizing: border-box;
}

#cosmic-missions .mission-heading {
  font-family: Orbitron, sans-serif;
  font-size: 13px;
  letter-spacing: 2px;
  color: #a6dcff;
  margin-bottom: 5px;
}

#cosmic-missions .mission-subtitle {
  font-size: 10px;
  color: #7795ad;
  letter-spacing: 1px;
  margin-bottom: 15px;
}

#cosmic-missions .mission-progress {
  height: 4px;
  background: #142b40;
  border-radius: 5px;
  overflow: hidden;
  margin: 8px 0 15px;
}

#cosmic-missions .mission-progress-fill {
  height: 100%;
  width: 0%;
  background: #75d9ff;
  box-shadow: 0 0 10px #75d9ff;
  transition: width .4s;
}

#cosmic-missions .mission-item {
  padding: 10px;
  margin-top: 7px;
  background: rgba(25, 55, 79, .45);
  border: 1px solid rgba(100, 165, 210, .16);
  border-radius: 7px;
}

#cosmic-missions .mission-item.done {
  border-color: rgba(103, 230, 191, .55);
  background: rgba(30, 100, 88, .19);
}

#cosmic-missions .mission-name {
  font-size: 11px;
  letter-spacing: 1px;
  font-weight: 600;
}

#cosmic-missions .mission-desc {
  color: #91a9bc;
  font-size: 10px;
  line-height: 1.5;
  margin: 5px 0 8px;
}

#cosmic-missions button {
  width: 100%;
  padding: 7px;
  background: rgba(69, 139, 184, .15);
  border: 1px solid rgba(113, 192, 237, .45);
  color: #bde8ff;
  font-size: 9px;
  letter-spacing: 1.3px;
  cursor: pointer;
  border-radius: 4px;
  transition: .2s;
}

#cosmic-missions button:hover {
  background: rgba(75, 170, 220, .3);
  box-shadow: 0 0 12px rgba(90, 190, 255, .2);
}

#cosmic-missions button:disabled {
  color: #78c9aa;
  border-color: #397e6a;
  cursor: default;
}

#cosmic-missions .mission-status {
  margin-top: 12px;
  color: #8daabe;
  font-size: 10px;
  line-height: 1.6;
  min-height: 30px;
}

#cosmic-missions .mission-reward {
  display: none;
  margin-top: 12px;
  padding: 12px;
  border: 1px solid rgba(120, 220, 190, .4);
  color: #b9f5df;
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
}

@media(max-width:600px) {
  #cosmic-missions {
    width: 225px;
    padding: 11px;
    left: 8px;
    top: 8px;
  }
}
`;

document.head.appendChild(missionStyle);

const missionPanel = document.createElement("div");
missionPanel.id = "cosmic-missions";

missionPanel.innerHTML = `
  <div class="mission-heading">COSMIC MISSIONS</div>
  <div class="mission-subtitle">CLASSIFIED ARCHIVE // 04 TASKS</div>

  <div style="display:flex;justify-content:space-between;font-size:10px;color:#9bb7cc">
    <span>MISSION PROGRESS</span>
    <span id="mission-count">0 / 4</span>
  </div>

  <div class="mission-progress">
    <div class="mission-progress-fill" id="mission-progress-fill"></div>
  </div>

  <div class="mission-item" id="mission-supernova">
    <div class="mission-name">01 // SUPERNOVA</div>
    <div class="mission-desc">Trigger the death of a star.</div>
    <button data-mission="supernova">INITIATE EXPLOSION</button>
  </div>

  <div class="mission-item" id="mission-pulsar">
    <div class="mission-name">02 // PULSAR</div>
    <div class="mission-desc">Activate the cosmic beacon.</div>
    <button data-mission="pulsar">ACTIVATE SIGNAL</button>
  </div>

  <div class="mission-item" id="mission-nebula">
    <div class="mission-name">03 // NEBULA SCANNER</div>
    <div class="mission-desc">Scan the hidden nebula.</div>
    <button data-mission="nebula">BEGIN SCAN</button>
  </div>

  <div class="mission-item" id="mission-signal">
    <div class="mission-name">04 // UNKNOWN SIGNAL</div>
    <div class="mission-desc">Decode an unidentified transmission.</div>
    <button data-mission="signal">DECODE SIGNAL</button>
  </div>

  <div class="mission-status" id="mission-status">
    Awaiting operator input...
  </div>

  <div class="mission-reward" id="mission-reward">
    ALL MISSIONS COMPLETED.<br>
    ARCHIVE ACCESS GRANTED.<br><br>
    <span style="font-family:Orbitron;color:#e5fff5">
      YOU ARE MY FAVOURITE UNIVERSE.
    </span>
  </div>
`;

const solarContainer = document.getElementById("solar-system");

if (!solarContainer) {
  throw new Error("COSMIC MISSIONS: #solar-system not found.");
}

solarContainer.appendChild(missionPanel);


// ---------- INTERACTION ----------

const cosmicMissionStatus = document.getElementById("mission-status");

function updateMissionProgress() {
  const completed = Object.values(missionState).filter(Boolean).length;

  document.getElementById("mission-count").textContent =
    completed + " / 4";

  document.getElementById("mission-progress-fill").style.width =
    (completed * 25) + "%";

  if (completed === 4) {
    document.getElementById("mission-reward").style.display = "block";
    cosmicMissionStatus.textContent = "All archive protocols completed.";
  }
}

function completeMission(name, message) {
  if (missionState[name]) return;

  missionState[name] = true;

  const item = document.getElementById("mission-" + name);
  item.classList.add("done");

  const button = item.querySelector("button");
  button.disabled = true;
  button.textContent = "MISSION COMPLETE";

  cosmicMissionStatus.textContent = message;

  updateMissionProgress();
}


// SUPERNOVA

let supernovaTime = 0;
let supernovaActive = false;

function activateSupernova() {
  if (missionState.supernova) return;

  supernovaActive = true;
  supernovaTime = 0;

  explosionMaterial.opacity = 1;
  supernovaCore.scale.setScalar(1);
  supernovaGlow.scale.setScalar(1);

  const positions = explosionGeometry.attributes.position.array;

  for (let i = 0; i < explosionParticles.length; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;
  }

  explosionGeometry.attributes.position.needsUpdate = true;

  cosmicMissionStatus.textContent =
    "STELLAR COLLAPSE DETECTED. SUPERNOVA IN PROGRESS...";

  setTimeout(() => {
    completeMission(
      "supernova",
      "Supernova recorded. A star has become a memory."
    );
  }, 2600);
}


// PULSAR

let pulsarActive = false;

function activatePulsar() {
  if (missionState.pulsar) return;

  pulsarActive = true;

  cosmicMissionStatus.textContent =
    "PULSAR ONLINE. RADIO PULSES DETECTED.";

  setTimeout(() => {
    completeMission(
      "pulsar",
      "Signal received. The universe is speaking."
    );
  }, 1800);
}


// NEBULA

function scanNebula() {
  if (missionState.nebula) return;

  cosmicMissionStatus.textContent =
    "SCANNING NEBULA... ANALYZING PARTICLE SIGNATURES.";

  missionNebulaMaterial.opacity = 0.9;
  missionNebulaMaterial.size = 0.9;
  nebulaCore.material.opacity = 0.35;

  setTimeout(() => {
    cosmicMissionStatus.textContent =
      "SCAN COMPLETE. HIDDEN MESSAGE FOUND.";

    completeMission(
      "nebula",
      "Hidden message recovered: even across the distance, you are never alone."
    );

    document.querySelector(
      "#mission-nebula .mission-desc"
    ).textContent =
      "Recovered message: You are never alone.";
  }, 2800);
}


// UNKNOWN SIGNAL

function decodeSignal() {
  if (missionState.signal) return;

  cosmicMissionStatus.textContent =
    "DECODING TRANSMISSION...";

  signalCore.material.color.setHex(0xffffff);

  signalRings.forEach(ring => {
    ring.material.opacity = 0.95;
    ring.material.color.setHex(0xffffff);
  });

  setTimeout(() => {
    completeMission(
      "signal",
      "TRANSMISSION DECODED. ORIGIN: UNKNOWN. MESSAGE: I LOVE YOU."
    );

    document.querySelector(
      "#mission-signal .mission-desc"
    ).textContent =
      "Decoded: I LOVE YOU. Transmission origin: your heart.";
  }, 2400);
}


// BUTTON LISTENERS

missionPanel.querySelectorAll("button[data-mission]").forEach(button => {
  button.addEventListener("click", () => {
    const mission = button.dataset.mission;

    if (mission === "supernova") activateSupernova();
    if (mission === "pulsar") activatePulsar();
    if (mission === "nebula") scanNebula();
    if (mission === "signal") decodeSignal();
  });
});


// ---------- ANIMATION ----------

function animateMissions() {
  requestAnimationFrame(animateMissions);

  const t = missionClock.getElapsedTime();

  // Supernova expansion

  if (supernovaActive) {
    supernovaTime += 0.035;

    const expansion = 1 + supernovaTime * 1.7;

    supernovaCore.scale.setScalar(
      Math.max(0.01, 1 - supernovaTime * 0.5)
    );

    supernovaGlow.scale.setScalar(expansion);
    supernovaGlow.material.opacity =
      Math.max(0, 0.3 - supernovaTime * 0.09);

    const positions = explosionGeometry.attributes.position.array;

    for (let i = 0; i < explosionParticles.length; i++) {
      const p = explosionParticles[i];
      const distance = supernovaTime * p.speed * 9;

      positions[i * 3] = p.direction.x * distance;
      positions[i * 3 + 1] = p.direction.y * distance;
      positions[i * 3 + 2] = p.direction.z * distance;
    }

    explosionGeometry.attributes.position.needsUpdate = true;
    explosionMaterial.opacity = Math.max(0, 1 - supernovaTime * 0.3);

    if (supernovaTime > 3.5) {
      supernovaActive = false;
    }
  } else if (!missionState.supernova) {
    supernovaCore.scale.setScalar(
      1 + Math.sin(t * 2) * 0.08
    );
    supernovaGlow.material.opacity =
      0.18 + Math.sin(t * 1.5) * 0.05;
  }

  // Pulsar

  pulsarGroup.rotation.z += 0.012;

  const pulse = (Math.sin(t * 5) + 1) / 2;

  pulsarCore.scale.setScalar(1 + pulse * 0.15);

  pulsarGlow.material.opacity =
    pulsarActive ? 0.3 + pulse * 0.4 : 0.15 + pulse * 0.1;

  beam1.material.opacity = pulsarActive
    ? 0.25 + pulse * 0.4
    : 0;

  beam2.material.opacity = pulsarActive
    ? 0.25 + pulse * 0.4
    : 0;

  // Nebula

  nebulaGroup.rotation.y += 0.0008;
  nebulaGroup.rotation.z = Math.sin(t * 0.2) * 0.04;

  if (!missionState.nebula) {
    missionNebulaMaterial.opacity =
      0.25 + Math.sin(t * 0.7) * 0.1;
  }

  // Unknown signal

  signalGroup.rotation.y += 0.008;
  signalGroup.rotation.x += 0.003;

  signalRings.forEach((ring, i) => {
    ring.rotation.z += 0.002 * (i + 1);
    ring.scale.setScalar(1 + Math.sin(t * 1.5 + i) * 0.04);
  });
}

animateMissions();

console.log("COSMIC MISSIONS: ALL SYSTEMS ONLINE.");

/* =========================================
   COSMIC ARCHIVE — BLACK HOLE UPGRADE
   Add at the very end of your JS
========================================= */

(function blackHoleVisualUpgrade() {
  if (typeof THREE === "undefined" ||
      typeof scene === "undefined" ||
      typeof blackHoleGroup === "undefined") {
    console.warn("Black hole upgrade: required objects not found.");
    return;
  }

  // Prevent duplicate installation
  if (blackHoleGroup.userData.visualUpgradeInstalled) return;
  blackHoleGroup.userData.visualUpgradeInstalled = true;

  // Procedural plasma texture
  function makePlasmaTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, "rgba(255,45,0,0)");
    gradient.addColorStop(0.2, "rgba(255,90,10,0.75)");
    gradient.addColorStop(0.43, "rgba(255,205,95,1)");
    gradient.addColorStop(0.57, "rgba(255,125,25,0.9)");
    gradient.addColorStop(0.82, "rgba(170,25,0,0.5)");
    gradient.addColorStop(1, "rgba(80,0,0,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 2 + Math.random() * 12;

      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,245,190,0.85)");
      g.addColorStop(0.5, "rgba(255,110,15,0.5)");
      g.addColorStop(1, "rgba(255,30,0,0)");

      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Long plasma filaments
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;

      ctx.strokeStyle = Math.random() > 0.5
        ? "rgba(255,245,180,0.5)"
        : "rgba(255,45,5,0.5)";

      ctx.lineWidth = 0.5 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 15 + Math.random() * 65, y + (Math.random() - 0.5) * 8);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  const plasmaTexture = makePlasmaTexture();

  // Additional glowing rings around the existing black hole
  const ringConfigs = [
    { radius: 8.1, tube: 0.12, color: 0xff6a18, opacity: 0.8 },
    { radius: 9.0, tube: 0.07, color: 0xffc078, opacity: 0.55 },
    { radius: 10.1, tube: 0.045, color: 0xff3c08, opacity: 0.4 }
  ];

  const glowingRings = [];

  ringConfigs.forEach((config, index) => {
    const geometry = new THREE.TorusGeometry(
      config.radius,
      config.tube,
      12,
      180
    );

    const material = new THREE.MeshBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: config.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = 1.18 + index * 0.015;
    ring.rotation.z = index * 0.08;

    blackHoleGroup.add(ring);
    glowingRings.push(ring);
  });

  // Tiny glowing plasma particles
  const particleGroup = new THREE.Group();
  const particleCount = 180;
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 7.5 + Math.random() * 3.8;
    const size = 0.025 + Math.random() * 0.055;

    const material = new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0xffb04a : 0xff4b12,
      transparent: true,
      opacity: 0.45 + Math.random() * 0.5,
      blending: THREE.AdditiveBlending
    });

    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(size, 6, 6),
      material
    );

    particle.userData = {
      angle,
      radius,
      speed: 0.001 + Math.random() * 0.003,
      vertical: (Math.random() - 0.5) * 0.7
    };

    particleGroup.add(particle);
    particles.push(particle);
  }

  blackHoleGroup.add(particleGroup);

  // Additional subtle inner glow
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(5.8, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff4b0a,
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  blackHoleGroup.add(glow);

  // Animate only the new decorative elements
  function animateBlackHoleUpgrade() {
    if (!blackHoleGroup.parent) return;

    glowingRings.forEach((ring, index) => {
      ring.rotation.z += index % 2 === 0 ? 0.00035 : -0.00022;
    });

    particles.forEach(particle => {
      particle.userData.angle += particle.userData.speed;

      const a = particle.userData.angle;
      const r = particle.userData.radius;

      particle.position.set(
        Math.cos(a) * r,
        particle.userData.vertical + Math.sin(a * 2) * 0.12,
        Math.sin(a) * r
      );
    });

    glow.material.opacity = 0.045 + Math.sin(Date.now() * 0.001) * 0.015;

    requestAnimationFrame(animateBlackHoleUpgrade);
  }

  animateBlackHoleUpgrade();

  console.log("🖤 Black hole visual upgrade installed.");
})();

/* =========================================
   COSMIC ARCHIVE — SUN VISUAL UPGRADE
   Paste below the black hole upgrade
========================================= */

(function cosmicSunUpgrade() {
  if (typeof THREE === "undefined" || typeof scene === "undefined") {
    console.warn("Sun upgrade: scene not found.");
    return;
  }

  // Find the central Sun sphere without modifying its material
  scene.updateMatrixWorld(true);

  let sun = null;
  let largestRadius = 0;

  scene.traverse(object => {
    if (!object.isMesh || !object.geometry) return;
    if (object.geometry.type !== "SphereGeometry") return;
    if (object.userData.cosmicSunGlow) return;

    const position = new THREE.Vector3();
    object.getWorldPosition(position);

    if (position.length() > 0.5) return;

    const radius = object.geometry.parameters?.radius || 0;

    if (radius > largestRadius) {
      largestRadius = radius;
      sun = object;
    }
  });

  if (!sun) {
    console.warn("Sun sphere not found.");
    return;
  }

  if (sun.userData.cosmicSunUpgrade) return;
  sun.userData.cosmicSunUpgrade = true;

  const sunGroup = new THREE.Group();
  sun.add(sunGroup);

  // Golden corona
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 48, 48),
    new THREE.MeshBasicMaterial({
      color: 0xff9b25,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    })
  );

  sunGroup.add(corona);

  // Outer glow
  const outerGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 40, 40),
    new THREE.MeshBasicMaterial({
      color: 0xff5b12,
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    })
  );

  sunGroup.add(outerGlow);

  // Solar prominences: curved glowing arcs
  const prominences = [];

  for (let i = 0; i < 9; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.04 + Math.random() * 0.05;
    const height = 0.16 + Math.random() * 0.32;

    const points = [];

    for (let j = 0; j <= 24; j++) {
      const t = j / 24;
      const arc = Math.sin(t * Math.PI) * height;

      points.push(new THREE.Vector3(
        Math.cos(angle + t * 0.35) * (radius + arc),
        arc,
        Math.sin(angle + t * 0.35) * (radius + arc)
      ));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const material = new THREE.LineBasicMaterial({
      color: i % 2 === 0 ? 0xffc05a : 0xff6a16,
      transparent: true,
      opacity: 0.55
    });

    const arc = new THREE.Line(geometry, material);
    arc.userData.phase = Math.random() * Math.PI * 2;

    sunGroup.add(arc);
    prominences.push(arc);
  }

  // Small solar particles
  const particles = [];

  for (let i = 0; i < 75; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 1.12 + Math.random() * 0.55;

    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.012 + Math.random() * 0.025, 6, 6),
      new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5 ? 0xffd17b : 0xff671b,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    particle.userData = {
      angle,
      distance,
      speed: 0.002 + Math.random() * 0.004,
      phase: Math.random() * Math.PI * 2
    };

    sunGroup.add(particle);
    particles.push(particle);
  }

  function animateSunUpgrade() {
    if (!sun.parent) return;

    const time = Date.now() * 0.001;

    corona.material.opacity = 0.10 + Math.sin(time * 1.5) * 0.025;
    outerGlow.material.opacity = 0.045 + Math.sin(time * 0.8) * 0.015;

    prominences.forEach(arc => {
      arc.material.opacity = 0.35 + (Math.sin(time * 1.4 + arc.userData.phase) + 1) * 0.18;
    });

    particles.forEach(particle => {
      const data = particle.userData;
      data.angle += data.speed;

      particle.position.set(
        Math.cos(data.angle) * data.distance,
        Math.sin(time + data.phase) * 0.08,
        Math.sin(data.angle) * data.distance
      );

      particle.material.opacity =
        0.35 + (Math.sin(time * 2 + data.phase) + 1) * 0.3;
    });

    requestAnimationFrame(animateSunUpgrade);
  }

  animateSunUpgrade();

  console.log("☀ Sun visual upgrade installed.");
})();

/* =========================================
   COSMIC ARCHIVE — NEBULA & DISCOVERIES
========================================= */

(function cosmicDiscoveries() {
  if (typeof THREE === "undefined" || typeof scene === "undefined") return;
  if (scene.userData.cosmicDiscoveriesInstalled) return;
  scene.userData.cosmicDiscoveriesInstalled = true;

  // Remove old square nebula group
  const oldNebula = scene.getObjectByName("COSMIC NEBULA");
  if (oldNebula) {
    oldNebula.parent.remove(oldNebula);
  }

  // ---------- SOFT NEBULAE ----------

  const nebulaGroup = new THREE.Group();
  nebulaGroup.name = "COSMIC NEBULA SOFT";
  scene.add(nebulaGroup);

  function createCloudTexture(color1, color2) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    // Multiple blurred, irregular clouds
    for (let i = 0; i < 90; i++) {
      const x = 100 + Math.random() * 312;
      const y = 100 + Math.random() * 312;
      const radius = 25 + Math.random() * 115;

      const gradient = ctx.createRadialGradient(
        x, y, 0, x, y, radius
      );

      gradient.addColorStop(0, color1);
      gradient.addColorStop(0.35, color2);
      gradient.addColorStop(0.7, "rgba(50,35,130,0.09)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    // Fade all edges to transparent
    const edge = ctx.createRadialGradient(
      256, 256, 100,
      256, 256, 256
    );
    edge.addColorStop(0, "rgba(0,0,0,0)");
    edge.addColorStop(0.65, "rgba(0,0,0,0.12)");
    edge.addColorStop(1, "rgba(0,0,0,1)");

    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  const cloudConfigs = [
    {
      pos: [-48, 20, -75],
      scale: [55, 38],
      colors: ["rgba(255,110,190,0.15)", "rgba(120,45,220,0.12)"]
    },
    {
      pos: [50, -15, -95],
      scale: [65, 42],
      colors: ["rgba(80,170,255,0.18)", "rgba(75,65,210,0.13)"]
    },
    {
      pos: [-5, 42, -125],
      scale: [70, 42],
      colors: ["rgba(255,110,80,0.13)", "rgba(170,45,140,0.12)"]
    },
    {
      pos: [10, -45, -110],
      scale: [60, 38],
      colors: ["rgba(100,80,255,0.15)", "rgba(50,130,210,0.12)"]
    }
  ];

  const clouds = [];

  cloudConfigs.forEach((config, index) => {
    const texture = createCloudTexture(
      config.colors[0],
      config.colors[1]
    );

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );

    sprite.position.set(...config.pos,);
    sprite.scale.set(...config.scale, 1);
    sprite.material.rotation = index * 0.7;

    nebulaGroup.add(sprite);
    clouds.push(sprite);
  });

  // ---------- DISCOVERY OBJECTS ----------

  const discoveries = new THREE.Group();
  discoveries.name = "COSMIC DISCOVERY OBJECTS";
  scene.add(discoveries);

  const discoveryMeshes = [];

  function addDiscovery(mesh, position, data) {
    mesh.position.set(...position);
    mesh.userData.archive = data;
    mesh.userData.cosmicDiscovery = true;

    discoveries.add(mesh);
    discoveryMeshes.push(mesh);

    if (typeof clickableObjects !== "undefined") {
      clickableObjects.push(mesh);
    }

    return mesh;
  }

  // 1. PULSAR

  const pulsar = new THREE.Group();

  const pulsarCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x9bdfff,
      emissive: 0x268cff,
      emissiveIntensity: 2.5,
      roughness: 0.2,
      metalness: 0.3
    })
  );

  pulsar.add(pulsarCore);

  const pulsarRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.7, 0.035, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0x75dfff,
      transparent: true,
      opacity: 0.8
    })
  );

  pulsarRing.rotation.x = 0.6;
  pulsar.add(pulsarRing);

  // Pulsar radiation beams
  const beamMaterial = new THREE.MeshBasicMaterial({
    color: 0x72dfff,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const beam1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 7, 32, 1, true),
    beamMaterial
  );

  const beam2 = beam1.clone();
  beam2.rotation.z = Math.PI;

  pulsar.add(beam1, beam2);

  addDiscovery(pulsar, [-48, 24, -82], {
    name: "THE PULSAR",
    theme: "A CLOCK MADE OF STARDUST",
    message: "Перед тобой пульсар — остаток массивной звезды, превратившийся в невероятно плотную нейтронную звезду. Он вращается и посылает в пространство узкие лучи излучения. Когда луч направлен на Землю, мы можем наблюдать регулярные импульсы.",
    fact: "Некоторые пульсары настолько стабильны, что их сигналы можно использовать как космические часы."
  });

  // 2. EXOPLANET

  const exoplanet = new THREE.Group();

  const exoCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 40, 40),
    new THREE.MeshStandardMaterial({
      color: 0x8b6ad8,
      roughness: 0.8,
      emissive: 0x271050,
      emissiveIntensity: 0.35
    })
  );

  exoplanet.add(exoCore);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.95, 40, 40),
    new THREE.MeshBasicMaterial({
      color: 0x9c83ff,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    })
  );

  exoplanet.add(atmosphere);

  const exoRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.7, 0.13, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0xd6a8ff,
      transparent: true,
      opacity: 0.65
    })
  );

  exoRing.rotation.x = 1.25;
  exoplanet.add(exoRing);

  addDiscovery(exoplanet, [53, 16, -100], {
    name: "EXOPLANET 01",
    theme: "A WORLD BEYOND OUR SUN",
    message: "Этот далёкий мир находится за пределами нашей Солнечной системы. Такие планеты называются экзопланетами. Некоторые из них обращаются вокруг двух звёзд, другие скрываются в системах красных карликов.",
    fact: "Первое убедительное обнаружение экзопланет у обычной звезды главной последовательности произошло в 1995 году."
  });

  // 3. NEUTRON STAR

  const neutronStar = new THREE.Group();

  const neutronCore = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 40, 40),
    new THREE.MeshStandardMaterial({
      color: 0xe6f7ff,
      emissive: 0x8acbff,
      emissiveIntensity: 2.8,
      roughness: 0.18,
      metalness: 0.15
    })
  );

  neutronStar.add(neutronCore);

  const neutronGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.7, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0x5bbaff,
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  neutronStar.add(neutronGlow);

  const neutronRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.0, 0.035, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0xb5eaff,
      transparent: true,
      opacity: 0.55
    })
  );

  neutronRing.rotation.x = 0.9;
  neutronStar.add(neutronRing);

  addDiscovery(neutronStar, [0, -45, -125], {
    name: "NEUTRON STAR",
    theme: "THE DENSITY OF THE IMPOSSIBLE",
    message: "Нейтронные звёзды — одни из самых экстремальных объектов во Вселенной. После взрыва массивной звезды её ядро может сжаться до шара размером примерно с город, сохранив при этом огромную массу.",
    fact: "Чайная ложка вещества нейтронной звезды при земных условиях имела бы массу в миллиарды тонн."
  });

  // ---------- ANIMATION ----------

  function animateDiscoveries() {
    const time = Date.now() * 0.001;

    clouds.forEach((cloud, index) => {
      cloud.material.rotation += index % 2 === 0 ? 0.00015 : -0.00012;
      cloud.material.opacity = 0.75 + Math.sin(time * 0.4 + index) * 0.12;
    });

    pulsar.rotation.y += 0.018;
    pulsar.rotation.z += 0.006;

    exoplanet.rotation.y += 0.003;
    exoRing.rotation.z += 0.002;

    neutronStar.rotation.y += 0.008;
    neutronRing.rotation.z -= 0.002;

    neutronGlow.material.opacity =
      0.1 + Math.sin(time * 2) * 0.035;

    requestAnimationFrame(animateDiscoveries);
  }

  animateDiscoveries();

  console.log("🌌 Three cosmic discoveries added.");
})();

/* =========================================
   COSMIC ARCHIVE — DISCOVERY CLICK FIX
========================================= */

(function fixDiscoveryClicks() {
  if (typeof clickableObjects === "undefined") {
    console.warn("clickableObjects not found.");
    return;
  }

  const names = [
    "THE PULSAR",
    "EXOPLANET 01",
    "NEUTRON STAR"
  ];

  const discoveryGroup = scene.getObjectByName(
    "COSMIC DISCOVERY OBJECTS"
  );

  if (!discoveryGroup) {
    console.warn("Discovery group not found.");
    return;
  }

  // Register actual meshes instead of parent groups
  discoveryGroup.traverse(object => {
    if (!object.isMesh) return;

    const archive = object.parent?.userData?.archive;

    if (!archive) return;

    if (clickableObjects.includes(object)) return;

    object.userData.archive = archive;
    clickableObjects.push(object);
  });

  console.log("Discovery meshes registered:", names);
})();

/* ============================================
   COSMIC ARCHIVE — DEEP SPACE RESEARCH STATION
   Space station + Interactive radio telescope
============================================ */

(function deepSpaceResearchStation() {
  if (
    typeof THREE === "undefined" ||
    typeof scene === "undefined" ||
    typeof clickableObjects === "undefined"
  ) {
    console.warn("Research station: required objects not found.");
    return;
  }

  if (scene.getObjectByName("DEEP SPACE RESEARCH STATION")) {
    console.warn("Research station already exists.");
    return;
  }

  const researchZone = new THREE.Group();
  researchZone.name = "DEEP SPACE RESEARCH STATION";
  scene.add(researchZone);

  const animatedObjects = [];
  const clickableMeshes = [];

  // ---------- MATERIALS ----------

  const metal = new THREE.MeshStandardMaterial({
    color: 0x9eafbd,
    metalness: 0.85,
    roughness: 0.3
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x26394b,
    metalness: 0.8,
    roughness: 0.4
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x65c9ff,
    metalness: 0.45,
    roughness: 0.15,
    emissive: 0x123e66,
    emissiveIntensity: 0.5
  });

  const solarMaterial = new THREE.MeshStandardMaterial({
    color: 0x174c91,
    metalness: 0.65,
    roughness: 0.3,
    emissive: 0x071d46,
    emissiveIntensity: 0.4
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xffc66b,
    metalness: 0.8,
    roughness: 0.25
  });

  // ---------- HELPERS ----------

  function makeBox(parent, size, position, material) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      material
    );

    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  function makeCylinder(parent, radiusTop, radiusBottom, height, position, material) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radiusTop,
        radiusBottom,
        height,
        24
      ),
      material
    );

    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  function makeSphere(parent, radius, position, material) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 20, 20),
      material
    );

    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  function makeArchiveClickable(group, archive) {
    group.traverse(object => {
      if (!object.isMesh) return;

      object.userData.archive = archive;
      object.userData.researchObject = true;

      if (!clickableObjects.includes(object)) {
        clickableObjects.push(object);
      }

      clickableMeshes.push(object);
    });
  }

  // ==========================================
  // 1. SPACE STATION
  // ==========================================

  const station = new THREE.Group();
  station.name = "ORBITAL RESEARCH STATION";
  station.position.set(76, 34, -112);
  researchZone.add(station);

  // Main central module
  const mainModule = makeCylinder(
    station, 1.15, 1.15, 5.5,
    [0, 0, 0],
    metal
  );

  mainModule.rotation.z = Math.PI / 2;

  // Front docking module
  const docking = makeCylinder(
    station, 0.75, 0.75, 1.8,
    [3.2, 0, 0],
    darkMetal
  );

  docking.rotation.z = Math.PI / 2;

  // Rear module
  const rear = makeCylinder(
    station, 0.85, 0.85, 1.6,
    [-3.1, 0, 0],
    metal
  );

  rear.rotation.z = Math.PI / 2;

  // Observation dome
  const observation = makeSphere(
    station,
    0.95,
    [0, 1.25, 0],
    glass
  );

  // Docking ports
  for (let i = 0; i < 3; i++) {
    const port = makeCylinder(
      station, 0.42, 0.42, 0.65,
      [0, -0.8, i === 0 ? 1.6 : i === 1 ? -1.6 : 0],
      darkMetal
    );

    if (i === 2) {
      port.rotation.x = Math.PI / 2;
    }
  }

  // Solar panel support beams
  const leftBeam = makeBox(
    station, [0.25, 0.25, 8],
    [0, 0, 5.5],
    gold
  );

  const rightBeam = makeBox(
    station, [0.25, 0.25, 8],
    [0, 0, -5.5],
    gold
  );

  // Solar panels
  const panels = [];

  [-1, 1].forEach(side => {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(0, 0, side * 9.5);
    station.add(panelGroup);

    const panel = makeBox(
      panelGroup,
      [4.8, 0.12, 6.5],
      [0, 0, 0],
      solarMaterial
    );

    // Panel grid lines
    const gridMaterial = new THREE.LineBasicMaterial({
      color: 0x5ca9ed,
      transparent: true,
      opacity: 0.65
    });

    for (let x = -2; x <= 2; x++) {
      const points = [
        new THREE.Vector3(x, 0.07, -3.2),
        new THREE.Vector3(x, 0.07, 3.2)
      ];

      panelGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(points),
          gridMaterial
        )
      );
    }

    for (let z = -2; z <= 2; z++) {
      const points = [
        new THREE.Vector3(-2.3, 0.07, z),
        new THREE.Vector3(2.3, 0.07, z)
      ];

      panelGroup.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(points),
          gridMaterial
        )
      );
    }

    panels.push(panelGroup);
  });

  // Antenna
  const antennaBase = makeCylinder(
    station, 0.25, 0.35, 0.8,
    [0, 2.3, 0],
    gold
  );

  const antennaDish = new THREE.Group();
  antennaDish.position.set(0, 2.9, 0);
  station.add(antennaDish);

  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(
      1.1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5
    ),
    new THREE.MeshStandardMaterial({
      color: 0xc8d7e4,
      metalness: 0.9,
      roughness: 0.25,
      side: THREE.DoubleSide
    })
  );

  dish.rotation.x = Math.PI;
  antennaDish.add(dish);

  const antennaTip = makeCylinder(
    antennaDish, 0.035, 0.035, 1.3,
    [0, -0.4, 0],
    gold
  );

  // Signal lights
  const stationLights = [];

  [[0, 0.7, 0], [3.5, 0, 0], [-3.5, 0, 0]].forEach((pos, index) => {
    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 12),
      new THREE.MeshBasicMaterial({
        color: index === 1 ? 0xff3333 : 0x36caff
      })
    );

    light.position.set(...pos);
    station.add(light);
    stationLights.push(light);
  });

  const stationArchive = {
    name: "ORBITAL RESEARCH STATION",
    theme: "A SMALL HOME IN THE INFINITE",
    message: "Среди бесконечного космоса существует место, где люди научились жить и работать за пределами Земли. Орбитальные станции помогают исследовать микрогравитацию, наблюдать нашу планету и готовить будущие путешествия к далёким мирам. Эта станция — маленький символ человеческого любопытства.",
    fact: "Международная космическая станция движется вокруг Земли со скоростью около 28 000 км/ч и совершает примерно 16 витков за сутки."
  };

  makeArchiveClickable(station, stationArchive);

  // ==========================================
  // 2. RADIO TELESCOPE
  // ==========================================

  const telescope = new THREE.Group();
  telescope.name = "DEEP SPACE RADIO TELESCOPE";
  telescope.position.set(-78, -15, -115);
  researchZone.add(telescope);

  // Foundation
  makeCylinder(
    telescope, 2.1, 2.4, 0.8,
    [0, -1.7, 0],
    darkMetal
  );

  // Support tower
  const support = makeCylinder(
    telescope, 0.35, 0.65, 3.1,
    [0, 0, 0],
    metal
  );

  // Rotating assembly
  const rotatingHead = new THREE.Group();
  rotatingHead.position.set(0, 1.65, 0);
  telescope.add(rotatingHead);

  // Dish support
  const supportArm = makeBox(
    rotatingHead, [0.3, 2.3, 0.3],
    [0, 1.0, 0],
    gold
  );

  // Dish
  const dishGroup = new THREE.Group();
  dishGroup.position.set(0, 2.1, 0);
  rotatingHead.add(dishGroup);

  const radioDish = new THREE.Mesh(
    new THREE.SphereGeometry(
      3.3, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.5
    ),
    new THREE.MeshStandardMaterial({
      color: 0xd0d9e1,
      metalness: 0.85,
      roughness: 0.3,
      side: THREE.DoubleSide
    })
  );

  radioDish.rotation.x = Math.PI;
  dishGroup.add(radioDish);

  // Dish inner support lines
  const dishCenter = makeSphere(
    dishGroup,
    0.22,
    [0, -0.2, 0],
    gold
  );

  // Receiver arm
  const receiverArm = makeBox(
    dishGroup, [0.12, 2.5, 0.12],
    [0, -1.1, 0],
    darkMetal
  );

  const receiver = makeSphere(
    dishGroup,
    0.28,
    [0, -2.25, 0],
    gold
  );

  // Telescope signal ring
  const signalRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.65, 0.035, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0x65d9ff,
      transparent: true,
      opacity: 0.65
    })
  );

  signalRing.rotation.x = 0.2;
  dishGroup.add(signalRing);

  const telescopeArchive = {
    name: "DEEP SPACE RADIO TELESCOPE",
    theme: "LISTENING TO THE UNIVERSE",
    message: "Радиотелескопы позволяют астрономам изучать Вселенную не только в видимом свете. Они улавливают радиоволны от пульсаров, галактик, газовых облаков и других далёких объектов. Иногда космос рассказывает свои истории именно в радиосигналах.",
    fact: "Радиотелескоп FAST в Китае имеет отражатель диаметром 500 метров и является крупнейшим заполненным радиотелескопом с одной тарелкой."
  };

  makeArchiveClickable(telescope, telescopeArchive);

  // ==========================================
  // 3. ANIMATION
  // ==========================================

  function animateResearchStation() {
    if (!researchZone.parent) return;

    const time = Date.now() * 0.001;

    station.rotation.y += 0.0008;

    panels.forEach((panel, index) => {
      panel.rotation.x = Math.sin(time * 0.4 + index) * 0.025;
    });

    antennaDish.rotation.y += 0.004;
    antennaDish.rotation.x = Math.sin(time * 0.35) * 0.12;

    stationLights.forEach((light, index) => {
      light.material.opacity =
        0.35 + (Math.sin(time * 3 + index * 2) + 1) * 0.3;

      light.material.transparent = true;
    });

    rotatingHead.rotation.y += 0.002;
    dishGroup.rotation.x = Math.sin(time * 0.5) * 0.12;

    signalRing.material.opacity =
      0.35 + Math.sin(time * 2) * 0.2;

    requestAnimationFrame(animateResearchStation);
  }

  animateResearchStation();

  console.log("🛰️ Research station and radio telescope installed.");
  console.log("Interactive meshes registered:", clickableMeshes.length);
})();

/* ============================================
   COSMIC ARCHIVE — THE GOLDEN VOYAGER
   A secret personal message for Artem
============================================ */

(function goldenVoyager() {
  if (
    typeof THREE === "undefined" ||
    typeof scene === "undefined" ||
    typeof clickableObjects === "undefined"
  ) {
    console.warn("Golden Voyager: required objects not found.");
    return;
  }

  if (scene.getObjectByName("THE GOLDEN VOYAGER")) return;

  const capsuleGroup = new THREE.Group();
  capsuleGroup.name = "THE GOLDEN VOYAGER";

  // Place the capsule far from the main solar system
  capsuleGroup.position.set(105, 48, -145);
  scene.add(capsuleGroup);

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8b95c,
    metalness: 0.95,
    roughness: 0.2,
    emissive: 0x6b390c,
    emissiveIntensity: 0.45
  });

  const darkGold = new THREE.MeshStandardMaterial({
    color: 0x72501d,
    metalness: 0.9,
    roughness: 0.3
  });

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffe3a0,
    transparent: true,
    opacity: 0.5,
    roughness: 0.08,
    metalness: 0.1,
    transmission: 0.4
  });

  // ---------- CAPSULE BODY ----------

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 3.6, 32),
    goldMaterial
  );

  body.rotation.z = Math.PI / 2;
  capsuleGroup.add(body);

  // Front and rear caps
  [-1.85, 1.85].forEach(x => {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 24, 16),
      goldMaterial
    );

    cap.position.x = x;
    capsuleGroup.add(cap);
  });

  // Decorative rings
  const rings = [];

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95 + i * 0.12, 0.035, 10, 80),
      new THREE.MeshBasicMaterial({
        color: i === 1 ? 0xffedbd : 0xffbd4c,
        transparent: true,
        opacity: 0.85
      })
    );

    ring.rotation.y = Math.PI / 2;
    ring.position.x = (i - 1) * 1.25;

    capsuleGroup.add(ring);
    rings.push(ring);
  }

  // Central glass window
  const windowMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 32, 32),
    glassMaterial
  );

  windowMesh.scale.set(0.45, 1, 1);
  capsuleGroup.add(windowMesh);

  // Small golden emblem
  const emblem = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.045, 12, 48),
    new THREE.MeshBasicMaterial({
      color: 0xfff0bd
    })
  );

  emblem.position.set(0, 0.78, 0);
  capsuleGroup.add(emblem);

  // ---------- SIGNAL LIGHT ----------

  const signal = new THREE.PointLight(0xffc66b, 2, 18);
  signal.position.set(0, 1.8, 0);
  capsuleGroup.add(signal);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xffbd59,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide
    })
  );

  capsuleGroup.add(halo);

  // ---------- ORBITING PARTICLES ----------

  const particles = [];

  for (let i = 0; i < 90; i++) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.025 + Math.random() * 0.045,
        6,
        6
      ),
      new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5 ? 0xffe1a0 : 0xffa92d,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      })
    );

    particle.userData = {
      angle: Math.random() * Math.PI * 2,
      radius: 1.6 + Math.random() * 2.2,
      speed: 0.002 + Math.random() * 0.004,
      height: (Math.random() - 0.5) * 2.5
    };

    capsuleGroup.add(particle);
    particles.push(particle);
  }

  // ---------- ARCHIVE MESSAGE ----------

  const capsuleArchive = {
    name: "THE GOLDEN VOYAGER",
    theme: "A MESSAGE ACROSS THE UNIVERSE",
    message: `Мой дорогой Тёмочка!

Если ты нашёл эту капсулу, значит, добрался до одной из самых дальних и тихих точек моего маленького космоса.

Я хотела оставить здесь кое-что, что не измеряется световыми годами, не имеет массы и не подчиняется законам гравитации.

Это мои чувства к тебе.

Между нами могут быть расстояния, разные города, ночи и тысячи километров. Но мне нравится мысль, что где-то под одним и тем же небом мы можем смотреть на одни и те же звёзды.

Ты стал частью моей собственной Вселенной. И если бы мне пришлось отправить только одно послание сквозь весь космос, я бы отправила именно это:

Я очень тебя люблю. И я рада, что однажды наши пути пересеклись.

С днём рождения, мой хороший. ❤️

Твоя маленькая исследовательница космоса.`,
    fact: "Эта капсула не принадлежит ни одному космическому агентству. Она существует только в твоём личном архиве. Её единственное предназначение — передать одно послание одному человеку."
  };

  capsuleGroup.traverse(object => {
    if (!object.isMesh) return;

    object.userData.archive = capsuleArchive;
    object.userData.goldenVoyager = true;

    if (!clickableObjects.includes(object)) {
      clickableObjects.push(object);
    }
  });

  // ---------- ANIMATION ----------

  function animateGoldenVoyager() {
    if (!capsuleGroup.parent) return;

    const time = Date.now() * 0.001;

    capsuleGroup.rotation.y += 0.002;
    capsuleGroup.position.y = 48 + Math.sin(time * 0.5) * 0.35;

    rings.forEach((ring, index) => {
      ring.rotation.x += 0.003 + index * 0.001;
    });

    particles.forEach(particle => {
      const data = particle.userData;
      data.angle += data.speed;

      particle.position.set(
        Math.cos(data.angle) * data.radius,
        data.height + Math.sin(time + data.angle) * 0.15,
        Math.sin(data.angle) * data.radius
      );
    });

    halo.material.opacity = 0.055 + Math.sin(time * 1.5) * 0.025;
    signal.intensity = 1.5 + Math.sin(time * 2) * 0.6;

    requestAnimationFrame(animateGoldenVoyager);
  }

  animateGoldenVoyager();

  console.log("💛 THE GOLDEN VOYAGER is waiting to be discovered.");
})();
/* =========================================
   GOLDEN VOYAGER — NAVIGATION BUTTON
   ========================================= */

(function () {
  if (document.getElementById("golden-voyager-button")) return;

  const button = document.createElement("button");
  button.id = "golden-voyager-button";
  button.textContent = "✦ GOLDEN VOYAGER";

  Object.assign(button.style, {
    position: "absolute",
    bottom: "24px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: "1000",
    padding: "13px 24px",
    border: "1px solid rgba(232,190,110,0.8)",
    borderRadius: "30px",
    background: "rgba(8,14,25,0.88)",
    color: "#f4d79b",
    fontFamily: "Orbitron, sans-serif",
    fontSize: "11px",
    letterSpacing: "2px",
    cursor: "pointer",
    boxShadow: "0 0 20px rgba(232,190,110,0.25)",
    backdropFilter: "blur(8px)"
  });

  const container = document.getElementById("solar-system");
  if (!container) return;

  container.appendChild(button);

  button.addEventListener("click", function () {
    if (
      typeof targetCameraPosition === "undefined" ||
      typeof targetLookAt === "undefined" ||
      typeof THREE === "undefined"
    ) return;

    targetCameraPosition.set(105, 58, -112);
    targetLookAt.set(105, 48, -145);

    button.textContent = "✦ APPROACHING VOYAGER...";

    setTimeout(() => {
      button.textContent = "✦ GOLDEN VOYAGER";
    }, 2500);
  });
})();

/* ==========================================
   THE GOLDEN VOYAGER — SECRET QUEST
   TWO LEVELS OF COSMIC DECRYPTION
   ========================================== */

(function () {
  if (document.getElementById("voyager-quest")) return;

  const container = document.getElementById("solar-system");
  if (!container) return;

  // ---------- STYLES ----------

  const style = document.createElement("style");

  style.textContent = `
  #voyager-quest-button {
    position: absolute;
    bottom: 76px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1001;
    padding: 13px 23px;
    border: 1px solid rgba(230,190,115,.8);
    border-radius: 30px;
    background: rgba(8,14,25,.94);
    color: #f2d49a;
    font-family: Orbitron, sans-serif;
    font-size: 10px;
    letter-spacing: 2px;
    cursor: pointer;
    box-shadow: 0 0 22px rgba(220,170,90,.2);
  }

  #voyager-quest {
    position: absolute;
    inset: 0;
    z-index: 2000;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 18px;
    box-sizing: border-box;
    background: rgba(1,5,13,.88);
    backdrop-filter: blur(12px);
    font-family: Inter, sans-serif;
    color: #e8edf5;
  }

  #voyager-quest .quest-panel {
    width: min(510px, 100%);
    padding: 30px 25px;
    box-sizing: border-box;
    border: 1px solid rgba(211,174,111,.4);
    background: linear-gradient(145deg, rgba(15,27,43,.98), rgba(5,10,20,.98));
    box-shadow: 0 0 50px rgba(205,155,75,.12);
    text-align: center;
    position: relative;
  }

  #voyager-quest .quest-label {
    color: #cda96d;
    font-size: 10px;
    letter-spacing: 3px;
    margin-bottom: 16px;
  }

  #voyager-quest h2 {
    color: #f1d39b;
    font-family: Orbitron, sans-serif;
    font-size: 19px;
    letter-spacing: 2px;
    margin: 0 0 20px;
  }

  #voyager-quest .quest-text {
    color: #c4d0df;
    font-size: 14px;
    line-height: 1.8;
    white-space: pre-line;
  }

  #voyager-quest .quest-input {
    width: 100%;
    box-sizing: border-box;
    margin-top: 22px;
    padding: 13px;
    background: rgba(0,0,0,.35);
    border: 1px solid rgba(205,169,109,.45);
    color: #fff;
    outline: none;
    text-align: center;
    font-size: 14px;
    letter-spacing: 1px;
  }

  #voyager-quest .quest-input:focus {
    border-color: #e5c486;
    box-shadow: 0 0 15px rgba(220,180,110,.15);
  }

  #voyager-quest .quest-action {
    margin-top: 17px;
    padding: 13px 22px;
    border: 1px solid #cda96d;
    background: rgba(205,169,109,.12);
    color: #f2d49a;
    font-family: Orbitron, sans-serif;
    font-size: 10px;
    letter-spacing: 2px;
    cursor: pointer;
  }

  #voyager-quest .quest-status {
    min-height: 22px;
    margin-top: 15px;
    color: #d9b77b;
    font-size: 12px;
  }

  #voyager-quest .quest-close {
    position: absolute;
    top: 12px;
    right: 15px;
    background: none;
    border: none;
    color: #aab6c5;
    font-size: 22px;
    cursor: pointer;
  }

  #voyager-quest .quest-progress {
    color: #9aabc0;
    font-size: 10px;
    letter-spacing: 2px;
    margin-bottom: 22px;
  }
  `;

  document.head.appendChild(style);

  // ---------- QUEST BUTTON ----------

  const questButton = document.createElement("button");
  questButton.id = "voyager-quest-button";
  questButton.textContent = "✦ DECRYPT THE SIGNAL";

  container.appendChild(questButton);

  // ---------- QUEST WINDOW ----------

  const overlay = document.createElement("div");
  overlay.id = "voyager-quest";

  overlay.innerHTML = `
    <div class="quest-panel">
      <button class="quest-close">×</button>
      <div class="quest-label">INCOMING TRANSMISSION</div>
      <div class="quest-progress">LEVEL 01 / 02</div>
      <h2>THE LAST COSMIC SIGNAL</h2>
      <div class="quest-text"></div>
      <input class="quest-input" type="text" autocomplete="off"
        placeholder="ENTER YOUR ANSWER">
      <button class="quest-action">SUBMIT ANSWER</button>
      <div class="quest-status"></div>
    </div>
  `;

  container.appendChild(overlay);

  const questionText = overlay.querySelector(".quest-text");
  const input = overlay.querySelector(".quest-input");
  const action = overlay.querySelector(".quest-action");
  const status = overlay.querySelector(".quest-status");
  const progress = overlay.querySelector(".quest-progress");
  const heading = overlay.querySelector("h2");

  let level = 1;

  // ---------- OPEN / CLOSE ----------

  questButton.addEventListener("click", () => {
    overlay.style.display = "flex";
    showLevelOne();
  });

  overlay.querySelector(".quest-close").addEventListener("click", () => {
    overlay.style.display = "none";
  });

  // ---------- LEVEL ONE ----------

  function showLevelOne() {
    level = 1;

    progress.textContent = "LEVEL 01 / 02";
    heading.textContent = "EVENT HORIZON";

    questionText.textContent =
`UNKNOWN OBJECT DETECTED

Я рождаюсь после гибели массивной звезды.
Моя гравитация настолько сильна,
что даже свет не может покинуть меня.

У меня есть горизонт событий,
но нет поверхности, на которую можно приземлиться.

Кто я?`;

    input.value = "";
    input.placeholder = "NAME THE COSMIC OBJECT";
    status.textContent = "";
    action.textContent = "DECRYPT";
  }

  // ---------- LEVEL TWO ----------

  function showLevelTwo() {
    level = 2;

    progress.textContent = "LEVEL 02 / 02";
    heading.textContent = "COORDINATES OF ORIGIN";

    questionText.textContent =
`FIRST SIGNAL DECRYPTED.

Обнаружена следующая последовательность:

14 / 12 / 1999

Это не координаты пространства.
Это координаты во времени.

День, месяц и год указывают
на единственную точку отсчёта.

Расшифруй дату, чтобы установить
личность получателя капсулы.`;

    input.value = "";
    input.placeholder = "DD.MM.YYYY";
    status.textContent = "";
    action.textContent = "CONFIRM COORDINATES";
  }

  // ---------- FINAL MESSAGE ----------

  function showFinalMessage() {
    progress.textContent = "TRANSMISSION COMPLETE";
    heading.textContent = "IDENTITY CONFIRMED";

    questionText.textContent =
`ALL SIGNALS DECRYPTED.

OBJECT IDENTIFIED: ARTEM
DATE OF ORIGIN: 14.12.1999

Ты нашёл координаты, которые искала эта экспедиция.

Среди миллиардов звёзд,
триллионов планет и бесконечных расстояний
эта капсула была отправлена именно тебе.

Но её самое ценное содержимое
невозможно измерить световыми годами.

Это мои слова, мои чувства
и маленькая часть моего мира,
которую я хочу тебе подарить.

С днём рождения, мой дорогой Тёмочка!

Я очень тебя люблю. ❤️`;

    input.style.display = "none";
    action.textContent = "CLOSE TRANSMISSION";
    status.textContent = "✦ GOLDEN VOYAGER — MISSION COMPLETE";
    action.onclick = () => {
      overlay.style.display = "none";
      input.style.display = "block";
      action.onclick = null;
    };
  }

  // ---------- ANSWER CHECK ----------

  action.addEventListener("click", checkAnswer);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") checkAnswer();
  });

  function checkAnswer() {
    if (level === 1) {
      const answer = input.value
        .toLowerCase()
        .trim()
        .replaceAll("ё", "е");

      if (
        answer === "черная дыра" ||
        answer === "чернаядыра" ||
        answer === "black hole" ||
        answer === "blackhole"
      ) {
        status.textContent = "SIGNAL ACCEPTED. ACCESS GRANTED.";
        setTimeout(showLevelTwo, 900);
      } else {
        status.textContent = "SIGNAL NOT RECOGNIZED. TRY AGAIN.";
      }
    }

    else if (level === 2) {
      const answer = input.value.trim().replaceAll("/", ".").replaceAll(" ", "");

      if (
        answer === "14.12.1999" ||
        answer === "14121999"
      ) {
        input.style.display = "none";
        action.onclick = null;
        action.removeEventListener("click", checkAnswer);
        action.addEventListener("click", () => {
          overlay.style.display = "none";
          input.style.display = "block";
        }, { once: true });

        showFinalMessage();
      } else {
        status.textContent = "COORDINATES INCORRECT. RECHECK THE SIGNAL.";
      }
    }
  }

})();

/* ==========================================
   GOLDEN VOYAGER — LOCK SYSTEM
   ========================================== */

(function () {
  const voyager = scene.getObjectByName("THE GOLDEN VOYAGER");

  if (!voyager || !Array.isArray(clickableObjects)) {
    console.warn("Golden Voyager not found.");
    return;
  }

  if (voyager.userData.lockSystemInstalled) return;
  voyager.userData.lockSystemInstalled = true;

  // Save all clickable parts of the capsule
  const voyagerMeshes = [];

  voyager.traverse(object => {
    if (object.isMesh && clickableObjects.includes(object)) {
      voyagerMeshes.push(object);
    }
  });

  // Remove capsule from clickable objects while locked
  voyagerMeshes.forEach(mesh => {
    const index = clickableObjects.indexOf(mesh);
    if (index !== -1) clickableObjects.splice(index, 1);
  });

  // ---------- LOCK SYMBOL ----------

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(5,10,20,0.85)";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#e8c47e";
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = "#f0d49a";
  ctx.font = "bold 44px Arial";
  ctx.textAlign = "center";
  ctx.fillText("🔒 LOCKED", 256, 105);

  ctx.font = "24px Arial";
  ctx.fillStyle = "#c5b18e";
  ctx.fillText("DECRYPT THE SIGNAL", 256, 165);

  const texture = new THREE.CanvasTexture(canvas);

  const lockSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    })
  );

  lockSprite.name = "VOYAGER LOCK SYMBOL";
  lockSprite.scale.set(17, 8.5, 1);
  lockSprite.position.set(0, 12, 0);

  voyager.add(lockSprite);

  // ---------- UNLOCK FUNCTION ----------

  function unlockVoyager() {
    if (voyager.userData.unlocked) return;

    voyager.userData.unlocked = true;

    voyagerMeshes.forEach(mesh => {
      if (!clickableObjects.includes(mesh)) {
        clickableObjects.push(mesh);
      }
    });

    voyager.remove(lockSprite);
    texture.dispose();

    console.log("GOLDEN VOYAGER UNLOCKED");
  }

  // ---------- WATCH QUEST COMPLETION ----------

  const questStatus = document.querySelector(
    "#voyager-quest .quest-status"
  );

  if (!questStatus) {
    console.warn("Quest status not found.");
    return;
  }

  const observer = new MutationObserver(() => {
    if (questStatus.textContent.includes("MISSION COMPLETE")) {
      unlockVoyager();
      observer.disconnect();
    }
  });

  observer.observe(questStatus, {
    childList: true,
    characterData: true,
    subtree: true
  });

})();

/* =====================================================
   THE COSMIC ARCHIVE — EXPEDITION LOG & LOST ARTIFACTS
   ===================================================== */

(function () {
  if (scene.userData.expeditionLogInstalled) return;
  scene.userData.expeditionLogInstalled = true;

  const expeditionStyle = document.createElement("style");

  expeditionStyle.textContent = `
  #expedition-log-button {
    position:absolute;
    top:75px;
    right:20px;
    z-index:1100;
    padding:12px 17px;
    color:#d9c18e;
    background:rgba(5,13,24,.88);
    border:1px solid rgba(204,169,111,.55);
    font-family:Orbitron,sans-serif;
    font-size:10px;
    letter-spacing:2px;
    cursor:pointer;
    backdrop-filter:blur(8px);
  }

  #expedition-log-panel {
    display:none;
    position:absolute;
    inset:0;
    z-index:2100;
    align-items:center;
    justify-content:center;
    padding:18px;
    box-sizing:border-box;
    background:rgba(2,7,15,.86);
    backdrop-filter:blur(12px);
    font-family:Inter,sans-serif;
    color:#e8edf5;
  }

  .expedition-window {
    width:min(560px,100%);
    max-height:85%;
    overflow-y:auto;
    box-sizing:border-box;
    padding:27px;
    background:linear-gradient(145deg,#101e30,#060d18);
    border:1px solid rgba(203,171,113,.45);
    box-shadow:0 0 45px rgba(180,140,75,.12);
    position:relative;
  }

  .expedition-close {
    position:absolute;
    top:12px;
    right:16px;
    color:#b7c1ce;
    background:none;
    border:0;
    font-size:23px;
    cursor:pointer;
  }

  .expedition-heading {
    color:#e9cb91;
    font-family:Orbitron,sans-serif;
    font-size:19px;
    letter-spacing:2px;
    margin-bottom:7px;
  }

  .expedition-subheading {
    color:#8297ad;
    font-size:10px;
    letter-spacing:2px;
    margin-bottom:25px;
  }

  .expedition-entry {
    padding:15px;
    margin-top:12px;
    border:1px solid rgba(137,162,186,.2);
    background:rgba(255,255,255,.025);
  }

  .expedition-entry h3 {
    color:#d9bd86;
    font-family:Orbitron,sans-serif;
    font-size:11px;
    letter-spacing:1.5px;
    margin:0 0 9px;
  }

  .expedition-entry p {
    color:#b8c6d5;
    font-size:12px;
    line-height:1.7;
    margin:0;
  }

  .expedition-coordinate {
    color:#8299b2;
    font-size:10px;
    margin-top:9px;
    letter-spacing:1px;
  }

  .artifact-nav {
    margin-top:12px;
    padding:9px 13px;
    background:rgba(206,174,116,.1);
    border:1px solid rgba(206,174,116,.4);
    color:#e8cc99;
    cursor:pointer;
    font-size:10px;
    letter-spacing:1px;
  }
  `;

  document.head.appendChild(expeditionStyle);

  // ---------- JOURNAL INTERFACE ----------

  const logButton = document.createElement("button");
  logButton.id = "expedition-log-button";
  logButton.textContent = "▤ EXPEDITION LOG";
  container.appendChild(logButton);

  const logPanel = document.createElement("div");
  logPanel.id = "expedition-log-panel";

  logPanel.innerHTML = `
    <div class="expedition-window">
      <button class="expedition-close">×</button>
      <div class="expedition-heading">EXPEDITION LOG</div>
      <div class="expedition-subheading">
        COSMIC ARCHIVE // PRIVATE MISSION RECORD
      </div>

      <div class="expedition-entry">
        <h3>LOG 001 — THE BEGINNING</h3>
        <p>
          Экспедиция началась с наблюдения за Солнечной системой.
          Её задача — исследовать необычные космические объекты
          и собрать сведения о неизведанных уголках Вселенной.
        </p>
      </div>

      <div class="expedition-entry">
        <h3>LOG 002 — THE UNKNOWN</h3>
        <p>
          За пределами известных орбит обнаружены три неизвестных
          артефакта. Их происхождение пока не установлено.
          Каждый из них содержит отдельный фрагмент архива.
        </p>
      </div>

      <div class="expedition-entry">
        <h3>LOG 003 — THE RECIPIENT</h3>
        <p>
          Вся экспедиция имеет одного адресата.
          Имя получателя скрыто до завершения расшифровки
          сигнала Golden Voyager.
        </p>
      </div>

      <div class="expedition-entry">
        <h3>LOG 004 — CLASSIFIED</h3>
        <p>
          Некоторые открытия невозможно объяснить научными
          данными. Возможно, не всё ценное во Вселенной
          можно измерить расстоянием, массой или светимостью.
        </p>
      </div>

      <div class="expedition-subheading" style="margin-top:25px">
        LOST ARTIFACTS // DISCOVERY LOCATIONS
      </div>

      <div id="artifact-navigation"></div>
    </div>
  `;

  container.appendChild(logPanel);

  logButton.addEventListener("click", () => {
    logPanel.style.display = "flex";
  });

  logPanel.querySelector(".expedition-close").addEventListener("click", () => {
    logPanel.style.display = "none";
  });

  // ---------- ARTIFACTS ----------

  const artifactGroup = new THREE.Group();
  artifactGroup.name = "LOST COSMIC ARTIFACTS";
  scene.add(artifactGroup);

  const artifactData = [
    {
      name: "SOLAR RELIC",
      subtitle: "THE FRAGMENT OF A STAR",
      position: new THREE.Vector3(65, 27, -72),
      color: 0xe8b95e,
      description:
        "Неизвестный металлический фрагмент, обнаруженный далеко за пределами привычных орбит. Его поверхность сохраняет слабое золотое свечение, словно внутри до сих пор находится энергия древней звезды.",
      coordinate: "SECTOR 07 // 65 : 27 : -72"
    },
    {
      name: "VOID CRYSTAL",
      subtitle: "THE MEMORY OF DEEP SPACE",
      position: new THREE.Vector3(-72, 32, -95),
      color: 0x72c9ff,
      description:
        "Полупрозрачный кристалл неизвестного происхождения. Внутри него наблюдаются световые импульсы, которые не соответствуют ни одному известному природному сигналу.",
      coordinate: "SECTOR 12 // -72 : 32 : -95"
    },
    {
      name: "MEMORY CORE",
      subtitle: "THE LAST ARCHIVE",
      position: new THREE.Vector3(20, -32, -125),
      color: 0xe6d4a6,
      description:
        "Компактное хранилище данных. Оно содержит запись, оставленную для того, кто однажды найдёт эту экспедицию. Содержимое пока не расшифровано.",
      coordinate: "SECTOR 19 // 20 : -32 : -125"
    }
  ];

  const navigation = logPanel.querySelector("#artifact-navigation");

  function createArtifact(data, index) {
    const group = new THREE.Group();
    group.position.copy(data.position);
    group.name = data.name;

    const material = new THREE.MeshStandardMaterial({
      color: data.color,
      emissive: data.color,
      emissiveIntensity: 0.75,
      metalness: 0.8,
      roughness: 0.22
    });

    let core;

    if (index === 0) {
      core = new THREE.Mesh(
        new THREE.OctahedronGeometry(3.5, 1),
        material
      );

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(5, 0.18, 10, 80),
        new THREE.MeshBasicMaterial({
          color: data.color
        })
      );

      ring.rotation.x = 1.1;
      group.add(ring);
    }

    if (index === 1) {
      core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(3.8, 1),
        material
      );

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(5.2, 0.12, 8, 80),
        new THREE.MeshBasicMaterial({
          color: data.color
        })
      );

      ring.rotation.y = 1.2;
      group.add(ring);
    }

    if (index === 2) {
      core = new THREE.Mesh(
        new THREE.DodecahedronGeometry(3.5, 1),
        material
      );

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.8, 0.2, 10, 80),
        new THREE.MeshBasicMaterial({
          color: data.color
        })
      );

      ring.rotation.x = 0.7;
      ring.rotation.y = 0.5;
      group.add(ring);
    }

    group.add(core);

    const glow = new THREE.PointLight(data.color, 2.2, 22);
    group.add(glow);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(6, 20, 20),
      new THREE.MeshBasicMaterial({
        color: data.color,
        transparent: true,
        opacity: 0.08,
        depthWrite: false
      })
    );

    group.add(halo);

    group.userData.archive = {
      name: data.name,
      title: data.subtitle,
      description: data.description,
      coordinate: data.coordinate
    };

    core.userData.archive = group.userData.archive;
    core.userData.isCosmicArtifact = true;

    artifactGroup.add(group);

    if (!clickableObjects.includes(core)) {
      clickableObjects.push(core);
    }

    // ---------- JOURNAL NAVIGATION ----------

    const entry = document.createElement("div");
    entry.className = "expedition-entry";

    entry.innerHTML = `
      <h3>${data.name}</h3>
      <p>${data.subtitle}</p>
      <div class="expedition-coordinate">${data.coordinate}</div>
      <button class="artifact-nav">LOCATE ARTIFACT →</button>
    `;

    entry.querySelector("button").addEventListener("click", () => {
      logPanel.style.display = "none";

      if (
        typeof targetCameraPosition !== "undefined" &&
        typeof targetLookAt !== "undefined"
      ) {
        targetCameraPosition.set(
          data.position.x + 12,
          data.position.y + 9,
          data.position.z + 15
        );

        targetLookAt.copy(data.position);
      }
    });

    navigation.appendChild(entry);

    return group;
  }

  const artifactGroups = artifactData.map(createArtifact);

  // ---------- ARTIFACT ANIMATION ----------

  function animateArtifacts() {
    if (!scene.userData.expeditionLogInstalled) return;

    const time = performance.now() * 0.001;

    artifactGroups.forEach((group, index) => {
      group.rotation.y += 0.006 + index * 0.001;
      group.rotation.x = Math.sin(time + index) * 0.12;
      group.position.y =
        artifactData[index].position.y +
        Math.sin(time * 1.2 + index * 2) * 1.2;
    });

    requestAnimationFrame(animateArtifacts);
  }

  animateArtifacts();

  console.log("EXPEDITION LOG & LOST ARTIFACTS INSTALLED");
})();

/* ==========================================
   LOST ARTIFACTS — INTERACTIVE ARCHIVE FIX
   ========================================== */

(function () {
  if (scene.userData.artifactArchiveFix) return;
  scene.userData.artifactArchiveFix = true;

  const artifactGroup = scene.getObjectByName("LOST COSMIC ARTIFACTS");

  if (!artifactGroup) {
    console.warn("Lost artifacts group not found.");
    return;
  }

  const style = document.createElement("style");
  style.textContent = `
    #artifact-discovery-window {
      position:absolute;
      inset:0;
      z-index:2500;
      display:none;
      align-items:center;
      justify-content:center;
      padding:20px;
      box-sizing:border-box;
      background:rgba(2,6,15,.88);
      backdrop-filter:blur(12px);
      font-family:Inter,sans-serif;
    }

    .artifact-discovery-card {
      width:min(440px,100%);
      padding:30px;
      box-sizing:border-box;
      background:linear-gradient(145deg,#122238,#060d18);
      border:1px solid rgba(220,185,125,.55);
      box-shadow:0 0 45px rgba(220,180,100,.13);
      color:#e5edf5;
      text-align:center;
    }

    .artifact-discovery-card h2 {
      color:#e9cc94;
      font-family:Orbitron,sans-serif;
      font-size:18px;
      letter-spacing:2px;
    }

    .artifact-discovery-card p {
      color:#bac8d7;
      font-size:13px;
      line-height:1.8;
    }

    .artifact-discovery-card button {
      margin-top:18px;
      padding:12px 22px;
      color:#f0d39b;
      background:rgba(205,170,110,.12);
      border:1px solid rgba(205,170,110,.6);
      cursor:pointer;
      letter-spacing:2px;
    }
  `;

  document.head.appendChild(style);

  const windowElement = document.createElement("div");
  windowElement.id = "artifact-discovery-window";

  windowElement.innerHTML = `
    <div class="artifact-discovery-card">
      <div style="color:#c9a96e;font-size:10px;letter-spacing:3px">
        COSMIC ARCHIVE // OBJECT RECOVERED
      </div>
      <h2 id="artifact-discovery-title"></h2>
      <p id="artifact-discovery-description"></p>
      <p id="artifact-discovery-coordinate"
         style="font-size:10px;color:#8299b2"></p>
      <button id="artifact-discovery-close">CLOSE ARCHIVE</button>
    </div>
  `;

  container.appendChild(windowElement);

  windowElement.querySelector("button").addEventListener("click", () => {
    windowElement.style.display = "none";
  });

  const title = windowElement.querySelector("#artifact-discovery-title");
  const description = windowElement.querySelector("#artifact-discovery-description");
  const coordinate = windowElement.querySelector("#artifact-discovery-coordinate");

  function openArtifact(archive) {
    title.textContent = archive.name;
    description.textContent = archive.description;
    coordinate.textContent = archive.coordinate;
    windowElement.style.display = "flex";
  }

  artifactGroup.traverse(object => {
    if (!object.isMesh || !object.userData.isCosmicArtifact) return;

    const archive = object.userData.archive;

    if (!archive) return;

    if (!clickableObjects.includes(object)) {
      clickableObjects.push(object);
    }

    // Add an independent click handler through the existing raycaster.
    object.userData.openArtifactArchive = () => openArtifact(archive);
  });

  // Patch the existing click handler's raycast result safely.
  const originalClickables = clickableObjects;

  window.addEventListener("click", function (event) {
    if (windowElement.style.display === "flex") return;

    const rect = container.getBoundingClientRect();

    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) return;

    if (event.target.closest("button")) return;

    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const cameraObject =
      typeof camera !== "undefined" ? camera : null;

    if (!cameraObject) return;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, cameraObject);

    const hits = raycaster.intersectObjects(
      artifactGroup.children,
      true
    );

    for (const hit of hits) {
      let object = hit.object;

      while (object && !object.userData.isCosmicArtifact) {
        object = object.parent;
      }

      if (object && object.userData.openArtifactArchive) {
        openArtifact(object.userData.archive);
        break;
      }
    }
  });

  console.log("ARTIFACT ARCHIVE CLICK FIX INSTALLED");
})();

/* ==========================================
   THE COSMIC ARCHIVE — PERSONAL MESSAGE
   Three artifacts, three pieces of one letter
   ========================================== */

const personalFragments = {
  "SOLAR RELIC": {
    title: "01 — WHAT I LOVE ABOUT YOU",
    subtitle: "A FRAGMENT OF ADMIRATION",
    text: `Иногда я ловлю себя на мысли, что могу бесконечно рассказывать кому-нибудь о тебе. О твоих увлечениях, о том, что тебе интересно, о каких-нибудь случайных вещах, которые ты мне рассказывал. Мне нравится слушать тебя, даже когда ты говоришь о чём-то, в чём я совершенно не разбираюсь. И мне очень нравится, что я всё ещё могу узнавать тебя заново. Ты для меня гораздо больше, чем просто любимый человек. Ты человек, которым я искренне интересуюсь.`
  },

  "VOID CRYSTAL": {
    title: "02 — WHAT I MISS",
    subtitle: "A FRAGMENT OF DISTANCE",
    text: `Вот чего я совсем не люблю в наших отношениях — так это расстояние. Иногда мне хочется просто подойти к тебе, обнять, уткнуться носом куда-нибудь в плечо и никуда не торопиться. Не писать сообщения, не ждать звонка, не смотреть на часы, а просто быть рядом. Мне хочется делить с тобой даже самые обычные дни: готовить что-нибудь вместе, смеяться над глупостями, смотреть фильмы и засыпать рядом. Надеюсь, однажды всё это перестанет быть только нашими разговорами о будущем.`
  },

  "MEMORY CORE": {
    title: "03 — WHAT I WANT YOU TO KNOW",
    subtitle: "A FRAGMENT OF OUR FUTURE",
    text: `Я не знаю, каким будет наше будущее и сколько всего нам ещё предстоит пройти. Но я очень хочу, чтобы в нём было много счастливых моментов, которыми мы сможем поделиться друг с другом. Хочу видеть, как ты достигаешь того, о чём мечтаешь, как находишь новые увлечения, как радуешься своим успехам. И хочу, чтобы ты никогда не сомневался в том, что заслуживаешь всего самого хорошего. Я очень рада, что однажды в моей жизни появился именно ты. С днём рождения, мой Тёмочка. Я тебя очень люблю. ❤️`
  }
};

const discoveredFragments = new Set();

let personalMessageWindow =
  document.getElementById("personal-message-window");

if (!personalMessageWindow) {
  personalMessageWindow = document.createElement("div");
  personalMessageWindow.id = "personal-message-window";
  document.body.appendChild(personalMessageWindow);
}

personalMessageWindow.style.cssText = `
  position: fixed;
  inset: 0;
  z-index: 100000;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(2, 7, 17, 0.88);
  backdrop-filter: blur(12px);
  font-family: Inter, sans-serif;
`;

personalMessageWindow.innerHTML = `
  <div id="personal-message-card" style="
    width: min(540px, 100%);
    max-height: 85vh;
    overflow-y: auto;
    padding: 32px;
    background: linear-gradient(145deg, #101f32, #07111f);
    border: 1px solid rgba(137, 195, 230, .35);
    border-radius: 18px;
    color: #e7f1fa;
    box-shadow: 0 0 55px rgba(63, 143, 205, .16);
    position: relative;
  ">
    <div id="personal-message-subtitle" style="
      color: #8bc9e8;
      font-size: 10px;
      letter-spacing: 3px;
      margin-bottom: 14px;
    "></div>

    <div id="personal-message-title" style="
      font-family: Orbitron, sans-serif;
      font-size: 19px;
      line-height: 1.6;
      margin-bottom: 22px;
    "></div>

    <div id="personal-message-text" style="
      font-size: 14px;
      line-height: 1.9;
      color: #c6d5e3;
      white-space: pre-line;
    "></div>

    <div id="personal-message-progress" style="
      margin-top: 28px;
      padding-top: 18px;
      border-top: 1px solid rgba(139, 201, 232, .2);
      color: #8bc9e8;
      font-size: 11px;
      letter-spacing: 1px;
    "></div>

    <button id="personal-message-close" style="
      margin-top: 25px;
      width: 100%;
      padding: 13px;
      background: rgba(139, 201, 232, .1);
      border: 1px solid rgba(139, 201, 232, .4);
      border-radius: 8px;
      color: #dceeff;
      cursor: pointer;
      letter-spacing: 2px;
    ">CLOSE ARCHIVE</button>
  </div>
`;

document.getElementById("personal-message-close")
  .addEventListener("click", () => {
    personalMessageWindow.style.display = "none";
  });

personalMessageWindow.addEventListener("click", event => {
  if (event.target === personalMessageWindow) {
    personalMessageWindow.style.display = "none";
  }
});

function openArtifactArchive(archive) {
  if (!archive) return;

  const artifactName = String(
    archive.name || archive.title || ""
  ).toUpperCase();

  const fragment = personalFragments[artifactName];

  if (!fragment) return;

  discoveredFragments.add(artifactName);

  document.getElementById("personal-message-subtitle")
    .textContent = fragment.subtitle;

  document.getElementById("personal-message-title")
    .textContent = fragment.title;

  document.getElementById("personal-message-text")
    .textContent = fragment.text;

  const count = discoveredFragments.size;

  document.getElementById("personal-message-progress")
    .textContent = count === 3
      ? "✦ ALL FRAGMENTS RECOVERED — MESSAGE RECONSTRUCTED"
      : `RECOVERED FRAGMENTS: ${count} / 3`;

  personalMessageWindow.style.display = "flex";
}

/* ===== FIX: CONNECT ARTIFACTS TO PERSONAL LETTER ===== */

(function connectPersonalArtifacts() {
  const canvasContainer = document.getElementById("solar-system");
  const archiveGroup = scene.getObjectByName("LOST COSMIC ARTIFACTS");

  if (!canvasContainer || !archiveGroup) {
    console.error("Artifact group or solar-system container not found.");
    return;
  }

  const artifactRaycaster = new THREE.Raycaster();
  const artifactMouse = new THREE.Vector2();

  const fragmentNames = {
    "SOLAR RELIC": "SOLAR RELIC",
    "VOID CRYSTAL": "VOID CRYSTAL",
    "MEMORY CORE": "MEMORY CORE"
  };

  function handleArtifactClick(event) {
    if (!(event.target instanceof HTMLCanvasElement)) return;
    const rect = canvasContainer.getBoundingClientRect();

    const x = event.clientX;
    const y = event.clientY;

    if (
      x < rect.left || x > rect.right ||
      y < rect.top || y > rect.bottom
    ) return;

    artifactMouse.x = ((x - rect.left) / rect.width) * 2 - 1;
    artifactMouse.y = -((y - rect.top) / rect.height) * 2 + 1;

    artifactRaycaster.setFromCamera(artifactMouse, camera);

    const hits = artifactRaycaster.intersectObjects(
      archiveGroup.children,
      true
    );

    if (!hits.length) return;

    let object = hits[0].object;
    let archive = null;

    while (object && object !== archiveGroup) {
      if (object.userData && object.userData.archive) {
        archive = object.userData.archive;
        break;
      }
      object = object.parent;
    }

    if (!archive) return;

    const name = String(
      archive.name || archive.title || ""
    ).toUpperCase();

    const correctName = fragmentNames[name];

    if (!correctName) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    openArtifactArchive({
      name: correctName,
      title: correctName
    });

    const oldWindow = document.getElementById(
      "artifact-discovery-window"
    );

    if (oldWindow) oldWindow.style.display = "none";
  }

  window.addEventListener("click", handleArtifactClick, true);

  console.log("Personal artifact messages connected.");
})();
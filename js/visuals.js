// 人物立绘与 14 幕西安场景背景 SVG 生成器
window.XIAN_VISUALS = (function () {
  // 精致人物半身立绘 SVG（含男女两位中亚留学生主角 + 5位配角，发丝/五官/服饰层次丰富）
  const CHARACTERS = {
    me_m: {
      name: "我（中亚男留学生）",
      badge: "丝路留学生",
      color: "#9e2a2b",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f9dec0"/><stop offset="100%" stop-color="#efc59b"/>
          </linearGradient>
          <linearGradient id="mCoat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2e6b59"/><stop offset="100%" stop-color="#194236"/>
          </linearGradient>
        </defs>
        <!-- 外套与肩膀 -->
        <path d="M24 240 C26 176 58 156 100 156 C142 156 174 176 176 240 Z" fill="url(#mCoat)"/>
        <!-- 内搭白衬衫与立领金边刺绣 -->
        <path d="M78 156 L100 200 L122 156 Z" fill="#fffdf8"/>
        <path d="M72 158 L100 198 L128 158" fill="none" stroke="#e5bd63" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M58 172 L66 180 L58 188 L50 180 Z" fill="none" stroke="#f4d88c" stroke-width="1.6" opacity="0.8"/>
        <path d="M142 172 L150 180 L142 188 L134 180 Z" fill="none" stroke="#f4d88c" stroke-width="1.6" opacity="0.8"/>
        <!-- 脖子与阴影 -->
        <rect x="86" y="130" width="28" height="32" rx="11" fill="url(#mSkin)"/>
        <path d="M86 138 Q100 148 114 138 L114 130 L86 130 Z" fill="#d9a77c" opacity="0.45"/>
        <!-- 耳朵 -->
        <ellipse cx="60" cy="98" rx="7" ry="11" fill="#efc59b"/>
        <ellipse cx="140" cy="98" rx="7" ry="11" fill="#efc59b"/>
        <!-- 饱满短发底形 -->
        <path d="M54 92 C50 42 150 42 146 92 C142 66 124 54 100 54 C76 54 58 66 54 92 Z" fill="#251a13"/>
        <!-- 脸部轮廓 -->
        <path d="M62 84 C62 126 78 142 100 142 C122 142 138 126 138 84 C138 58 122 50 100 50 C78 50 62 58 62 84 Z" fill="url(#mSkin)"/>
        <!-- 精致刘海碎发 -->
        <path d="M58 84 C60 54 80 46 102 46 C126 46 142 58 142 84 C132 68 118 64 108 72 C100 62 84 62 76 74 C68 68 62 74 58 84 Z" fill="#251a13"/>
        <!-- 中亚传统花帽 (Doppi) -->
        <path d="M60 58 Q100 28 140 58 L134 38 Q100 18 66 38 Z" fill="#1b473b" stroke="#e5bd63" stroke-width="2.2"/>
        <path d="M74 44 Q100 32 126 44" fill="none" stroke="#f7e1a8" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="100" cy="36" r="3" fill="#f7d688"/>
        <!-- 眉眼与鼻梁 -->
        <path d="M73 84 Q82 79 91 84" stroke="#251a13" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M109 84 Q118 79 127 84" stroke="#251a13" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="82" cy="95" rx="5.2" ry="5.5" fill="#231914"/>
        <ellipse cx="118" cy="95" rx="5.2" ry="5.5" fill="#231914"/>
        <circle cx="84" cy="93" r="1.8" fill="#fff"/><circle cx="120" cy="93" r="1.8" fill="#fff"/>
        <circle cx="80" cy="97" r="0.9" fill="#fff" opacity="0.7"/><circle cx="116" cy="97" r="0.9" fill="#fff" opacity="0.7"/>
        <path d="M100 94 L98 106 Q100 108 103 106" stroke="#d49e72" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="73" cy="107" rx="6.5" ry="3.2" fill="#e58c80" opacity="0.35"/>
        <ellipse cx="127" cy="107" rx="6.5" ry="3.2" fill="#e58c80" opacity="0.35"/>
        <!-- 阳光微笑 -->
        <path d="M88 117 Q100 127 112 117" stroke="#8a3d36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    me_f: {
      name: "我（中亚女留学生）",
      badge: "丝路留学生",
      color: "#9e2a2b",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde3c8"/><stop offset="100%" stop-color="#f4caa4"/>
          </linearGradient>
          <linearGradient id="fDress" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#a83234"/><stop offset="100%" stop-color="#761f22"/>
          </linearGradient>
        </defs>
        <!-- 垂肩长卷发后层 -->
        <path d="M46 86 C36 142 32 195 48 236 L152 236 C168 195 164 142 154 86 C150 32 50 32 46 86 Z" fill="#2c1d15"/>
        <!-- 中亚民族纹样长袖上衣 -->
        <path d="M28 240 C30 178 60 158 100 158 C140 158 170 178 172 240 Z" fill="url(#fDress)"/>
        <path d="M68 162 Q100 194 132 162" fill="none" stroke="#f0c869" stroke-width="5" stroke-linecap="round"/>
        <path d="M76 170 Q100 194 124 170" fill="none" stroke="#2b6756" stroke-width="2.5" stroke-dasharray="4 3"/>
        <!-- 脖子与耳坠 -->
        <rect x="88" y="130" width="24" height="32" rx="10" fill="url(#fSkin)"/>
        <circle cx="60" cy="112" r="3.5" fill="#e5bd63"/>
        <circle cx="140" cy="112" r="3.5" fill="#e5bd63"/>
        <!-- 脸部 -->
        <path d="M64 86 C64 125 79 140 100 140 C121 140 136 125 136 86 C136 58 120 48 100 48 C80 48 64 58 64 86 Z" fill="url(#fSkin)"/>
        <!-- 饱满八字刘海与发顶高光 -->
        <path d="M56 92 C54 44 82 36 100 36 C118 36 146 44 144 92 C136 68 118 58 100 62 C82 58 64 68 56 92 Z" fill="#2c1d15"/>
        <path d="M74 48 Q100 40 126 48" fill="none" stroke="#573d2e" stroke-width="3" opacity="0.6" stroke-linecap="round"/>
        <!-- 精致民族刺绣发带与绿松石饰品 -->
        <path d="M58 66 Q100 42 142 66" fill="none" stroke="#e5bd63" stroke-width="6" stroke-linecap="round"/>
        <path d="M64 63 Q100 44 136 63" fill="none" stroke="#9e2a2b" stroke-width="2" stroke-dasharray="5 4"/>
        <circle cx="100" cy="51" r="4.5" fill="#2b6756" stroke="#f7e1a8" stroke-width="1.8"/>
        <!-- 弯眉与明亮大眼 -->
        <path d="M72 84 Q82 78 91 84" stroke="#2c1d15" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M109 84 Q118 78 128 84" stroke="#2c1d15" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="82" cy="95" rx="5.5" ry="6" fill="#261912"/>
        <ellipse cx="118" cy="95" rx="5.5" ry="6" fill="#261912"/>
        <path d="M74 91 Q82 87 89 91" stroke="#261912" stroke-width="2" fill="none"/>
        <path d="M111 91 Q118 87 126 91" stroke="#261912" stroke-width="2" fill="none"/>
        <circle cx="84" cy="93" r="2" fill="#fff"/><circle cx="120" cy="93" r="2" fill="#fff"/>
        <path d="M100 95 L99 105 Q100 107 102 105" stroke="#d8a27c" stroke-width="1.5" fill="none"/>
        <ellipse cx="72" cy="107" rx="6.5" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <ellipse cx="128" cy="107" rx="6.5" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <path d="M90 116 Q100 125 110 116" stroke="#b03a38" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    zhang: {
      name: "张晨（中国朋友）",
      badge: "中国朋友",
      color: "#2b6756",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="zSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fae0c4"/><stop offset="100%" stop-color="#f0c79e"/>
          </linearGradient>
        </defs>
        <!-- 休闲蓝灰夹克与白T恤 -->
        <path d="M24 240 C26 176 58 156 100 156 C142 156 174 176 176 240 Z" fill="#3a526e"/>
        <path d="M80 156 L100 198 L120 156 Z" fill="#fffdf9"/>
        <path d="M62 164 L126 240" stroke="#241e1a" stroke-width="8"/>
        <rect x="112" y="216" width="26" height="18" rx="4" fill="#332c28" stroke="#c99738" stroke-width="1.5"/>
        <circle cx="125" cy="225" r="5" fill="#6b8ba4"/>
        <!-- 脖子与耳朵 -->
        <rect x="86" y="130" width="28" height="32" rx="11" fill="url(#zSkin)"/>
        <ellipse cx="60" cy="98" rx="6.5" ry="10.5" fill="#f0c79e"/>
        <ellipse cx="140" cy="98" rx="6.5" ry="10.5" fill="#f0c79e"/>
        <!-- 蓬松黑发 -->
        <path d="M52 94 C48 34 152 34 148 94 C142 68 124 52 100 52 C76 52 58 68 52 94 Z" fill="#1f1b18"/>
        <!-- 脸部 -->
        <path d="M63 85 C63 126 78 141 100 141 C122 141 137 126 137 85 C137 56 122 48 100 48 C78 48 63 56 63 85 Z" fill="url(#zSkin)"/>
        <!-- 层次斜刘海 -->
        <path d="M56 86 C58 46 86 38 106 38 C132 38 144 54 144 86 C134 66 118 58 104 68 C94 56 76 60 66 76 Z" fill="#1f1b18"/>
        <!-- 细框眼镜 -->
        <rect x="68" y="85" width="27" height="19" rx="7" fill="rgba(255,255,255,0.22)" stroke="#332b26" stroke-width="2.2"/>
        <rect x="105" y="85" width="27" height="19" rx="7" fill="rgba(255,255,255,0.22)" stroke="#332b26" stroke-width="2.2"/>
        <line x1="95" y1="94" x2="105" y2="94" stroke="#332b26" stroke-width="2.2"/>
        <circle cx="81" cy="94" r="4" fill="#1f1b18"/><circle cx="82.5" cy="92.5" r="1.4" fill="#fff"/>
        <circle cx="118" cy="94" r="4" fill="#1f1b18"/><circle cx="119.5" cy="92.5" r="1.4" fill="#fff"/>
        <path d="M100 94 L98 106 Q100 108 102 106" stroke="#d49e72" stroke-width="1.6" fill="none"/>
        <path d="M88 117 Q100 127 112 117" stroke="#8a3d36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    amina: {
      name: "阿米娜（乌兹别克斯坦同学）",
      badge: "撒马尔罕好友",
      color: "#b88428",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="amSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde4cb"/><stop offset="100%" stop-color="#f4cca6"/>
          </linearGradient>
        </defs>
        <!-- 乌黑双辫长发 -->
        <path d="M46 84 C36 138 36 196 52 234 L148 234 C164 196 164 138 154 84 C148 34 52 34 46 84 Z" fill="#2a1c14"/>
        <!-- 撒马尔罕青金蓝+金绣服饰 -->
        <path d="M28 240 C30 176 60 158 100 158 C140 158 170 176 172 240 Z" fill="#235789"/>
        <path d="M64 162 Q100 196 136 162" fill="none" stroke="#f2c96b" stroke-width="5.5"/>
        <path d="M74 172 Q100 198 126 172" fill="none" stroke="#d9534f" stroke-width="2.4" stroke-dasharray="4 3"/>
        <rect x="88" y="130" width="24" height="32" rx="10" fill="url(#amSkin)"/>
        <path d="M64 86 C64 125 79 140 100 140 C121 140 136 125 136 86 C136 58 120 48 100 48 C80 48 64 58 64 86 Z" fill="url(#amSkin)"/>
        <!-- 饱满发顶与中分刘海 -->
        <path d="M56 90 C54 40 84 34 100 34 C116 34 146 40 144 90 C134 68 118 58 100 62 C82 58 66 68 56 90 Z" fill="#2a1c14"/>
        <!-- 乌兹别克花帽小饰 -->
        <path d="M68 48 Q100 28 132 48 L128 38 Q100 22 72 38 Z" fill="#235789" stroke="#f2c96b" stroke-width="2"/>
        <circle cx="100" cy="36" r="3" fill="#f7d688"/>
        <path d="M72 84 Q82 78 91 84" stroke="#2a1c14" stroke-width="2.2" fill="none"/>
        <path d="M109 84 Q118 78 128 84" stroke="#2a1c14" stroke-width="2.2" fill="none"/>
        <ellipse cx="82" cy="95" rx="5.5" ry="6" fill="#261912"/>
        <ellipse cx="118" cy="95" rx="5.5" ry="6" fill="#261912"/>
        <circle cx="84" cy="93" r="2" fill="#fff"/><circle cx="120" cy="93" r="2" fill="#fff"/>
        <ellipse cx="72" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.48"/>
        <ellipse cx="128" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.48"/>
        <path d="M90 116 Q100 125 110 116" stroke="#b03a38" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    chen: {
      name: "陈老师（写作课教师）",
      badge: "写作课教师",
      color: "#7d1f20",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde3c8"/><stop offset="100%" stop-color="#f3c9a2"/>
          </linearGradient>
        </defs>
        <!-- 优雅低发髻 + 珍珠发簪 -->
        <circle cx="100" cy="40" r="20" fill="#231c18"/>
        <line x1="76" y1="36" x2="128" y2="28" stroke="#d4a24c" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="128" cy="28" r="4" fill="#fff8e8" stroke="#d4a24c" stroke-width="1.2"/>
        <ellipse cx="100" cy="82" rx="46" ry="48" fill="#231c18"/>
        <!-- 新中式酒红盘扣立领外套 -->
        <path d="M26 240 C28 176 58 156 100 156 C142 156 172 176 174 240 Z" fill="#7d2b2d"/>
        <path d="M84 156 Q100 170 116 156" fill="none" stroke="#ebd4a7" stroke-width="3.5"/>
        <path d="M100 166 L100 240" stroke="#5e1d1f" stroke-width="2"/>
        <circle cx="100" cy="182" r="3" fill="#ebd4a7"/><circle cx="100" cy="202" r="3" fill="#ebd4a7"/>
        <rect x="88" y="130" width="24" height="30" rx="10" fill="url(#cSkin)"/>
        <path d="M64 86 C64 124 79 139 100 139 C121 139 136 124 136 86 C136 58 120 48 100 48 C80 48 64 58 64 86 Z" fill="url(#cSkin)"/>
        <!-- 温婉侧分刘海 -->
        <path d="M56 88 C56 46 82 38 102 38 C126 38 144 48 144 88 C134 66 116 58 96 66 C78 62 66 72 56 88 Z" fill="#231c18"/>
        <!-- 金丝圆眼镜 -->
        <circle cx="82" cy="95" r="12" fill="rgba(255,255,255,0.2)" stroke="#b38436" stroke-width="2"/>
        <circle cx="118" cy="95" r="12" fill="rgba(255,255,255,0.2)" stroke="#b38436" stroke-width="2"/>
        <line x1="94" y1="95" x2="106" y2="95" stroke="#b38436" stroke-width="2"/>
        <circle cx="82" cy="95" r="3.8" fill="#231c18"/><circle cx="83.5" cy="93.5" r="1.3" fill="#fff"/>
        <circle cx="118" cy="95" r="3.8" fill="#231c18"/><circle cx="119.5" cy="93.5" r="1.3" fill="#fff"/>
        <path d="M90 116 Q100 124 110 116" stroke="#a63c3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    aunt: {
      name: "房东王阿姨",
      badge: "热心西安房东",
      color: "#8f5a28",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="auSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f9d9b8"/><stop offset="100%" stop-color="#eec296"/>
          </linearGradient>
        </defs>
        <!-- 饱满优雅的蓬松短卷发（完整覆盖头顶与耳侧） -->
        <circle cx="100" cy="64" r="46" fill="#3a2d26"/>
        <circle cx="62" cy="86" r="22" fill="#3a2d26"/>
        <circle cx="138" cy="86" r="22" fill="#3a2d26"/>
        <circle cx="64" cy="112" r="16" fill="#3a2d26"/>
        <circle cx="136" cy="112" r="16" fill="#3a2d26"/>
        <!-- 暖橘针织开衫与浅米丝巾 -->
        <path d="M24 240 C26 176 58 156 100 156 C142 156 174 176 176 240 Z" fill="#c77242"/>
        <path d="M72 156 Q100 186 128 156 L116 196 Q100 204 84 196 Z" fill="#f7ead6"/>
        <circle cx="100" cy="176" r="5" fill="#9e2a2b"/>
        <!-- 脖子 -->
        <rect x="86" y="130" width="28" height="30" rx="11" fill="url(#auSkin)"/>
        <!-- 亲切圆润脸庞 -->
        <path d="M62 88 C62 126 78 141 100 141 C122 141 138 126 138 88 C138 60 122 52 100 52 C78 52 62 60 62 88 Z" fill="url(#auSkin)"/>
        <!-- 前额丰盈卷发刘海与温柔银丝高光 -->
        <path d="M54 84 C54 40 80 28 102 28 C126 28 148 42 146 84 C134 62 118 56 100 62 C82 56 66 64 54 84 Z" fill="#3a2d26"/>
        <path d="M74 42 Q100 32 126 42" fill="none" stroke="#7d6d63" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>
        <!-- 慈祥笑眼与红润脸颊 -->
        <path d="M72 82 Q82 77 91 82" stroke="#3a2d26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M109 82 Q118 77 128 82" stroke="#3a2d26" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M73 95 Q82 87 91 95" stroke="#2b2019" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <path d="M109 95 Q118 87 127 95" stroke="#2b2019" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="70" cy="106" rx="7" ry="3.8" fill="#e88f84" opacity="0.48"/>
        <ellipse cx="130" cy="106" rx="7" ry="3.8" fill="#e88f84" opacity="0.48"/>
        <path d="M86 115 Q100 127 114 115" stroke="#963b36" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    boss: {
      name: "老陕面馆老板 / 热心大叔",
      badge: "地道老陕",
      color: "#5c4033",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2cba4"/><stop offset="100%" stop-color="#e3b184"/>
          </linearGradient>
        </defs>
        <!-- 敦实身形与围裙 -->
        <path d="M20 240 C22 174 54 156 100 156 C146 156 178 174 180 240 Z" fill="#4b3f37"/>
        <path d="M58 164 L142 164 L148 240 L52 240 Z" fill="#f7f0e4"/>
        <line x1="70" y1="156" x2="70" y2="170" stroke="#9e2a2b" stroke-width="5"/>
        <line x1="130" y1="156" x2="130" y2="170" stroke="#9e2a2b" stroke-width="5"/>
        <rect x="85" y="130" width="30" height="32" rx="11" fill="url(#bSkin)"/>
        <ellipse cx="59" cy="99" rx="7" ry="11" fill="#e3b184"/>
        <ellipse cx="141" cy="99" rx="7" ry="11" fill="#e3b184"/>
        <!-- 饱满短发 + 干净白布厨师帽 -->
        <ellipse cx="100" cy="76" rx="44" ry="42" fill="#2b211b"/>
        <path d="M62 88 C62 126 78 142 100 142 C122 142 138 126 138 88 C138 60 122 52 100 52 C78 52 62 60 62 88 Z" fill="url(#bSkin)"/>
        <path d="M58 66 Q100 44 142 66 L138 42 Q100 22 62 42 Z" fill="#fffdf9" stroke="#d5c6b0" stroke-width="2.2"/>
        <line x1="64" y1="58" x2="136" y2="58" stroke="#9e2a2b" stroke-width="2.5"/>
        <!-- 浓眉爽朗五官 -->
        <path d="M70 83 L91 85" stroke="#261d17" stroke-width="4" stroke-linecap="round"/>
        <path d="M130 83 L109 85" stroke="#261d17" stroke-width="4" stroke-linecap="round"/>
        <circle cx="81" cy="96" r="4.2" fill="#231a15"/><circle cx="82.5" cy="94.5" r="1.4" fill="#fff"/>
        <circle cx="119" cy="96" r="4.2" fill="#231a15"/><circle cx="120.5" cy="94.5" r="1.4" fill="#fff"/>
        <path d="M100 94 L98 107 Q100 109 103 107" stroke="#c48e60" stroke-width="2" fill="none"/>
        <path d="M86 117 Q100 126 114 117" stroke="#753128" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    alim: {
      name: "阿里木（哈萨克斯坦同学）",
      badge: "阿拉木图好友",
      color: "#1c6b78",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 240 C26 176 58 156 100 156 C142 156 174 176 176 240 Z" fill="#1c5d6e"/>
        <path d="M76 156 L100 198 L124 156 Z" fill="#fffdf8"/>
        <path d="M68 160 L100 200 L132 160" fill="none" stroke="#f0c869" stroke-width="4"/>
        <rect x="86" y="130" width="28" height="32" rx="11" fill="#f5d1ab"/>
        <ellipse cx="60" cy="98" rx="6.5" ry="10.5" fill="#ecc096"/>
        <ellipse cx="140" cy="98" rx="6.5" ry="10.5" fill="#ecc096"/>
        <path d="M52 92 C48 38 152 38 148 92 C142 66 124 54 100 54 C76 54 58 66 52 92 Z" fill="#231a14"/>
        <path d="M63 85 C63 126 78 141 100 141 C122 141 137 126 137 85 C137 56 122 48 100 48 C78 48 63 56 63 85 Z" fill="#f6d5b2"/>
        <path d="M56 84 C60 48 86 40 108 42 C132 44 144 58 144 84 C132 66 116 60 102 68 C90 58 72 62 56 84 Z" fill="#231a14"/>
        <path d="M60 54 Q100 32 140 54 L135 42 Q100 24 65 42 Z" fill="#1c5d6e" stroke="#f0c869" stroke-width="2"/>
        <path d="M73 84 Q82 79 91 84" stroke="#231a14" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M109 84 Q118 79 127 84" stroke="#231a14" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <circle cx="82" cy="95" r="4.5" fill="#211812"/><circle cx="83.5" cy="93.5" r="1.5" fill="#fff"/>
        <circle cx="118" cy="95" r="4.5" fill="#211812"/><circle cx="119.5" cy="93.5" r="1.5" fill="#fff"/>
        <path d="M88 117 Q100 127 112 117" stroke="#8a3d36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    aida: {
      name: "艾达（吉尔吉斯斯坦同学）",
      badge: "比什凯克好友",
      color: "#a83c32",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <path d="M46 86 C36 142 36 196 52 234 L148 234 C164 196 164 142 154 86 C148 34 52 34 46 86 Z" fill="#281c15"/>
        <path d="M28 240 C30 176 60 158 100 158 C140 158 170 176 172 240 Z" fill="#9c3232"/>
        <path d="M62 162 Q100 198 138 162" fill="none" stroke="#fff7e6" stroke-width="5" stroke-dasharray="6 4"/>
        <rect x="88" y="130" width="24" height="32" rx="10" fill="#f7d7b8"/>
        <path d="M64 86 C64 125 79 140 100 140 C121 140 136 125 136 86 C136 58 120 48 100 48 C80 48 64 58 64 86 Z" fill="#f9dcc0"/>
        <path d="M56 90 C54 40 84 34 100 34 C116 34 146 40 144 90 C134 68 118 58 100 62 C82 58 66 68 56 90 Z" fill="#281c15"/>
        <path d="M62 60 Q100 36 138 60" fill="none" stroke="#f7e6c4" stroke-width="5" stroke-linecap="round"/>
        <path d="M72 84 Q82 78 91 84" stroke="#281c15" stroke-width="2.2" fill="none"/>
        <path d="M109 84 Q118 78 128 84" stroke="#281c15" stroke-width="2.2" fill="none"/>
        <ellipse cx="82" cy="95" rx="5.2" ry="5.6" fill="#261912"/><circle cx="84" cy="93" r="1.8" fill="#fff"/>
        <ellipse cx="118" cy="95" rx="5.2" ry="5.6" fill="#261912"/><circle cx="120" cy="93" r="1.8" fill="#fff"/>
        <ellipse cx="72" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <ellipse cx="128" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <path d="M90 116 Q100 125 110 116" stroke="#b03a38" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    farrukh: {
      name: "法鲁赫（塔吉克斯坦同学）",
      badge: "杜尚别好友",
      color: "#3f6a47",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 240 C26 176 58 156 100 156 C142 156 174 176 176 240 Z" fill="#3a5e40"/>
        <path d="M78 156 L100 202 L122 156 Z" fill="#f7f2e6"/>
        <path d="M72 158 L100 198 L128 158" fill="none" stroke="#d9a13b" stroke-width="3.5"/>
        <rect x="86" y="130" width="28" height="32" rx="11" fill="#f2cca4"/>
        <ellipse cx="60" cy="98" rx="6.5" ry="10.5" fill="#e8bf96"/>
        <ellipse cx="140" cy="98" rx="6.5" ry="10.5" fill="#e8bf96"/>
        <path d="M54 90 C50 40 150 40 146 90 C142 66 124 54 100 54 C76 54 58 66 54 90 Z" fill="#211812"/>
        <path d="M63 85 C63 126 78 141 100 141 C122 141 137 126 137 85 C137 56 122 48 100 48 C78 48 63 56 63 85 Z" fill="#f3cfa8"/>
        <path d="M58 82 C62 46 88 38 108 40 C130 42 142 56 142 82 C132 64 116 58 102 66 C90 58 72 64 58 82 Z" fill="#211812"/>
        <path d="M72 83 Q82 78 91 83" stroke="#211812" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M109 83 Q118 78 128 83" stroke="#211812" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="82" cy="95" r="4.5" fill="#211812"/><circle cx="83.5" cy="93.5" r="1.5" fill="#fff"/>
        <circle cx="118" cy="95" r="4.5" fill="#211812"/><circle cx="119.5" cy="93.5" r="1.5" fill="#fff"/>
        <path d="M88 117 Q100 126 112 117" stroke="#7c3630" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`
    },
    mehri: {
      name: "梅赫丽（土库曼斯坦同学）",
      badge: "阿什哈巴德好友",
      color: "#8f2223",
      svg: `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
        <path d="M46 86 C36 142 36 196 52 234 L148 234 C164 196 164 142 154 86 C148 34 52 34 46 86 Z" fill="#261912"/>
        <path d="M28 240 C30 176 60 158 100 158 C140 158 170 176 172 240 Z" fill="#7d1f20"/>
        <path d="M62 162 Q100 198 138 162" fill="none" stroke="#f2c96b" stroke-width="5"/>
        <circle cx="100" cy="186" r="6" fill="#f7e6c4" stroke="#d9a13b" stroke-width="2"/>
        <rect x="88" y="130" width="24" height="32" rx="10" fill="#f7d7b8"/>
        <path d="M64 86 C64 125 79 140 100 140 C121 140 136 125 136 86 C136 58 120 48 100 48 C80 48 64 58 64 86 Z" fill="#f9dcc0"/>
        <path d="M56 90 C54 40 84 34 100 34 C116 34 146 40 144 90 C134 68 118 58 100 62 C82 58 66 68 56 90 Z" fill="#261912"/>
        <path d="M62 56 Q100 34 138 56 L132 42 Q100 26 68 42 Z" fill="#7d1f20" stroke="#f2c96b" stroke-width="2"/>
        <circle cx="100" cy="39" r="3.5" fill="#f7e6c4"/>
        <path d="M72 84 Q82 78 91 84" stroke="#261912" stroke-width="2.2" fill="none"/>
        <path d="M109 84 Q118 78 128 84" stroke="#261912" stroke-width="2.2" fill="none"/>
        <ellipse cx="82" cy="95" rx="5.2" ry="5.6" fill="#261912"/><circle cx="84" cy="93" r="1.8" fill="#fff"/>
        <ellipse cx="118" cy="95" rx="5.2" ry="5.6" fill="#261912"/><circle cx="120" cy="93" r="1.8" fill="#fff"/>
        <ellipse cx="72" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <ellipse cx="128" cy="107" rx="6" ry="3.2" fill="#eb8f85" opacity="0.45"/>
        <path d="M90 116 Q100 125 110 116" stroke="#b03a38" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`
    }
  };

  function getCharacterKey(speaker, side, gender) {
    if (side === "me") return gender === "f" ? "me_f" : "me_m";
    if (!speaker) return "zhang";
    if (speaker.includes("张晨")) return "zhang";
    if (speaker.includes("阿里木")) return "alim";
    if (speaker.includes("艾达")) return "aida";
    if (speaker.includes("法鲁赫")) return "farrukh";
    if (speaker.includes("梅赫丽")) return "mehri";
    if (speaker.includes("阿米娜") || speaker.includes("艾登") || speaker.includes("大卫")) return "amina";
    if (speaker.includes("陈老师") || speaker.includes("老师")) return "chen";
    if (speaker.includes("王阿姨") || speaker.includes("房东")) return "aunt";
    if (speaker.includes("老板") || speaker.includes("大叔")) return "boss";
    return "zhang";
  }

  // 14 幕国风插画级西安场景背景（多层次景深、光晕滤镜、精细古建飞檐与氛围元素）
  const SCENES = {
    ch1: {
      sky: "linear-gradient(180deg, #4f94d4 0%, #8ec5eb 46%, #f6dfbe 100%)",
      label: "曲江校区 · 丝路迎新广场",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s1Sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff8d6" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#ffe099" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#ffe099" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="755" cy="72" r="78" fill="url(#s1Sun)"/>
        <circle cx="755" cy="72" r="26" fill="#fffbe6"/>
        <!-- 远景秦岭与云带 -->
        <path d="M0 228 Q160 175 340 212 T680 198 T900 218 L900 340 L0 340 Z" fill="#7ba29a" opacity="0.42"/>
        <path d="M70 92 Q110 78 155 90 Q188 80 220 94 Q150 102 70 92 Z" fill="#fff" opacity="0.55"/>
        <path d="M510 72 Q555 58 605 70 Q645 62 678 75 Q595 82 510 72 Z" fill="#fff" opacity="0.48"/>
        <!-- 远景大雁塔七层剪影 -->
        <g fill="#8c6d56" opacity="0.72">
          <rect x="708" y="218" width="52" height="32"/><rect x="713" y="192" width="42" height="26"/>
          <rect x="718" y="168" width="32" height="24"/><rect x="722" y="146" width="24" height="22"/>
          <rect x="725" y="126" width="18" height="20"/><path d="M722 126 L734 106 L746 126 Z"/>
          <path d="M702 218 L766 218 M708 192 L760 192 M713 168 L755 168 M718 146 L750 146" stroke="#755640" stroke-width="3.5"/>
        </g>
        <!-- 中景唐风教学楼 -->
        <rect x="48" y="142" width="246" height="114" fill="#e6d8c3" stroke="#bfa98e" stroke-width="2"/>
        <path d="M32 144 Q171 102 310 144 L296 154 H46 Z" fill="#8f2d2e"/>
        <path d="M56 130 Q171 96 286 130" fill="none" stroke="#e5bd63" stroke-width="2.5"/>
        <g fill="#5b7c99">
          <rect x="72" y="166" width="30" height="42" rx="3"/><rect x="118" y="166" width="30" height="42" rx="3"/>
          <rect x="164" y="166" width="30" height="42" rx="3"/><rect x="210" y="166" width="30" height="42" rx="3"/>
          <rect x="252" y="166" width="24" height="42" rx="3"/>
        </g>
        <!-- 丝路迎新红拱门 -->
        <path d="M352 262 V186 Q450 132 548 186 V262" fill="none" stroke="#b52d2e" stroke-width="20" stroke-linecap="round"/>
        <path d="M352 262 V186 Q450 132 548 186 V262" fill="none" stroke="#f2c96b" stroke-width="2.5" stroke-dasharray="6 6"/>
        <text x="450" y="172" text-anchor="middle" fill="#fff7db" font-size="14" font-weight="bold" letter-spacing="2">丝路迎新 · 欢迎来到西安</text>
        <!-- 近景绿树与石砖广场 -->
        <circle cx="32" cy="222" r="46" fill="#4f855c"/><circle cx="84" cy="236" r="34" fill="#639c6e"/>
        <circle cx="852" cy="224" r="52" fill="#4f855c"/><circle cx="792" cy="238" r="36" fill="#639c6e"/>
        <rect x="0" y="256" width="900" height="84" fill="#d9c8b0"/>
        <path d="M0 282 H900 M0 310 H900" stroke="#c4b095" stroke-width="1.5"/>
      </svg>`
    },
    ch2: {
      sky: "linear-gradient(180deg, #e8dcc8 0%, #dfd0b8 100%)",
      label: "南门永宁门 · 温馨窗景公寓",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6fa8c9"/><stop offset="65%" stop-color="#cce4ef"/><stop offset="100%" stop-color="#f7ebd7"/>
          </linearGradient>
        </defs>
        <!-- 暖色室内墙面与木地板 -->
        <rect x="0" y="0" width="900" height="260" fill="#f0e5d3"/>
        <rect x="0" y="260" width="900" height="80" fill="#c79e76"/>
        <!-- 超大观景木窗 -->
        <rect x="200" y="26" width="500" height="206" rx="10" fill="url(#s2Sky)" stroke="#7c5636" stroke-width="12"/>
        <!-- 窗外永宁门城墙与护城河 -->
        <rect x="206" y="182" width="488" height="44" fill="#677078"/>
        <path d="M214 182 V170 H236 V182 H260 V170 H282 V182 H306 V170 H328 V182 H352 V170 H374 V182 H526 V170 H548 V182 H572 V170 H594 V182 H618 V170 H640 V182 H664 V170 H686 V182" fill="#586068"/>
        <path d="M394 170 Q450 132 506 170 Z" fill="#8c2c2d"/>
        <rect x="416" y="166" width="68" height="22" fill="#593a32"/>
        <path d="M206 210 H694 V226 H206 Z" fill="#5e96ab" opacity="0.72"/>
        <!-- 窗外柳树 -->
        <circle cx="256" cy="186" r="38" fill="#5a9465"/><circle cx="644" cy="184" r="42" fill="#4f885a"/>
        <!-- 窗格与柔和阳光投射 -->
        <line x1="450" y1="26" x2="450" y2="232" stroke="#7c5636" stroke-width="6"/>
        <line x1="200" y1="138" x2="700" y2="138" stroke="#7c5636" stroke-width="4" opacity="0.75"/>
        <polygon points="200,232 700,232 760,340 140,340" fill="#fff8e3" opacity="0.22"/>
        <!-- 左侧原木书架 + 右侧中亚民族挂毯 -->
        <rect x="34" y="96" width="128" height="174" rx="5" fill="#9e6d43" stroke="#7a512e" stroke-width="3"/>
        <rect x="46" y="114" width="104" height="34" fill="#7c512f"/>
        <rect x="52" y="122" width="14" height="26" fill="#9e2a2b"/><rect x="69" y="120" width="12" height="28" fill="#2b6756"/><rect x="84" y="124" width="16" height="24" fill="#d9a13b"/>
        <rect x="46" y="162" width="104" height="34" fill="#7c512f"/>
        <rect x="742" y="64" width="118" height="150" rx="6" fill="#9e2a2b" stroke="#e5bd63" stroke-width="4"/>
        <path d="M801 84 L832 138 L801 192 L770 138 Z" fill="none" stroke="#f7df9c" stroke-width="3"/>
        <circle cx="801" cy="138" r="14" fill="#2b6756" stroke="#f7df9c" stroke-width="2.5"/>
      </svg>`
    },
    ch3: {
      sky: "linear-gradient(180deg, #4b5d69 0%, #7d929f 52%, #c9d4d9 100%)",
      label: "西安碑林博物馆 · 秋雨古碑亭",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 远景竹影 -->
        <g stroke="#445c52" stroke-width="4" opacity="0.5">
          <line x1="90" y1="60" x2="82" y2="270"/><line x1="118" y1="90" x2="112" y2="270"/>
          <line x1="785" y1="70" x2="792" y2="270"/><line x1="818" y1="100" x2="822" y2="270"/>
        </g>
        <!-- 重檐古碑亭屋顶 -->
        <path d="M88 124 Q450 42 812 124 Q770 136 742 138 H158 Q130 136 88 124 Z" fill="#323940"/>
        <path d="M168 96 Q450 38 732 96" fill="none" stroke="#c99738" stroke-width="3" opacity="0.8"/>
        <rect x="192" y="138" width="22" height="142" fill="#822829"/>
        <rect x="686" y="138" width="22" height="142" fill="#822829"/>
        <rect x="180" y="138" width="540" height="16" fill="#592222"/>
        <!-- 三座唐代古石碑（含碑额纹饰与竖排碑文） -->
        <g>
          <rect x="282" y="166" width="84" height="114" rx="10" fill="#4b5359" stroke="#30363b" stroke-width="3"/>
          <rect x="408" y="152" width="84" height="128" rx="12" fill="#41494f" stroke="#282d32" stroke-width="3"/>
          <rect x="534" y="166" width="84" height="114" rx="10" fill="#4b5359" stroke="#30363b" stroke-width="3"/>
          <g stroke="#cfd8de" stroke-width="2" stroke-dasharray="5 4" opacity="0.72">
            <line x1="306" y1="184" x2="306" y2="262"/><line x1="324" y1="184" x2="324" y2="262"/><line x1="342" y1="184" x2="342" y2="262"/>
            <line x1="432" y1="172" x2="432" y2="264"/><line x1="450" y1="172" x2="450" y2="264"/><line x1="468" y1="172" x2="468" y2="264"/>
            <line x1="558" y1="184" x2="558" y2="262"/><line x1="576" y1="184" x2="576" y2="262"/><line x1="594" y1="184" x2="594" y2="262"/>
          </g>
        </g>
        <!-- 秋雨雨丝与青石板反光 -->
        <g stroke="#eef5f8" stroke-width="1.5" opacity="0.48">
          <line x1="140" y1="15" x2="115" y2="95"/><line x1="320" y1="10" x2="295" y2="90"/>
          <line x1="530" y1="18" x2="505" y2="98"/><line x1="740" y1="12" x2="715" y2="92"/>
          <line x1="830" y1="60" x2="805" y2="140"/><line x1="60" y1="80" x2="35" y2="160"/>
        </g>
        <rect x="0" y="274" width="900" height="66" fill="#6f787e"/>
        <ellipse cx="450" cy="306" rx="160" ry="12" fill="#a8bbc4" opacity="0.3"/>
      </svg>`
    },
    ch4: {
      sky: "linear-gradient(180deg, #e89f5d 0%, #f7cfa0 45%, #dfe8f0 100%)",
      label: "西安地铁二号线 · 早八通勤",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 地铁站台顶灯与穹顶 -->
        <rect x="0" y="0" width="900" height="340" fill="#e5ebf0"/>
        <rect x="0" y="0" width="900" height="58" fill="#2c3a47"/>
        <rect x="110" y="18" width="180" height="10" rx="5" fill="#fff6d6" opacity="0.9"/>
        <rect x="360" y="18" width="180" height="10" rx="5" fill="#fff6d6" opacity="0.9"/>
        <rect x="610" y="18" width="180" height="10" rx="5" fill="#fff6d6" opacity="0.9"/>
        <!-- 西安地铁2号线红色主题车身 -->
        <rect x="36" y="74" width="828" height="190" rx="18" fill="#f7fafc" stroke="#b0bec5" stroke-width="4"/>
        <rect x="36" y="74" width="828" height="28" rx="8" fill="#b8292b"/>
        <text x="450" y="93" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="bold" letter-spacing="1">西安地铁 2 号线 · 永宁门 ━━ 钟楼 ━━ 小寨</text>
        <!-- 车窗倒映城市晨曦 -->
        <rect x="92" y="120" width="184" height="102" rx="10" fill="#7aa6c4" stroke="#90a4ae" stroke-width="3"/>
        <rect x="358" y="120" width="184" height="102" rx="10" fill="#7aa6c4" stroke="#90a4ae" stroke-width="3"/>
        <rect x="624" y="120" width="184" height="102" rx="10" fill="#7aa6c4" stroke="#90a4ae" stroke-width="3"/>
        <polygon points="92,222 276,222 276,178 92,202" fill="#f7cfa0" opacity="0.45"/>
        <polygon points="358,222 542,222 542,178 358,202" fill="#f7cfa0" opacity="0.45"/>
        <polygon points="624,222 808,222 808,178 624,202" fill="#f7cfa0" opacity="0.45"/>
        <!-- 车厢扶手与拉环 -->
        <line x1="64" y1="112" x2="836" y2="112" stroke="#78909c" stroke-width="4.5"/>
        <g stroke="#b8292b" stroke-width="3" fill="none">
          <circle cx="220" cy="132" r="9"/><circle cx="330" cy="132" r="9"/>
          <circle cx="570" cy="132" r="9"/><circle cx="680" cy="132" r="9"/>
        </g>
        <!-- 站台地面安全黄线 -->
        <rect x="0" y="264" width="900" height="76" fill="#cfd6dc"/>
        <rect x="0" y="274" width="900" height="8" fill="#e6b333"/>
      </svg>`
    },
    ch5: {
      sky: "linear-gradient(180deg, #1e3c72 0%, #4b74b5 54%, #d9e6f2 100%)",
      label: "小寨商圈 · 数字长安扫码街市",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 现代商圈大楼与玻璃幕墙 -->
        <rect x="40" y="54" width="154" height="220" rx="6" fill="#2c4875"/>
        <rect x="218" y="34" width="186" height="240" rx="6" fill="#3a5e96"/>
        <rect x="668" y="60" width="192" height="214" rx="6" fill="#29446e"/>
        <g fill="#a9d1f7" opacity="0.35">
          <rect x="60" y="76" width="114" height="14"/><rect x="60" y="106" width="114" height="14"/><rect x="60" y="136" width="114" height="14"/>
          <rect x="242" y="58" width="138" height="16"/><rect x="242" y="90" width="138" height="16"/><rect x="242" y="122" width="138" height="16"/>
          <rect x="692" y="84" width="144" height="14"/><rect x="692" y="114" width="144" height="14"/>
        </g>
        <!-- 传统飞檐小吃铺 + 亮眼扫码立牌 -->
        <rect x="424" y="154" width="218" height="120" rx="8" fill="#fbf2e2" stroke="#b52d2e" stroke-width="4"/>
        <path d="M406 156 Q533 114 660 156 Z" fill="#b52d2e"/>
        <text x="533" y="148" text-anchor="middle" fill="#fff3c4" font-size="13.5" font-weight="bold">长安丝路小吃 · 支持扫码</text>
        <rect x="503" y="176" width="60" height="60" rx="6" fill="#fff" stroke="#2b6756" stroke-width="3"/>
        <rect x="513" y="186" width="15" height="15" fill="#1f1b18"/><rect x="538" y="186" width="15" height="15" fill="#1f1b18"/>
        <rect x="513" y="211" width="15" height="15" fill="#1f1b18"/><rect x="536" y="209" width="17" height="17" fill="#2b6756"/>
        <rect x="0" y="270" width="900" height="70" fill="#63707e"/>
      </svg>`
    },
    ch6: {
      sky: "linear-gradient(180deg, #3f5b78 0%, #7d96ad 52%, #f4e1c1 100%)",
      label: "西安钟楼 · 长安交通枢纽",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 钟楼青砖基座与券门 -->
        <rect x="336" y="202" width="228" height="72" fill="#635c56"/>
        <path d="M424 274 V234 Q450 212 476 234 V274 Z" fill="#3a3531"/>
        <!-- 三重飞檐琉璃瓦顶 -->
        <path d="M306 204 Q450 154 594 204 Z" fill="#214d43"/>
        <rect x="366" y="146" width="168" height="44" fill="#942b2d"/>
        <path d="M332 152 Q450 104 568 152 Z" fill="#214d43"/>
        <rect x="394" y="106" width="112" height="32" fill="#942b2d"/>
        <path d="M366 112 Q450 68 534 112 Z" fill="#214d43"/>
        <path d="M412 74 L450 42 L488 74 Z" fill="#d9a13b"/>
        <circle cx="450" cy="38" r="5" fill="#ffe082"/>
        <!-- 环形大道与绿道 -->
        <rect x="0" y="270" width="900" height="70" fill="#52585e"/>
        <line x1="0" y1="304" x2="900" y2="304" stroke="#f7d688" stroke-width="4" stroke-dasharray="28 18"/>
      </svg>`
    },
    ch7: {
      sky: "linear-gradient(180deg, #c96846 0%, #eba86b 52%, #fbe4c3 100%)",
      label: "南大街盘道 · 丝路骆驼快闪",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s7Sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff4c4" stop-opacity="0.9"/><stop offset="100%" stop-color="#f0b27a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="170" cy="84" r="76" fill="url(#s7Sun)"/>
        <!-- 远景钟楼 -->
        <path d="M380 198 Q450 156 520 198 Z" fill="#752829"/>
        <rect x="404" y="198" width="92" height="52" fill="#70665e"/>
        <!-- 603路公交车 -->
        <rect x="54" y="182" width="196" height="82" rx="12" fill="#2b6756" stroke="#1c473b" stroke-width="3"/>
        <rect x="72" y="196" width="46" height="30" rx="5" fill="#d4ebf2"/>
        <rect x="128" y="196" width="46" height="30" rx="5" fill="#d4ebf2"/>
        <rect x="184" y="196" width="46" height="30" rx="5" fill="#d4ebf2"/>
        <circle cx="98" cy="264" r="15" fill="#222"/><circle cx="204" cy="264" r="15" fill="#222"/>
        <!-- 丝路双峰骆驼剪影（呼应原第7课与丝路主题！） -->
        <path d="M620 264 V216 Q632 192 646 206 Q658 188 674 206 Q692 184 704 202 L724 180 Q736 176 738 188 L722 204 L718 264 H706 V232 H652 V264 Z" fill="#a66c3e"/>
        <path d="M640 208 Q674 222 706 208" fill="none" stroke="#c93636" stroke-width="5"/>
        <circle cx="674" cy="214" r="5" fill="#f7d688"/>
        <rect x="0" y="264" width="900" height="76" fill="#54565c"/>
      </svg>`
    },
    ch8: {
      sky: "linear-gradient(180deg, #b84b40 0%, #e68a5c 44%, #f9d99a 100%)",
      label: "西安明城墙 · 金色日落骑行",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s8Sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff5c0" stop-opacity="0.95"/><stop offset="100%" stop-color="#f29b5c" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="450" cy="126" r="110" fill="url(#s8Sun)"/>
        <circle cx="450" cy="126" r="46" fill="#ffe699"/>
        <!-- 巍峨明城墙敌楼与垛口 -->
        <rect x="0" y="208" width="900" height="132" fill="#5e5955"/>
        <path d="M0 208 V184 H44 V208 H88 V184 H132 V208 H176 V184 H220 V208 H264 V184 H308 V208 H352 V184 H396 V208 H440 V184 H484 V208 H528 V184 H572 V208 H616 V184 H660 V208 H704 V184 H748 V208 H792 V184 H836 V208 H880 V184 H900 V208 Z" fill="#4d4844"/>
        <!-- 城墙角楼 -->
        <path d="M624 184 Q710 124 796 184 Z" fill="#7a2425"/>
        <rect x="654" y="182" width="112" height="36" fill="#4f332c"/>
        <!-- 城墙大红灯笼串 -->
        <g>
          <ellipse cx="180" cy="204" rx="14" ry="18" fill="#d93829" stroke="#f7d688" stroke-width="1.5"/>
          <ellipse cx="360" cy="204" rx="14" ry="18" fill="#d93829" stroke="#f7d688" stroke-width="1.5"/>
          <ellipse cx="540" cy="204" rx="14" ry="18" fill="#d93829" stroke="#f7d688" stroke-width="1.5"/>
        </g>
        <!-- 青砖纹理 -->
        <path d="M0 248 H900 M0 288 H900" stroke="#47423e" stroke-width="2" opacity="0.5"/>
      </svg>`
    },
    ch9: {
      sky: "linear-gradient(180deg, #2d1e17 0%, #633c29 55%, #b88255 100%)",
      label: "洒金桥 · 老陕手工面馆烟火",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s9Glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffd580" stop-opacity="0.65"/><stop offset="100%" stop-color="#633c29" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="900" height="260" fill="#472d20"/>
        <!-- 雕花木格窗 -->
        <g stroke="#7a5138" stroke-width="3" fill="#5e3c2b">
          <rect x="48" y="56" width="120" height="150" rx="4"/>
          <rect x="732" y="56" width="120" height="150" rx="4"/>
        </g>
        <!-- 红灯笼暖光 -->
        <circle cx="220" cy="108" r="64" fill="url(#s9Glow)"/>
        <circle cx="680" cy="108" r="64" fill="url(#s9Glow)"/>
        <ellipse cx="220" cy="102" rx="24" ry="30" fill="#cf302b" stroke="#f2c96b" stroke-width="2"/>
        <ellipse cx="680" cy="102" rx="24" ry="30" fill="#cf302b" stroke="#f2c96b" stroke-width="2"/>
        <!-- 黑漆金字老牌匾 -->
        <rect x="284" y="40" width="332" height="66" rx="8" fill="#24150d" stroke="#e5bd63" stroke-width="4"/>
        <text x="450" y="82" text-anchor="middle" fill="#f7d688" font-size="24" font-family="serif" font-weight="bold" letter-spacing="3">老陕手工油泼面</text>
        <!-- 原木长桌与青花大海碗 -->
        <rect x="0" y="246" width="900" height="94" fill="#825033"/>
        <path d="M380 226 Q450 282 520 226 Z" fill="#f7f0e4" stroke="#2c5985" stroke-width="4.5"/>
        <path d="M422 210 Q414 190 428 172 M450 206 Q442 184 456 166 M478 210 Q470 190 484 172" stroke="#fff6e0" stroke-width="3.2" fill="none" opacity="0.65" stroke-linecap="round"/>
      </svg>`
    },
    ch10: {
      sky: "linear-gradient(180deg, #df8d4c 0%, #f5c27a 52%, #fcf0d8 100%)",
      label: "建国门老菜场 · 西域石榴与金橘",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 复古集市遮阳布棚 -->
        <path d="M0 0 H900 V92 L855 112 L810 92 L765 112 L720 92 L675 112 L630 92 L585 112 L540 92 L495 112 L450 92 L405 112 L360 92 L315 112 L270 92 L225 112 L180 92 L135 112 L90 92 L45 112 L0 92 Z" fill="#b3342c"/>
        <path d="M0 84 H900" stroke="#f7d688" stroke-width="3"/>
        <!-- 集市木货架与临潼石榴/鲜橘竹筐 -->
        <rect x="0" y="248" width="900" height="92" fill="#9c7048"/>
        <ellipse cx="265" cy="248" rx="108" ry="40" fill="#7c4e29" stroke="#5e391c" stroke-width="3"/>
        <circle cx="218" cy="232" r="24" fill="#c93232"/><circle cx="262" cy="222" r="26" fill="#b32428"/><circle cx="306" cy="232" r="23" fill="#d4423b"/>
        <circle cx="254" cy="214" r="5" fill="#fff" opacity="0.28"/>
        <ellipse cx="635" cy="248" rx="108" ry="40" fill="#7c4e29" stroke="#5e391c" stroke-width="3"/>
        <circle cx="590" cy="232" r="23" fill="#f08a24"/><circle cx="635" cy="222" r="25" fill="#f79f34"/><circle cx="680" cy="232" r="23" fill="#e6791c"/>
        <circle cx="628" cy="214" r="5" fill="#fff" opacity="0.32"/>
      </svg>`
    },
    ch11: {
      sky: "linear-gradient(180deg, #58728c 0%, #96b0c4 52%, #e6eef5 100%)",
      label: "大雁塔北广场 · 初雪长安",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <!-- 远景雪树林 -->
        <path d="M0 264 Q140 220 280 256 T580 248 T900 258 L900 340 L0 340 Z" fill="#c5d6e3"/>
        <!-- 精细雪中大雁塔 -->
        <g fill="#916e50">
          <rect x="394" y="226" width="112" height="42"/><rect x="404" y="192" width="92" height="34"/>
          <rect x="414" y="160" width="72" height="32"/><rect x="422" y="132" width="56" height="28"/>
          <rect x="430" y="106" width="40" height="26"/><path d="M424 106 L450 68 L476 106 Z"/>
        </g>
        <!-- 塔檐积雪与拱门 -->
        <g stroke="#ffffff" stroke-width="5.5" stroke-linecap="round">
          <line x1="390" y1="226" x2="510" y2="226"/><line x1="400" y1="192" x2="500" y2="192"/>
          <line x1="410" y1="160" x2="490" y2="160"/><line x1="418" y1="132" x2="482" y2="132"/>
          <line x1="426" y1="106" x2="474" y2="106"/>
        </g>
        <path d="M442 268 V246 Q450 238 458 246 V268 Z" fill="#4f3928"/>
        <!-- 漫天飞雪 -->
        <g fill="#ffffff" opacity="0.9">
          <circle cx="110" cy="54" r="4.5"/><circle cx="220" cy="112" r="3.2"/><circle cx="310" cy="42" r="4"/>
          <circle cx="590" cy="64" r="4.5"/><circle cx="705" cy="122" r="3.5"/><circle cx="818" cy="52" r="4"/>
          <circle cx="165" cy="176" r="3"/><circle cx="760" cy="186" r="3.5"/><circle cx="350" cy="148" r="2.8"/>
          <circle cx="545" cy="162" r="3"/>
        </g>
        <rect x="0" y="266" width="900" height="74" fill="#eef4f9"/>
      </svg>`
    },
    ch12: {
      sky: "linear-gradient(180deg, #ece2cf 0%, #dfd1b8 100%)",
      label: "丝路语言文化沙龙 · 讲堂",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="900" height="266" fill="#f3ead8"/>
        <!-- 雅致墨绿黑板与木框 -->
        <rect x="196" y="38" width="508" height="184" rx="10" fill="#234538" stroke="#855a34" stroke-width="11"/>
        <text x="450" y="98" text-anchor="middle" fill="#fff2cf" font-size="24" font-family="serif" font-weight="bold">丝路方言沙龙 · 语言学家赵元任</text>
        <text x="450" y="144" text-anchor="middle" fill="#b7decb" font-size="16">“撩咋咧！” · “老乡” · 33种汉语方言</text>
        <line x1="250" y1="176" x2="650" y2="176" stroke="#b7decb" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.6"/>
        <!-- 左右中式书法挂轴 -->
        <rect x="52" y="48" width="76" height="162" fill="#fffdf6" stroke="#b88428" stroke-width="3"/>
        <rect x="44" y="44" width="92" height="9" rx="3" fill="#6b4423"/><rect x="44" y="206" width="92" height="9" rx="3" fill="#6b4423"/>
        <text x="90" y="102" text-anchor="middle" fill="#8c2324" font-size="21" font-family="serif">丝</text>
        <text x="90" y="138" text-anchor="middle" fill="#8c2324" font-size="21" font-family="serif">路</text>
        <text x="90" y="174" text-anchor="middle" fill="#8c2324" font-size="21" font-family="serif">情</text>
        <rect x="772" y="48" width="76" height="162" fill="#fffdf6" stroke="#b88428" stroke-width="3"/>
        <rect x="764" y="44" width="92" height="9" rx="3" fill="#6b4423"/><rect x="764" y="206" width="92" height="9" rx="3" fill="#6b4423"/>
        <text x="810" y="102" text-anchor="middle" fill="#2b6756" font-size="21" font-family="serif">长</text>
        <text x="810" y="138" text-anchor="middle" fill="#2b6756" font-size="21" font-family="serif">安</text>
        <text x="810" y="174" text-anchor="middle" fill="#2b6756" font-size="21" font-family="serif">韵</text>
        <rect x="0" y="264" width="900" height="76" fill="#c7b092"/>
      </svg>`
    },
    ch13: {
      sky: "linear-gradient(180deg, #101426 0%, #261d42 52%, #632436 100%)",
      label: "永宁门城墙灯会 · 璀璨长安夜",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s13Lantern" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffdd85" stop-opacity="0.72"/><stop offset="100%" stop-color="#632436" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- 夜空星点与盛放金红烟花 -->
        <g stroke="#ffd166" stroke-width="2" opacity="0.75">
          <line x1="140" y1="36" x2="140" y2="74"/><line x1="121" y1="55" x2="159" y2="55"/>
          <line x1="126" y1="41" x2="154" y2="69"/><line x1="154" y1="41" x2="126" y2="69"/>
          <line x1="760" y1="34" x2="760" y2="70"/><line x1="742" y1="52" x2="778" y2="52"/>
          <line x1="747" y1="39" x2="773" y2="65"/><line x1="773" y1="39" x2="747" y2="65"/>
        </g>
        <!-- 暖金花灯光晕 -->
        <circle cx="220" cy="148" r="82" fill="url(#s13Lantern)"/>
        <circle cx="680" cy="148" r="82" fill="url(#s13Lantern)"/>
        <!-- 永宁门发光城楼 -->
        <rect x="0" y="230" width="900" height="110" fill="#241c24"/>
        <path d="M336 232 Q450 148 564 232 Z" fill="#9e2a2b" stroke="#f7d688" stroke-width="3.5"/>
        <path d="M372 192 Q450 132 528 192 Z" fill="#822021" stroke="#f7d688" stroke-width="2.5"/>
        <!-- 巨型新春宫灯 -->
        <circle cx="220" cy="148" r="36" fill="#d93226" stroke="#f7d688" stroke-width="3.5"/>
        <circle cx="680" cy="148" r="36" fill="#d93226" stroke="#f7d688" stroke-width="3.5"/>
        <text x="220" y="157" text-anchor="middle" fill="#ffe699" font-size="24" font-family="serif" font-weight="bold">福</text>
        <text x="680" y="157" text-anchor="middle" fill="#ffe699" font-size="24" font-family="serif" font-weight="bold">春</text>
        <path d="M0 112 Q225 144 450 118 T900 112" fill="none" stroke="#ffe082" stroke-width="2.2" stroke-dasharray="8 8"/>
      </svg>`
    },
    ch14: {
      sky: "linear-gradient(180deg, #a64b37 0%, #e08d4f 48%, #fbe2a6 100%)",
      label: "大雁塔南广场 · 结业暖阳与梦想",
      svg: `<svg viewBox="0 0 900 340" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="s14Sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff8cf" stop-opacity="0.95"/><stop offset="100%" stop-color="#e08d4f" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="450" cy="134" r="126" fill="url(#s14Sun)"/>
        <circle cx="450" cy="134" r="54" fill="#fff1b8"/>
        <!-- 金色大雁塔剪影 -->
        <g fill="#733c22">
          <rect x="400" y="226" width="100" height="40"/><rect x="410" y="194" width="80" height="32"/>
          <rect x="418" y="164" width="64" height="30"/><rect x="426" y="138" width="48" height="26"/>
          <rect x="434" y="114" width="32" height="24"/><path d="M428 114 L450 78 L472 114 Z"/>
        </g>
        <!-- 展翅飞鸟 -->
        <path d="M210 96 Q222 84 234 96 Q246 84 258 96" fill="none" stroke="#632f1a" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M645 84 Q657 72 669 84 Q681 72 693 84" fill="none" stroke="#632f1a" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="0" y="264" width="900" height="76" fill="#c49566"/>
        <polygon points="360,264 540,264 620,340 280,340" fill="#ffe6a3" opacity="0.28"/>
      </svg>`
    }
  };

  return {
    CHARACTERS,
    SCENES,
    getCharacterKey
  };
})();

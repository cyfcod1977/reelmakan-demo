/* ReelMakan demo — Video Recipes (餐饮拍摄脚本库). Schema: docs/spec.md §3.4
   Placeholders filled by recipe-engine.js: {name} {dish} {price} {dish2} {price2} {dish3} {price3}
   {addr} {area} {hours} {years} {selling} {promo} {date}
   stats are demo numbers from OUR OWN workflow only (labelled as sample data in the UI):
   videos made, firstPass = share approved on the first cut, reshoot = avg clips re-filmed,
   revisions = avg revision rounds, hookPick = share of shops choosing each opening (bestHook = most chosen).
   No platform analytics (views, completion, 3-second retention) — see docs/spec.md §7.
   editTips are internal editing notes for our editors / AI edit, not shown on the site. */
window.RM_RECIPES = {
  goals: {
    daily: { en: 'Everyday', zh: '日常', desc: { en: 'Weekly posts that keep you in the feed', zh: '每周都能发，让客人一直刷到你' } },
    festive: { en: 'Festive', zh: '节日', desc: { en: 'Get bookings before the rush', zh: '抢在高峰前拿预订' } },
    business: { en: 'Business news', zh: '经营', desc: { en: 'Opening, moving, prices, hiring', zh: '开业、搬迁、调价、招人' } },
    proof: { en: 'Credibility', zh: '背书', desc: { en: 'Heritage, press, real customers', zh: '老店、媒体、真实客人' } },
    channel: { en: 'Sales channels', zh: '渠道', desc: { en: 'Delivery apps and new launches', zh: '外卖平台和新品' } }
  },
  /* F&B formats = Singapore Standard Industrial Classification, SSIC 2025 (in force since 9 May 2026;
     these 8 F&B codes are unchanged from SSIC 2020). Same groups MTI/METI uses for retail food establishments. */
  formats: {
    stall: { en: 'Cooked-food stall', zh: '熟食摊位', ssic: '56140', note: { en: 'Stalls in hawker centres, coffee shops and food courts', zh: '小贩中心、咖啡店、食阁里的摊位' } },
    coffeeshop: { en: 'Coffee shop / food court', zh: '咖啡店 / 食阁', ssic: '56122', note: { en: 'Operators of coffee shops, food courts and canteens', zh: '咖啡店、食阁、食堂的经营者' } },
    restaurant: { en: 'Restaurant', zh: '餐馆', ssic: '56111', note: { en: 'Including zi char and seafood restaurants', zh: '含煮炒、海鲜餐馆' } },
    cafe: { en: 'Café', zh: '咖啡馆', ssic: '56112', note: { en: 'Including dessert cafés', zh: '含甜品馆' } },
    fastfood: { en: 'Fast-food outlet', zh: '快餐店', ssic: '56121', note: { en: 'Quick-service outlets', zh: '快餐、简餐门店' } },
    kiosk: { en: 'Takeaway & delivery kiosk', zh: '外带 / 外卖小铺', ssic: '56123', note: { en: 'Drinks kiosks and delivery-first kitchens', zh: '饮料店、以外卖为主的厨房' } },
    pub: { en: 'Pub / bar', zh: '酒吧', ssic: '56130', note: { en: 'Pubs and bars', zh: '酒吧、酒馆' } },
    caterer: { en: 'Caterer', zh: '餐饮承办 / 到会', ssic: '56200', note: { en: 'Event and home-party catering', zh: '活动、家庭聚会到会' } }
  },
  /* cuisine is not a format; only used to target festival recipes and skip unrelated festivals */
  cuisines: {
    chinese: { en: 'Chinese', zh: '华人餐饮' },
    malay: { en: 'Malay / halal', zh: '马来 / 清真' },
    indian: { en: 'Indian', zh: '印度餐饮' }
  },
  list: [
    {
      id: 'signature',
      goal: 'daily',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk'],
      title: { en: 'Signature dish close-up', zh: '招牌菜特写' },
      pitch: { en: 'The easiest weekly post: one dish, one price, where to find you.', zh: '最容易坚持的每周一条：一道菜、一个价格、去哪里找你。' },
      owner: 'optional',
      length: 20,
      filmMin: 8,
      level: 1,
      when: { en: 'Every week · Tue–Thu, 11am (before lunch)', zh: '每周一条 · 周二到周四上午 11 点（午饭前）' },
      preview: [
        { a: 'hook', food: 'food-rice', bg: 'bg-warm', hook: true, en: 'This S$5 claypot rice sells out by 1pm', zh: '1点前就卖光的<br>S$5 瓦煲饭' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Lup cheong + salted fish · S$5', zh: '腊肠 + 咸鱼 · S$5' },
        { a: 'map', en: 'Bukit Merah Food Centre #01-12', zh: '红山熟食中心 #01-12' }
      ],
      hooks: [
        { en: '{dish} for just {price}?!', zh: '{dish}只要{price}？！' },
        { en: 'Locals queue for this {dish}', zh: '本地人排队也要吃的{dish}' },
        { en: "{area}'s best-kept secret", zh: '{area}藏得最深的一家' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Extreme close-up of {dish}: lift it with chopsticks or a spoon so the steam shows. Phone 20 cm away.', zh: '{dish}大特写：用筷子或勺子夹起来，拍到热气。手机离菜 20 厘米。' }, sub: 'HOOK', line: { en: 'You have to try this {dish}.', zh: '这个{dish}你一定要试。', sg: 'This {dish} ah, must try one.' } },
        { key: 'process', sec: 4, film: { en: 'Hands finishing the dish: pouring sauce, adding toppings or plating. Keep the phone still.', zh: '拍手部收尾：淋酱、加料或装盘。手机别动。' }, sub: { en: 'Made fresh, every order', zh: '每一份都现做' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Top-down shot of {dish}, then slowly lower the phone to a side angle.', zh: '俯拍{dish}，然后慢慢放低到侧面角度。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: '{dish}, only {price}.', zh: '{dish}，只要{price}。', sg: '{dish} {price} only lah.' } },
        { key: 'dish2', sec: 3, optional: true, needs: 'dish2', film: { en: 'Side close-up of {dish2}, near a window if possible.', zh: '{dish2}侧面特写，最好靠窗有自然光。' }, sub: { en: '{dish2} · {price2}', zh: '{dish2} · {price2}' }, line: null },
        { key: 'people', sec: 3, optional: true, film: { en: 'The lunch queue or a customer taking the first bite (ask first).', zh: '午饭排队，或客人吃第一口（先问过）。' }, sub: { en: 'The queue says it all', zh: '排队就知道了' }, line: null },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of your stall with the sign readable.', zh: '摊位全景，招牌要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Find us at {addr}!', zh: '来{addr}找我们！', sg: 'Come {addr} find us ok!' } }
      ],
      cover: { en: '{dish} · {price}', zh: '{price}的{dish}' },
      caption: { en: '{dish} at {price} — still made fresh every order. 📍 {addr}', zh: '{price}的{dish}，每一份都现做。📍{addr}' },
      hashtags: ['#sgfood', '#hawkerfood', '#singaporefood', '#sgeats', '#新加坡美食'],
      editTips: [
        { en: 'Cut the hook to under 3 seconds — start on the steam, not on a still plate.', zh: '开头控制在 3 秒内，从冒热气那一下开始，不要从静止的盘子开始。' },
        { en: 'Put the price in big text on the dish shot in bold text with a yellow box.', zh: '价格放在菜品镜头上用大字；用粗体文字配黄色底框。' },
        { en: 'Use a trending sound at low volume under your own audio.', zh: '用热门音乐，音量调低，垫在原声下面。' }
      ],
      pitfalls: [
        { en: "Don't film under purple or dim lights — food looks grey.", zh: '别在紫光或昏暗的灯下拍，菜会发灰。' },
        { en: 'Wipe the counter before the top-down shot.', zh: '俯拍前先把台面擦干净。' }
      ],
      stats: { videos: 128, firstPass: 0.86, reshoot: 0.6, revisions: 0.5, bestHook: 0, hookPick: [0.53, 0.34, 0.13] }
    },

    {
      id: 'owner-years',
      goal: 'daily',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'caterer'],
      title: { en: 'Owner on camera: "I\'ve made this for X years"', zh: '老板出镜：我做了 X 年' },
      pitch: { en: 'People share people. The owner says three short lines we write.', zh: '大家爱转发真人。老板只要说三句我们写好的短台词。' },
      owner: 'required',
      length: 30,
      filmMin: 15,
      level: 2,
      when: { en: 'Once a month · weekend evening, when people scroll most', zh: '每月一条 · 周末晚上，大家刷手机最多的时候' },
      preview: [
        { a: 'boss', bg: 'bg-red', apron: '#2f5f8f', hook: true, en: '30 years of zi char. This is my best dish.', zh: '煮炒30年，<br>这道最拿手' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Signature har cheong gai', zh: '招牌虾酱鸡' },
        { a: 'sign', bg: 'bg-red', name: '林记煮炒', en: 'Open 5pm – 11pm', zh: '晚上5点开到11点' }
      ],
      hooks: [
        { en: '{years} years cooking {dish}', zh: '做了{years}年的{dish}' },
        { en: 'The boss reveals his secret', zh: '老板说出他的秘方' },
        { en: 'Why we still do it the old way', zh: '为什么我们还是用老方法' }
      ],
      shots: [
        { key: 'hook', sec: 4, film: { en: 'Owner looks up from the wok or counter, straight into the phone. Eye level, chest-up.', zh: '老板从锅前或柜台抬头，直视手机。与眼睛同高，拍到胸口以上。' }, sub: 'HOOK', line: { en: "I've been making {dish} for {years} years.", zh: '我做{dish}已经{years}年了。', sg: '{dish} I make {years} years already, you know.' } },
        { key: 'intro', sec: 4, film: { en: 'Same framing. Smile first, then speak. Stall sign visible behind if possible.', zh: '同样构图。先笑一下再说话，最好背后看得到招牌。' }, sub: { en: '{name}', zh: '{name}' }, line: { en: "Hi, I'm the boss of {name}.", zh: '大家好，我是{name}的老板。', sg: "Hello ah, I'm the boss of {name}." } },
        { key: 'process', sec: 5, film: { en: 'Owner cooking {dish}: wok toss, pouring sauce or plating. Phone still, let the action move.', zh: '老板做{dish}：颠锅、淋酱或装盘。手机别动，让动作动。' }, sub: { en: '{selling}', zh: '{selling}' }, line: { en: '{selling}', zh: '{selling}', sg: '{selling}, confirm one.' }, needs: 'selling' },
        { key: 'dish1', sec: 4, film: { en: 'Top-down shot of the finished {dish}, then lower to a side angle.', zh: '俯拍做好的{dish}，再放低到侧面。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Must try: {dish}, only {price}.', zh: '必点{dish}，只要{price}。', sg: 'Must try our {dish} — {price} only lah.' } },
        { key: 'proof', sec: 4, optional: true, film: { en: 'A detail only you have: old pot, handwritten menu, photo from opening day.', zh: '只有你家才有的细节：老锅、手写菜单、开店那天的照片。' }, sub: { en: 'Same recipe since day one', zh: '从第一天到现在，同一个做法' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Owner waves at the camera in front of the stall.', zh: '老板在摊位前对镜头挥手。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Come find us at {addr}. See you!', zh: '来{addr}找我们，等你哦！', sg: 'Come {addr} find us ok? See you!' } }
      ],
      cover: { en: '{years} years of {dish}', zh: '做了{years}年的{dish}' },
      caption: { en: '{years} years, same {dish}. Come say hi to the boss 👋 📍 {addr}', zh: '{years}年，同一碗{dish}。来跟老板打个招呼 👋 📍{addr}' },
      hashtags: ['#sgfood', '#hawkerculture', '#supportlocal', '#sgeats', '#新加坡美食'],
      editTips: [
        { en: 'Keep the owner\'s real voice; add auto-captions and fix dish names by hand.', zh: '保留老板原声；用自动字幕后，菜名要手动改对。' },
        { en: 'Cut every pause longer than half a second.', zh: '超过半秒的停顿都剪掉。' }
      ],
      pitfalls: [
        { en: "Don't read from a paper — say it in your own words, short is fine.", zh: '别照着纸念，用自己的话说，短一点没关系。' },
        { en: 'Film when the stall is quiet so the voice is clear.', zh: '不忙的时候拍，声音才清楚。' }
      ],
      stats: { videos: 74, firstPass: 0.9, reshoot: 0.4, revisions: 0.4, bestHook: 0, hookPick: [0.55, 0.32, 0.13] }
    },

    {
      id: 'cny-booking',
      goal: 'festive',
      formats: ['restaurant', 'caterer', 'stall', 'cafe'],
      cuisines: ['chinese'],
      title: { en: 'CNY reunion dinner bookings', zh: '农历新年团圆饭预订' },
      pitch: { en: 'Reunion-dinner tables fill up in January. Post before 15 Jan.', zh: '团圆饭 1 月就订满了，1 月 15 日前发出去。' },
      owner: 'optional',
      length: 30,
      filmMin: 12,
      level: 2,
      when: { en: 'Early to mid January · CNY 2027 is 6–7 Feb', zh: '1 月上中旬 · 2027 年农历新年是 2 月 6–7 日' },
      preview: [
        { a: 'sign', bg: 'bg-red', name: '新年团圆饭', hook: true, en: 'CNY reunion dinner — bookings open', zh: '年夜饭预订开始' },
        { a: 'hook', food: 'food-crab', bg: 'bg-red', en: 'Chilli crab set for 8', zh: '辣椒螃蟹套餐 8人份' },
        { a: 'map', en: 'Book via WhatsApp', zh: 'WhatsApp 订位' }
      ],
      hooks: [
        { en: 'CNY reunion dinner — bookings open', zh: '年夜饭预订开始了' },
        { en: 'Huat ah! {dish} for the whole family', zh: '发啊！全家一起吃{dish}' },
        { en: 'Book before {date} or miss out', zh: '{date}前订，晚了就没位' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Wide shot of {dish} on a round table with red decorations. Slowly push in.', zh: '{dish}放在圆桌上，有红色装饰，镜头慢慢推近。' }, sub: 'HOOK', line: null },
        { key: 'yusheng', sec: 4, optional: true, film: { en: 'Hands tossing yu sheng high (lo hei). Film from slightly above.', zh: '一群人把鱼生捞高（捞起），从稍高处往下拍。' }, sub: { en: 'Lo hei! Toss high for luck', zh: '捞起！越捞越旺' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish}: cut, pour or lift so it moves.', zh: '{dish}特写：切开、淋汁或夹起来，要有动作。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Our {dish} set is back for CNY.', zh: '新年{dish}套餐回来了。', sg: 'CNY our {dish} set back already!' } },
        { key: 'dish2', sec: 3, optional: true, needs: 'dish2', film: { en: '{dish2} on the table, side angle.', zh: '{dish2}上桌，侧面角度。' }, sub: { en: '{dish2} · {price2}', zh: '{dish2} · {price2}' }, line: null },
        { key: 'table', sec: 4, film: { en: 'Your dining room or round tables set up, lights on. Walk slowly through.', zh: '店里摆好的圆桌，开着灯，慢慢走过去拍。' }, sub: { en: 'Tables for 4–10', zh: '4 到 10 人桌' }, line: null },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'Menu board or the promo written on paper, held to camera.', zh: '拍菜单牌，或把写着优惠的纸拿到镜头前。' }, sub: { en: '{promo}', zh: '{promo}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Owner or staff holding the phone showing WhatsApp, in front of the shop.', zh: '老板或员工在店门前，手里拿着打开 WhatsApp 的手机。' }, sub: { en: 'WhatsApp to book · {addr}', zh: 'WhatsApp 订位 · {addr}' }, line: { en: 'WhatsApp us to book your table. Huat ah!', zh: 'WhatsApp 我们订位，新年发大财！', sg: 'WhatsApp us book table ok? Huat ah!' } }
      ],
      cover: { en: 'CNY 2027 · book now', zh: '2027 年夜饭 · 开始预订' },
      caption: { en: 'Reunion dinner at {name} 🧧 {dish} {price}. Tables for 4–10, WhatsApp to book. 📍 {addr}', zh: '{name}团圆饭 🧧 {dish} {price}，4 到 10 人桌，WhatsApp 订位。📍{addr}' },
      hashtags: ['#cny2027', '#reuniondinner', '#sgfood', '#lohei', '#团圆饭', '#新加坡美食'],
      editTips: [
        { en: 'Use a festive track but keep it under 15 seconds of the loud chorus.', zh: '用新年歌，但最吵的那段别超过 15 秒。' },
        { en: 'Show the booking method on screen for the last 3 seconds.', zh: '最后 3 秒把订位方式一直挂在画面上。' }
      ],
      pitfalls: [
        { en: 'Post by mid-January — after that most families have booked.', zh: '1 月中前发，之后大部分家庭都订好了。' },
        { en: 'Say clearly whether the set price includes GST and service charge.', zh: '写清楚套餐价含不含消费税和服务费。' }
      ],
      stats: { videos: 39, firstPass: 0.83, reshoot: 0.8, revisions: 0.6, bestHook: 2, hookPick: [0.3, 0.19, 0.51] }
    },

    {
      id: 'sellout',
      goal: 'daily',
      formats: ['stall', 'coffeeshop', 'cafe', 'kiosk'],
      title: { en: 'Limited daily: sold out, we close', zh: '今日限量 / 卖完就收' },
      pitch: { en: 'Scarcity works: tell people you only make so much, and when it runs out.', zh: '限量最能催人：告诉大家一天只做多少、几点卖完。' },
      owner: 'optional',
      length: 20,
      filmMin: 8,
      level: 1,
      when: { en: "Every 2 weeks · post at 7–8am so people come before it's gone", zh: '两周一条 · 早上 7–8 点发，让人赶在卖完前来' },
      preview: [
        { a: 'hook', food: 'food-noodle', bg: 'bg-warm', hook: true, en: 'Only 80 bowls a day. Gone by 12.', zh: '一天只做80碗，<br>12点就卖完' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Fishball noodles · S$4.50', zh: '鱼圆面 · S$4.50' },
        { a: 'sign', bg: 'bg-red', name: '卖完了', en: 'Sold out — see you tomorrow', zh: '卖完了，明天请早' },
        { a: 'map', en: 'Tiong Bahru Market #02-30', zh: '中峇鲁巴刹 #02-30' }
      ],
      hooks: [
        { en: 'Once {dish} sells out, we close', zh: '{dish}卖完就收档' },
        { en: 'Come late, no more {dish}', zh: '来晚了就没有{dish}' },
        { en: 'Why our {dish} is gone by noon', zh: '为什么{dish}中午就卖光' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Close-up of the last few portions left in the tray or pot. Phone 30 cm away, slightly above.', zh: '拍托盘或锅里剩下的最后几份。手机离 30 厘米，稍微从上往下。' }, sub: 'HOOK', line: null },
        { key: 'prep', sec: 4, film: { en: 'Early-morning prep: hands making {dish} in one batch. Show the full tray; phone still at chest height.', zh: '早上备料：拍手做一整批{dish}，要拍到整盘。手机放胸口高度别动。' }, sub: { en: 'One small batch every morning', zh: '每天早上只做一批' }, line: { en: 'Every morning we only make one batch of {dish}.', zh: '{dish}我们每天早上只做一批。', sg: 'Every morning we make one batch only, no more.' } },
        { key: 'queue', sec: 3, optional: true, film: { en: 'The queue at opening time, filmed from the side so faces are not the focus.', zh: '开档时的排队，从侧面拍，别对着人脸拍。' }, sub: { en: 'The queue starts before we open', zh: '还没开档就有人排' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Spoon or tongs lifting {dish} out, then a side shot of the plated portion.', zh: '用勺子或夹子把{dish}盛起来，再从侧面拍装好的一份。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: "{dish}, {price}. When it's gone, it's gone.", zh: '{dish}，{price}。卖完就没了。', sg: '{dish} {price}, finish already then no more lah.' } },
        { key: 'why', sec: 3, optional: true, needs: 'selling', film: { en: 'Close-up of the step that takes the longest: hand-folding, slow-boiling, or the old pot.', zh: '拍最花时间的那一步：手包、慢熬，或那口老锅。' }, sub: { en: '{selling}', zh: '{selling}' }, line: null },
        { key: 'soldout', sec: 3, film: { en: 'Hand flips a "Sold out" sign or pulls the shutter down. Phone fixed on the counter.', zh: '手把「卖完了」的牌子翻过来，或拉下铁闸。手机放在台面上固定。' }, sub: { en: 'Sold out. See you tomorrow!', zh: '卖完了，明天请早！' }, line: null },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of the stall with the sign and opening hours readable.', zh: '摊位全景，招牌和营业时间要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: "Come early! We're at {addr}.", zh: '早点来！我们在{addr}。', sg: 'Come early ah, {addr}.' } }
      ],
      cover: { en: 'Limited daily · {dish}', zh: '每天限量的{dish}' },
      caption: { en: "We only make so much {dish} each day — once it's sold out, we close. Come early! 📍 {addr}", zh: '{dish}每天只做这么多，卖完就收档，早点来！📍{addr}' },
      hashtags: ['#sgfood', '#hawkerfood', '#sgeats', '#soldout', '#新加坡美食'],
      editTips: [
        { en: 'Add a small clock or timer sticker on the hook (stickers, search "timer").', zh: '剪辑时给开头加个时钟或计时贴纸（贴纸里搜 "timer"）。' },
        { en: 'End on the sold-out sign and hold it 1 second longer than feels natural.', zh: '结尾停在「卖完了」的牌子上，比你觉得的多停 1 秒。' }
      ],
      pitfalls: [
        { en: 'Only give a number if it is true every day — regulars will notice.', zh: '数量只说真实的，熟客会记得。' },
        { en: "Post in the morning, not after you've already sold out.", zh: '早上发，别等卖完了才发。' }
      ],
      stats: { videos: 52, firstPass: 0.88, reshoot: 0.5, revisions: 0.4, bestHook: 1, hookPick: [0.32, 0.5, 0.18] }
    },

    {
      id: 'wok-process',
      goal: 'daily',
      formats: ['stall', 'restaurant', 'coffeeshop'],
      title: { en: 'Wok hei process (ASMR)', zh: '锅气制作过程' },
      pitch: { en: 'No talking needed: fire, sizzle and the toss. The sound does the selling.', zh: '不用说话：火、滋滋声、颠锅，靠声音卖菜。' },
      owner: 'none',
      length: 20,
      filmMin: 10,
      level: 2,
      when: { en: 'Every 2 weeks · Fri or Sat, 6pm (dinner-time scrolling)', zh: '两周一条 · 周五或周六傍晚 6 点（晚饭前刷手机）' },
      preview: [
        { a: 'hook', food: 'food-noodle', bg: 'bg-red', hook: true, en: 'Listen to this wok hei', zh: '听听这个<br>锅气' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Hor fun, straight off the fire', zh: '刚起锅的河粉' },
        { a: 'sign', bg: 'bg-red', name: '大火煮炒', en: 'Dinner from 5pm', zh: '傍晚5点开' },
        { a: 'map', en: 'Ang Mo Kio Ave 10 Blk 527', zh: '宏茂桥10道 527座' }
      ],
      hooks: [
        { en: 'Turn your sound on 🔊', zh: '打开声音听 🔊' },
        { en: 'This is what wok hei sounds like', zh: '这就是锅气的声音' },
        { en: '{dish}, from fire to plate', zh: '{dish}，从下锅到上桌' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Phone on a stand 50 cm from the wok, slightly above. Start recording just before the oil goes in — flames in frame.', zh: '手机用支架放在离锅 50 厘米、略高的位置。下油前就开始录，火要入镜。' }, sub: 'HOOK', line: null },
        { key: 'ingredients', sec: 3, film: { en: "Ingredients going into the wok one by one. Keep the phone fixed; don't follow the ladle.", zh: '材料一样一样下锅。手机固定，别跟着锅铲跑。' }, sub: { en: 'Fresh in, big fire', zh: '新鲜下锅，大火' }, line: null },
        { key: 'toss', sec: 4, film: { en: 'The toss: film from the side at wok height so the food flies up. Two or three tosses is enough.', zh: '颠锅：从侧面、与锅同高拍，让菜飞起来。颠两三下就够。' }, sub: { en: 'Wok hei 锅气', zh: '这就是锅气' }, line: null },
        { key: 'sauce', sec: 3, optional: true, film: { en: 'Close-up of sauce hitting the hot wok — the sizzle and steam. Phone 30 cm away, watch for splashes.', zh: '酱汁下热锅的特写，拍滋滋声和蒸汽。手机离 30 厘米，小心溅油。' }, sub: { en: 'That sizzle 🔊', zh: '听这滋滋声 🔊' }, line: null },
        { key: 'plate', sec: 4, film: { en: 'Ladle tips {dish} onto the plate. Top-down, phone held steady with both hands.', zh: '锅铲把{dish}倒上盘。俯拍，双手拿稳手机。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: null },
        { key: 'steam', sec: 3, optional: true, film: { en: 'Finished plate on the counter, steam rising. A dark background behind makes the steam show.', zh: '做好的菜放在台上冒热气。背景暗一点，热气更明显。' }, sub: { en: 'Straight off the fire', zh: '刚起锅' }, line: null },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of the kitchen or stall front with the sign readable.', zh: '厨房或摊位正面全景，招牌要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: null }
      ],
      cover: { en: 'Sound on: {dish} 🔊', zh: '开声音：{dish} 🔊' },
      caption: { en: 'Turn your sound on. {dish}, {price}, cooked over big fire every order. 📍 {addr}', zh: '打开声音听。{dish} {price}，每一份都大火现炒。📍{addr}' },
      hashtags: ['#sgfood', '#wokhei', '#zichar', '#asmrfood', '#锅气'],
      editTips: [
        { en: 'Keep the original sound at 100% and music very low (or none) — the sizzle is the star.', zh: '原声保持 100%，音乐很小声或干脆不放，主角是滋滋声。' },
        { en: 'When editing, cut on each toss so every shot starts on movement.', zh: '剪辑时每次颠锅就切一刀，让每个镜头都从动作开始。' },
        { en: 'One line of text is enough; this video works without words.', zh: '只放一行字就好，这条视频不靠字。' }
      ],
      pitfalls: [
        { en: 'Switch off the radio and film when the kitchen is quieter, so the sizzle is clear.', zh: '关掉收音机，挑厨房比较安静的时候拍，滋滋声才清楚。' },
        { en: 'Keep the phone away from oil — use a stand, not your hand next to the wok.', zh: '手机离油远一点，用支架，别用手拿着靠近锅。' }
      ],
      stats: { videos: 96, firstPass: 0.92, reshoot: 0.2, revisions: 0.3, bestHook: 1, hookPick: [0.29, 0.55, 0.16] }
    },

    {
      id: 'menu-tour',
      goal: 'daily',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk', 'pub', 'caterer'],
      title: { en: 'One-minute menu tour', zh: '一分钟看完菜单' },
      pitch: { en: 'Three dishes, three prices. Helps first-timers decide before they come.', zh: '三道菜三个价钱，让第一次来的客人先想好吃什么。' },
      owner: 'optional',
      length: 40,
      filmMin: 12,
      level: 1,
      when: { en: 'Once a month, or whenever the menu changes · Sun evening', zh: '每月一条，或换菜单时发 · 周日晚上' },
      preview: [
        { a: 'hook', food: 'food-rice', bg: 'bg-warm', hook: true, en: '3 dishes to order at Ah Seng Kitchen', zh: '阿成小厨<br>必点3道' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Beef hor fun · S$7', zh: '干炒牛河 · S$7' },
        { a: 'dish', food: 'food-crab', bg: 'bg-red', en: 'Chilli crab · S$68', zh: '辣椒螃蟹 · S$68' },
        { a: 'map', en: 'Toa Payoh Lor 8 #01-1234', zh: '大巴窑8巷 #01-1234' }
      ],
      hooks: [
        { en: 'What to order at {name}', zh: '来{name}该点什么' },
        { en: '3 dishes in under a minute', zh: '一分钟看完3道必点' },
        { en: 'First time here? Order these', zh: '第一次来？点这几样' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Front of the stall or the menu board at eye level, then a quick push in towards the counter.', zh: '摊位正面或菜单牌，手机与眼同高，然后快速往柜台推近。' }, sub: 'HOOK', line: { en: "First time at {name}? Here's what to order.", zh: '第一次来{name}？教你点。', sg: 'First time come {name}? Order these can already.' } },
        { key: 'dish1', sec: 5, film: { en: 'Close-up of {dish}: lift it with chopsticks or a spoon. Phone 20 cm away, steam showing.', zh: '{dish}特写：用筷子或勺子夹起来。手机离 20 厘米，拍到热气。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Number one: {dish}, {price}.', zh: '第一道：{dish}，{price}。', sg: 'Number one, {dish}, {price} only.' } },
        { key: 'dish2', sec: 5, needs: 'dish2', film: { en: 'Side angle of {dish2}, near a window or under white light.', zh: '{dish2}侧面角度，靠窗或在白光下拍。' }, sub: { en: '{dish2} · {price2}', zh: '{dish2} · {price2}' }, line: { en: 'Number two: {dish2}, {price2}.', zh: '第二道：{dish2}，{price2}。', sg: 'Number two, {dish2}, {price2}.' } },
        { key: 'dish3', sec: 5, optional: true, needs: 'dish3', film: { en: 'Top-down shot of {dish3}, then slowly tilt the phone to the side.', zh: '俯拍{dish3}，再把手机慢慢倾到侧面。' }, sub: { en: '{dish3} · {price3}', zh: '{dish3} · {price3}' }, line: null },
        { key: 'menu', sec: 4, film: { en: 'Pan slowly across the whole menu board, left to right. Hold the phone with both hands.', zh: '从左到右慢慢扫过整块菜单牌，双手拿稳手机。' }, sub: { en: 'Full menu at the stall', zh: '完整菜单在摊位上' }, line: null },
        { key: 'kitchen', sec: 4, film: { en: 'A few seconds of food being cooked or plated behind the counter.', zh: '柜台后面煮菜或装盘的画面，拍几秒就好。' }, sub: { en: 'Cooked fresh to order', zh: '点了才做' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Wide shot of the stall with the sign and hours readable.', zh: '摊位全景，招牌和营业时间要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Which one would you order? See you at {addr}!', zh: '你会点哪一道？{addr}见！', sg: 'You order which one? {addr} see you!' } }
      ],
      cover: { en: '3 must-orders at {name}', zh: '{name}必点3道' },
      caption: { en: "First time at {name}? Start with {dish} ({price}). Comment which one you'd order 👇 📍 {addr}", zh: '第一次来{name}？先点{dish}（{price}）。留言告诉我们你会点哪道 👇 📍{addr}' },
      hashtags: ['#sgfood', '#sgeats', '#whattoeat', '#hawkerfood', '#新加坡美食'],
      editTips: [
        { en: 'Give each dish the same length (about 5 seconds) so it has a rhythm.', zh: '每道菜时长一样（约 5 秒），看起来有节奏。' },
        { en: 'Use one text style for every price so they line up in the same spot.', zh: '每个价格都用同一个文字样式，位置对齐。' }
      ],
      pitfalls: [
        { en: 'Double-check every price on screen — viewers screenshot them.', zh: '画面上的价格每个都要核对，客人会截图。' },
        { en: "Don't show more than 3–4 dishes, or it stops being quick.", zh: '最多 3–4 道，太多就不「快」了。' }
      ],
      stats: { videos: 61, firstPass: 0.85, reshoot: 0.7, revisions: 0.5, bestHook: 2, hookPick: [0.32, 0.18, 0.5] }
    },

    {
      id: 'raya',
      goal: 'festive',
      formats: ['stall', 'restaurant', 'caterer', 'kiosk', 'cafe'],
      cuisines: ['malay'],
      title: { en: 'Hari Raya: buka puasa & takeaway orders', zh: '开斋节：开斋套餐与外带预订' },
      pitch: { en: 'Families order rendang and ketupat early. Post during Ramadan, before the rush.', zh: '家家户户都会提早订仁当和马来粽，斋月期间就要发，赶在高峰前。' },
      owner: 'optional',
      length: 30,
      filmMin: 15,
      level: 2,
      when: { en: 'Through Ramadan, Feb to early Mar · Hari Raya Puasa 2027 is Wed 10 Mar', zh: '斋月期间（2 月到 3 月初）· 2027 年开斋节是 3 月 10 日（周三）' },
      preview: [
        { a: 'hook', food: 'food-rice', bg: 'bg-green', hook: true, en: 'Raya orders open — rendang & ketupat', zh: '开斋节预订开始<br>仁当 + 马来粽' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Beef rendang set for 4 · S$48', zh: '牛肉仁当 4人份 · S$48' },
        { a: 'sign', bg: 'bg-green', name: 'Raya Orders', en: 'Order by 3 Mar on WhatsApp', zh: '3月3日前 WhatsApp 预订' },
        { a: 'map', en: 'Geylang Serai Market #02-150', zh: '芽笼士乃巴刹 #02-150' }
      ],
      hooks: [
        { en: 'Raya orders are now open!', zh: '开斋节预订开始了！' },
        { en: 'Rendang like your nenek makes', zh: '像外婆煮的仁当' },
        { en: 'Order by {date} for Raya', zh: '{date}前订，开斋节吃得到' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Close-up of {dish} being scooped from the pot, steam rising. Phone 25 cm away, slightly above.', zh: '从锅里舀起{dish}的特写，拍到热气。手机离 25 厘米，稍微从上往下。' }, sub: 'HOOK', line: null },
        { key: 'spread', sec: 4, film: { en: 'Top-down shot of the full spread on one table: rendang, ketupat, sayur lodeh, kuih. Stand on a stool if needed.', zh: '整桌菜俯拍：仁当、马来粽、杂菜椰浆、糕点。需要的话站在凳子上拍。' }, sub: { en: 'Your Raya table, sorted', zh: '开斋节一桌，帮你准备好' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Hands cutting ketupat or spooning {dish} onto a plate. Phone still at table height.', zh: '手切马来粽，或把{dish}舀到盘里。手机放在桌面高度别动。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Our {dish} is back for Raya.', zh: '开斋节，我们的{dish}又来了。', sg: 'Raya season, our {dish} back already!' } },
        { key: 'bukapuasa', sec: 4, optional: true, film: { en: 'Buka puasa sets being packed or laid out before sunset. Film the boxes, not people eating.', zh: '日落前打包或摆好的开斋套餐。拍餐盒就好，不要拍人吃东西。' }, sub: { en: 'Buka puasa sets, ready before sunset', zh: '日落前备好开斋套餐' }, line: null },
        { key: 'kitchen', sec: 4, film: { en: 'Owner or team stirring the big pot of rendang. Phone at chest height, side angle.', zh: '老板或团队在搅一大锅仁当。手机放胸口高度，侧面拍。' }, sub: { en: 'Slow-cooked for hours', zh: '慢火煮好几个小时' }, line: { en: 'We cook it slowly, the proper way.', zh: '我们慢慢煮，该怎么煮就怎么煮。', sg: 'We cook slowly one, cannot rush.' } },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'The order form or the promo written on a card, held up to the phone.', zh: '把订单表，或写着优惠的卡片举到手机前。' }, sub: { en: '{promo}', zh: '{promo}' }, line: null },
        { key: 'deadline', sec: 3, optional: true, needs: 'date', film: { en: 'A calendar or card showing the last order date, held up by the owner.', zh: '老板举着写有最后预订日期的日历或卡片。' }, sub: { en: 'Last orders: {date}', zh: '最后预订：{date}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Owner or staff in front of the stall, holding up the phone with WhatsApp open. Smile and wave.', zh: '老板或员工在摊位前，举着打开 WhatsApp 的手机，笑着挥手。' }, sub: { en: 'WhatsApp to order · {addr}', zh: 'WhatsApp 预订 · {addr}' }, line: { en: 'WhatsApp us to order. Selamat Hari Raya!', zh: 'WhatsApp 我们预订，开斋节快乐！', sg: 'WhatsApp us to order ok? Selamat Hari Raya!' } }
      ],
      cover: { en: 'Raya 2027 · orders open', zh: '2027 开斋节 · 开始预订' },
      caption: { en: 'Selamat Hari Raya from {name} 🌙 {dish} {price}, ketupat and more for the whole family. WhatsApp to order. 📍 {addr}', zh: '{name}祝大家开斋节快乐 🌙 {dish} {price}，还有马来粽，全家一起吃。WhatsApp 预订。📍{addr}' },
      hashtags: ['#hariraya2027', '#sgfood', '#halalfoodsg', '#rendang', '#bukapuasa', '#开斋节'],
      editTips: [
        { en: 'Use warm, gentle music — traditional Raya songs work well; avoid loud party tracks.', zh: '用温暖柔和的音乐，传统开斋节歌曲就很好，别用吵闹的派对音乐。' },
        { en: 'When editing, keep the order deadline and WhatsApp on screen for the last 3 seconds.', zh: '剪辑时把截止日期和 WhatsApp 挂在最后 3 秒。' }
      ],
      pitfalls: [
        { en: 'Only show a halal logo if your stall is MUIS-certified.', zh: '有 MUIS 清真认证才放清真标志。' },
        { en: 'Be respectful of those fasting — avoid close-ups of people eating in daytime shots.', zh: '尊重斋戒的人，白天的镜头避免拍人吃东西的特写。' },
        { en: 'State the last order date and collection days clearly.', zh: '写清楚最后预订日和取货日期。' }
      ],
      stats: { videos: 23, firstPass: 0.86, reshoot: 0.6, revisions: 0.5, bestHook: 0, hookPick: [0.48, 0.32, 0.2] }
    },

    {
      id: 'deepavali',
      goal: 'festive',
      formats: ['restaurant', 'stall', 'caterer', 'kiosk'],
      cuisines: ['indian'],
      title: { en: 'Deepavali sweets & festive bundles', zh: '屠妖节甜点与节日套餐' },
      pitch: { en: 'Murukku, sweets and banana leaf sets get pre-ordered weeks ahead. Post 3–4 weeks before.', zh: '印度脆饼、甜点和蕉叶饭提前几周就有人订，节前 3–4 周发。' },
      owner: 'optional',
      length: 30,
      filmMin: 12,
      level: 2,
      when: { en: 'Late Sep to mid Oct · Deepavali 2027 is Thu 28 Oct', zh: '9 月底到 10 月中 · 2027 年屠妖节是 10 月 28 日（周四）' },
      preview: [
        { a: 'hook', food: 'food-kaya', bg: 'bg-warm', hook: true, en: 'Deepavali sweet boxes — pre-order now', zh: '屠妖节甜点礼盒<br>现在预订' },
        { a: 'dish', food: 'food-rice', bg: 'bg-green', en: 'Banana leaf set · S$12', zh: '蕉叶饭套餐 · S$12' },
        { a: 'sign', bg: 'bg-warm', name: 'Happy Diwali', en: 'Pre-order by 20 Oct', zh: '10月20日前预订' },
        { a: 'map', en: 'Little India Arcade #01-08', zh: '小印度拱廊 #01-08' }
      ],
      hooks: [
        { en: 'Deepavali boxes are ready!', zh: '屠妖节礼盒准备好了！' },
        { en: 'Light up Deepavali with {dish}', zh: '用{dish}点亮屠妖节' },
        { en: 'Pre-order by {date}, skip the queue', zh: '{date}前预订，不用排队' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Slow push in on a tray of colourful sweets or {dish}, with a lit oil lamp (diya) beside it if you have one.', zh: '慢慢推近一盘彩色甜点或{dish}，旁边有油灯（diya）的话点上。' }, sub: 'HOOK', line: null },
        { key: 'making', sec: 4, film: { en: 'Hands pressing murukku or shaping sweets. Phone fixed at chest height, close enough to see the texture.', zh: '手压印度脆饼或捏甜点。手机固定在胸口高度，近到看得见纹理。' }, sub: { en: 'Handmade, batch by batch', zh: '手工一批一批做' }, line: { en: 'We make every piece by hand.', zh: '每一块都是我们手工做的。', sg: 'Every piece we make by hand one.' } },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish}: break one open or pour so it moves.', zh: '{dish}特写：掰开一块或淋酱，要有动作。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Our {dish}, {price}.', zh: '我们的{dish}，{price}。', sg: 'Our {dish}, {price} only.' } },
        { key: 'bundle', sec: 4, film: { en: 'Festive boxes stacked or being packed with ribbons. Top-down first, then from the side.', zh: '节日礼盒叠起来或正在包装、绑丝带。先俯拍再侧拍。' }, sub: { en: 'Festive bundles for family & friends', zh: '送亲友的节日礼盒' }, line: null },
        { key: 'bananaleaf', sec: 4, optional: true, film: { en: 'A banana leaf set being served: rice and curries spooned on. Film from directly above.', zh: '上蕉叶饭：盛饭、淋咖喱。从正上方俯拍。' }, sub: { en: 'Banana leaf sets for the family', zh: '全家一起吃的蕉叶饭' }, line: null },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'Price list or promo card held up to the phone.', zh: '把价目表或优惠卡片举到手机前。' }, sub: { en: '{promo}', zh: '{promo}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Owner or staff in front of the shop, holding the phone with WhatsApp open.', zh: '老板或员工在店门前，拿着打开 WhatsApp 的手机。' }, sub: { en: 'Pre-order on WhatsApp · {addr}', zh: 'WhatsApp 预订 · {addr}' }, line: { en: 'WhatsApp us to pre-order. Happy Deepavali!', zh: 'WhatsApp 我们预订，屠妖节快乐！', sg: 'WhatsApp us to pre-order ok? Happy Deepavali!' } }
      ],
      cover: { en: 'Deepavali 2027 · pre-order', zh: '2027 屠妖节 · 开始预订' },
      caption: { en: 'Happy Deepavali from {name} 🪔 {dish} {price} and festive boxes, handmade in small batches. WhatsApp to pre-order. 📍 {addr}', zh: '{name}祝大家屠妖节快乐 🪔 {dish} {price}，还有节日礼盒，小批手工做。WhatsApp 预订。📍{addr}' },
      hashtags: ['#deepavali2027', '#sgfood', '#murukku', '#littleindiasg', '#屠妖节'],
      editTips: [
        { en: 'Film near warm light (lamps, fairy lights); when editing, raise the saturation just a little.', zh: '在暖光旁边拍（油灯、串灯）；剪辑时把饱和度稍微调高一点就好。' },
        { en: 'Keep the pre-order deadline on screen for the last 3 seconds.', zh: '最后 3 秒把预订截止日一直挂在画面上。' }
      ],
      pitfalls: [
        { en: 'Never leave a lit diya unattended near the phone or the packaging.', zh: '点着的油灯身边要有人，别放在手机或包装旁边。' },
        { en: 'State collection dates and whether you deliver.', zh: '写清楚取货日期，以及有没有送货。' }
      ],
      stats: { videos: 18, firstPass: 0.84, reshoot: 0.7, revisions: 0.6, bestHook: 2, hookPick: [0.35, 0.19, 0.46] }
    },

    {
      id: 'mooncake',
      goal: 'festive',
      formats: ['restaurant', 'cafe', 'kiosk', 'caterer'],
      cuisines: ['chinese'],
      title: { en: 'Mid-Autumn mooncake pre-orders', zh: '中秋月饼预订' },
      pitch: { en: 'Mooncake boxes are bought weeks ahead as gifts. Open early-bird pre-orders in August.', zh: '月饼礼盒大多提前几周买来送人，8 月就开早鸟预订。' },
      owner: 'optional',
      length: 30,
      filmMin: 12,
      level: 2,
      when: { en: 'Mid Aug to early Sep · Mid-Autumn 2027 is Wed 15 Sep', zh: '8 月中到 9 月初 · 2027 年中秋节是 9 月 15 日（周三）' },
      preview: [
        { a: 'hook', food: 'food-kaya', bg: 'bg-red', hook: true, en: 'Early-bird mooncakes — 20% off till 31 Aug', zh: '早鸟月饼<br>8月31日前八折' },
        { a: 'dish', food: 'food-kaya', bg: 'bg-wood', en: 'Durian snowskin · box of 4', zh: '榴莲冰皮 · 4粒装' },
        { a: 'sign', bg: 'bg-red', name: '中秋月饼', en: 'Gift boxes from S$58', zh: '礼盒 S$58 起' },
        { a: 'map', en: 'Smith Street, Chinatown', zh: '牛车水史密斯街' }
      ],
      hooks: [
        { en: 'Mooncake pre-orders are open', zh: '月饼预订开始了' },
        { en: 'Early bird: {promo} before {date}', zh: '早鸟：{date}前{promo}' },
        { en: 'Cut one open with me', zh: '一起切开看看' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Knife slowly cuts a mooncake in half. Phone 20 cm away, side angle, show the yolk or filling.', zh: '刀慢慢把月饼切成两半。手机离 20 厘米，侧面拍，拍到蛋黄或馅料。' }, sub: 'HOOK', line: null },
        { key: 'making', sec: 4, film: { en: 'Hands pressing dough into the mould and knocking it out. Phone fixed above the table.', zh: '手把饼皮压进模具，再敲出来。手机固定在桌子上方。' }, sub: { en: 'Pressed by hand', zh: '手工压模' }, line: { en: 'Every mooncake is pressed by hand.', zh: '每一个月饼都是手工压的。', sg: 'Every one we press by hand, you know.' } },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish} on a plate next to a cup of tea. Window light from the side.', zh: '{dish}放在盘上、旁边一杯茶的特写，窗边侧光。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'This year we have {dish}.', zh: '今年我们有{dish}。', sg: 'This year got {dish}, very nice one.' } },
        { key: 'dish2', sec: 3, optional: true, needs: 'dish2', film: { en: 'Another flavour, {dish2}, cut open. Same angle as before.', zh: '另一种口味{dish2}，切开拍，角度和前面一样。' }, sub: { en: '{dish2} · {price2}', zh: '{dish2} · {price2}' }, line: null },
        { key: 'box', sec: 4, film: { en: 'Gift box opening: the lid lifts to show the mooncakes inside. Top-down, phone in both hands.', zh: '礼盒打开：掀开盖子看见里面的月饼。俯拍，双手拿稳手机。' }, sub: { en: 'Gift boxes for family & clients', zh: '送家人、送客户的礼盒' }, line: null },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'Early-bird price written on a card, placed next to the box.', zh: '早鸟价写在卡片上，放在礼盒旁边。' }, sub: { en: 'Early bird: {promo}', zh: '早鸟优惠：{promo}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Counter with boxes stacked; owner holding the phone with WhatsApp open.', zh: '柜台上叠着礼盒，老板拿着打开 WhatsApp 的手机。' }, sub: { en: 'Pre-order on WhatsApp · {addr}', zh: 'WhatsApp 预订 · {addr}' }, line: { en: 'WhatsApp us to pre-order. Happy Mid-Autumn!', zh: 'WhatsApp 我们预订，中秋快乐！', sg: 'WhatsApp us to pre-order ok? Happy Mid-Autumn!' } }
      ],
      cover: { en: 'Mooncakes 2027 · early bird', zh: '2027 月饼 · 早鸟预订' },
      caption: { en: 'Mid-Autumn mooncakes from {name} 🥮 {dish} {price}, handmade. Early-bird pre-orders on WhatsApp. 📍 {addr}', zh: '{name}中秋月饼 🥮 {dish} {price}，手工做。早鸟预订请 WhatsApp。📍{addr}' },
      hashtags: ['#midautumn2027', '#mooncake', '#sgfood', '#sgbakery', '#中秋节'],
      editTips: [
        { en: "Slow the cut-open shot to 0.5× with the speed tool — it's the money shot.", zh: '剪辑时用「变速」把切开的镜头放慢到 0.5 倍，这是最吸睛的一幕。' },
        { en: 'Put the early-bird deadline in big text for the last 3 seconds.', zh: '最后 3 秒用大字写早鸟截止日期。' }
      ],
      pitfalls: [
        { en: 'Wipe the knife between cuts so the filling looks clean.', zh: '每切一刀擦一次刀，馅料切面才干净。' },
        { en: 'State clearly how many pieces per box and the collection dates.', zh: '写清楚每盒几粒、什么时候取货。' }
      ],
      stats: { videos: 34, firstPass: 0.85, reshoot: 0.6, revisions: 0.5, bestHook: 1, hookPick: [0.17, 0.49, 0.34] }
    },

    {
      id: 'grand-opening',
      goal: 'business',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk', 'pub', 'caterer'],
      title: { en: 'Grand opening', zh: '新店开业' },
      pitch: { en: 'Tell the neighbourhood the date, the dish and the opening promo — a week before you open.', zh: '开业前一周告诉街坊：哪天开、卖什么、开业有什么优惠。' },
      owner: 'optional',
      length: 30,
      filmMin: 12,
      level: 2,
      when: { en: '5–7 days before opening, then again on opening morning', zh: '开业前 5–7 天发一次，开业当天早上再发一次' },
      preview: [
        { a: 'sign', bg: 'bg-red', name: '新店开业', hook: true, en: 'Opening this Saturday!', zh: '本周六<br>正式开业！' },
        { a: 'dish', food: 'food-kaya', bg: 'bg-warm', en: 'Kaya toast set · S$3.80', zh: '咖椰吐司套餐 · S$3.80' },
        { a: 'boss', bg: 'bg-wood', apron: '#c0392b', en: 'Free kopi for the first 100', zh: '前100位送咖啡' },
        { a: 'map', en: 'Punggol Way Blk 268 #01-05', zh: '榜鹅道 268座 #01-05' }
      ],
      hooks: [
        { en: 'New in {area}: opening {date}!', zh: '{area}新店，{date}开业！' },
        { en: 'We open on {date} — come early', zh: '{date}开张，早点来' },
        { en: 'Opening promo: {promo}', zh: '开业优惠：{promo}' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Hands pulling the paper off the signboard, or switching on the shop lights. Phone fixed, wide enough to see the whole sign.', zh: '手撕开招牌上的纸，或打开店里的灯。手机固定，要拍到整个招牌。' }, sub: 'HOOK', line: null },
        { key: 'shop', sec: 4, film: { en: 'Walk slowly from the entrance to the counter, phone at chest height, no fast turns.', zh: '从门口慢慢走到柜台，手机放胸口高度，别急转。' }, sub: { en: 'New shop in {area}', zh: '{area}新店' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish} being plated, then a top-down shot of the finished plate.', zh: '{dish}装盘的特写，再俯拍做好的一盘。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'Our signature: {dish}, {price}.', zh: '招牌{dish}，{price}。', sg: 'Our signature {dish}, {price} only.' } },
        { key: 'team', sec: 4, optional: true, film: { en: 'The team lined up behind the counter, waving. Everyone looks at the phone.', zh: '团队站在柜台后一起挥手，大家看着手机。' }, sub: { en: 'Meet the team', zh: '我们的团队' }, line: { en: "Hi! We're {name}.", zh: '大家好，我们是{name}！', sg: 'Hello everybody, we are {name}!' } },
        { key: 'date', sec: 3, needs: 'date', film: { en: 'A calendar or card with the opening date, held up to the phone.', zh: '把写着开业日期的日历或卡片举到手机前。' }, sub: { en: 'Opening {date}', zh: '{date}开业' }, line: { en: 'We open on {date}.', zh: '我们{date}开业。', sg: '{date} we open already!' } },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'Close-up of the opening promo on a poster or card.', zh: '海报或卡片上开业优惠的特写。' }, sub: { en: 'Opening promo: {promo}', zh: '开业优惠：{promo}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Wide shot of the shop front with the sign. Hold still for 2 seconds.', zh: '店面全景，拍到招牌，停 2 秒。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'See you at {addr}!', zh: '{addr}见！', sg: 'Come {addr} find us ok!' } }
      ],
      cover: { en: 'Now open in {area}', zh: '{area}新店开业' },
      caption: { en: 'New in {area}! {name} opens soon — {dish} {price}. Come say hi on opening day 🎉 📍 {addr}', zh: '{area}新店！{name}即将开业，{dish} {price}。开业当天来打个招呼 🎉 📍{addr}' },
      hashtags: ['#sgfood', '#newinsg', '#grandopening', '#sgeats', '#新店开业'],
      editTips: [
        { en: "Post twice: a teaser with the date, then a \"we're open\" version — duplicate the project and swap the hook.", zh: '发两次：先发带日期的预告，开业当天再发「开张了」版本。剪辑时复制项目、换掉开头就行。' },
        { en: 'Keep the address on screen for the last 3 seconds.', zh: '最后 3 秒一直显示地址。' }
      ],
      pitfalls: [
        { en: 'Give the promo clear limits (first 100 customers, opening day only).', zh: '优惠要写清楚限制（前 100 位、只限开业当天）。' },
        { en: 'Film after the renovation mess is cleared — a messy shop looks unready.', zh: '装修垃圾清干净再拍，乱糟糟像还没准备好。' }
      ],
      stats: { videos: 47, firstPass: 0.87, reshoot: 0.5, revisions: 0.5, bestHook: 0, hookPick: [0.48, 0.2, 0.32] }
    },

    {
      id: 'relocation',
      goal: 'business',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'kiosk', 'pub'],
      title: { en: "We're moving", zh: '搬迁通知' },
      pitch: { en: 'Keep your regulars: show the new place and the date, and that the taste and the boss stay the same.', zh: '留住熟客：讲清楚新地址和搬迁日期，味道和老板都不变。' },
      owner: 'optional',
      length: 30,
      filmMin: 10,
      level: 1,
      when: { en: '2–3 weeks before the move, then again on the first day at the new place', zh: '搬迁前 2–3 周发，到新址第一天再发一次' },
      preview: [
        { a: 'sign', bg: 'bg-wood', name: '我们搬家了', hook: true, en: "We're moving — same taste, same boss", zh: '我们搬家了<br>味道不变' },
        { a: 'boss', bg: 'bg-warm', apron: '#2f5f8f', en: 'Same uncle, same recipe', zh: '同一个老板，同一个做法' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Wanton mee · still S$4', zh: '云吞面 · 还是 S$4' },
        { a: 'map', en: 'New: Bedok North St 1 #01-22', zh: '新址：勿洛北1街 #01-22' }
      ],
      hooks: [
        { en: "We're moving! Here's where", zh: '我们要搬了！搬去这里' },
        { en: 'Same {dish}, new address', zh: '同样的{dish}，新的地址' },
        { en: 'From {date}, find us here', zh: '{date}起，来这里找我们' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: "Owner in front of the old stall, holding a card that says \"We're moving\". Chest-up, eye level.", zh: '老板站在旧摊位前，拿着写「我们搬家了」的牌子。胸口以上，与眼同高。' }, sub: 'HOOK', line: { en: "Hi everyone, we're moving!", zh: '大家好，我们要搬家了！', sg: 'Hello everybody, we moving already!' } },
        { key: 'old', sec: 4, optional: true, film: { en: 'Slow pan across the old stall: the counter, the sign, the regulars\' corner. Phone held steady.', zh: '慢慢扫过旧摊位：柜台、招牌、熟客常坐的角落。手机拿稳。' }, sub: { en: 'Thank you for all the years here', zh: '谢谢大家这些年来的支持' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish} being made the same way, from the angle you always use.', zh: '{dish}还是一样的做法，用平时的角度拍特写。' }, sub: { en: 'Same {dish}, same recipe', zh: '同样的{dish}，同样的做法' }, line: { en: 'Same {dish}, same recipe, same boss.', zh: '{dish}一样，做法一样，老板也一样。', sg: 'Same {dish}, same taste, same boss lah.' } },
        { key: 'new', sec: 4, film: { en: 'Walk from the street to the new shop entrance so people can see the way. Phone at chest height.', zh: '从街上走到新店门口，让人看得出怎么走。手机放胸口高度。' }, sub: { en: 'New home: {addr}', zh: '新地址：{addr}' }, line: null },
        { key: 'date', sec: 3, needs: 'date', film: { en: 'A card or calendar with the first day at the new place, held up to the phone.', zh: '把写着新址开业日期的卡片或日历举到手机前。' }, sub: { en: 'Here from {date}', zh: '{date}起在新址营业' }, line: { en: 'From {date}, come find us here.', zh: '{date}开始，来这里找我们。', sg: '{date} onwards, come here find us ok.' } },
        { key: 'price', sec: 3, film: { en: 'Menu board at the new place, slowly pushing in on {dish} and its price.', zh: '拍新店的菜单牌，慢慢推近到{dish}和价格。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Wide shot of the new shop with the sign readable, owner waving.', zh: '新店全景，招牌看得清，老板挥手。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'See you at the new place!', zh: '新店见！', sg: 'See you at new place ah!' } }
      ],
      cover: { en: "We're moving · same taste", zh: '我们搬家了 · 味道不变' },
      caption: { en: '{name} is moving! Same {dish}, same boss, new address. Thank you for following us 🙏 📍 {addr}', zh: '{name}搬家了！同样的{dish}、同一个老板，换个地址。谢谢大家一路支持 🙏 📍{addr}' },
      hashtags: ['#sgfood', '#hawkerfood', '#wearemoving', '#supportlocal', '#新加坡美食'],
      editTips: [
        { en: 'Show the new address in big text for at least 3 seconds — people screenshot it.', zh: '新地址用大字显示至少 3 秒，大家会截图。' },
        { en: 'Add a simple map-pin sticker next to the new address.', zh: '剪辑时在新地址旁边加个地图定位贴纸。' }
      ],
      pitfalls: [
        { en: 'Pin this video on your profile until a month after the move.', zh: '搬迁后一个月内都把这条视频置顶。' },
        { en: 'Put up a printed notice with the new address at the old stall too.', zh: '旧摊位也要贴一张写着新地址的告示。' }
      ],
      stats: { videos: 21, firstPass: 0.89, reshoot: 0.4, revisions: 0.4, bestHook: 1, hookPick: [0.33, 0.5, 0.17] }
    },

    {
      id: 'price-up',
      goal: 'business',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'kiosk', 'caterer'],
      title: { en: 'Price adjustment, explained honestly', zh: '涨价说明' },
      pitch: { en: 'Say it before customers notice: what changes, what stays the same, and thank you.', zh: '在客人发现之前先说清楚：什么变了、什么不变，再说声谢谢。' },
      owner: 'required',
      length: 30,
      filmMin: 10,
      level: 2,
      when: { en: '1–2 weeks before the new prices start · weekday morning', zh: '新价格生效前 1–2 周 · 平日早上发' },
      preview: [
        { a: 'boss', bg: 'bg-warm', apron: '#2f5f8f', hook: true, en: 'A short note from the boss', zh: '老板<br>想跟大家说几句' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Same portion, same recipe', zh: '分量不变，做法不变' },
        { a: 'sign', bg: 'bg-wood', name: '谢谢支持', en: 'Thank you for 20 years', zh: '谢谢大家20年的支持' },
        { a: 'map', en: 'Clementi Ave 3 Blk 448', zh: '金文泰3道 448座' }
      ],
      hooks: [
        { en: 'A message from the boss of {name}', zh: '{name}老板想跟你说' },
        { en: "Our prices are changing. Here's why", zh: '我们要调价了，原因是这样' },
        { en: 'What stays the same at {name}', zh: '{name}不变的是什么' }
      ],
      shots: [
        { key: 'hook', sec: 4, film: { en: 'Owner at the counter, looking straight at the phone. Eye level, chest-up, calm face.', zh: '老板在柜台前，直视手机。与眼同高，胸口以上，表情平和。' }, sub: 'HOOK', line: { en: "Hi, I'm the boss of {name}. I want to tell you something first.", zh: '大家好，我是{name}的老板，有件事想先跟大家说。', sg: "Hi, I'm the boss of {name}. Got something I want to tell you first." } },
        { key: 'reason', sec: 5, film: { en: 'Same framing. Speak slowly; no need to show bills or numbers.', zh: '同样构图，慢慢说；不用拿账单或数字出来。' }, sub: { en: 'Ingredient and rent costs have gone up', zh: '食材和租金都涨了' }, line: { en: 'Ingredient and rent costs have gone up, so our prices will change a little.', zh: '食材和租金都涨了，所以我们的价格会调整一点。', sg: 'Ingredient and rent all go up already, so our price will change a bit.' } },
        { key: 'selling', sec: 4, optional: true, needs: 'selling', film: { en: 'Close-up of the step you refuse to cut corners on. Phone still, let the hands move.', zh: '拍你坚持不偷工的那一步。手机别动，让手动。' }, sub: { en: '{selling}', zh: '{selling}' }, line: null },
        { key: 'same', sec: 4, film: { en: 'Top-down shot of a full portion of {dish}, then lower the phone to the side.', zh: '俯拍满满一份{dish}，再把手机放低到侧面。' }, sub: { en: 'Same portion · same recipe', zh: '分量不变 · 做法不变' }, line: { en: 'The portion and the recipe stay exactly the same.', zh: '分量和做法，一样都不会变。', sg: "Portion and recipe all the same, don't worry." } },
        { key: 'regulars', sec: 4, optional: true, film: { en: 'Regulars at the tables, filmed from behind or the side (ask first). Or an old photo from opening day.', zh: '熟客坐着吃，从背后或侧面拍（先问过）。或者开店那天的老照片。' }, sub: { en: 'Thank you for supporting us', zh: '谢谢大家一直支持' }, line: null },
        { key: 'thanks', sec: 4, film: { en: 'Owner back on camera with a small nod or bow. Same framing as the first shot.', zh: '老板回到镜头前，点头或微微鞠躬。和第一个镜头一样的构图。' }, sub: { en: 'Thank you 🙏', zh: '谢谢大家 🙏' }, line: { en: 'Thank you for supporting us all these years.', zh: '谢谢大家这么多年的支持。', sg: 'Thank you ah, support us so many years.' } },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of the stall with the sign and the price board readable.', zh: '摊位全景，招牌和价目牌要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: null }
      ],
      cover: { en: 'A note from the boss', zh: '老板的心里话' },
      caption: { en: 'Our prices will change a little soon. Same {dish}, same portion, same recipe. Thank you for supporting {name} 🙏 📍 {addr}', zh: '我们的价格很快会调整一点。{dish}还是一样的分量、一样的做法。谢谢大家支持{name} 🙏 📍{addr}' },
      hashtags: ['#sgfood', '#supportlocal', '#hawkerculture', '#sgeats', '#新加坡美食'],
      editTips: [
        { en: 'No trending music — use soft background music or none, so it feels sincere.', zh: '不要用热门歌，放轻音乐或干脆不放，才显得真诚。' },
        { en: "Keep the owner's real voice and add auto-captions; check every word.", zh: '保留老板原声，加自动字幕，每个字都要核对。' }
      ],
      pitfalls: [
        { en: "Don't blame customers, suppliers or anyone else — just say costs went up.", zh: '不要怪客人、供应商或任何人，只说成本涨了就好。' },
        { en: "Don't quote cost figures you can't back up.", zh: '没有把握的成本数字不要讲。' },
        { en: 'Reply to comments politely, even the unhappy ones.', zh: '有不满的留言也要礼貌回复。' }
      ],
      stats: { videos: 16, firstPass: 0.91, reshoot: 0.3, revisions: 0.4, bestHook: 0, hookPick: [0.54, 0.34, 0.12] }
    },

    {
      id: 'hiring',
      goal: 'business',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk', 'pub', 'caterer'],
      title: { en: "We're hiring", zh: '招人' },
      pitch: { en: "Show the real team and the real job. Job seekers want to see who they'll work with.", zh: '拍真实的团队和工作内容。找工作的人想看清楚跟谁一起做。' },
      owner: 'optional',
      length: 30,
      filmMin: 10,
      level: 1,
      when: { en: 'Whenever you need staff · Sun evening, re-post every 2 weeks', zh: '缺人就发 · 周日晚上发，每两周重发一次' },
      preview: [
        { a: 'sign', bg: 'bg-green', name: 'Hiring!', hook: true, en: "We're hiring — kitchen & service", zh: '我们在招人<br>厨房 + 外场' },
        { a: 'boss', bg: 'bg-warm', apron: '#27ae60', en: 'Friendly team, family vibe', zh: '团队友善，像一家人' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Learn to cook our laksa', zh: '学做我们的叻沙' },
        { a: 'map', en: 'WhatsApp us to apply', zh: 'WhatsApp 我们应聘' }
      ],
      hooks: [
        { en: '{name} is hiring!', zh: '{name}在招人！' },
        { en: 'Looking for a job near {area}?', zh: '想在{area}附近找工作？' },
        { en: 'Come work with us', zh: '来跟我们一起做' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Team waving behind the counter. Phone at eye level, wide enough to fit everyone.', zh: '团队在柜台后挥手。手机与眼同高，大家都要入镜。' }, sub: 'HOOK', line: null },
        { key: 'boss', sec: 4, film: { en: 'Owner chest-up in front of the stall, speaking to the phone.', zh: '老板站在摊位前，胸口以上，对着手机说话。' }, sub: { en: 'Kitchen & service crew wanted', zh: '招厨房和外场员工' }, line: { en: "We're looking for kitchen and service crew.", zh: '我们在招厨房和外场的员工。', sg: 'We looking for kitchen and service crew.' } },
        { key: 'job', sec: 5, film: { en: 'The actual work: taking orders, prepping, cooking, washing up. Three short clips, phone still.', zh: '拍真实的工作：点单、备料、煮菜、洗碗。三个短镜头，手机别动。' }, sub: { en: 'The job: prep, cook, serve', zh: '工作内容：备料、煮菜、出餐' }, line: null },
        { key: 'hours', sec: 3, film: { en: 'Close-up of the opening-hours sign or the shift roster.', zh: '营业时间牌或排班表的特写。' }, sub: { en: 'Shifts within {hours}', zh: '班次在 {hours} 之间' }, line: null },
        { key: 'team', sec: 4, optional: true, film: { en: 'Staff laughing together or eating during a quiet moment (ask everyone first).', zh: '不忙时员工一起说笑或吃饭的画面（先问过每个人）。' }, sub: { en: 'A team that looks out for each other', zh: '大家互相照顾' }, line: null },
        { key: 'newbie', sec: 3, optional: true, film: { en: 'Owner showing a new staff member how to do one task. Side angle.', zh: '老板教新员工做一件事，侧面拍。' }, sub: { en: "No experience? We'll teach you", zh: '没经验？我们教' }, line: { en: "No experience is okay, we'll teach you.", zh: '没经验没关系，我们教你。', sg: 'No experience also can, we teach you one.' } },
        { key: 'cta', sec: 4, film: { en: 'Owner holding the phone with WhatsApp open, in front of the stall.', zh: '老板在摊位前，拿着打开 WhatsApp 的手机。' }, sub: { en: 'WhatsApp us for pay & hours · {addr}', zh: '薪资和时间请 WhatsApp · {addr}' }, line: { en: 'WhatsApp us for pay and hours!', zh: '薪资和时间，WhatsApp 我们问！', sg: 'Pay and hours, WhatsApp us ask ok!' } }
      ],
      cover: { en: "We're hiring · {area}", zh: '{area}招人' },
      caption: { en: "{name} is hiring kitchen and service crew in {area}. No experience needed — we'll teach you. WhatsApp us for pay and hours. 📍 {addr}", zh: '{name}在{area}招厨房和外场员工，没经验也可以，我们教。薪资和时间请 WhatsApp 询问。📍{addr}' },
      hashtags: ['#sgjobs', '#sghiring', '#fnbjobs', '#sgfood', '#新加坡招聘'],
      editTips: [
        { en: 'Put "WhatsApp us" on screen from the halfway point, not only at the end.', zh: '从一半开始就把「WhatsApp 我们」放在画面上，别只放结尾。' },
        { en: 'Use upbeat music and quick cuts so the job looks lively, not tiring.', zh: '用轻快音乐、快节奏剪辑，让工作看起来有活力，而不是累。' }
      ],
      pitfalls: [
        { en: "Don't put salary numbers in the video; discuss pay on WhatsApp.", zh: '视频里不写薪水数字，薪资在 WhatsApp 上谈。' },
        { en: 'Ask every staff member before showing their face.', zh: '拍到员工的脸之前，先问过每一个人。' },
        { en: 'Keep it fair: no age, race or gender requirements in the ad.', zh: '遵守公平雇佣：广告里不写年龄、种族、性别要求。' }
      ],
      stats: { videos: 29, firstPass: 0.82, reshoot: 0.8, revisions: 0.6, bestHook: 1, hookPick: [0.3, 0.53, 0.17] }
    },

    {
      id: 'heritage',
      goal: 'proof',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'caterer'],
      title: { en: 'Second generation takes over', zh: '老店传承 / 第二代接班' },
      pitch: { en: 'Old photos, parent and child at the stall. The story regulars love to share.', zh: '老照片、两代人同在摊位上，熟客最爱转发的故事。' },
      owner: 'required',
      length: 40,
      filmMin: 18,
      level: 3,
      when: { en: "Once or twice a year · shop anniversary, Father's or Mother's Day, National Day", zh: '一年一两次 · 店庆、父亲节或母亲节、国庆日' },
      preview: [
        { a: 'boss', bg: 'bg-wood', apron: '#7f5539', hook: true, en: 'My dad started this stall in 1985', zh: '这个摊<br>是爸爸1985年开的' },
        { a: 'boss', bg: 'bg-warm', apron: '#2f5f8f', en: 'Now I cook his recipe', zh: '现在换我煮他的配方' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: 'Prawn mee · same broth', zh: '虾面 · 同一锅汤' },
        { a: 'sign', bg: 'bg-red', name: '阿明虾面', en: 'Since 1985', zh: '始于1985' }
      ],
      hooks: [
        { en: '{years} years, two generations', zh: '{years}年，两代人' },
        { en: 'My dad taught me this {dish}', zh: '这碗{dish}是爸爸教的' },
        { en: 'Why I took over the family stall', zh: '我为什么接手家里的摊' }
      ],
      shots: [
        { key: 'hook', sec: 4, film: { en: "Hold an old photo of the stall in front of the phone, then lower it to reveal today's stall. Phone fixed.", zh: '把摊位的老照片举在手机前，再慢慢放下，露出今天的摊位。手机固定。' }, sub: 'HOOK', line: null },
        { key: 'parent', sec: 5, needs: 'years', film: { en: 'Parent chest-up at the stall, eye level. Let them speak in their own words and language.', zh: '父母辈在摊位前，胸口以上，与眼同高。让他们用自己的话、自己的语言说。' }, sub: { en: 'Started {years} years ago', zh: '{years}年前开的摊' }, line: { en: 'I started this stall {years} years ago.', zh: '这个摊是我{years}年前开的。', sg: 'This stall I start {years} years ago already.' } },
        { key: 'child', sec: 5, film: { en: 'Second generation at the same spot, same framing as the parent.', zh: '第二代站在同一个位置，构图和父母辈一样。' }, sub: { en: 'Now the second generation', zh: '现在第二代接手' }, line: { en: 'Now I cook it the way my parents taught me.', zh: '现在我照爸妈教的方法煮。', sg: 'Now I cook the way my parents teach me.' } },
        { key: 'together', sec: 4, film: { en: 'Parent and child cooking side by side, filmed from the front at counter height. Let them chat naturally.', zh: '两代人并肩煮，从正面、柜台高度拍。让他们自然聊天。' }, sub: { en: 'Same recipe, two pairs of hands', zh: '同一个配方，两双手' }, line: null },
        { key: 'photos', sec: 4, optional: true, film: { en: 'Old photos, the old menu and the first pot laid on the counter. Slow pan across.', zh: '老照片、旧菜单、第一口锅摆在台上，慢慢扫过。' }, sub: { en: 'Since day one', zh: '从第一天开始' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish}: ladle the broth or lift the noodles, steam showing.', zh: '{dish}特写：舀汤或夹起面，拍到热气。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: null },
        { key: 'cta', sec: 4, film: { en: 'Parent and child waving together in front of the stall sign.', zh: '两代人一起在招牌前挥手。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Come try it at {addr}!', zh: '来{addr}吃吃看！', sg: 'Come {addr} try ok!' } }
      ],
      cover: { en: 'Two generations of {dish}', zh: '两代人的{dish}' },
      caption: { en: 'Started by my parents, now cooked by me. Same {dish}, same recipe at {name} ❤️ 📍 {addr}', zh: '爸妈开的摊，现在换我来煮。{name}的{dish}，还是同一个配方 ❤️ 📍{addr}' },
      hashtags: ['#sgfood', '#hawkerculture', '#hawkerheritage', '#supportlocal', '#老字号'],
      editTips: [
        { en: "Put the old photo and today's shot side by side for 2 seconds (picture-in-picture).", zh: '剪辑时用「画中画」把老照片和今天的画面并排放 2 秒。' },
        { en: 'Use soft music and keep both voices clear; subtitle dialect lines in English and Chinese.', zh: '用轻音乐，两个人的声音都要清楚；方言台词要加中英字幕。' }
      ],
      pitfalls: [
        { en: "Let the parent speak Hokkien, Teochew or Cantonese if that's natural — we add subtitles.", zh: '父母辈习惯讲福建话、潮州话或广东话就用方言讲，我们加字幕。' },
        { en: 'Ask family members before using old photos of them.', zh: '用家人的老照片前，先问过他们。' }
      ],
      stats: { videos: 19, firstPass: 0.93, reshoot: 0.2, revisions: 0.3, bestHook: 1, hookPick: [0.28, 0.55, 0.17] }
    },

    {
      id: 'media-feature',
      goal: 'proof',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'pub', 'caterer'],
      title: { en: 'As featured in the news', zh: '上了媒体 / 必比登推荐' },
      pitch: { en: 'Turn the clipping on your wall into trust: show it, then show the dish.', zh: '把墙上的剪报变成信任：先拍报道，再拍菜。' },
      owner: 'optional',
      length: 20,
      filmMin: 8,
      level: 1,
      when: { en: 'Within a week of the feature, then once a quarter as a reminder', zh: '报道出来一周内发，之后每季度再提一次' },
      preview: [
        { a: 'sign', bg: 'bg-wood', name: '报纸推荐', hook: true, en: 'As featured in the news', zh: '上过报纸的<br>鸡饭' },
        { a: 'hook', food: 'food-rice', bg: 'bg-warm', en: 'The chicken rice they wrote about', zh: '报道里写的那盘鸡饭' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Steamed chicken rice · S$5', zh: '白鸡饭 · S$5' },
        { a: 'map', en: 'Hougang Ave 8 Blk 682', zh: '后港8道 682座' }
      ],
      hooks: [
        { en: 'As featured in the news', zh: '上过报纸的{dish}' },
        { en: 'The {dish} the papers wrote about', zh: '报纸写过的那份{dish}' },
        { en: 'Worth the hype? Judge for yourself', zh: '值不值得排？你自己评' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Slow push in on the newspaper clipping or certificate on your wall. Phone 30 cm away, no glare.', zh: '慢慢推近墙上的剪报或证书。手机离 30 厘米，避开反光。' }, sub: 'HOOK', line: null },
        { key: 'clip', sec: 3, film: { en: 'Close-up of the headline or logo on the clipping. Hold still for 2 seconds so people can read it.', zh: '剪报标题或标志的特写，停 2 秒让人看清楚。' }, sub: { en: 'Featured in the news', zh: '上过媒体报道' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish} being plated, then a top-down shot of the finished dish.', zh: '{dish}装盘的特写，再俯拍做好的一份。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: 'This is the {dish} they wrote about.', zh: '这就是报道里写的{dish}。', sg: 'This one lah, the {dish} they write about.' } },
        { key: 'selling', sec: 3, optional: true, needs: 'selling', film: { en: 'Close-up of the step that makes your dish different. Phone still.', zh: '拍让你家菜与众不同的那一步。手机别动。' }, sub: { en: '{selling}', zh: '{selling}' }, line: { en: '{selling}', zh: '{selling}', sg: '{selling}, confirm one.' } },
        { key: 'queue', sec: 3, optional: true, film: { en: 'The queue or full tables, filmed from the side (no close-ups of faces).', zh: '排队或坐满的桌子，从侧面拍（不拍脸部特写）。' }, sub: { en: 'Same taste since the feature', zh: '上报后还是一样的味道' }, line: null },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of the stall with both the clipping and the sign visible.', zh: '摊位全景，剪报和招牌都要拍到。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Come and judge for yourself at {addr}.', zh: '来{addr}，你自己评。', sg: 'Come {addr} try, you judge yourself.' } }
      ],
      cover: { en: 'As featured in the news', zh: '上过报纸的{dish}' },
      caption: { en: 'Yes, we were in the news! Same {dish} at {price}, still made the same way. 📍 {addr}', zh: '对，我们上过报纸！{dish}还是{price}，还是一样的做法。📍{addr}' },
      hashtags: ['#sgfood', '#hawkerfood', '#asfeaturedin', '#sgeats', '#新加坡美食'],
      editTips: [
        { en: 'Zoom into the headline with a keyframe zoom so the clipping is readable on a phone.', zh: '剪辑时用「关键帧」放大标题，让手机上也看得清剪报。' },
        { en: 'Type the media name as on-screen text — small clippings are hard to read.', zh: '把媒体名称打成字幕，剪报太小看不清。' }
      ],
      pitfalls: [
        { en: 'Only mention awards you actually received, and use the exact name and year.', zh: '只提你真正拿过的奖，名称和年份要写准确。' },
        { en: "Film your own framed clipping; don't repost the publisher's photos or videos.", zh: '拍你自己挂着的剪报就好，别直接转载媒体的照片或视频。' },
        { en: "Cover or blur other shops' names if they appear in the clipping.", zh: '剪报里出现别家店名，要遮住或打码。' }
      ],
      stats: { videos: 26, firstPass: 0.87, reshoot: 0.5, revisions: 0.5, bestHook: 0, hookPick: [0.5, 0.32, 0.18] }
    },

    {
      id: 'customer-voice',
      goal: 'proof',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk', 'pub', 'caterer'],
      title: { en: 'Real customer reactions', zh: '客人真实反应' },
      pitch: { en: 'First bites and one-line reviews from real regulars. Always ask before you film.', zh: '真实熟客的第一口和一句评价。拍之前一定要先问。' },
      owner: 'optional',
      length: 30,
      filmMin: 15,
      level: 2,
      when: { en: 'Once a month · film on a busy weekend, post the next weekday evening', zh: '每月一条 · 周末人多时拍，下一个平日晚上发' },
      preview: [
        { a: 'hook', food: 'food-noodle', bg: 'bg-warm', hook: true, en: 'We asked our regulars for an honest review', zh: '问熟客：<br>老实说好吃吗？' },
        { a: 'dish', food: 'food-noodle', bg: 'bg-wood', en: '"Best bak chor mee in Toa Payoh"', zh: '「大巴窑最好吃的肉脞面」' },
        { a: 'boss', bg: 'bg-warm', apron: '#c0392b', en: '"Been coming here 10 years"', zh: '「来了10年了」' },
        { a: 'map', en: 'Toa Payoh Lor 1 Blk 127', zh: '大巴窑1巷 127座' }
      ],
      hooks: [
        { en: 'Honest reviews from our regulars', zh: '熟客的真心评价' },
        { en: 'Their face after the first bite 😮', zh: '吃第一口的表情 😮' },
        { en: 'Is {dish} worth the queue?', zh: '{dish}值得排队吗？' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'A customer who has agreed takes the first bite of {dish}. Phone at table height, side angle, 50 cm away.', zh: '已经同意的客人吃第一口{dish}。手机放桌面高度，侧面，离 50 厘米。' }, sub: 'HOOK', line: null },
        { key: 'ask', sec: 3, film: { en: 'Owner or staff behind the phone asks one question. The customer answers the person, not the lens.', zh: '老板或员工在手机后面问一个问题，客人对着人回答，不用看镜头。' }, sub: { en: 'So… how is it?', zh: '所以…好吃吗？' }, line: { en: 'Be honest — how is it?', zh: '老实说，好吃吗？', sg: 'Honestly ah, how? Nice or not?' } },
        { key: 'review1', sec: 4, film: { en: 'Chest-up shot of the customer giving one line in their own words. Phone at their eye level.', zh: '客人胸口以上，用自己的话说一句评价。手机与客人眼睛同高。' }, sub: { en: 'Real regular, real words', zh: '真熟客，真心话' }, line: null },
        { key: 'review2', sec: 4, optional: true, film: { en: 'A second customer at another table, same question. Mix ages if you can.', zh: '另一桌的客人，问同一个问题。尽量拍不同年龄的人。' }, sub: { en: 'Another regular, same answer', zh: '另一位熟客，一样的答案' }, line: null },
        { key: 'dish1', sec: 4, film: { en: 'Close-up of {dish} being served to the table. Phone low, push in slightly.', zh: '{dish}端上桌的特写。手机放低，稍微推近。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: null },
        { key: 'owner', sec: 3, optional: true, film: { en: 'Owner reacting behind the counter — a smile or a thumbs up. Eye level.', zh: '老板在柜台后的反应，笑一下或竖大拇指。与眼同高。' }, sub: { en: 'Thank you for coming back', zh: '谢谢你们一直回来' }, line: { en: 'Thank you for always coming back!', zh: '谢谢大家一直回来吃！', sg: 'Thank you ah, always come back support!' } },
        { key: 'cta', sec: 4, film: { en: 'Wide shot of the busy stall with the sign readable.', zh: '热闹的摊位全景，招牌要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: { en: 'Come try and tell us what you think!', zh: '来吃吃看，告诉我们你觉得怎样！', sg: 'Come try, then tell us how ok!' } }
      ],
      cover: { en: 'Honest reviews from regulars', zh: '熟客的真心评价' },
      caption: { en: 'We asked our regulars for an honest review of our {dish} 😄 What would you say? 📍 {addr}', zh: '我们请熟客老实评价{dish} 😄 你会怎么说？📍{addr}' },
      hashtags: ['#sgfood', '#realreview', '#hawkerfood', '#sgeats', '#新加坡美食'],
      editTips: [
        { en: 'Open on the best reaction, even if you filmed it last — reorder the clips when editing.', zh: '把最好的反应放在最前面，就算是最后拍的，剪辑时也调到开头。' },
        { en: "Subtitle every review exactly as said; don't change their words.", zh: '每句评价按原话上字幕，不要改客人的话。' }
      ],
      pitfalls: [
        { en: 'Get consent before filming anyone and again before posting (PDPA) — a WhatsApp "OK" is a good record.', zh: '拍任何人之前都要先征得同意，发之前再确认一次（个人资料保护法 PDPA），对方 WhatsApp 回个「OK」最好留底。' },
        { en: "Don't script or pay for reviews — viewers can tell, and it's misleading.", zh: '不要给客人写台词或付钱买好评，观众看得出来，也算误导。' },
        { en: "Don't film children without a parent's consent.", zh: '没有家长同意，不要拍小孩。' }
      ],
      stats: { videos: 44, firstPass: 0.9, reshoot: 0.4, revisions: 0.4, bestHook: 1, hookPick: [0.17, 0.55, 0.28] }
    },

    {
      id: 'delivery',
      goal: 'channel',
      formats: ['kiosk', 'restaurant', 'stall', 'cafe', 'fastfood', 'caterer'],
      title: { en: 'Order us on GrabFood / foodpanda', zh: '引导去 GrabFood / foodpanda 下单' },
      pitch: { en: 'Show it arrives hot and well packed, then tell people exactly what to search.', zh: '让客人看到包装稳、送到还是热的，再告诉他们搜什么。' },
      owner: 'optional',
      length: 20,
      filmMin: 10,
      level: 1,
      when: { en: 'Every 2 weeks · weekdays at 5pm; rainy days work even better', zh: '两周一条 · 平日下午 5 点发，下雨天效果更好' },
      preview: [
        { a: 'hook', food: 'food-rice', bg: 'bg-green', hook: true, en: 'Still hot when it reaches you', zh: '送到你家<br>还是热的' },
        { a: 'dish', food: 'food-rice', bg: 'bg-wood', en: 'Nasi lemak box · S$7.90', zh: '椰浆饭便当 · S$7.90' },
        { a: 'sign', bg: 'bg-green', name: 'Kak Yah', en: 'Search "Kak Yah" in the app', zh: '在外卖平台搜 Kak Yah' },
        { a: 'map', en: 'Delivering around Tampines', zh: '淡滨尼一带送餐' }
      ],
      hooks: [
        { en: 'Lazy to go out? We come to you', zh: '懒得出门？我们送上门' },
        { en: 'How we pack your {dish}', zh: '你的{dish}是这样打包的' },
        { en: 'Search {name} on GrabFood', zh: '在 GrabFood 搜{name}' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'Close-up of {dish} going into the box, steam rising. Phone above, 30 cm away.', zh: '{dish}装进餐盒的特写，冒着热气。手机在上方 30 厘米。' }, sub: 'HOOK', line: null },
        { key: 'pack', sec: 4, film: { en: 'Hands sealing the box, adding sauce cups and cutlery, tying the bag. Phone fixed on the counter.', zh: '手封盒、放酱料杯和餐具、绑好袋子。手机固定在台面上。' }, sub: { en: 'Sealed tight, no spills', zh: '封得紧，不洒漏' }, line: { en: 'We seal every box so nothing spills.', zh: '每一盒我们都封好，不会洒。', sg: "Every box we seal properly, won't spill one." } },
        { key: 'handoff', sec: 3, optional: true, film: { en: "Bag handed to the rider at the counter (don't show the rider's face without asking).", zh: '把袋子交给骑手（没问过别拍骑手的脸）。' }, sub: { en: 'Out the door in minutes', zh: '几分钟就出门' }, line: null },
        { key: 'unbox', sec: 4, film: { en: 'At a table: open the box and lift the food with a spoon so the steam shows. Side angle.', zh: '在桌上打开餐盒，用勺子把菜盛起来，拍到热气。侧面角度。' }, sub: { en: 'Still hot when it arrives', zh: '送到还是热的' }, line: null },
        { key: 'dish1', sec: 3, film: { en: 'Top-down shot of the open box, everything neatly in place.', zh: '俯拍打开的餐盒，每样都摆得整齐。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: { en: '{dish}, {price}, delivered to you.', zh: '{dish}，{price}，送到家。', sg: '{dish} {price}, send to your house.' } },
        { key: 'cta', sec: 3, film: { en: 'Phone screen showing your shop page in the delivery app, or a card with your shop name. Hold still 2 seconds.', zh: '拍手机上外卖平台的店铺页面，或写着店名的卡片。停 2 秒。' }, sub: { en: 'Search "{name}" on GrabFood / foodpanda', zh: '在 GrabFood / foodpanda 搜「{name}」' }, line: { en: 'Search {name} on GrabFood or foodpanda!', zh: '在 GrabFood 或 foodpanda 搜{name}！', sg: 'GrabFood or foodpanda, search {name} can already!' } }
      ],
      cover: { en: 'Hot to your door · {dish}', zh: '{dish}热腾腾送上门' },
      caption: { en: '{dish} {price}, packed tight and still hot when it reaches you. Search "{name}" on GrabFood or foodpanda 🛵', zh: '{dish} {price}，包装稳，送到还是热的。在 GrabFood 或 foodpanda 搜「{name}」🛵' },
      hashtags: ['#sgfood', '#grabfoodsg', '#foodpandasg', '#sgdelivery', '#新加坡外卖'],
      editTips: [
        { en: "Show your shop page in the app for the last 3 seconds — that's the call to action.", zh: '最后 3 秒拍外卖平台上的店铺页面，这就是引导下单。' },
        { en: 'Speed packing up to 1.5×, but keep the steam shot at normal speed.', zh: '剪辑时把打包加速到 1.5 倍，冒热气的镜头保持原速。' }
      ],
      pitfalls: [
        { en: "Don't say you're an official partner or use the apps' logos as if they sponsor you.", zh: '别说自己是平台官方合作伙伴，也别把平台标志用得像赞助一样。' },
        { en: 'Make sure the price in the video matches the app price (app prices are often higher).', zh: '视频里的价格要和平台上的一致（平台价常常比店里贵）。' }
      ],
      stats: { videos: 58, firstPass: 0.83, reshoot: 0.7, revisions: 0.6, bestHook: 2, hookPick: [0.19, 0.31, 0.5] }
    },

    {
      id: 'new-launch',
      goal: 'channel',
      formats: ['stall', 'coffeeshop', 'restaurant', 'cafe', 'fastfood', 'kiosk', 'pub', 'caterer'],
      title: { en: 'New dish launch / 1-for-1', zh: '新品上市 / 买一送一' },
      pitch: { en: 'A new dish, a limited-time offer and a clear end date give people a reason to come this week.', zh: '新菜 + 限时优惠 + 明确截止日，让人这周就想来。' },
      owner: 'optional',
      length: 20,
      filmMin: 8,
      level: 1,
      when: { en: 'Launch week · post 2 days before, then again on launch day', zh: '新品上市那周 · 提前 2 天发，上市当天再发' },
      preview: [
        { a: 'hook', food: 'food-kaya', bg: 'bg-warm', hook: true, en: 'NEW kaya croissant — 1-for-1 till Sunday', zh: '新品咖椰可颂<br>周日前买一送一' },
        { a: 'dish', food: 'food-kaya', bg: 'bg-wood', en: 'Kaya butter croissant · S$4.20', zh: '咖椰牛油可颂 · S$4.20' },
        { a: 'sign', bg: 'bg-red', name: '新品上市', en: 'Only till Sunday', zh: '只到周日' },
        { a: 'map', en: 'Tiong Bahru Rd #01-15', zh: '中峇鲁路 #01-15' }
      ],
      hooks: [
        { en: 'NEW: {dish} is here!', zh: '新品{dish}来了！' },
        { en: '{promo} — this week only', zh: '{promo}，只限本周' },
        { en: 'Try our new {dish} before {date}', zh: '{date}前来试新品{dish}' }
      ],
      shots: [
        { key: 'hook', sec: 3, film: { en: 'The reveal: lift a cover, cloth or box lid off {dish}. Phone fixed at table height, 40 cm away.', zh: '揭晓：掀开盖子、布或盒盖，露出{dish}。手机固定在桌面高度，离 40 厘米。' }, sub: 'HOOK', line: null },
        { key: 'make', sec: 4, film: { en: 'Hands making {dish} — just the key step. Phone close and still.', zh: '拍手做{dish}，只拍关键那一步。手机靠近，别动。' }, sub: { en: 'Brand new on our menu', zh: '菜单新成员' }, line: { en: 'Our new dish: {dish}!', zh: '我们的新菜：{dish}！', sg: 'New one ah: {dish}!' } },
        { key: 'dish1', sec: 4, film: { en: 'Cut, break or pull {dish} apart so the inside shows. Side angle, 20 cm away.', zh: '把{dish}切开、掰开或拉开，拍到里面。侧面，离 20 厘米。' }, sub: { en: '{dish} · {price}', zh: '{dish} · {price}' }, line: null },
        { key: 'selling', sec: 3, optional: true, needs: 'selling', film: { en: 'Close-up of the special ingredient, held up to the phone.', zh: '把特别的食材拿到镜头前拍特写。' }, sub: { en: '{selling}', zh: '{selling}' }, line: { en: '{selling}', zh: '{selling}', sg: '{selling}, confirm shiok.' } },
        { key: 'promo', sec: 3, needs: 'promo', film: { en: 'The offer written big on a card or the menu board, held next to {dish}.', zh: '把优惠用大字写在卡片或菜单牌上，放在{dish}旁边。' }, sub: { en: '{promo}', zh: '{promo}' }, line: { en: '{promo} — come quick!', zh: '{promo}，快来！', sg: '{promo}, come fast fast!' } },
        { key: 'date', sec: 3, optional: true, needs: 'date', film: { en: 'A calendar or card showing the last day of the offer.', zh: '拍写着优惠最后一天的日历或卡片。' }, sub: { en: 'Until {date} only', zh: '只到{date}' }, line: null },
        { key: 'bite', sec: 3, film: { en: 'First bite (you or a staff member), side angle. React naturally.', zh: '吃第一口（你或员工），侧面拍，自然反应。' }, sub: { en: 'Worth trying 😋', zh: '值得一试 😋' }, line: null },
        { key: 'cta', sec: 3, film: { en: 'Wide shot of the stall or shop front with the sign readable.', zh: '摊位或店面全景，招牌要看得清。' }, sub: { en: '{addr} · {hours}', zh: '{addr} · {hours}' }, line: null }
      ],
      cover: { en: 'NEW · {dish}', zh: '新品 · {dish}' },
      caption: { en: 'New at {name}: {dish}, {price}. Limited-time offer — come try it this week! 📍 {addr}', zh: '{name}新品：{dish}，{price}。限时优惠，这周就来试！📍{addr}' },
      hashtags: ['#sgfood', '#newmenu', '#1for1sg', '#sgeats', '#新品'],
      editTips: [
        { en: 'Slow the reveal to 0.5×, then snap back to normal speed on the next shot.', zh: '剪辑时把揭晓那一下放慢到 0.5 倍，下一个镜头再回到原速。' },
        { en: 'Keep the offer and end date on screen for the last 3 seconds.', zh: '最后 3 秒把优惠和截止日期一直挂在画面上。' }
      ],
      pitfalls: [
        { en: 'Write the offer terms clearly (dine-in only? one per customer?).', zh: '优惠条件写清楚（只限堂食？每人限一份？）。' },
        { en: 'Make sure every staff member knows the offer before the video goes up.', zh: '视频发出前，确保每个员工都知道这个优惠。' }
      ],
      stats: { videos: 67, firstPass: 0.86, reshoot: 0.6, revisions: 0.5, bestHook: 1, hookPick: [0.31, 0.5, 0.19] }
    }
  ]
};

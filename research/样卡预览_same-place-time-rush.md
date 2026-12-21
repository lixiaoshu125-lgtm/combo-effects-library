# 样卡：同一空间时间加速一镜到底（卡号 `same-place-time-rush`）

Same-place time rush (one take) · 作用：表现规模 / 氛围、卡节奏 / 冲击、情绪转折 · 主角：场景空间、人 · 出处：AI 动画短片 · 高阶 · 示意 9.5 秒（原片这段约 8.5 秒：13–21.5 秒） · 也叫：全城加速、时间飞逝一镜到底、世界快进只有主角正常、Time rush oner、World on fast-forward

**一句话**：触发之后整条街快进，只有主角保持正常速度；快进一档比一档猛，镜头始终在同一条街上。

**为什么好看**：「时间飞逝」平常用延时摄影 + 剪辑来讲，观众是旁观的；这里主角站在快进的世界中间，观众跟着他一起被时间推着走。加速分几档往上加，每一档换一种更大的东西在变（人车 → 电车 → 楼 → 日月），不用字幕也看得出「越来越快」。

**什么时候用**：讲「快 / 省时间」的产品（比如 AI 帮你一秒做完）；品牌片讲几年、几十年的变迁（同一条街、同一家店）；情绪转折前把节奏推到最高、下一段马上反转。拿来做产品片时，让产品（或用产品的人）当那个「正常速度」的东西，世界越快它越清楚。

**什么时候别用**：要让观众看清产品细节的段落；总时长不到 5 秒，放不下几档加速；实拍质感的高端广告里，「人被拉成彩线」这种动画夸张会显得怪，实拍版改用慢门拖影和移动延时。

## 时间轴（每段指向的零件）

- **0–1.5 秒**：触发：主角喊一声（或按下按钮），所有声音一下抽空；一片飘落的叶子顿住半拍；路口倒计时跳着往下数，间隔越跳越大，归零、绿灯亮。  
  零件：运镜库·推到特写（`seedcam-cam38-pushtocloseup`）；声音库·向下滤波扫频（吸走感）（`own-eee06cc7`）；声音库·哔声：Beep Short（`ov-fr-a31f74c6`）；包装·倒计时数字（间隔越跳越大）
- **1.5–3.5 秒**：×10：镜头往后一弹拉开，主角站在路中间愣住；两侧行人和车从街道深处冲过来，被拉成彩色线条和色带。  
  零件：运镜库·超级拉远（`cm-hf-super-dolly-out`）；运镜库·慢门拖影（`cm-shutter-drag`）；转场特效库·变速（速度坡）（`fx-speed-ramp`）；声音库·城市街道：City Street Ambience Daytime w/ Ambulance Siren Doppler（`ov-fr-3dbdf417`）
- **3.5–5.5 秒**：×100：主角迎着镜头跑起来，镜头倒退跟着；两侧楼面往后掠，高架电车越挤越紧，一节接一节连成长龙。  
  零件：运镜库·稳定器倒拍迎面（`seedcam-cam10-steadicamlead`）；运镜库·移动延时（`cm-hyperlapse`）；转场特效库·变速（速度坡）（`fx-speed-ramp`）
- **5.5–6.9 秒**：×1000：镜头仰起来看楼，楼一节节往上长，有的变旧、倒下（往画面两边倒，别压主角），原位再冒出新楼。原片只看得出楼在变高，倒塌和新楼没出来，见翻车点。  
  零件：运镜库·仰摇显高（`seedcam-obj11-tiltuptall`）；运镜库·运动延时（`cm-motion-timelapse`）
- **6.9–8.4 秒**：镜头继续仰到天空：白天、黄昏、夜晚越换越快，日月越转越快，轨迹连成金银两道光环。原片只出了一道淡黄的环，金银两道是提示词里的写法，见翻车点。  
  零件：运镜库·仰拍转圈（`cm-low-angle-spin`）；运镜库·运动延时（`cm-motion-timelapse`）；包装·日月轨迹光环
- **8.4–9.5 秒**：镜头落回主角，看他在快进世界里的反应。下一段从这里接，可以用物体牵引把镜头交出去。  
  零件：运镜库·物体牵引（`cm-object-tether`）

## 让它成立的关键

- 时间只在同一个空间里流逝：镜头可以飞、可以仰望，但街还是那条街，不换场景、不用时间蒙太奇；变化全交给「东西被速度拉成线」和「楼、天的生灭」。
- 触发点先顿一下再爆：声音全部抽空、一样东西（飘落的叶子）停半拍、倒计时跳着往下数，开头一秒一跳，后面一下跳几十，加速感是数出来的。
- 加速分档往上加，每档换一种更大的东西在变：十倍时人车成线，百倍时电车连成长龙、店门狂开合，千倍时楼长出又倒下，最后天上日月成环。
- 要有一个保持正常速度的东西当参照：主角、产品，或者一只始终慢慢爬的蜗牛。世界越快，它越清楚。
- 颜色跟着速度变：越快越密、越刺眼；后面要反转时再一口气收回清澈。

## 出片实例

- **出处**：《请慢一点》（博主公开了提示词的 45 秒二维手绘 AI 短片），可灵 4.5 文生视频，原片第 13–21.5 秒（提示词里写的是第 15–24 秒）。**博主出片验证过，自家没试过**
- **做法**：一段提示词一次出完：整条 45 秒写在一段文生视频提示词里，没出分镜、没用参考图，不是分段拼的。
- **提示词大意**：按「触发 → 三档加速 → 天空」分层写，每档只点一种被拉快的东西；全片总设定规定时间流逝只在同一个空间、不许切镜，颜色随速度越来越浓。
- **成片里看到**：倒计时做出来了，但数字看不清。行人、车、电车被拉成彩色色带，很清楚。日月光环只出了一道淡黄的，楼倒塌看不出。

## 怎么用 AI 做出来

**做法**：建议拆段、用尾帧接首帧接力（自家没试过）。原片这段是一段提示词一次出完的，见「出片实例」。（3 段，每段 3–4 秒）

1. 先出一张同一条街「正常速度」的静图当首帧：主角站在路口中间，两侧有行人、车、便利店、远处高架和楼，天空留大一点（后面要看日月）。
2. 段 1（触发 + 十倍速）：首帧图生视频，写「声音抽空后世界开始快进，镜头往后弹开，主角不动，两侧行人和车被拉成彩色线条」。
3. 段 2（百倍、千倍）：用段 1 尾帧当首帧，写「主角跟着跑，镜头侧面跟拍再仰起看楼，楼像竹笋一样长高又倒下」。
4. 段 3（日月成环）：用段 2 尾帧当首帧，写「天空白天、黄昏、夜晚越来越快地轮换，日月轨迹连成光环」，最后落回主角的脸。
5. 后期：触发点那一下把声音全部抽空 0.5 秒；倒计时数字可以后期叠，不靠模型写对数字。

**提示词 · 一次出完（自家改写版）**（没在视频模型上试过）

> 一个连续镜头，不切镜、不用蒙太奇，所有变化都发生在同一条街上；只有【主角】保持正常速度。
· 触发：【主角】喊完，环境声瞬间消失，空中一片落叶停住一下；路口倒计时开始跳着往下数，越跳越快，归零变绿灯。
· 第一档：镜头向后弹开；两侧的行人和汽车从街道深处冲来，被拉成彩色的线条和色带。
· 第二档：【主角】跑起来，镜头侧面跟着；高架上的电车一节接一节连成一条不断头的长龙，店门飞快开合。
· 第三档：镜头仰起，楼一栋栋从地面冒出来、变旧、倒下，再冒出新的。
· 天空：白天和黑夜越换越快，太阳和月亮的轨迹连成两道发光的圆环（金色、银色）。
· 色彩：越快越浓、越刺眼。

> One continuous shot, no cuts, no montage; every change happens on the same street; only [hero] moves at normal speed.
- Trigger: as [hero] finishes shouting, ambient sound vanishes, a leaf hangs in the air for a beat; the crossing countdown starts jumping down, faster and faster, hits zero, light turns green.
- Gear 1: the camera snaps backward; pedestrians and cars rush in from deep down the street, stretched into colored lines and streaks.
- Gear 2: [hero] starts running, camera tracking from the side; the elevated train becomes one endless chain of cars, shop doors flick open and shut.
- Gear 3: the camera tilts up; buildings pop out of the ground, age, fall and new ones pop up.
- Sky: day and night alternate faster and faster, the paths of sun and moon join into two glowing rings, gold and silver.
- Color: the faster it gets, the denser and more glaring.

**提示词 · 分段 · 段 1 触发 + 十倍速**（没在视频模型上试过）

> 接首帧。路口中间站着一个人，他喊完的瞬间环境声消失，周围一切开始快进：镜头向后弹开拉远，他本人保持正常速度、愣在原地；两侧行人和汽车从街道深处冲过来，被拉成彩色的线条和色带；同一条街，不换场景，不切镜。

> From the first frame. A man stands in the middle of the crossing; the instant he finishes shouting the ambient sound drops out and everything around him goes into fast-forward: the camera snaps backward into a wide shot, he stays at normal speed, frozen in surprise, while pedestrians and cars rush in from deep down the street, stretched into colored lines and streaks; same street, no scene change, no cuts.

**提示词 · 分段 · 段 2 百倍、千倍**（没在视频模型上试过）

> 接上一段尾帧。他在同一条街上迎着镜头正常速度地跑，镜头倒退跟着；两侧楼面飞快往后掠，高架电车一节接一节首尾相连、飞快掠过；随后镜头向上仰起，路边的楼一节节快速长高，有的变旧、倒下，又长出新的；不换场景、不切镜。

> From the previous last frame. He runs toward the camera at normal speed along the same street, the camera backing away in front of him; facades on both sides streak past, elevated train cars join head to tail and rush by; then the camera tilts up and the roadside buildings shoot up segment by segment, some age and fall and new ones grow; same street, no cuts.

**提示词 · 分段 · 段 3 日月成环**（没在视频模型上试过）

> 接上一段尾帧。镜头从他肩后缓缓仰起看天空，天空白天、黄昏、夜晚越来越快地轮换，太阳和月亮的轨迹连成两道明亮的光环挂在城市上空；楼群保持在原位；最后镜头落回他仰头大笑的脸。

> From the previous last frame. The camera tilts up from behind his shoulder to the sky; day, dusk and night cycle faster and faster, the paths of the sun and moon join into two bright rings above the city; the buildings stay in place; finally the camera comes back down to his face, laughing up at the sky.

**翻车点**

- 一段长提示词里写满细节，模型只挑大意象做。《请慢一点》写了斑马线像钢琴键往后飞、人行道像自动扶梯、360 度环绕、金银两道光环，成片里都没出现：光环只有一道淡黄的，而且是月牙自己长成的圈，不是日月轨迹连成的。
- 「楼长出来又倒塌」在成片里只看得出楼在变高，倒塌和新楼替代看不出（原片约 19.5–20.5 秒）。想要这层，得单独一段写，或者后期做。
- 提示词里写的秒数，模型不严格照做：博主写的是 15–24 秒，成片这段在 13–21.5 秒（倒计时约 13–15 秒，加速约 15–21.5 秒），整体往前缩了。
- 号称一镜到底，成片里仍有几处像跳切：19.5 秒前后靠甩镜拉丝带过；20.3 秒前后白天直接跳成黄昏。日月换天这种变化，模型爱用整格换掉来交差。
- 倒计时数字模型写不准（成片在瞳孔倒影里一闪而过，数字看不清，喊叫还没完就跳完了）。要观众看清数字，后期叠字。
- 分段做的话：模型容易把「快进」做成普通延时（人和车只是走得快，不被拉成线），要写清「被拉成彩色线条」；还容易每段换一条街，要用尾帧接首帧锁住空间。

**不用视频模型的做法**：After Effects：街景分层，背景层时间重映射加速，再加像素运动模糊或 Echo 残影拉成线；楼用缩放关键帧从地面长出；日月用旋转加 Echo 残影画成光环；主角层保持原速。示意片是 2D 代码画的。

**示意动画**：代码示意（2D）：只看几档加速怎么往上叠、镜头怎么走，不是成片样子。源文件 demos/same-place-time-rush.html

**参考片**：实例就是《请慢一点》：原片和博主的提示词只存在本机（不公开转载），所以这里不放链接；出片情况见「出片实例」。

**相关**：hyperlapse-city、day-to-night-lights、time-freeze-walk、day-in-life-clock、speed-ramp-hit

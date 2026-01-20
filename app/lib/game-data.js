import { STAGE_DETAILS } from './stage-data';

export const MATERIALS = {

    wood: { id: 'wood', name: 'ふしぎな木材', desc: '森で拾える丈夫な木', rare: 1, sell: 10, source: 'ワールド1 ステージ1-10' },
    stone: { id: 'stone', name: 'ひかる石', desc: '洞窟にある光る石', rare: 1, sell: 15, source: 'ワールド1・2 ステージ3-20' },
    iron: { id: 'iron', name: '鉄のかけら', desc: '硬い金属のかけら', rare: 2, sell: 30, source: 'ワールド1・2 ステージ4-24' },
    gem: { id: 'gem', name: '魔力の宝石', desc: '強い力が宿る宝石', rare: 3, sell: 100, source: 'ボスステージ (5, 10, 15...)' },
    fire_core: { id: 'fire_core', name: '炎のコア', desc: '熱い力を秘めた核', rare: 2, sell: 50, source: 'ワールド2 溶岩・灼熱のステージ' },
    water_drop: { id: 'water_drop', name: '清らかな水滴', desc: '回復薬の材料になる', rare: 1, sell: 20, source: '水辺のステージ' },
    magic_crystal: { id: 'magic_crystal', name: '魔法の結晶', desc: '魔力を凝縮した結晶', rare: 2, sell: 60, source: '天空・遺跡のステージ' },
    hard_shell: { id: 'hard_shell', name: '硬い甲羅', desc: '身を守るのに最適', rare: 2, sell: 40, source: '水辺のステージ (7, 12, 14...)' },
    clover: { id: 'clover', name: '四つ葉のクローバー', desc: '幸運を呼ぶ草', rare: 3, sell: 80, source: '高台・森の深部 (10, 13...)' },
    life_herb: { id: 'life_herb', name: '命の薬草', desc: '生命力にあふれた草', rare: 2, sell: 40, source: 'はじまりの森・霧の谷' },
    star_sand: { id: 'star_sand', name: '星の砂', desc: '夜の海辺で見つかる砂', rare: 3, sell: 120, source: 'ワールド3 砂漠・天空 (21, 23)' },
    dragon_scale: { id: 'dragon_scale', name: '竜の鱗', desc: '伝説の竜の一部', rare: 3, sell: 200, source: 'ワールド3 竜의住む地 (25-30)' },
};

export const CHARMS = {
    atk_charm: { id: 'atk_charm', name: '力のお守り', genre: 'combat', desc: '攻撃力がアップする', sell: 100 },
    def_charm: { id: 'def_charm', name: '守りのお守り', genre: 'combat', desc: '受けるダメージが減る', sell: 100 },
    luck_charm: { id: 'luck_charm', name: '幸運のお守り', genre: 'growth', desc: 'ドロップ率がアップする', sell: 100 },
    regen_charm: { id: 'regen_charm', name: '癒しのお守り', genre: 'combat', desc: 'ターンごとにHPが回復する', sell: 100 },
    crit_charm: { id: 'crit_charm', name: '会心のお守り', genre: 'combat', desc: 'クリティカル率がアップする', sell: 100 },
    gold_charm: { id: 'gold_charm', name: '大富豪のお守り', genre: 'growth', desc: '獲得ゴールドがアップする', sell: 100 },
    exp_charm: { id: 'exp_charm', name: '幸せのお守り', genre: 'growth', desc: '獲得経験値がアップする', sell: 100 },
};

export const UPGRADE_CONFIG = {
    atk_charm: {
        1: { effect: { atk: 5 }, req: { gold: 0, mats: {} } },
        2: { effect: { atk: 12 }, req: { gold: 500, mats: { wood: 10, iron: 5 } } },
        3: { effect: { atk: 25 }, req: { gold: 1500, mats: { iron: 15, fire_core: 5 } } },
        4: { effect: { atk: 45 }, req: { gold: 4000, mats: { fire_core: 15, gem: 3 } } },
        5: { effect: { atk: 80 }, req: { gold: 10000, mats: { gem: 10, dragon_scale: 5 } } },
    },
    def_charm: {
        1: { effect: { def: 3 }, req: { gold: 0, mats: {} } },
        2: { effect: { def: 7 }, req: { gold: 500, mats: { stone: 10, hard_shell: 5 } } },
        3: { effect: { def: 15 }, req: { gold: 1500, mats: { hard_shell: 15, iron: 10 } } },
        4: { effect: { def: 30 }, req: { gold: 4000, mats: { iron: 20, gem: 3 } } },
        5: { effect: { def: 60 }, req: { gold: 10000, mats: { gem: 10, dragon_scale: 5 } } },
    },
    luck_charm: {
        1: { effect: { luck: 10 }, req: { gold: 0, mats: {} } },
        2: { effect: { luck: 25 }, req: { gold: 1000, mats: { clover: 5, star_sand: 5 } } },
        3: { effect: { luck: 50 }, req: { gold: 3000, mats: { star_sand: 15, gem: 5 } } },
    },
    regen_charm: {
        1: { effect: { regen: { min: 5, max: 10 } }, req: { gold: 0, mats: {} } },
        2: { effect: { regen: { min: 15, max: 25 } }, req: { gold: 1500, mats: { life_herb: 15, water_drop: 10 } } },
        3: { effect: { regen: { min: 40, max: 60 } }, req: { gold: 5000, mats: { water_drop: 20, gem: 5 } } },
    },
    crit_charm: {
        1: { effect: { crit: 10 }, req: { gold: 0, mats: {} } },
        2: { effect: { crit: 20 }, req: { gold: 2000, mats: { fire_core: 10, gem: 5 } } },
        3: { effect: { crit: 40 }, req: { gold: 6000, mats: { gem: 10, dragon_scale: 3 } } },
    },
    gold_charm: {
        1: { effect: { gold: 20 }, req: { gold: 0, mats: {} } },
        2: { effect: { gold: 50 }, req: { gold: 3000, mats: { clover: 10, gem: 5 } } },
        3: { effect: { gold: 100 }, req: { gold: 8000, mats: { star_sand: 10, gem: 10 } } },
    },
    exp_charm: {
        1: { effect: { exp: 20 }, req: { gold: 0, mats: {} } },
        2: { effect: { exp: 50 }, req: { gold: 3000, mats: { clover: 10, gem: 5 } } },
        3: { effect: { exp: 100 }, req: { gold: 8000, mats: { star_sand: 10, gem: 10 } } },
    },
};

export const ITEMS = {
    // 買い物で買える基本アイテム
    potion_base: { id: 'potion_base', name: 'やくそう', desc: 'HPを30回復する', icon: '🍃', genre: 'heal', cost: 100, sell: 50, effect: { heal: 30 } },
    potion_mid: { id: 'potion_mid', name: '上きずぐすり', desc: 'HPを80回復する', icon: '🍶', genre: 'heal', cost: 400, sell: 150, effect: { heal: 80 } },
    potion_large: { id: 'potion_large', name: '特効薬', desc: 'HPを200回復する', icon: '🏺', genre: 'heal', cost: 1200, sell: 400, effect: { heal: 200 } },
    sp_drink: { id: 'sp_drink', name: 'SPドリンク', desc: 'SPを30回復する', icon: '⚡', genre: 'heal', cost: 600, sell: 200, effect: { sp: 30 } },
    bomb: { id: 'bomb', name: 'ばくだん', desc: '敵に50ダメージ与える', icon: '💣', genre: 'atk', cost: 200, sell: 80, effect: { damage: 50 } },
    mega_bomb: { id: 'mega_bomb', name: 'メガばくだん', desc: '敵に150ダメージ与える', icon: '🧨', genre: 'atk', cost: 800, sell: 300, effect: { damage: 150 } },
    power_drink: { id: 'power_drink', name: '力のしずく', desc: '戦闘中、攻撃力が10上がる', icon: '💧', genre: 'atk', cost: 500, sell: 200, effect: { buff: { stat: 'atk', value: 10 } } },

    // 合成限定のユニークアイテム (costなし)
    elixir: { id: 'elixir', name: 'エリクサー', desc: 'HPを全回復する伝説の薬', icon: '🧪', genre: 'heal', sell: 500, effect: { heal: 'max' } },
    sp_elixir: { id: 'sp_elixir', name: 'SPエリクサー', desc: 'SPを全回復する不思議な水', icon: '💎', genre: 'heal', sell: 800, effect: { sp: 100 } },
    dynamite: { id: 'dynamite', name: 'ダイナマイト', desc: '敵に350ダメージ与える強力な爆薬', icon: '🧨', genre: 'atk', sell: 600, effect: { damage: 350 } },
    berserk_potion: { id: 'berserk_potion', name: 'バーサク・ポーション', desc: '攻撃力+40 / 防御力-15', icon: '🍷', genre: 'atk', sell: 400, effect: { buff: { stats: { atk: 40, def: -15 } } } },
    giga_bomb: { id: 'giga_bomb', name: 'ギガばくだん', desc: '敵に600ダメージ与える最終兵器', icon: '💥', genre: 'atk', sell: 1000, effect: { damage: 600 } },
    dragon_tonic: { id: 'dragon_tonic', name: 'ドラゴン・トニック', desc: '攻撃力+60 / 会心率+30%', icon: '🥤', genre: 'atk', sell: 2000, effect: { buff: { stats: { atk: 60, crit: 30 } } } },
    miracle_elixir: { id: 'miracle_elixir', name: '奇跡の霊薬', desc: '全能力大幅UP ＆ HP全回復', icon: '✨', genre: 'heal', sell: 5000, effect: { heal: 'max', buff: { stats: { atk: 30, def: 30, luck: 30, crit: 15 } } } },
};

export const RECIPES = [
    { result: 'atk_charm', materials: { wood: 5, iron: 2 }, cost: 500 },
    { result: 'def_charm', materials: { stone: 5, hard_shell: 2 }, cost: 500 },
    { result: 'luck_charm', materials: { clover: 3, gem: 1 }, cost: 1000 },
    { result: 'regen_charm', materials: { life_herb: 5, water_drop: 5 }, cost: 1000 },
    { result: 'crit_charm', materials: { fire_core: 3, magic_crystal: 2 }, cost: 1500 },
    { result: 'gold_charm', materials: { clover: 5, gem: 2 }, cost: 2000 },
    { result: 'exp_charm', materials: { clover: 5, gem: 2 }, cost: 2000 },

    { result: 'elixir', materials: { life_herb: 10, water_drop: 10, magic_crystal: 2 }, cost: 1500 },
    { result: 'sp_elixir', materials: { magic_crystal: 10, star_sand: 5, gem: 2 }, cost: 2500 },
    { result: 'dynamite', materials: { iron: 10, fire_core: 5, bomb: 2 }, cost: 1000 },
    { result: 'berserk_potion', materials: { fire_core: 10, dragon_scale: 1, power_drink: 2 }, cost: 2000 },
    { result: 'giga_bomb', materials: { iron: 20, fire_core: 15, gem: 5 }, cost: 5000 },
    { result: 'dragon_tonic', materials: { dragon_scale: 10, gem: 10, magic_crystal: 5 }, cost: 8000 },
    { result: 'miracle_elixir', materials: { gem: 20, elixir: 1, sp_elixir: 1, clover: 10 }, cost: 15000 },
];

export const DROPS = {
    stage1: { wood: 0.5 },
    stage2: { wood: 0.4, life_herb: 0.2 },
    stage3: { stone: 0.5, hard_shell: 0.2 },
    stage4: { iron: 0.4, fire_core: 0.2 },
    boss: { gem: 1.0, clover: 0.5 },
    stage6: { wood: 0.5, life_herb: 0.3 },
    stage7: { stone: 0.5, hard_shell: 0.3 },
    stage8: { iron: 0.5, fire_core: 0.3 },
    stage9: { iron: 0.4, gem: 0.1 },
    default: { wood: 0.2 }
};


// Helper for enemy images
export const ENEMY_IMAGES = {
    slime: '/enemies/slime.png',
    bat: '/enemies/bat.png',
    wolf: '/enemies/wolf.png',
    golem: '/enemies/golem.png',
    dragon: '/enemies/dragon.png',
    ghost: '/enemies/ghost.png',
    plant: '/enemies/plant.png',
    bee: '/enemies/bee.png',
    crab: '/enemies/crab.png',
    armor: '/enemies/armor.png',
    // Fallbacks or recolors can be handled by CSS filters in the component if needed, 
    // or just reusing the base image with different names.
};


export const CURRICULUM = {
    1: [
        { world: 1, name: "すうじの森", start: 1, end: 14, boss: "順序の守護者" },
        { world: 2, name: "たしひき平原", start: 15, end: 28, boss: "物差しの番人" },
        { world: 3, name: "かずと時計の塔", start: 29, end: 40, boss: "時の魔術師" },
        { world: 4, name: "計算と図形の洞窟", start: 41, end: 60, boss: "暗黒の計略神" },
        { world: 5, name: "100の山頂", start: 61, end: 80, boss: "形を変えし魔王" }
    ],
    2: [
        { world: 1, name: "筆算の街道", start: 1, end: 13, boss: "筆算の軍団長" },
        { world: 2, name: "3けたの数と水の海", start: 14, end: 26, boss: "時を刻む海龍" },
        { world: 3, name: "図形と迷宮", start: 27, end: 38, boss: "直角の迷宮主" },
        { world: 4, name: "かけ算修練場", start: 39, end: 51, boss: "修練の範士" },
        { world: 5, name: "九九と4けたの山", start: 52, end: 80, boss: "九九の覇王" }
    ],
    3: [
        { world: 1, name: "わりざんの門", start: 1, end: 12, boss: "分断の魔人" },
        { world: 2, name: "巨大な数の砂漠", start: 13, end: 32, boss: "十倍の巨象" },
        { world: 3, name: "筆算の火山", start: 33, end: 40, boss: "十滅の魔龍" },
        { world: 4, name: "円と小数の結晶", start: 41, end: 50, boss: "小数の氷王" },
        { world: 5, name: "重さと分数の神殿", start: 51, end: 72, boss: "正三角形の守護者" },
        { world: 6, name: "グラフと算盤の村", start: 73, end: 80, boss: "算盤の老師" }
    ],
    4: [
        { world: 1, name: "億・兆の宇宙", start: 1, end: 15, boss: "兆単位の超巨星" },
        { world: 2, name: "角度と小数の谷", start: 16, end: 26, boss: "分度器の覇者" },
        { world: 3, name: "わり算の要塞", start: 27, end: 36, boss: "要塞の演算王" },
        { world: 4, name: "およその数の霧", start: 37, end: 46, boss: "霧の四捨五入魔" },
        { world: 5, name: "四角形と面積の平原", start: 47, end: 68, boss: "平方キロの巨神" },
        { world: 6, name: "立体と小数の崖", start: 69, end: 80, boss: "立方体の主" }
    ],
    5: [
        { world: 1, name: "体積の遺跡", start: 1, end: 11, boss: "体積の巨像" },
        { world: 2, name: "小数の嵐", start: 12, end: 25, boss: "小数の嵐龍" },
        { world: 3, name: "合同と角度の塔", start: 26, end: 31, boss: "全角の支配者" },
        { world: 4, name: "約数と倍数の迷宮", start: 32, end: 47, boss: "分母の迷宮神" },
        { world: 5, name: "平均と速さの道", start: 48, end: 56, boss: "音速の機神" },
        { world: 6, name: "面積と割合の壁", start: 57, end: 72, boss: "割合の審判者" },
        { world: 7, name: "円周と多角形の空", start: 73, end: 80, boss: "無限の円環王" }
    ],
    6: [
        { world: 1, name: "対称と分数の城", start: 1, end: 25, boss: "対称の城主" },
        { world: 2, name: "比と割合の島", start: 26, end: 32, boss: "比の賢者" },
        { world: 3, name: "拡大と縮小の庭", start: 33, end: 46, boss: "面積の幻術師" },
        { world: 4, name: "比例反比例の沼", start: 47, end: 56, boss: "反比例の沼王" },
        { world: 5, name: "データ分析の湖", start: 57, end: 63, boss: "データの湖神" },
        { world: 6, name: "卒業の回廊", start: 64, end: 80, boss: "算数マスター" }
    ]
};

// Procedural-ish generation of stage config to satisfy "unique names per grade"
export const getStageConfig = (grade, stageId) => {
    // Base templates for enemies (reusing images)
    const BASE_ENEMIES = {
        slime: { img: 'slime', name: 'スライム' },
        bat: { img: 'bat', name: 'コウモリ' },
        wolf: { img: 'wolf', name: 'ウルフ' },
        golem: { img: 'golem', name: 'ゴーレム' },
        dragon: { img: 'dragon', name: 'ドラゴン' },
        ghost: { img: 'ghost', name: 'ゴースト' },
        plant: { img: 'plant', name: 'パックンフラワー' },
        bee: { img: 'bee', name: 'キラービー' },
        crab: { img: 'crab', name: 'クラブ' },
        armor: { img: 'armor', name: 'アーマー' },
    };

    // Find current World info
    const gradePlan = CURRICULUM[grade] || CURRICULUM[1];
    let worldInfo = gradePlan.find(w => stageId >= w.start && stageId <= w.end);

    // Fallback if stageId is out of bounds (e.g. > 80)
    if (!worldInfo) {
        worldInfo = gradePlan[gradePlan.length - 1];
    }

    const isBoss = (stageId === worldInfo.end);

    // Get Stage Name and Topic from STAGE_DETAILS
    let stageName = '';
    let topicName = worldInfo.name;

    if (STAGE_DETAILS[grade] && STAGE_DETAILS[grade][stageId]) {
        [stageName, topicName] = STAGE_DETAILS[grade][stageId];
    } else {
        // Fallback procedural
        const RPG_PREFIXES = ["静寂の", "古代の", "迷いの", "希望の", "試練の", "暗黒の", "輝きの", "風の", "雷の", "氷の"];
        const RPG_SUFFIXES = ["小道", "森", "洞窟", "丘", "神殿", "塔", "遺跡", "荒野", "海岸", "山道"];
        const nameSeed = grade * 123 + stageId * 55;
        stageName = `${RPG_PREFIXES[nameSeed % RPG_PREFIXES.length]}${RPG_SUFFIXES[(nameSeed + 1) % RPG_SUFFIXES.length]}`;

        if (isBoss) {
            stageName = `決戦！${worldInfo.boss}`;
        }
    }

    // Enemy Scaling Logic (Easier Difficulty)
    const baseHp = (grade * 35) + (stageId * 20);
    const basePower = (grade * 3) + Math.floor(stageId * 1.5);
    const baseDef = (grade * 1) + Math.floor(stageId / 4);

    // Pick enemies based on stage number
    let enemies = [];

    if (isBoss) {
        const bossName = worldInfo.boss || "とてつもない敵";
        const bossTypes = ['dragon', 'golem', 'ghost', 'armor', 'plant', 'bee', 'crab', 'bat', 'wolf', 'slime'];
        const bossType = bossTypes[(worldInfo.world - 1) % bossTypes.length];

        enemies.push({
            id: 0,
            name: bossName,
            img: bossType,
            hp: baseHp * 3,
            maxHp: baseHp * 3,
            power: basePower * 1.5,
            def: baseDef * 1.5,
            drop: { gem: 1.0, clover: 0.5 }
        });
    } else {
        // Normal Stage - Random mix of standard enemies
        const count = 1 + Math.floor(stageId / 15); // Slightly fewer enemies per wave scaling
        const types = Object.keys(BASE_ENEMIES);

        for (let i = 0; i < count; i++) {
            const seed = grade * 137 + stageId * 7 + i;
            const typeKey = types[seed % types.length];
            const base = BASE_ENEMIES[typeKey];

            // Rename logic
            let name = base.name;
            if (grade > 1) name = `強・${name}`;
            if (grade > 3) name = `猛・${name}`;
            if (stageId > 40) name += " 改";

            enemies.push({
                id: i,
                name: name,
                img: typeKey,
                hp: baseHp,
                maxHp: baseHp,
                power: basePower,
                def: baseDef,
                drop: { wood: 0.3 }
            });
        }
    }

    return {
        name: stageName,
        topic: topicName,
        world: worldInfo.world,
        enemies: enemies
    };
};

export const STAGE_CONFIG = {};

export const getDropSource = (matId) => {
    return MATERIALS[matId]?.source || '不明';
};

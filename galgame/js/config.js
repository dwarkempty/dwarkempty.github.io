// config.js - 资源路径、画廊数据、常量
window.ASSETS = {
    bg: {
        street_day: 'galgame_assets/images/background/村子主街道-樱花大道-白天.webp',
        street_evening: 'galgame_assets/images/background/村子主街道-樱花大道-傍晚.webp',
        shop: 'galgame_assets/images/background/村子商店-白天.webp',
        stream: 'galgame_assets/images/background/后山小溪-白天.webp',
        house_day: 'galgame_assets/images/background/木屋外景-春日樱花-白天.webp',
        house_evening: 'galgame_assets/images/background/木屋外景-春日樱花-傍晚.webp',
        livingroom_day: 'galgame_assets/images/background/木屋室内-客厅厨房-白天.webp',
        livingroom_evening: 'galgame_assets/images/background/木屋室内-客厅厨房-傍晚.webp',
        farm_day: 'galgame_assets/images/background/农场菜园-春季-白天.webp',
        farm_evening: 'galgame_assets/images/background/农场菜园-春季-傍晚.webp',
        mountain: 'galgame_assets/images/background/樱花树林-后山观景台-白天＆傍晚.webp',
        bedroom_day: 'galgame_assets/images/background/男主卧室-白天.webp',
        bedroom_evening: 'galgame_assets/images/background/男主卧室-傍晚.webp'
    },
    sakura: {
        standard: 'galgame_assets/images/character/乡村便服-标准站姿.webp',
        one_hand: 'galgame_assets/images/character/乡村便服-单手叉腰.webp',
        both_hands: 'galgame_assets/images/character/乡村便服-双手叉腰.webp',
        arms_cross: 'galgame_assets/images/character/乡村便服-双臂交叉.webp'
    },
    title: 'galgame_assets/images/title/title.webp',
    audio: {
        meadow: 'galgame_assets/audio/the_meadow_path.mp3',
        twilight: 'galgame_assets/audio/fields_at_twilight.mp3',
        cartoon: 'galgame_assets/audio/tiptoeing_past_the_barn_door.mp3'
    }
};

window.galleryItems = [
    { id: 1, title: "春日樱花大道", desc: "村子主街道，樱花盛开时的浪漫景象。", img: window.ASSETS.bg.street_day, unlocked: true, type: "背景" },
    { id: 2, title: "木屋外景", desc: "姬莫继承的叔叔老宅，爬满绿藤。", img: window.ASSETS.bg.house_day, unlocked: true, type: "背景" },
    { id: 3, title: "木屋室内", desc: "温馨的客厅与厨房。", img: window.ASSETS.bg.livingroom_day, unlocked: true, type: "背景" },
    { id: 4, title: "樱花树林观景台", desc: "后山观景台，可远眺整个布罗斯村。", img: window.ASSETS.bg.mountain, unlocked: true, type: "背景" },
    { id: 5, title: "农场菜园-春季", desc: "Day 2 新场景：嫩绿菜苗与果树。", img: window.ASSETS.bg.farm_day, unlocked: true, type: "背景" },
    { id: 6, title: "樱花·标准站姿", desc: "温柔微笑，充满期待。", img: window.ASSETS.sakura.standard, unlocked: true, type: "立绘" },
    { id: 7, title: "樱花·单手叉腰", desc: "好奇与兴奋。", img: window.ASSETS.sakura.one_hand, unlocked: true, type: "立绘" },
    { id: 8, title: "樱花·双手叉腰", desc: "调皮自信，充满干劲。", img: window.ASSETS.sakura.both_hands, unlocked: true, type: "立绘" },
    { id: 9, title: "樱花·双臂交叉", desc: "害羞温柔，轻微脸红。", img: window.ASSETS.sakura.arms_cross, unlocked: true, type: "立绘" }
];

window.MAX_SLOTS = 3;
window.SAVE_PREFIX = 'galgame_save_slot_';
window.STORY_TOTAL = 240;

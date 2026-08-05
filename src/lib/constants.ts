// ==================== 共享常量配置 ====================
// 所有分类、处理方式、保存方式等配置集中管理

// ---- 食材 ----
export const INGREDIENT_CATEGORIES = [
  "畜肉类", "禽肉类", "水产类", "蛋奶类", "叶菜类", "根茎类", "茄果类",
  "瓜类", "豆类（鲜）", "豆制品", "干货菌菇", "主食谷物", "香辛辅料", "水果类",
] as const;

export const INGREDIENT_CATEGORY_COLORS: Record<string, string> = {
  "畜肉类": "bg-red-100 text-red-800",
  "禽肉类": "bg-orange-100 text-orange-800",
  "水产类": "bg-cyan-100 text-cyan-800",
  "蛋奶类": "bg-yellow-100 text-yellow-800",
  "叶菜类": "bg-green-100 text-green-800",
  "根茎类": "bg-amber-100 text-amber-800",
  "茄果类": "bg-rose-100 text-rose-800",
  "瓜类": "bg-lime-100 text-lime-800",
  "豆类（鲜）": "bg-emerald-100 text-emerald-800",
  "豆制品": "bg-yellow-50 text-yellow-800",
  "干货菌菇": "bg-stone-100 text-stone-800",
  "主食谷物": "bg-orange-50 text-orange-800",
  "香辛辅料": "bg-purple-100 text-purple-800",
  "水果类": "bg-pink-100 text-pink-800",
};

export const INGREDIENT_UNITS = ["个", "g", "ml", "根", "把", "颗", "块", "片", "只", "条"] as const;

export const INGREDIENT_EMOJIS = ["🥩", "🍗", "🐟", "🥚", "🥬", "🥕", "🍅", "🥒", "🫘", "🧈", "🍄", "🍚", "🧄", "🍎"];

export const PREP_GROUPS: { label: string; methods: string[] }[] = [
  {
    label: "初加工",
    methods: ["清洗", "浸泡", "去皮", "去核/去籽", "去骨", "去内脏", "去筋膜/去肥油"],
  },
  {
    label: "切割",
    methods: ["切块", "切条", "切片", "切丝", "切丁/切粒", "切末/剁末", "拍碎", "打花刀"],
  },
  {
    label: "预处理",
    methods: ["焯水（飞水）", "过油（滑油）", "腌制", "上浆/挂糊", "汆烫"],
  },
  {
    label: "收尾",
    methods: ["沥干/挤干水分", "捣碎/研磨"],
  },
];

// ---- 调料 ----
export const SEASONING_CATEGORIES = [
  "基础调味类", "增香提味类", "上色调色类",
  "去腥增香类（干香料）", "去腥增香类（粉末）", "辅助加工类",
] as const;

export const SEASONING_CATEGORY_COLORS: Record<string, string> = {
  "基础调味类": "bg-amber-100 text-amber-800",
  "增香提味类": "bg-orange-100 text-orange-800",
  "上色调色类": "bg-red-100 text-red-800",
  "去腥增香类（干香料）": "bg-emerald-100 text-emerald-800",
  "去腥增香类（粉末）": "bg-green-100 text-green-800",
  "辅助加工类": "bg-purple-100 text-purple-800",
};

export const SEASONING_UNITS = ["瓶", "袋", "罐", "g", "ml", "勺", "小勺", "大勺", "块", "片", "少许", "适量"] as const;

export const SEASONING_EMOJIS = ["🧂", "🧄", "🧅", "🌶️", "🫑", "🥜", "🧈", "🫘", "🍯", "🥫", "🫒", "🥃", "🧉", "🍶", "🫗", "🧊", "🍋", "🫚", "🍾"];

// ---- 厨房用品 ----
export const KITCHENWARE_CATEGORIES = [
  "锅具类", "刀具类", "砧板/案板类", "餐具类（盛食用）", "杯具/饮具类",
  "筷勺/进食工具类", "量具/秤具类", "容器/收纳类", "清洁用品类",
  "小家电类（加工/烹饪辅助）", "烘焙用具类", "辅助工具类（烹饪操作）",
  "水具/水处理类", "保鲜/储存辅助类", "餐具干燥/收纳辅助类",
] as const;

export const KITCHENWARE_CATEGORY_COLORS: Record<string, string> = {
  "锅具类": "bg-orange-100 text-orange-800",
  "刀具类": "bg-red-100 text-red-800",
  "砧板/案板类": "bg-yellow-100 text-yellow-800",
  "餐具类（盛食用）": "bg-blue-100 text-blue-800",
  "杯具/饮具类": "bg-cyan-100 text-cyan-800",
  "筷勺/进食工具类": "bg-amber-100 text-amber-800",
  "量具/秤具类": "bg-gray-200 text-gray-800",
  "容器/收纳类": "bg-green-100 text-green-800",
  "清洁用品类": "bg-teal-100 text-teal-800",
  "小家电类（加工/烹饪辅助）": "bg-purple-100 text-purple-800",
  "烘焙用具类": "bg-pink-100 text-pink-800",
  "辅助工具类（烹饪操作）": "bg-lime-100 text-lime-800",
  "水具/水处理类": "bg-sky-100 text-sky-800",
  "保鲜/储存辅助类": "bg-indigo-100 text-indigo-800",
  "餐具干燥/收纳辅助类": "bg-rose-100 text-rose-800",
};

export const KITCHENWARE_UNITS = ["个", "把", "台", "套", "只", "件", "双"] as const;

export const KITCHENWARE_EMOJIS = ["🔧", "🍳", "🔪", "🥘", "🍲", "🥣", "🍽️", "🥢", "🥄", "🍶", "🫖", "🥛", "🧊", "🧹", "⚖️", "📏", "🪣"];

// ---- 调料组合 ----
export const COMBO_CATEGORIES = ["酸辣", "红烧", "凉拌", "清炒", "煲汤", "卤味", "咖喱", "烧烤", "糖醋", "鱼香"] as const;

export const COMBO_CATEGORY_COLORS: Record<string, string> = {
  "酸辣": "bg-orange-100 text-orange-800",
  "红烧": "bg-red-100 text-red-800",
  "凉拌": "bg-green-100 text-green-800",
  "清炒": "bg-emerald-100 text-emerald-800",
  "煲汤": "bg-blue-100 text-blue-800",
  "卤味": "bg-amber-100 text-amber-800",
  "咖喱": "bg-yellow-100 text-yellow-800",
  "烧烤": "bg-rose-100 text-rose-800",
  "糖醋": "bg-pink-100 text-pink-800",
  "鱼香": "bg-purple-100 text-purple-800",
};

// ---- 菜谱 ----
export const RECIPE_CATEGORIES = ["荤菜", "素菜", "荤素搭配", "汤羹", "主食", "凉菜", "小吃点心", "饮品"] as const;

export const RECIPE_CATEGORY_COLORS: Record<string, string> = {
  "荤菜": "bg-red-100 text-red-800",
  "素菜": "bg-green-100 text-green-800",
  "荤素搭配": "bg-orange-100 text-orange-800",
  "汤羹": "bg-cyan-100 text-cyan-800",
  "主食": "bg-yellow-100 text-yellow-800",
  "凉菜": "bg-teal-100 text-teal-800",
  "小吃点心": "bg-pink-100 text-pink-800",
  "饮品": "bg-blue-100 text-blue-800",
};

// 标签：分为 辣度 / 热门 / 推荐 / 招牌
// 辣度组内单选，其余为开关；每个标签自带 emoji
export const RECIPE_TAG_GROUPS = [
  { key: "辣度", label: "辣度", icon: "🌶️", single: true, options: ["🫑 不辣", "🌶️ 微辣", "🌶️🌶️ 中辣", "🌶️🌶️🌶️ 辣", "🌶️🌶️🌶️🌶️ 很辣"] },
  { key: "热门", label: "热门", icon: "🔥", single: false, options: ["🔥 热门"] },
  { key: "推荐", label: "推荐", icon: "👍", single: false, options: ["👍 推荐"] },
  { key: "招牌", label: "招牌", icon: "⭐", single: false, options: ["⭐ 招牌"] },
] as const;

export const RECIPE_TAG_OPTIONS: readonly string[] = RECIPE_TAG_GROUPS.flatMap((g) => g.options);

/** 去掉字符串开头的 emoji/符号/空白（用于把 "⭐ 招牌" 归一化为 "招牌"） */
const STRIP_EMOJI_PREFIX = /^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\s]+/u;

/** 把任意标签写法（带 emoji 或纯文字，如 "🌶️🌶️ 中辣" / "中辣"）归一化为标准的 emoji 标签 */
export function normalizeRecipeTag(part: string): string | null {
  const trimmed = part.trim();
  // 去掉前导 emoji（可能多个字符）后得到纯文字关键词
  const plain = trimmed.replace(STRIP_EMOJI_PREFIX, "").trim();
  for (const tag of RECIPE_TAG_OPTIONS) {
    if (tag === trimmed) return tag; // 已带 emoji 的标准写法
    if (tag.replace(STRIP_EMOJI_PREFIX, "").trim() === plain) return tag;
  }
  return null;
}

export const DIFFICULTY_MAP: Record<number, string> = { 1: "超简单", 2: "简单", 3: "中等", 4: "较难", 5: "复杂" };
export const DIFFICULTY_COLORS: Record<number, string> = {
  1: "bg-green-100 text-green-800", 2: "bg-lime-100 text-lime-800",
  3: "bg-yellow-100 text-yellow-800", 4: "bg-orange-100 text-orange-800",
  5: "bg-red-100 text-red-800",
};

// ---- 共用：保存方式 ----
export const STORAGE_METHODS = [
  "阴凉通风处（常温）",
  "密封阴凉干燥处（常温）",
  "冷藏（保鲜层 0~4℃）",
  "冷藏（泡水/浸水保存）",
  "冷冻（-18℃及以下）",
  "真空密封（常温或冷藏）",
  "避光冷藏",
] as const;

export const DURATION_UNITS = ["天", "月"] as const;

// ---- 菜谱筛选器用 ----
export const RECIPE_FILTER_CATEGORIES = ["全部", ...RECIPE_CATEGORIES] as const;

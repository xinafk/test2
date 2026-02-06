
export interface DictionaryResult {
  english: string;
  chinese: string;
  pos: string[];
  example: string;
  exampleChinese: string;
  mnemonic?: string;
}

/**
 * 常见单词本地缓存，用于在网络请求受限（如跨域）时提供基础支持
 */
const LOCAL_DICT: Record<string, Partial<DictionaryResult>> = {
  "apple": { chinese: "苹果", pos: ["n."], mnemonic: "A-P-P-L-E，红红的大苹果。" },
  "banana": { chinese: "香蕉", pos: ["n."], mnemonic: "长长的香蕉像月亮。" },
  "cat": { chinese: "小猫", pos: ["n."], mnemonic: "C-A-T，瞄瞄喵。" },
  "dog": { chinese: "小狗", pos: ["n."], mnemonic: "D-O-G，汪汪汪。" },
  "hello": { chinese: "你好", pos: ["int."], mnemonic: "见面大声说 Hello！" }
};

const parseYoudaoExplain = (explain: string) => {
  if (!explain) return { pos: ["n."], chinese: "未知释义" };
  
  // 更加鲁棒的解析逻辑
  const parts = explain.split(/[；;]/);
  const posSet = new Set<string>();
  let chinese = "";

  for (const p of parts) {
    const trimmed = p.trim();
    // 匹配类似 "n. 苹果" 或 "vt. 增加"
    const match = trimmed.match(/^([a-z]+\.)\s*(.*)$/);
    if (match) {
      posSet.add(match[1].trim());
      if (!chinese) chinese = match[2].trim();
    } else if (!chinese && trimmed) {
      chinese = trimmed;
    }
  }

  return {
    pos: posSet.size > 0 ? Array.from(posSet) : ["n."],
    chinese: chinese || "未知释义"
  };
};

export const fetchWordData = async (word: string): Promise<DictionaryResult | null> => {
  const lowerWord = word.toLowerCase();
  
  // 1. 先查本地预设，提升体验
  if (LOCAL_DICT[lowerWord]) {
    const item = LOCAL_DICT[lowerWord];
    return {
      english: word,
      chinese: item.chinese || "未知",
      pos: item.pos || ["n."],
      example: `This is a ${word}.`,
      exampleChinese: `这是一个${item.chinese}。`,
      mnemonic: item.mnemonic || "坚持就是胜利！"
    };
  }

  try {
    // 2. 尝试调用有道接口（注意：在浏览器直接调用大概率会被 CORS 拦截）
    // 设置短超时，防止长时间等待
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const url = `https://dict.youdao.com/suggest?q=${encodeURIComponent(word)}&num=1&doctype=json`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    const data = await response.json();

    if (data && data.data && data.data.entries && data.data.entries.length > 0) {
      const entry = data.data.entries[0];
      const { pos, chinese } = parseYoudaoExplain(entry.explain);

      return {
        english: entry.entry || word,
        chinese: chinese,
        pos: pos,
        example: `I am learning the word "${word}".`, 
        exampleChinese: `我正在学习 "${word}" 这个词。`,
        mnemonic: "好记性不如烂笔头，多拼几次就会啦！"
      };
    }
    throw new Error("Word not found in API");
  } catch (error) {
    // 3. 如果请求失败（跨域或网络问题），返回特殊标识触发“手动补全”UI
    console.warn(`[Dictionary] "${word}" 自动查询不可用 (可能是CORS跨域限制)，请手动输入。`);
    return {
      english: word,
      chinese: "解析失败",
      pos: ["n."],
      example: "",
      exampleChinese: "",
      mnemonic: "手动录入，加深记忆！"
    };
  }
};

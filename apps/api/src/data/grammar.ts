import type { GrammarPart, GrammarRole, SentenceGrammar } from "@typequest/shared";

function p(role: GrammarRole, text: string, note?: string): GrammarPart {
  return note ? { role, text, note } : { role, text };
}

function g(
  pattern: string,
  parts: GrammarPart[],
  tip?: string,
): SentenceGrammar {
  return tip ? { pattern, parts, tip } : { pattern, parts };
}

export const grammarBySentenceId: Record<string, SentenceGrammar> = {
  // 日常开口说 · 初次见面
  "daily-basics-l1-s1": g(
    "主 + 系 + 表",
    [
      p("other", "Hi", "问候语"),
      p("subject", "I"),
      p("predicate", "'m", "系动词 am 的缩写"),
      p("predicative", "Lily", "说明身份"),
      p("other", "Nice to meet you", "固定问候语"),
    ],
    "主句是 I am Lily，主系表结构；前后是问候语。",
  ),
  "daily-basics-l1-s2": g(
    "疑问词 + 助动词 + 主 + 谓 + 状",
    [
      p("object", "What", "疑问词作宾语"),
      p("auxiliary", "do", "助动词提前"),
      p("subject", "you"),
      p("predicate", "do", "实义动词"),
      p("adverbial", "for a living", "方式/目的"),
    ],
    "特殊疑问句：What + do + 主语 + 动词。for a living 表示“谋生”。",
  ),
  "daily-basics-l1-s3": g(
    "主 + 谓 + 状 + 状",
    [
      p("subject", "I"),
      p("adverbial", "just", "时间/程度"),
      p("predicate", "moved"),
      p("adverbial", "here", "地点"),
      p("adverbial", "last month", "时间"),
    ],
    "just 和 last month 都修饰 moved；here 说明地点。",
  ),
  "daily-basics-l1-s4": g(
    "疑问词 + 助动词 + 主 + 谓 + 状",
    [
      p("adverbial", "How long", "时间长度"),
      p("auxiliary", "have"),
      p("subject", "you"),
      p("predicate", "lived"),
      p("adverbial", "in this city", "地点"),
    ],
    "现在完成时：have + 过去分词 lived。",
  ),
  "daily-basics-l1-s5": g(
    "主 + 谓 + 宾 + 宾补",
    [
      p("subject", "My friends", "My 为定语"),
      p("predicate", "call"),
      p("object", "me"),
      p("complement", "Sam", "说明 me 的名字"),
    ],
    "call + 宾语 + 宾补：叫我 Sam。",
  ),
  "daily-basics-l1-s6": g(
    "助动词 + 主 + 谓 + 状",
    [
      p("auxiliary", "Do"),
      p("subject", "you"),
      p("predicate", "come"),
      p("adverbial", "here", "地点"),
      p("adverbial", "often", "频率"),
    ],
    "一般疑问句用 Do 提前。",
  ),
  "daily-basics-l1-s7": g(
    "主 + 系 + 表（不定式作真正主语）",
    [
      p("subject", "It", "形式主语"),
      p("predicate", "'s"),
      p("predicative", "great"),
      p("subject", "to finally meet you in person", "真正主语；in person 为状语"),
    ],
    "It 是形式主语，真正的主语是 to meet you in person。",
  ),
  "daily-basics-l1-s8": g(
    "祈使句：谓 + 固定搭配",
    [
      p("predicate", "Let's keep", "建议/祈使"),
      p("object", "in touch", "固定搭配 keep in touch"),
    ],
    "Let's = let us，表示“我们一起……吧”。",
  ),

  // 日常开口说 · 咖啡与点餐
  "daily-basics-l2-s1": g(
    "助动词 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Could", "礼貌请求"),
      p("subject", "I"),
      p("predicate", "get"),
      p("object", "a large iced latte", "large/iced 为定语"),
      p("other", "please", "礼貌用语"),
    ],
    "Could I... 是礼貌请求；large iced 修饰 latte。",
  ),
  "daily-basics-l2-s2": g(
    "助动词 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Do"),
      p("subject", "you"),
      p("predicate", "have"),
      p("object", "any oat milk", "any/oat 为定语"),
    ],
  ),
  "daily-basics-l2-s3": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "'d like", "would like"),
      p("object", "the chicken sandwich", "chicken 为定语"),
      p("attributive", "without onions", "后置定语修饰 sandwich"),
    ],
    "without onions 是后置定语，修饰 sandwich。",
  ),
  "daily-basics-l2-s4": g(
    "助动词 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Can"),
      p("subject", "we"),
      p("predicate", "have"),
      p("object", "the bill"),
      p("other", "please", "礼貌用语"),
    ],
  ),
  "daily-basics-l2-s5": g(
    "主 + 系 + 表",
    [
      p("subject", "This soup", "This 为定语"),
      p("predicate", "is"),
      p("predicative", "a little too salty", "a little/too 修饰 salty"),
    ],
    "a little too 修饰形容词 salty，表示“有点太……”。",
  ),
  "daily-basics-l2-s6": g(
    "疑问词 + 助动词 + 主 + 谓 + 状",
    [
      p("object", "What"),
      p("auxiliary", "do"),
      p("subject", "you"),
      p("predicate", "recommend"),
      p("adverbial", "for breakfast", "时间/范围"),
    ],
  ),
  "daily-basics-l2-s7": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "'ll take", "will take"),
      p("object", "the same thing"),
      p("attributive", "as her", "比较结构，修饰 the same thing"),
    ],
    "the same ... as ... 表示“和……一样”。",
  ),
  "daily-basics-l2-s8": g(
    "助动词 + 主 + 谓 + 宾 + 宾补",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "make"),
      p("object", "it"),
      p("complement", "less spicy", "形容词作宾语补足语"),
    ],
    "make + 宾语 + 形容词宾补：把它做得不那么辣。",
  ),

  // 日常开口说 · 问路与出行
  "daily-basics-l3-s1": g(
    "疑问词 + 助动词 + 主 + 谓 + 状",
    [
      p("other", "Excuse me", "礼貌用语"),
      p("adverbial", "how", "方式"),
      p("auxiliary", "do"),
      p("subject", "I"),
      p("predicate", "get"),
      p("adverbial", "to the station", "方向/地点"),
    ],
  ),
  "daily-basics-l3-s2": g(
    "主 + 系 + 表",
    [
      p("subject", "It"),
      p("predicate", "'s"),
      p("predicative", "only a five-minute walk", "five-minute 为定语"),
      p("adverbial", "from here", "距离"),
    ],
    "five-minute 是复合定语，修饰 walk。",
  ),
  "daily-basics-l3-s3": g(
    "祈使句：谓 + 状",
    [
      p("predicate", "Turn", "祈使句"),
      p("adverbial", "left", "方向"),
      p("adverbial", "at the second traffic light", "地点"),
    ],
  ),
  "daily-basics-l3-s4": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "The subway"),
      p("predicate", "is"),
      p("predicative", "faster"),
      p("adverbial", "at this hour", "时间"),
    ],
  ),
  "daily-basics-l3-s5": g(
    "主 + 谓 + 宾从",
    [
      p("subject", "I"),
      p("predicate", "think"),
      p("object", "I'm going the wrong way", "宾语从句：I 主语 / 'm going 谓语 / the wrong way 状语"),
    ],
    "think 后接宾语从句；the wrong way 表示“走错方向”。",
  ),
  "daily-basics-l3-s6": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "a ticket to the airport", "to the airport 为后置定语"),
      p("predicate", "is"),
      p("predicative", "How much", "疑问词作表语"),
    ],
    "to the airport 是后置定语，修饰 ticket。",
  ),
  "daily-basics-l3-s7": g(
    "助动词 + 主 + 谓 + 状",
    [
      p("auxiliary", "Does"),
      p("subject", "this bus", "this 为定语"),
      p("predicate", "stop"),
      p("adverbial", "near the museum", "地点"),
    ],
  ),
  "daily-basics-l3-s8": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "show"),
      p("object", "me"),
      p("adverbial", "on the map", "地点/方式"),
    ],
  ),

  // 日常开口说 · 购物与退换
  "daily-basics-l4-s1": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Do"),
      p("subject", "you"),
      p("predicate", "have"),
      p("object", "this shirt"),
      p("adverbial", "in a smaller size", "尺寸/补充说明"),
    ],
    "in a smaller size 表示“小一号的”。",
  ),
  "daily-basics-l4-s2": g(
    "助动词 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "try"),
      p("object", "this"),
      p("adverbial", "on", "固定搭配 try on"),
    ],
    "try on 是“试穿”，代词作宾语时放中间：try this on。",
  ),
  "daily-basics-l4-s3": g(
    "并列句：主 + 谓 + 状 + but + 主 + 系 + 表",
    [
      p("subject", "It"),
      p("predicate", "fits"),
      p("adverbial", "well", "程度"),
      p("connector", "but"),
      p("subject", "the color"),
      p("predicate", "is"),
      p("predicative", "too bright", "too 修饰 bright"),
    ],
  ),
  "daily-basics-l4-s4": g(
    "There be + 主 + 定",
    [
      p("predicate", "Is there", "存在句谓语"),
      p("subject", "a discount"),
      p("attributive", "on this jacket", "后置定语修饰 discount"),
    ],
  ),
  "daily-basics-l4-s5": g(
    "主 + 谓 + 宾（不定式）",
    [
      p("subject", "I"),
      p("predicate", "'d like", "would like"),
      p("object", "to return this pair of shoes", "不定式作宾语；this pair of shoes 为宾语"),
    ],
    "would like to do 表示“想要做某事”。",
  ),
  "daily-basics-l4-s6": g(
    "助动词 + 主 + 谓 + 宾（不定式）",
    [
      p("auxiliary", "Do"),
      p("subject", "I"),
      p("predicate", "need"),
      p("object", "to keep the receipt", "不定式作宾语"),
    ],
  ),
  "daily-basics-l4-s7": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "wrap"),
      p("object", "it"),
      p("adverbial", "as a gift", "方式"),
    ],
  ),
  "daily-basics-l4-s8": g(
    "并列谓语：主 + 谓 + 宾 + and + 谓 + 状",
    [
      p("subject", "I"),
      p("predicate", "'ll think about", "will think about"),
      p("object", "it"),
      p("connector", "and"),
      p("predicate", "come back"),
      p("adverbial", "later", "时间"),
    ],
  ),

  // 日常开口说 · 工作闲聊
  "daily-basics-l5-s1": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "your weekend", "your 为定语"),
      p("predicate", "was"),
      p("predicative", "How", "疑问词作表语"),
    ],
  ),
  "daily-basics-l5-s2": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "I"),
      p("predicate", "'m"),
      p("predicative", "swamped with work", "过去分词短语作表语"),
      p("adverbial", "this week", "时间"),
    ],
    "be swamped with 表示“忙于……”。",
  ),
  "daily-basics-l5-s3": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Let's grab", "建议/祈使"),
      p("object", "lunch"),
      p("adverbial", "after the meeting", "时间"),
    ],
  ),
  "daily-basics-l5-s4": g(
    "助动词 + 主 + 谓 + 双宾语 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "send"),
      p("object", "me", "间接宾语"),
      p("object", "the file", "直接宾语"),
      p("adverbial", "again", "频率"),
    ],
    "send sb sth 双宾语结构：send me the file。",
  ),
  "daily-basics-l5-s5": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "'ll get back to", "will get back to"),
      p("object", "you"),
      p("adverbial", "by Friday", "时间"),
    ],
  ),
  "daily-basics-l5-s6": g(
    "主 + 系 + 表",
    [
      p("subject", "The deadline"),
      p("predicate", "is"),
      p("predicative", "next Wednesday"),
      p("other", "right", "确认语气"),
    ],
  ),
  "daily-basics-l5-s7": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("adverbial", "really", "程度"),
      p("predicate", "need"),
      p("object", "a cup of coffee"),
    ],
  ),
  "daily-basics-l5-s8": g(
    "省略句：定语 + 名词 + 定 + 状",
    [
      p("attributive", "Great"),
      p("other", "job", "省略句的主干名词"),
      p("attributive", "on the presentation", "后置定语"),
      p("adverbial", "today", "时间"),
    ],
    "省略了 It was，完整可说 It was a great job on the presentation today.",
  ),

  // 校园与考试 · 课堂互动
  "campus-exam-l1-s1": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "explain"),
      p("object", "that"),
      p("adverbial", "again", "频率"),
      p("other", "please", "礼貌用语"),
    ],
  ),
  "campus-exam-l1-s2": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "didn't catch", "didn't 为助动词"),
      p("object", "the last part", "last 为定语"),
    ],
  ),
  "campus-exam-l1-s3": g(
    "助动词 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Does"),
      p("subject", "anyone"),
      p("predicate", "have"),
      p("object", "a question"),
    ],
  ),
  "campus-exam-l1-s4": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Let's discuss", "建议/祈使"),
      p("object", "this"),
      p("adverbial", "in small groups", "方式"),
    ],
  ),
  "campus-exam-l1-s5": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "The assignment"),
      p("predicate", "is"),
      p("predicative", "due"),
      p("adverbial", "on Monday", "时间"),
    ],
  ),
  "campus-exam-l1-s6": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "hand in", "固定搭配"),
      p("object", "my paper", "my 为定语"),
      p("adverbial", "late", "时间"),
    ],
  ),
  "campus-exam-l1-s7": g(
    "主 + 系 + 表 + 补",
    [
      p("subject", "I"),
      p("predicate", "'m"),
      p("predicative", "not sure", "not 否定 sure"),
      p("complement", "I follow your point", "形容词补足语/宾语从句"),
    ],
    "be sure (that)... 表示“确定……”。",
  ),
  "campus-exam-l1-s8": g(
    "主 + 系 + 表",
    [
      p("subject", "That"),
      p("predicate", "'s"),
      p("predicative", "a really good question", "really 状语，good 定语"),
    ],
  ),

  // 校园与考试 · 校园生活
  "campus-exam-l2-s1": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the new library", "new 为定语"),
      p("predicate", "is"),
      p("predicative", "Where", "疑问词作表语"),
    ],
  ),
  "campus-exam-l2-s2": g(
    "主 + 谓 + 宾（动名词）",
    [
      p("subject", "I"),
      p("predicate", "'m thinking about", "think about"),
      p("object", "joining the debate club", "动名词作宾语；debate 为定语"),
    ],
  ),
  "campus-exam-l2-s3": g(
    "主 + 谓 + 状",
    [
      p("subject", "The dormitory"),
      p("predicate", "closes"),
      p("adverbial", "at eleven", "时间"),
    ],
  ),
  "campus-exam-l2-s4": g(
    "祈使句：谓 + 状 + 状",
    [
      p("predicate", "Let's study", "建议/祈使"),
      p("adverbial", "together", "方式"),
      p("adverbial", "in the coffee shop", "地点"),
    ],
  ),
  "campus-exam-l2-s5": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "missed"),
      p("object", "the first bus", "first 为定语"),
      p("adverbial", "this morning", "时间"),
    ],
  ),
  "campus-exam-l2-s6": g(
    "主 + 系 + 表",
    [
      p("subject", "My roommate", "My 为定语"),
      p("predicate", "is"),
      p("predicative", "really easy to get along with", "really 为状语"),
    ],
    "be easy to get along with 表示“很好相处”。",
  ),
  "campus-exam-l2-s7": g(
    "There be + 主 + 状",
    [
      p("predicate", "There is", "存在句谓语"),
      p("subject", "a career fair", "career 为定语"),
      p("adverbial", "next week", "时间"),
    ],
  ),
  "campus-exam-l2-s8": g(
    "主 + 谓 + 宾（不定式）",
    [
      p("subject", "I"),
      p("predicate", "need"),
      p("object", "to renew these books", "不定式作宾语；these 为定语"),
    ],
  ),

  // 校园与考试 · 四级高频句
  "campus-exam-l3-s1": g(
    "形式主语 + 谓 + 主语从句",
    [
      p("subject", "It", "形式主语"),
      p("predicate", "is widely believed", "被动语态"),
      p("subject", "that practice makes perfect", "真正主语/主语从句"),
    ],
    "It is believed that... 表示“人们普遍认为……”。",
  ),
  "campus-exam-l3-s2": g(
    "主 + 谓 + 宾 + 宾补",
    [
      p("subject", "Reading", "动名词作主语"),
      p("predicate", "helps"),
      p("object", "us"),
      p("complement", "broaden our horizons", "宾语补足语"),
    ],
  ),
  "campus-exam-l3-s3": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "We"),
      p("predicate", "should take", "should 为情态动词"),
      p("object", "action"),
      p("adverbial", "instead of complaining", "替代/方式"),
    ],
  ),
  "campus-exam-l3-s4": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "The government"),
      p("predicate", "has taken", "现在完成时"),
      p("object", "measures"),
      p("adverbial", "to reduce pollution", "目的状语"),
    ],
  ),
  "campus-exam-l3-s5": g(
    "主 + 谓 + 宾",
    [
      p("subject", "More and more people", "More and more 为定语"),
      p("predicate", "prefer"),
      p("object", "online shopping"),
    ],
  ),
  "campus-exam-l3-s6": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "It"),
      p("predicate", "plays"),
      p("object", "an important role", "important 为定语"),
      p("adverbial", "in our daily lives", "范围"),
    ],
  ),
  "campus-exam-l3-s7": g(
    "There be + 主 + 同位语从句",
    [
      p("predicate", "There is", "存在句谓语"),
      p("subject", "no doubt", "no 为定语"),
      p("other", "that education changes lives", "同位语从句，说明 doubt 的内容"),
    ],
  ),
  "campus-exam-l3-s8": g(
    "主 + 谓 + 宾",
    [
      p("subject", "We"),
      p("predicate", "must strike", "must 为情态动词"),
      p("object", "a balance"),
      p("attributive", "between work and rest", "后置定语修饰 balance"),
    ],
  ),

  // 校园与考试 · 表达观点
  "campus-exam-l4-s1": g(
    "状 + 主 + 系 + 表",
    [
      p("adverbial", "In my opinion", "插入语/状语"),
      p("subject", "this plan", "this 为定语"),
      p("predicate", "is"),
      p("predicative", "worth trying"),
    ],
  ),
  "campus-exam-l4-s2": g(
    "并列句：主 + 谓 + 宾 + but + 主 + 谓",
    [
      p("subject", "I"),
      p("predicate", "see"),
      p("object", "your point"),
      p("connector", "but"),
      p("subject", "I"),
      p("predicate", "disagree"),
    ],
  ),
  "campus-exam-l4-s3": g(
    "状 + 主 + 谓 + 宾",
    [
      p("adverbial", "On the one hand", "连接状语"),
      p("subject", "it"),
      p("predicate", "saves"),
      p("object", "time"),
    ],
  ),
  "campus-exam-l4-s4": g(
    "状 + 主 + 谓 + 状",
    [
      p("adverbial", "On the other hand", "连接状语"),
      p("subject", "it"),
      p("predicate", "costs"),
      p("adverbial", "too much", "程度"),
    ],
  ),
  "campus-exam-l4-s5": g(
    "主 + 谓 + 宾从",
    [
      p("subject", "It"),
      p("predicate", "depends on"),
      p("object", "how you look at it", "宾语从句：how 状语 / you 主语 / look at 谓语 / it 宾语"),
    ],
  ),
  "campus-exam-l4-s6": g(
    "主 + 谓 + 状 + 状",
    [
      p("subject", "I"),
      p("predicate", "'d rather stay", "would rather stay"),
      p("adverbial", "home", "地点"),
      p("adverbial", "tonight", "时间"),
    ],
  ),
  "campus-exam-l4-s7": g(
    "主 + 系 + 表（表语从句）",
    [
      p("subject", "That"),
      p("predicate", "'s"),
      p("adverbial", "exactly", "程度"),
      p("predicative", "what I was thinking", "表语从句"),
    ],
  ),
  "campus-exam-l4-s8": g(
    "祈使句：谓 + 宾",
    [
      p("predicate", "Let's agree", "建议/祈使"),
      p("object", "to disagree", "不定式作宾语"),
    ],
    "agree to disagree 表示“求同存异”。",
  ),

  // 校园与考试 · 写作连接句
  "campus-exam-l5-s1": g(
    "状 + 主 + 谓 + 宾",
    [
      p("connector", "First of all", "连接状语"),
      p("subject", "we"),
      p("predicate", "need"),
      p("object", "a clear goal", "clear 为定语"),
    ],
  ),
  "campus-exam-l5-s2": g(
    "连接语 + 主 + 系 + 表",
    [
      p("connector", "What's more", "连接状语"),
      p("subject", "the cost"),
      p("predicate", "is"),
      p("predicative", "reasonable"),
    ],
  ),
  "campus-exam-l5-s3": g(
    "连接语 + 主 + 谓 + 宾",
    [
      p("connector", "However"),
      p("subject", "not everyone", "not 为状语"),
      p("predicate", "agrees with"),
      p("object", "this view"),
    ],
  ),
  "campus-exam-l5-s4": g(
    "状 + 主 + 谓（被动）",
    [
      p("connector", "As a result", "结果状语"),
      p("subject", "the project"),
      p("predicate", "was delayed", "被动语态"),
    ],
  ),
  "campus-exam-l5-s5": g(
    "状 + 主 + 谓 + 状",
    [
      p("connector", "For example"),
      p("subject", "many students", "many 为定语"),
      p("predicate", "study"),
      p("adverbial", "late at night", "时间"),
    ],
  ),
  "campus-exam-l5-s6": g(
    "状 + 主 + 状 + 谓",
    [
      p("connector", "In conclusion"),
      p("subject", "hard work", "hard 为定语"),
      p("adverbial", "always", "频率"),
      p("predicate", "pays off", "固定搭配"),
    ],
  ),
  "campus-exam-l5-s7": g(
    "状 + 主 + 系 + 表",
    [
      p("adverbial", "Compared with the past", "比较状语"),
      p("subject", "life"),
      p("predicate", "is"),
      p("predicative", "much easier", "much 为状语"),
    ],
  ),
  "campus-exam-l5-s8": g(
    "连接语 + 主 + 谓 + 状 + 状",
    [
      p("connector", "Therefore"),
      p("subject", "we"),
      p("predicate", "should think", "should 为情态动词"),
      p("adverbial", "twice", "次数"),
      p("adverbial", "before acting", "时间"),
    ],
  ),

  // 旅行英语 · 机场与入境
  "travel-talk-l1-s1": g(
    "疑问词 + 助动词 + 主 + 谓 + 状",
    [
      p("adverbial", "Where", "地点"),
      p("auxiliary", "can"),
      p("subject", "I"),
      p("predicate", "check in", "固定搭配"),
      p("adverbial", "for my flight", "目的"),
    ],
  ),
  "travel-talk-l1-s2": g(
    "主 + 系 + 表",
    [
      p("subject", "this"),
      p("predicate", "Is"),
      p("predicative", "the line"),
      p("attributive", "for security", "后置定语修饰 line"),
    ],
  ),
  "travel-talk-l1-s3": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "'d like", "would like"),
      p("object", "a window seat", "window 为定语"),
      p("other", "please", "礼貌用语"),
    ],
  ),
  "travel-talk-l1-s4": g(
    "疑问词 + 助动词 + 主 + 谓",
    [
      p("adverbial", "How long", "时间长度"),
      p("auxiliary", "will"),
      p("subject", "the flight"),
      p("predicate", "take"),
    ],
  ),
  "travel-talk-l1-s5": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "have"),
      p("object", "nothing"),
      p("attributive", "to declare", "不定式作后置定语修饰 nothing"),
    ],
  ),
  "travel-talk-l1-s6": g(
    "主 + 谓 + 状",
    [
      p("subject", "My luggage", "My 为定语"),
      p("predicate", "hasn't arrived", "现在完成时"),
      p("adverbial", "yet", "时间"),
    ],
  ),
  "travel-talk-l1-s7": g(
    "助动词 + 主 + 谓 + 宾 + 宾补",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "help"),
      p("object", "me"),
      p("complement", "find gate twelve", "宾语补足语"),
    ],
  ),
  "travel-talk-l1-s8": g(
    "疑问词 + 助动词 + 主 + 谓",
    [
      p("adverbial", "What time", "时间"),
      p("auxiliary", "does"),
      p("subject", "boarding", "动名词作主语"),
      p("predicate", "start"),
    ],
  ),

  // 旅行英语 · 酒店入住
  "travel-talk-l2-s1": g(
    "主 + 谓 + 宾 + 定",
    [
      p("subject", "I"),
      p("predicate", "have"),
      p("object", "a reservation"),
      p("attributive", "under the name Chen", "后置定语修饰 reservation"),
    ],
  ),
  "travel-talk-l2-s2": g(
    "主 + 谓（被动）+ 状",
    [
      p("subject", "Breakfast"),
      p("predicate", "is included", "被动语态"),
      p("adverbial", "in the price", "范围"),
    ],
  ),
  "travel-talk-l2-s3": g(
    "助动词 + 主 + 谓 + 宾 + 定",
    [
      p("auxiliary", "Could"),
      p("subject", "I"),
      p("predicate", "have"),
      p("object", "a room"),
      p("attributive", "with a view", "后置定语修饰 room"),
    ],
  ),
  "travel-talk-l2-s4": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the Wi-Fi password", "Wi-Fi 为定语"),
      p("predicate", "is"),
      p("predicative", "What", "疑问词作表语"),
    ],
  ),
  "travel-talk-l2-s5": g(
    "主 + 谓（进行时）",
    [
      p("subject", "The air conditioner"),
      p("predicate", "isn't working", "现在进行时否定"),
    ],
  ),
  "travel-talk-l2-s6": g(
    "助动词 + 主 + 谓 + 宾 + 宾补",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "send"),
      p("object", "someone"),
      p("complement", "to fix it", "宾语补足语/目的"),
    ],
  ),
  "travel-talk-l2-s7": g(
    "助动词 + 主 + 谓 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "check out"),
      p("adverbial", "a little later", "时间"),
    ],
  ),
  "travel-talk-l2-s8": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "call"),
      p("object", "a taxi"),
      p("adverbial", "for me", "目的/服务对象"),
    ],
  ),

  // 旅行英语 · 城市观光
  "travel-talk-l3-s1": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the must-see places", "must-see 为定语"),
      p("predicate", "are"),
      p("predicative", "What"),
      p("adverbial", "here", "地点"),
    ],
  ),
  "travel-talk-l3-s2": g(
    "疑问词 + 助动词 + 主 + 谓",
    [
      p("adverbial", "How much", "价格"),
      p("auxiliary", "does"),
      p("subject", "the city pass", "city 为定语"),
      p("predicate", "cost"),
    ],
  ),
  "travel-talk-l3-s3": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "the museum"),
      p("predicate", "Is"),
      p("predicative", "open"),
      p("adverbial", "on Sundays", "时间"),
    ],
  ),
  "travel-talk-l3-s4": g(
    "主 + 谓 + 宾（不定式）",
    [
      p("subject", "We"),
      p("predicate", "'d like", "would like"),
      p("object", "to join a walking tour", "walking 为定语"),
    ],
  ),
  "travel-talk-l3-s5": g(
    "主 + 系 + 表",
    [
      p("subject", "This view", "This 为定语"),
      p("predicate", "is"),
      p("predicative", "absolutely stunning", "absolutely 为状语"),
    ],
  ),
  "travel-talk-l3-s6": g(
    "助动词 + 主 + 谓 + 宾 + 定",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "take"),
      p("object", "a photo"),
      p("attributive", "of us", "后置定语修饰 photo"),
    ],
  ),
  "travel-talk-l3-s7": g(
    "疑问词 + 助动词 + 主 + 谓 + 宾",
    [
      p("adverbial", "Where", "地点"),
      p("auxiliary", "can"),
      p("subject", "I"),
      p("predicate", "buy"),
      p("object", "a local SIM card", "local 为定语"),
    ],
  ),
  "travel-talk-l3-s8": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the best way", "best 为定语"),
      p("predicate", "'s"),
      p("predicative", "What"),
      p("attributive", "to get downtown", "不定式作后置定语"),
    ],
  ),

  // 旅行英语 · 应急求助
  "travel-talk-l4-s1": g(
    "主 + 谓 + 宾从",
    [
      p("subject", "I"),
      p("predicate", "think"),
      p("object", "I left my phone in the taxi", "宾语从句：I 主语 / left 谓语 / my phone 宾语 / in the taxi 状语"),
    ],
  ),
  "travel-talk-l4-s2": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "call"),
      p("object", "the police"),
      p("adverbial", "for me", "目的/服务对象"),
    ],
  ),
  "travel-talk-l4-s3": g(
    "主 + 谓 + 宾（不定式）+ 状",
    [
      p("subject", "I"),
      p("predicate", "need"),
      p("object", "to see a doctor", "不定式作宾语"),
      p("adverbial", "right away", "时间"),
    ],
  ),
  "travel-talk-l4-s4": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the nearest pharmacy", "nearest 为定语"),
      p("predicate", "is"),
      p("predicative", "Where"),
    ],
  ),
  "travel-talk-l4-s5": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "lost"),
      p("object", "my passport", "my 为定语"),
      p("adverbial", "this afternoon", "时间"),
    ],
  ),
  "travel-talk-l4-s6": g(
    "There be + 主 + 状",
    [
      p("predicate", "Is there", "存在句谓语"),
      p("subject", "a hospital"),
      p("adverbial", "near here", "地点"),
    ],
  ),
  "travel-talk-l4-s7": g(
    "主 + 系 + 表",
    [
      p("subject", "My friend", "My 为定语"),
      p("predicate", "is"),
      p("predicative", "allergic to peanuts", "固定搭配 be allergic to"),
    ],
  ),
  "travel-talk-l4-s8": g(
    "助动词 + 主 + 谓 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "speak"),
      p("adverbial", "a little more slowly", "程度/方式"),
    ],
  ),

  // 旅行英语 · 告别返程
  "travel-talk-l5-s1": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "had"),
      p("object", "a wonderful time", "wonderful 为定语"),
      p("adverbial", "here", "地点"),
    ],
  ),
  "travel-talk-l5-s2": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Thank"),
      p("object", "you"),
      p("adverbial", "for showing me around", "原因/感谢对象"),
    ],
  ),
  "travel-talk-l5-s3": g(
    "主 + 谓 + 宾从",
    [
      p("subject", "I"),
      p("predicate", "hope"),
      p("object", "we can meet again someday", "宾语从句：we 主语 / can meet 谓语 / again someday 状语"),
    ],
  ),
  "travel-talk-l5-s4": g(
    "助动词 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "I"),
      p("predicate", "get"),
      p("object", "a late checkout", "late 为定语"),
      p("adverbial", "tomorrow", "时间"),
    ],
  ),
  "travel-talk-l5-s5": g(
    "主 + 谓 + 状",
    [
      p("subject", "My flight", "My 为定语"),
      p("predicate", "leaves"),
      p("adverbial", "at seven in the morning", "时间"),
    ],
  ),
  "travel-talk-l5-s6": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Have"),
      p("object", "a safe trip", "safe 为定语"),
      p("adverbial", "home", "方向/地点"),
    ],
  ),
  "travel-talk-l5-s7": g(
    "祈使句：谓 + 宾 + 状从",
    [
      p("predicate", "Let's take", "建议/祈使"),
      p("object", "a group photo", "group 为定语"),
      p("adverbial", "before we leave", "时间状语从句"),
    ],
  ),
  "travel-talk-l5-s8": g(
    "主 + 谓 + 状 + 状",
    [
      p("subject", "I"),
      p("predicate", "'ll come back", "will come back"),
      p("adverbial", "definitely", "程度"),
      p("adverbial", "next year", "时间"),
    ],
  ),

  // 扩充关卡新增句子
  "daily-basics-l1-s9": g(
    "疑问词 + 系 + 主",
    [
      p("adverbial", "Where", "来源/地点"),
      p("predicate", "are", "系动词"),
      p("subject", "you"),
    ],
    "Where are you from? 是询问来自哪里的固定句型。",
  ),
  "daily-basics-l1-s10": g(
    "疑问词 + 助动 + 主 + 谓 + 状",
    [
      p("adverbial", "How long", "时间长度"),
      p("auxiliary", "have"),
      p("subject", "you"),
      p("predicate", "been", "be 的过去分词"),
      p("adverbial", "here", "地点"),
    ],
    "现在完成时 have been 表示从过去持续到现在。",
  ),
  "daily-basics-l1-s11": g(
    "疑问词 + 助动 + 主 + 谓 + 宾",
    [
      p("object", "What", "疑问词作宾语"),
      p("auxiliary", "do"),
      p("subject", "you"),
      p("predicate", "think of", "固定搭配"),
      p("object", "this city", "this 为定语"),
    ],
    "think of 表示“认为、觉得”。",
  ),
  "daily-basics-l1-s12": g(
    "主 + 系 + 表",
    [
      p("subject", "It", "形式主语"),
      p("predicate", "was"),
      p("predicative", "nice"),
      p("subject", "talking to you", "真正主语/动名词短语"),
    ],
    "It 是形式主语，真正的主语是 talking to you。",
  ),
  "daily-basics-l2-s9": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could", "礼貌请求"),
      p("subject", "I"),
      p("predicate", "get"),
      p("object", "it"),
      p("adverbial", "with less ice", "伴随/方式"),
    ],
  ),
  "daily-basics-l2-s10": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "have"),
      p("object", "this"),
      p("adverbial", "to go", "方式，表示打包带走"),
    ],
    "to go 是口语里“打包带走”的固定表达。",
  ),
  "daily-basics-l2-s11": g(
    "疑问词 + 助动 + 主 + 谓",
    [
      p("object", "What", "疑问词作宾语"),
      p("auxiliary", "would", "礼貌请求"),
      p("subject", "you"),
      p("predicate", "recommend"),
    ],
  ),
  "daily-basics-l2-s12": g(
    "助动 + 主 + 谓 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "we"),
      p("predicate", "pay"),
      p("adverbial", "separately", "方式"),
    ],
  ),
  "daily-basics-l3-s9": g(
    "主 + 谓 + 状",
    [
      p("subject", "Which line", "Which 为定语"),
      p("predicate", "goes"),
      p("adverbial", "downtown", "方向"),
    ],
    "downtown 可以作副词，表示“往市中心”。",
  ),
  "daily-basics-l3-s10": g(
    "疑问词 + 助动 + 主 + 谓 + 状",
    [
      p("adverbial", "How long", "时间长度"),
      p("auxiliary", "does"),
      p("subject", "it"),
      p("predicate", "take"),
      p("adverbial", "by taxi", "方式"),
    ],
    "It takes + 时间 + to do 是常用句型。",
  ),
  "daily-basics-l3-s11": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "it"),
      p("predicate", "Is"),
      p("predicative", "far"),
      p("adverbial", "from here", "距离"),
    ],
  ),
  "daily-basics-l3-s12": g(
    "助动 + 主 + 谓 + 状",
    [
      p("auxiliary", "Am"),
      p("subject", "I"),
      p("predicate", "going"),
      p("adverbial", "in the right direction", "方向；right 为定语"),
    ],
  ),
  "daily-basics-l4-s9": g(
    "助动 + 主 + 谓 + 状",
    [
      p("auxiliary", "Does"),
      p("subject", "this"),
      p("predicate", "come"),
      p("adverbial", "in a different color", "范围/方式"),
    ],
    "come in + 颜色/尺寸 表示“有某种颜色/尺寸”。",
  ),
  "daily-basics-l4-s10": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "your return policy", "your/return 为定语"),
      p("predicate", "is"),
      p("predicative", "What", "疑问词作表语"),
    ],
  ),
  "daily-basics-l4-s11": g(
    "主 + 系 + 表",
    [
      p("subject", "this"),
      p("predicate", "Is"),
      p("predicative", "on sale", "固定搭配"),
    ],
    "on sale 表示“打折出售”。",
  ),
  "daily-basics-l4-s12": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "gift-wrap"),
      p("object", "it"),
      p("adverbial", "for me", "目的/服务对象"),
    ],
  ),
  "daily-basics-l5-s9": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "we"),
      p("predicate", "move"),
      p("object", "the meeting"),
      p("adverbial", "to Friday", "时间/方向"),
    ],
  ),
  "daily-basics-l5-s10": g(
    "主 + 谓 + 双宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "'ll send", "will send"),
      p("object", "you", "间接宾语"),
      p("object", "my feedback", "直接宾语"),
      p("adverbial", "tomorrow", "时间"),
    ],
    "send sb sth 双宾语结构。",
  ),
  "daily-basics-l5-s11": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Do"),
      p("subject", "you"),
      p("predicate", "want"),
      p("object", "to grab lunch", "不定式作宾语"),
      p("adverbial", "together", "方式"),
    ],
    "grab lunch 是口语里“随便吃点午饭”。",
  ),
  "daily-basics-l5-s12": g(
    "疑问词 + 助动 + 主 + 谓 + 状",
    [
      p("object", "What", "疑问词作宾语"),
      p("auxiliary", "are"),
      p("subject", "you"),
      p("predicate", "doing"),
      p("adverbial", "this weekend", "时间"),
    ],
  ),
  "campus-exam-l1-s9": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "say"),
      p("object", "that"),
      p("adverbial", "one more time", "频率"),
    ],
  ),
  "campus-exam-l1-s10": g(
    "疑问词 + 助动 + 主 + 谓 + 宾",
    [
      p("object", "What", "疑问词作宾语"),
      p("adverbial", "exactly", "程度"),
      p("auxiliary", "do"),
      p("subject", "we"),
      p("predicate", "need"),
      p("object", "to hand in", "不定式作宾语"),
    ],
    "hand in 表示“上交（作业）”。",
  ),
  "campus-exam-l1-s11": g(
    "主 + 谓 + 宾",
    [
      p("subject", "Who"),
      p("predicate", "wants"),
      p("object", "to take the first part", "不定式作宾语；first 为定语"),
    ],
  ),
  "campus-exam-l1-s12": g(
    "助动 + 主 + 系 + 表",
    [
      p("auxiliary", "Will"),
      p("subject", "this"),
      p("predicate", "be"),
      p("predicative", "on the exam", "范围"),
    ],
  ),
  "campus-exam-l2-s9": g(
    "疑问词 + 助动 + 主 + 谓 + 宾",
    [
      p("adverbial", "How", "方式"),
      p("auxiliary", "do"),
      p("subject", "I"),
      p("predicate", "sign up for", "固定搭配"),
      p("object", "the club"),
    ],
    "sign up for 表示“报名参加”。",
  ),
  "campus-exam-l2-s10": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "borrow"),
      p("object", "this book"),
      p("adverbial", "for two weeks", "时间"),
    ],
  ),
  "campus-exam-l2-s11": g(
    "主 + 系 + 表",
    [
      p("subject", "The shower", "in my dorm 为后置定语"),
      p("predicate", "is"),
      p("predicative", "broken"),
    ],
  ),
  "campus-exam-l2-s12": g(
    "助动 + 主 + 谓 + 状",
    [
      p("auxiliary", "Are"),
      p("subject", "you"),
      p("predicate", "going"),
      p("adverbial", "to the campus event", "方向/地点；campus 为定语"),
    ],
  ),
  "campus-exam-l3-s9": g(
    "主 + 谓",
    [
      p("subject", "The number of online learners", "of... 为后置定语"),
      p("predicate", "has increased", "现在完成时"),
    ],
    "the number of 表示“……的数量”，谓语用单数。",
  ),
  "campus-exam-l3-s10": g(
    "主 + 系 + 表",
    [
      p("subject", "One reason for this", "for this 为后置定语"),
      p("predicate", "is"),
      p("predicative", "the low cost"),
    ],
  ),
  "campus-exam-l3-s11": g(
    "主 + 谓 + 宾 + 宾补",
    [
      p("subject", "We"),
      p("predicate", "should encourage", "should 为情态动词"),
      p("object", "students"),
      p("complement", "to read more", "宾语补足语"),
    ],
    "encourage sb to do sth 表示“鼓励某人做某事”。",
  ),
  "campus-exam-l3-s12": g(
    "状 + 主 + 系 + 表",
    [
      p("adverbial", "Compared with last year", "比较状语"),
      p("subject", "the results"),
      p("predicate", "are"),
      p("predicative", "better"),
    ],
  ),
  "campus-exam-l4-s9": g(
    "主 + 谓 + 宾",
    [
      p("subject", "I"),
      p("predicate", "couldn't agree with", "否定 + 固定搭配"),
      p("object", "you"),
    ],
    "couldn't agree more 是“完全同意”的固定表达。",
  ),
  "campus-exam-l4-s10": g(
    "让步从句 + 主句",
    [
      p("adverbial", "While I understand your concern", "让步状语从句"),
      p("subject", "I", "主句主语"),
      p("predicate", "disagree"),
    ],
    "While 在这里表示“虽然”，引导让步状语从句。",
  ),
  "campus-exam-l4-s11": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Take", "祈使句"),
      p("object", "my experience"),
      p("adverbial", "as an example", "方式"),
    ],
  ),
  "campus-exam-l4-s12": g(
    "连接语 + 主 + 谓 + 宾",
    [
      p("connector", "To sum up", "总结连接语"),
      p("subject", "both sides"),
      p("predicate", "have"),
      p("object", "a point"),
    ],
    "have a point 表示“有道理”。",
  ),
  "campus-exam-l5-s9": g(
    "让步从句 + 主句",
    [
      p("adverbial", "Although the plan is good", "让步状语从句"),
      p("subject", "it", "主句主语"),
      p("predicate", "costs"),
      p("adverbial", "too much", "程度"),
    ],
  ),
  "campus-exam-l5-s10": g(
    "主 + 系 + 表（表语从句）",
    [
      p("subject", "The reason"),
      p("predicate", "is"),
      p("predicative", "that we lack enough time", "表语从句"),
    ],
    "The reason is that... 是说明原因的常用句型。",
  ),
  "campus-exam-l5-s11": g(
    "连接语 + 主 + 谓 + 宾",
    [
      p("connector", "Moreover", "递进连接语"),
      p("subject", "the results"),
      p("predicate", "exceeded"),
      p("object", "our expectations"),
    ],
  ),
  "campus-exam-l5-s12": g(
    "独立主格 + 主 + 谓",
    [
      p("adverbial", "All things considered", "独立主格/状语"),
      p("subject", "we"),
      p("predicate", "should move forward", "should 为情态动词"),
    ],
  ),
  "travel-talk-l1-s9": g(
    "助动 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "check in", "固定搭配"),
      p("object", "this bag"),
    ],
    "check in 表示“办理托运/登机手续”。",
  ),
  "travel-talk-l1-s10": g(
    "主 + 谓",
    [
      p("subject", "the gate"),
      p("predicate", "Has changed", "现在完成时"),
    ],
  ),
  "travel-talk-l1-s11": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Do"),
      p("subject", "I"),
      p("predicate", "need"),
      p("object", "to transfer", "不定式作宾语"),
      p("adverbial", "in Tokyo", "地点"),
    ],
  ),
  "travel-talk-l1-s12": g(
    "主 + 系 + 表（疑问）",
    [
      p("subject", "the purpose of your visit", "of... 为后置定语"),
      p("predicate", "is"),
      p("predicative", "What"),
    ],
  ),
  "travel-talk-l2-s9": g(
    "助动 + 主 + 谓 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "I"),
      p("predicate", "upgrade"),
      p("adverbial", "to a larger room", "方向/目标；larger 为定语"),
    ],
  ),
  "travel-talk-l2-s10": g(
    "疑问词 + 主 + 谓（被动）",
    [
      p("adverbial", "What time", "时间"),
      p("subject", "breakfast"),
      p("predicate", "is served", "被动语态"),
    ],
  ),
  "travel-talk-l2-s11": g(
    "主 + 系 + 表 + 状",
    [
      p("subject", "The Wi-Fi"),
      p("predicate", "is"),
      p("predicative", "very slow"),
      p("adverbial", "in my room", "地点"),
    ],
  ),
  "travel-talk-l2-s12": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Could"),
      p("subject", "you"),
      p("predicate", "keep"),
      p("object", "my bags"),
      p("adverbial", "after checkout", "时间"),
    ],
  ),
  "travel-talk-l3-s9": g(
    "疑问词 + 助动 + 主 + 谓 + 宾",
    [
      p("adverbial", "Where", "地点"),
      p("auxiliary", "can"),
      p("subject", "I"),
      p("predicate", "buy"),
      p("object", "tickets for the tour", "for... 为后置定语"),
    ],
  ),
  "travel-talk-l3-s10": g(
    "助动 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Does"),
      p("subject", "this ticket"),
      p("predicate", "include"),
      p("object", "a guide"),
    ],
  ),
  "travel-talk-l3-s11": g(
    "助动 + 主 + 谓 + 宾 + 状",
    [
      p("auxiliary", "Can"),
      p("subject", "I"),
      p("predicate", "use"),
      p("object", "this card"),
      p("adverbial", "on the subway", "地点/方式"),
    ],
  ),
  "travel-talk-l3-s12": g(
    "助动 + 主 + 谓 + 宾",
    [
      p("auxiliary", "Would", "礼貌请求"),
      p("subject", "you"),
      p("predicate", "mind"),
      p("object", "taking a picture of us", "动名词作宾语；of us 为后置定语"),
    ],
    "Would you mind doing...? 表示“你介意做……吗？”",
  ),
  "travel-talk-l4-s9": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "Someone"),
      p("predicate", "stole"),
      p("object", "my wallet"),
      p("adverbial", "on the bus", "地点"),
    ],
  ),
  "travel-talk-l4-s10": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "need"),
      p("object", "an ambulance"),
      p("adverbial", "as soon as possible", "时间"),
    ],
  ),
  "travel-talk-l4-s11": g(
    "主 + 系 + 表",
    [
      p("subject", "She"),
      p("predicate", "is"),
      p("predicative", "allergic to seafood", "固定搭配"),
    ],
    "be allergic to 表示“对……过敏”。",
  ),
  "travel-talk-l4-s12": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "I"),
      p("predicate", "lost"),
      p("object", "my ID card"),
      p("adverbial", "yesterday", "时间"),
    ],
  ),
  "travel-talk-l5-s9": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Thank"),
      p("object", "you"),
      p("adverbial", "for making my trip so special", "原因/感谢对象"),
    ],
  ),
  "travel-talk-l5-s10": g(
    "主 + 谓 + 宾 + 状",
    [
      p("subject", "You"),
      p("predicate", "should come and visit", "should 为情态动词"),
      p("object", "me"),
      p("adverbial", "next time", "时间"),
    ],
  ),
  "travel-talk-l5-s11": g(
    "祈使句：谓 + 宾 + 状",
    [
      p("predicate", "Let's take", "建议/祈使"),
      p("object", "one last photo", "last 为定语"),
      p("adverbial", "together", "方式"),
    ],
  ),
  "travel-talk-l5-s12": g(
    "主 + 谓 + 宾（不定式）",
    [
      p("subject", "I"),
      p("predicate", "hope"),
      p("object", "to see you again soon", "不定式作宾语；again soon 为状语"),
    ],
  ),
};

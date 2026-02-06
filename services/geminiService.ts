
/**
 * 播放单词语音（调用有道语音接口）
 * type=2 为美音，type=1 为英音
 */
export const playAudio = (word: string) => {
  if (!word) return;
  const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;
  const audio = new Audio(audioUrl);
  audio.play().catch(e => console.error("语音播放失败", e));
};

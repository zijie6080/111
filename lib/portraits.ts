/**
 * Real portrait images for each persona.
 *
 * We hotlink public-domain / freely-licensed images from Wikimedia Commons via the
 * stable `Special:FilePath` endpoint (which 302-redirects to the current upload URL).
 * This avoids bundling binaries and always serves the canonical file.
 *
 * If a file ever fails to load, <Avatar/> falls back to an elegant monogram, so the
 * UI never breaks. To override, drop a local file in /public/avatars and point the
 * value at "/avatars/<id>.jpg".
 *
 * Map: persona id -> Wikimedia Commons file name (without the "File:" prefix).
 */
const COMMONS_FILE: Record<string, string> = {
  // —— 中国 ——
  confucius: "Confucius Tang Dynasty Wu Daozi.jpg",
  laozi: "Zhang Lu-Laozi Riding an Ox.jpg",
  zhuangzi: "Zhuangzi.gif",
  sunzi: "Enchoen27n3200.jpg",
  qinshihuang: "Qinshihuang.jpg",
  libai: "Li Bai Strolling.jpg",
  dufu: "Du Fu.jpg",
  sushi: "Su Shi.jpg",
  zhugeliang: "Zhuge Liang Sancai Tuhui.jpg",
  wangyangming: "Wang Yangming.jpg",
  luxun: "Lu Xun 1930.jpg",
  brucelee: "Bruce Lee 1973.jpg",
  // —— 西方 ——
  socrates: "Socrates Louvre.jpg",
  plato: "Plato Silanion Musei Capitolini MC1377.jpg",
  aristotle: "Aristotle Altemps Inv8575.jpg",
  nietzsche: "Nietzsche187a.jpg",
  einstein: "Albert Einstein Head.jpg",
  newton: "GodfreyKneller-IsaacNewton-1689.jpg",
  darwin: "Charles Darwin seated crop.jpg",
  curie: "Marie Curie c1920.jpg",
  turing: "Alan Turing Aged 16.jpg",
  shakespeare: "Shakespeare.jpg",
  tolstoy: "L.N.Tolstoy Prokudin-Gorsky.jpg",
  hemingway: "Ernest Hemingway 1950.jpg",
  davinci: "Leonardo self.jpg",
  vangogh: "Vincent van Gogh - Self-Portrait - Google Art Project.jpg",
  beethoven: "Beethoven.jpg",
  lincoln: "Abraham Lincoln O-77 matte collodion print.jpg",
  napoleon:
    "Jacques-Louis David - The Emperor Napoleon in His Study at the Tuileries - Google Art Project.jpg",
  jobs: "Steve Jobs Headshot 2010-CROP.jpg",
};

/** Build a hotlinkable Wikimedia portrait URL for a persona id (or "" if none). */
export function portraitUrl(id: string, width = 640): string {
  const file = COMMONS_FILE[id];
  if (!file) return "";
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
    file
  )}?width=${width}`;
}

// content/ (쪽 데이터·그림·손으로 만든 쪽) → src/data/pages.json, src/data/home.json, src/app/note.css
// 실행: npm run content
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const C = path.join(ROOT, "content");
const OUT = path.join(ROOT, "src", "data");
const r = f => fs.readFileSync(path.join(C, f), "utf8");
const sv = n => r("svg/" + n + ".svg");
const load = f => { const p = path.join(C, f); delete require.cache[require.resolve(p)]; return require(p); };
const g = load("gen.js");

// ── 쪽 데이터 모으기
const D0 = load("d0.js"), D1 = load("d1.js"), D2 = load("d2.js"), D3 = load("d3.js"), D4 = load("d4.js"), D5 = load("d5.js");
const EX = load("d_extra.js"); D0.push(...load("d0_extra.js")); D1.push(...EX[1]); D3.push(...EX[3]); D5.push(...EX[5]);
const by = arr => Object.fromEntries(arr.map(p => [p.id, p]));
const P = { ...by(D0), ...by(D1), ...by(D2), ...by(D3), ...by(D4), ...by(D5) };
// 직접 그린 그림
Object.assign(P["3-1"], { svgH: "선은 색마다 제자리로", svg: sv("g20"), svgNote: "<b>1 갈색 상선(L)</b> 전기가 오는 선 · <b>2 초록노랑 접지선(PE)</b> 새는 전기를 땅으로 · <b>3 파랑 중성선(N)</b> 쓰고 돌아가는 선. 떼기 전에 찍은 사진과 같은 자리로 옮겨요." });
Object.assign(P["1-6"], { svgH: "구멍 옆 금속 클립을 찾아봐요", svg: sv("g08") });
Object.assign(P["1-5"], { svg2H: "오래된 집은 색이 다를 수 있어요", svg2: sv("g07b") });
Object.assign(P["2-1"], { svgH: "세 번 대 보면 확실해요", svg: sv("g12") });
Object.assign(P["2-2"], { svgH: "다이얼은 여기에", svg: sv("g13") });
Object.assign(P["2-3"], { svgH: "한 가닥만 물어야 해요", svg: sv("g14") });
Object.assign(P["3-2"], { svgH: "두 스위치는 이렇게 이어져요", svg: sv("g21") });
Object.assign(P["4-3"], { svgH: "한눈에 보는 세 가지 사고", svg: sv("g30") });
Object.assign(P["4-4"], { svgH: "멀쩡한 퓨즈와 끊어진 퓨즈", svg: sv("g31") });
Object.assign(P["5-8"], { svgH: "관리실이 우리 집을 바로 아는 이유", svg: sv("g41") });
Object.assign(P["5-9"], { svgH: "이 순서로, 세 가지만", svg: sv("g59") });
Object.assign(P["3-10"], { rawH: "좋은 견적서는 이렇게 생겼어요 (내역서형)", raw: r("quote.html"), svgH: "견적서 받으면 이것만", svg: sv("g310") });
P["3-10"].water = "같은 공사인데 견적이 두 배씩 차이 나는 건 견적 방식이 달라서인 경우가 많아요. '총 얼마'로 뭉친 견적(일식)보다, 자재와 인건비를 줄마다 나눈 견적(내역서형)이 비교하기도 따지기도 쉬워요.";
for (const f of ["patch.js", "patch2.js", "patch3.js", "patch4.js", "patch5.js", "patch6.js", "patch7.js", "patch8.js", "patch9.js", "patch10.js", "patch11.js", "patch12.js", "patch13.js", "patch14.js", "patch15.js", "patch16.js"]) load(f)(P);

// ── 글(article) 나누기
const splitArticles = html => (html.match(/<article[\s\S]*?<\/article>/g) || []);
const idOf = a => (a.match(/id="p([0-9]+-[0-9]+)"/) || [])[1];
const titleOf = a => { const m = a.match(/<h1>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<span>/, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : ""; };

const parts = [];
// 0부, 2~4부
const genPart = (D, n, name, prev) => splitArticles(g(D, n, name, prev, null));
// 1부: 손으로 만든 1-1~1-3 + 데이터
const h11 = splitArticles(r("p1-1.body.html").replace('aria-label="노트 1-1쪽"', 'id="p1-1" aria-label="1-1쪽"'));
const h123 = splitArticles(r("p1-23.body.html"));
const part1 = [...h11, ...h123, ...genPart(D1, 1, "우리 집 전기", { id: "1-3", t1: "", t2: "" })]
  .map(a => a.replace("__IMG__", "/img/g03.webp").replace("__IMG04__", "/img/g04.webp").replace("__IMG05__", "/img/panel.webp"));
// 5부: 손으로 만든 5-1·5-2 + 데이터
const elb = r("elb-trip.src.html");
const part5 = [...splitArticles(elb).map(a => a.replace("__IMG__", "/img/panel.webp")), ...genPart(D5, 5, "고장", { id: "5-2", t1: "", t2: "" })];

const PARTS = [[0, "시작하며", genPart(D0, 0, "시작하며", null)], [1, "우리 집 전기", part1], [2, "공구와 재료", genPart(D2, 2, "공구와 재료", null)],
  [3, "공사할 때", genPart(D3, 3, "공사할 때", null)], [4, "분전반과 보호", genPart(D4, 4, "분전반과 보호", null)], [5, "고장", part5]];

const pages = [];
for (const [n, name, arts] of PARTS) for (const a of arts) {
  const id = idOf(a);
  if (!id) throw new Error("id 없는 글: " + a.slice(0, 80));
  let html = a.replace(/src="data:image\/[^"]+"/g, 'src=""')
    .replace(/href="#p([0-9]+-[0-9]+)"/g, 'href="/$1"');
  const sub = ((a.match(/<header class="title">[\s\S]*?<p>([\s\S]*?)<\/p>/) || [])[1] || "").replace(/<[^>]+>/g, "").trim();
  pages.push({ id, part: n, partName: name, title: titleOf(a), sub, hands: /class="hands"/.test(a), html });
}
// 제목 단계: 할 일 순서·보낼 문장은 크게(sec-main), 수도 비유·낱말은 작게(sec-minor). 0-1·0-4는 낱말이 본문이라 그대로
for (const pg of pages) pg.html = pg.html.replace(/<section([^>]*)>([\s\S]*?)<\/section>/g, (m, at, body) => {
  let k = "";
  if (/class="say(-box)?"/.test(at) || /<ol class="order"/.test(body)) k = "sec-main";
  else if (/<h2 class="sec-h"[^>]*>수도로 말하면</.test(body) && !/<svg|<img/.test(body)) k = "sec-minor sec-water";
  else if (!/^0-[14]$/.test(pg.id) && /^\s*<h2[^>]*>[^<]*<\/h2>\s*<div class="words">/.test(body)) k = "sec-minor";
  if (!k) return m;
  return /class="/.test(at) ? `<section${at.replace('class="', 'class="' + k + " ")}>${body}</section>` : `<section class="${k}"${at}>${body}</section>`;
});
// 글 속 "1-3쪽" 같은 쪽 표시를 링크로 (태그 속성·기존 링크 안·자기 쪽은 건너뜀)
const allIds = new Set(pages.map(p => p.id));
for (const pg of pages) {
  let inA = 0;
  pg.html = pg.html.split(/(<[^>]+>)/).map(seg => {
    if (seg.startsWith("<")) { if (/^<a[\s>]/i.test(seg)) inA++; else if (/^<\/a>/i.test(seg)) inA = Math.max(0, inA - 1); return seg; }
    if (inA) return seg;
    return seg.replace(/([0-9]+-[0-9]+)쪽/g, (m, id) => allIds.has(id) && id !== pg.id ? `<a class="pref" href="/${id}">${m}</a>` : m);
  }).join("");
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "pages.json"), JSON.stringify(pages, null, 1));

// ── 첫 화면 데이터 (content/home.html 의 PARTS·CIRC·TAGS)
const home = r("home.html");
const grab = name => { const m = home.match(new RegExp("const " + name + "=(\\[[\\s\\S]*?\\]);\\n")); if (!m) throw new Error(name); return (0, eval)(m[1]); };
const H = { parts: grab("PARTS"), circles: grab("CIRC"), tags: grab("TAGS") };
const ids = new Set(pages.map(p => p.id));
for (const p of H.parts) for (const pg of p.pages) if (!ids.has(pg[0])) throw new Error("첫 화면에 있는데 쪽이 없음: " + pg[0]);
fs.writeFileSync(path.join(OUT, "home.json"), JSON.stringify(H, null, 1));

// ── 쪽 화면 CSS (.np 안으로 가둠)
let css = elb.slice(elb.indexOf("<style>") + 7, elb.indexOf("</style>"));
const extra = `
.svgbox svg{min-width:0}
.svgbox{cursor:zoom-in}
.svgbox.zoom{cursor:zoom-out}
.svgbox.zoom svg{min-width:600px}
.zoomhint{font-size:var(--fs-1);color:var(--muted);margin:2px 0 0}
@media (min-width:640px){.zoomhint{display:none}}
@media (max-width:480px){.svgbox{margin-inline:-12px}
.svgbox:not(.zoom) svg :is([font-size="11.5"],[font-size="12"],[font-size="12.5"],[font-size="13"],[font-size="13.5"],[font-size="14"],.s-sub,.s-wh,.s-ok,.s-bad,.s-txt){font-size:15.2px}}
.cases{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.cases li{border-top:1px solid var(--line);padding:10px 0 0;font-size:var(--fs-3);display:flex;flex-direction:column}
.cases li b{font-size:var(--fs-3)}
.cases li span{color:var(--muted)}
a{color:inherit}
.qwrap:focus-visible,.bil-wrap:focus-visible,.svgbox:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
button.zoomhint{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--paper);color:var(--ink);font:inherit;font-size:var(--fs-2);font-weight:700;padding:6px 12px;margin:4px 0 0;cursor:pointer}
button.zoomhint[aria-pressed="true"]{background:var(--green-soft);border-color:var(--green)}
button.zoomhint:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
.scr{position:absolute;transform:translate(-50%,-50%);font-family:Consolas,"SF Mono",monospace;font-weight:700;color:#1d2623;font-size:clamp(12px,3.4vw,22px);letter-spacing:.02em;white-space:nowrap;pointer-events:none}
.pref{color:var(--green);font-weight:700;text-decoration:underline;text-underline-offset:2px}
.warn-big{margin:12px 0;font-size:var(--fs-3);font-weight:500}
.warn-big b{font-weight:900}
mark.blank{background:rgba(245,166,35,.28);color:inherit;border-bottom:2px dashed var(--amber);border-radius:var(--r-1);padding:0 2px;font-weight:700}
.say-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
.say-act button{margin:0}
a.say-more{display:inline-block;border:1.5px solid var(--green);border-radius:var(--r-1);padding:8px 14px;font-weight:700;font-size:var(--fs-2);color:var(--green);text-decoration:none;background:var(--paper)}
a.say-more:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
#say{scroll-margin-top:72px}
.office{background:var(--panel);border-radius:var(--r-2);padding:12px 14px;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:start;font-size:var(--fs-3);line-height:1.6}
.office-k{font-size:var(--fs-2);font-weight:900;color:var(--ink);white-space:nowrap;padding-top:1px}
.office p{margin:0}
@media (max-width:480px){.office{grid-template-columns:1fr}}
.kind{display:block;width:fit-content;margin-bottom:6px;font-size:var(--fs-1);font-weight:900;line-height:1;padding:4px 7px;border-radius:var(--r-pill);border:1.5px solid}
.kind.kv{color:var(--water);border-color:var(--water);background:var(--water-soft)}
.kind.kh{color:#fff;border-color:var(--c-fill-green);background:var(--c-fill-green)}
.kind.kc{color:#fff;border-color:var(--c-fill-red);background:var(--c-fill-red)}
.hands{border-radius:var(--r-2);overflow:hidden;display:flex;flex-direction:column;background:var(--panel)}
.hands-row{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:10px 16px;font-size:var(--fs-3);line-height:1.6}
.hands-row:has(.stop){background:var(--coral-soft)}
@media (max-width:480px){.hands-row{grid-template-columns:1fr;gap:2px}}
.hands-row p{margin:0}
.hands-row ul{margin:6px 0 0;padding-left:18px}
.hands-row a{color:var(--green);font-weight:700}
.hands-k{font-size:var(--fs-2);font-weight:900;color:var(--ink)}
.hands-k.stop{color:var(--coral)}
.order h3,.quiz summary{word-break:keep-all}
.pref{white-space:nowrap}
#send{scroll-margin-top:72px}
.quiz{display:flex;flex-direction:column;gap:8px}
.quiz details{border:1.5px solid var(--line);border-radius:var(--r-2);background:var(--paper)}
.quiz summary{display:grid;grid-template-columns:34px 1fr auto;gap:12px;align-items:center;padding:10px 12px;cursor:pointer;font-weight:700;font-size:var(--fs-3);list-style:none}
.quiz summary::-webkit-details-marker{display:none}
.quiz summary::after{content:"답 보기";font-size:var(--fs-1);color:var(--green)}
.quiz details[open] summary::after{content:"접기"}
.quiz summary:focus-visible{outline:3px solid var(--amber);outline-offset:2px;border-radius:var(--r-2)}
.quiz p{margin:0;padding:0 12px 12px 58px;font-size:var(--fs-3);line-height:1.6}
.pager{display:flex;justify-content:space-between;gap:12px;font-size:var(--fs-2);font-weight:700;padding-block:4px 8px}
.pager a{text-decoration:none;color:var(--green)}
.pager a:last-child{text-align:right}
.cmp-wrap{overflow-x:auto;max-inline-size:100%}
.cmp-wrap:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
.cmp{border-collapse:separate;border-spacing:0;width:100%;font-size:var(--fs-2);line-height:1.45}
.cmp caption{text-align:left;font-size:var(--fs-1);color:var(--muted);padding-bottom:6px}
.cmp th,.cmp td{padding:8px 8px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left}
.cmp thead th{font-size:var(--fs-2);font-weight:900;border-bottom:2px solid var(--ink);white-space:nowrap}
.cmp tbody th{font-weight:700;color:var(--muted);white-space:nowrap;width:1%}
.cmp .c-amber{color:var(--c-amber-ink)}.cmp .c-coral{color:var(--coral)}.cmp .c-water{color:var(--water)}.cmp .c-green{color:var(--green)}
@media (max-width:480px){.cmp{font-size:var(--fs-2)}.cmp th,.cmp td{padding:7px 5px}.cmp thead th{white-space:normal}}
.flow{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;counter-reset:fl}
.flow li{counter-increment:fl;position:relative;border:1.5px solid var(--line);border-radius:var(--r-2);padding:10px 8px;display:flex;flex-direction:column;gap:3px;font-size:var(--fs-1);min-width:0;background:var(--paper)}
.flow li::before{content:counter(fl);display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--muted);color:#fff;font-size:var(--fs-1);font-weight:900}
.glance{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.glance a{display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--ink);border:1.5px solid var(--line);border-radius:var(--r-2);padding:8px;background:var(--paper);position:relative}
.glance a::before{content:"";position:absolute;left:84px;top:-1.5px;width:28px;height:3px;border-radius:var(--r-1);background:var(--acc)}
.glance a:hover{border-color:var(--acc)}
.glance a:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
.glance img{width:64px;height:64px;flex:none;object-fit:cover;border-radius:var(--r-1);background:#eef0f1}
.glance span{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 6px;min-width:0}
.glance b{font-size:var(--fs-3)}
.glance i{font-style:normal;color:var(--muted)}
.glance em{font-style:normal;font-weight:900;font-size:var(--fs-3);color:var(--acc)}
.glance .c-water{--acc:var(--water)}.glance .c-green{--acc:var(--green)}.glance .c-amber{--acc:var(--c-amber-ink)}.glance .c-ink{--acc:var(--ink)}
.photo{scroll-margin-top:72px}
@media (max-width:560px){.glance{grid-template-columns:minmax(0,1fr)}}
.flow.f4{grid-template-columns:repeat(4,minmax(0,1fr))}
.flow li.flow-me{border-color:var(--green);background:var(--green-soft)}
.flow li.flow-me::before{background:var(--green)}
.flow li:not(:last-child)::after{content:"→";position:absolute;right:-9px;top:50%;transform:translateY(-50%);color:var(--muted);font-weight:900;font-size:var(--fs-2);z-index:1}
.flow b{font-size:var(--fs-2)}
.flow span{color:var(--ink)}
.flow em{font-style:normal;font-size:var(--fs-1);color:var(--muted);margin-top:auto}
@media (max-width:560px){
  .flow,.flow.f4{grid-template-columns:minmax(0,1fr);gap:14px}
  .flow li{display:grid;grid-template-columns:24px 1fr;grid-template-rows:auto auto auto;column-gap:8px;padding:8px 10px}
  .flow li::before{grid-row:1/4}
  .flow li:not(:last-child)::after{content:"↓";right:auto;left:20px;top:auto;bottom:-15px;transform:none}
}
figcaption,.note,.pro{font-size:var(--fs-2)}
`;
css += extra;
const keyframes = (css.match(/@keyframes[^{]+\{[^{}]*\{[^}]*\}[^}]*\}/g) || []).join("\n");
css = css.replace(/@keyframes[^{]+\{[^{}]*\{[^}]*\}[^}]*\}/g, "");
css = css.replace(/:root:not\(\[data-theme="light"\]\)/g, "&")
  .replace(/:root\[data-theme="dark"\]/g, "&[data-theme=\"dark\"]")
  .replace(/:root/g, "&")
  .replace(/(^|[}\s])body\{/g, "$1&{")
  .replace(/\*\{box-sizing:border-box\}/, "&,& *{box-sizing:border-box}")
  .replace(/--font:"Noto Sans KR"/, "--font:var(--font-noto),\"Noto Sans KR\"");
const noteCss = "/* 자동 생성: scripts/build-content.cjs — 직접 고치지 말 것 */\n.np{min-height:100vh;\n" + css + "\n}\n" + keyframes + "\n";
fs.writeFileSync(path.join(ROOT, "src", "app", "note.css"), noteCss);

console.log("pages", pages.length, "· parts", PARTS.map(p => p[2].length).join(","));

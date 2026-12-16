(() => {
  "use strict";

  const { lessons, questions, lessonAliases = {} } = window.RebyuCatalog;
  const lines = value => String(value ?? "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const cells = value => String(value ?? "").split("|").map(cell => cell.trim());
  const rows = value => lines(value).map(cells);
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem("rebyu.content." + key)) ?? fallback; }
    catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem("rebyu.content." + key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  const lessonKey = (name, course = "") => "lesson:" + JSON.stringify([course, name]);
  const groups = catalog => {
    const grouped = new Map();
    for (const tool of Object.values(catalog)) {
      const group = tool.program ? tool.group + " · " + tool.program : tool.group;
      if (!grouped.has(group)) grouped.set(group, []);
      grouped.get(group).push(tool);
    }
    return [...grouped];
  };

  const css = [
    ":host{--tg:#3b3fd8;--tg-2:#6c70f2;--tg-ink:#2e318f;--tg-line:#c7caf2;--tg-soft:#e2e3f9;--tg-softer:#f3f4fc;--tg-wash:rgba(59,63,216,.09);--fg:#10162f;--fg-85:#363b55;--fg-80:#40455e;--muted:#5a6280;--card:#fff;--display:'Bricolage Grotesque',Inter,system-ui,sans-serif;display:block;color:var(--fg);font:inherit;min-width:0;width:100%}",
    "*{box-sizing:border-box} h2,h3,h4,p,figure,pre,ul,ol,dl,dd{margin:0} p,li,dd{white-space:pre-wrap}",
    "section,form,.stack{display:grid;gap:16px} .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))}",
    ".panel{padding:18px;border:1px solid var(--tg-line);border-radius:16px;background:var(--card);overflow-wrap:anywhere}",
    "label{display:grid;gap:6px;font-size:14px;font-weight:700;color:var(--fg)} small{font-weight:400;color:var(--muted)}",
    "button,input,textarea,select{font:inherit;color:inherit;max-width:100%}",
    "input,textarea,select{border:1px solid var(--tg-line);border-radius:12px;background:#fff;padding:10px 12px;min-width:0}",
    "input:focus,textarea:focus,select:focus{outline:2px solid var(--tg);outline-offset:1px;border-color:var(--tg)}",
    "input:not([type=radio]):not([type=checkbox]):not([type=range]),textarea,select{width:100%} textarea{resize:vertical} input[type=range]{accent-color:var(--tg)}",
    "button,summary{cursor:pointer}",
    "button{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--card);color:var(--fg);border:1px solid var(--tg-line);border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700;transition:transform .15s,box-shadow .15s,background .15s}",
    "button:hover:not(:disabled){transform:translateY(-1px);background:var(--tg-softer);box-shadow:0 3px 0 var(--tg-line)}",
    "button:disabled{opacity:.45;cursor:default} :focus-visible{outline:2px solid var(--tg);outline-offset:2px}",
    "output{display:block;font-weight:800;color:var(--tg-ink)} img,video,canvas{display:block;max-width:100%;border-radius:16px}",
    "video,canvas{width:100%} img{margin:0 auto;height:auto;max-height:560px;object-fit:contain}",
    "pre{overflow:auto} .scroll{overflow:auto}",
    // shared pieces
    ".kicker{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--tg-ink)}",
    ".body{font-size:15px;line-height:1.75;color:var(--fg-85)} .lead{font-size:17px;line-height:1.85;color:var(--fg-85)}",
    ".chip{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:12px;background:linear-gradient(140deg,var(--tg-2),var(--tg));color:#fff;font-family:var(--display);font-size:14px;font-weight:800;box-shadow:0 2px 0 #2a2d9e}",
    ".chip.sm{width:32px;height:32px;font-size:12px}",
    ".mini{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:12px;background:var(--tg-wash);color:var(--tg-ink);font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}",
    ".card{overflow:hidden;border:1px solid var(--tg-line);border-radius:16px;background:var(--card)}",
    ".band{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;padding:10px 16px;border-bottom:1px solid var(--tg-line);background:var(--tg-softer)}",
    ".pad{padding:16px} .split{border-top:1px solid var(--tg-line);padding:12px 16px}",
    // text blocks
    ".h-main{border-left:4px solid var(--tg);padding:4px 0 4px 16px;font-family:var(--display);font-size:28px;font-weight:800;line-height:1.2;letter-spacing:-.01em}",
    ".h-sub{font-size:20px;font-weight:700;line-height:1.35}",
    ".list{list-style:none;padding:0;display:grid;gap:8px} .list li{display:flex;gap:10px;font-size:17px;line-height:1.65;color:var(--fg)}",
    ".dot{flex:none;width:6px;height:6px;margin-top:.62em;border-radius:50%;background:var(--tg)}",
    ".num-sq{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:.18em;border-radius:6px;background:var(--tg-wash);color:var(--tg-ink);font-size:12px;font-weight:800}",
    ".media-text{display:grid;gap:32px;align-items:center;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))} .media-text h3{font-size:20px;font-weight:700} .media-text p{margin-top:12px}",
    // header-description grid
    ".tiles{display:grid;gap:16px;grid-auto-rows:1fr;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))}",
    ".tile{border-radius:16px;padding:20px;background:var(--tg-wash);box-shadow:inset 0 0 0 1px var(--tg-line)} .tile h4{margin-top:12px;font-size:16px;font-weight:700} .tile p{margin-top:6px;font-size:15px;line-height:1.6;color:var(--fg-85)}",
    // accordion
    ".acc-list{display:grid;gap:12px}",
    "details.acc{overflow:hidden;border:1px solid var(--tg-line);border-radius:16px;background:var(--card);transition:border-color .2s,box-shadow .2s}",
    "details.acc[open]{border-color:var(--tg);box-shadow:0 3px 0 var(--tg-line)}",
    "details.acc>summary{list-style:none;display:flex;align-items:center;gap:12px;padding:16px;font-size:16px;font-weight:700}",
    "details.acc>summary::-webkit-details-marker{display:none} .acc-title{flex:1;min-width:0}",
    ".chev{flex:none;width:9px;height:9px;margin:-4px 6px 0;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);transition:transform .2s}",
    "details.acc[open] .chev{transform:rotate(-135deg);margin-top:4px}",
    ".acc-body{display:grid;gap:6px;border-top:1px solid var(--tg-line);padding:12px 16px;font-size:15px;line-height:1.75;color:var(--fg-80)}",
    // tabs
    ".pills{display:flex;flex-wrap:wrap;gap:8px} .pills button{flex:1 1 0;min-width:max-content;color:var(--muted);padding:8px 14px}",
    ".pills button:hover:not(:disabled){color:var(--tg-ink)} .pills button[aria-selected=true]{background:var(--tg);border-color:var(--tg);color:#fff;box-shadow:none;transform:none}",
    ".tab-card{margin-top:12px} .tab-head{display:flex;align-items:center;gap:12px;padding:16px;font-size:16px;font-weight:700}",
    // flip cards
    ".flips{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}",
    "button.flip{display:block;height:192px;width:100%;padding:0;border:0;border-radius:16px;background:none;perspective:1200px;text-align:left;font-weight:400;box-shadow:none}",
    "button.flip:hover:not(:disabled){transform:none;box-shadow:none;background:none}",
    ".flip-inner{position:relative;display:block;width:100%;height:100%;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.22,1,.36,1)}",
    ".flip[aria-pressed=true] .flip-inner{transform:rotateY(180deg)}",
    ".face{position:absolute;inset:0;display:flex;flex-direction:column;border-radius:16px;padding:20px;backface-visibility:hidden;-webkit-backface-visibility:hidden}",
    ".face.front{justify-content:space-between;border:1px solid var(--tg-line);background:var(--card);box-shadow:0 3px 0 var(--tg-line);transition:border-color .2s}",
    ".flip:hover .face.front{border-color:var(--tg)} .face.front b{font-size:18px;font-weight:700;line-height:1.35;color:var(--fg)}",
    ".flip-hint{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-size:12px;font-weight:700;color:var(--tg-ink)}",
    ".badge{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:linear-gradient(140deg,var(--tg-2),var(--tg));color:#fff;font-size:14px;transform:rotate(-4deg);box-shadow:0 2px 0 #2a2d9e}",
    ".face.back{justify-content:center;overflow-y:auto;transform:rotateY(180deg);color:#fff;background:linear-gradient(140deg,var(--tg),#2a2d9e);box-shadow:0 3px 0 #23257f}",
    ".face.back small{color:rgba(255,255,255,.7);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase} .face.back b{margin-top:6px;font-size:18px;line-height:1.35} .face.back span{margin-top:8px;font-size:15px;line-height:1.55;color:rgba(255,255,255,.9)}",
    "@media (prefers-reduced-motion:reduce){.flip-inner{transition:none}}",
    // table
    ".table-wrap{overflow-x:auto;border:1px solid var(--tg-line);border-radius:16px;background:var(--card)}",
    "table{width:100%;min-width:34rem;border-collapse:collapse;text-align:left;font-size:15px}",
    "caption{padding:12px 16px 8px;text-align:left;font-size:14px;color:var(--muted)}",
    "thead tr{background:var(--tg-softer)} thead th{border-bottom:1px solid var(--tg-line);padding:12px 16px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tg-ink)}",
    "tbody tr{border-bottom:1px solid var(--tg-line)} tbody tr:last-child{border-bottom:0} tbody tr:nth-child(even){background:var(--tg-wash)}",
    "tbody td,tbody th{padding:12px 16px;vertical-align:top} tbody th{font-weight:600;color:var(--fg)} tbody td{color:var(--fg-85)} tfoot td{padding:12px 16px;color:var(--muted)}",
    "td input{border-radius:8px;padding:6px 8px}",
    // formula
    ".formula .band{padding:8px 16px} .formula .math{font-size:17px;color:var(--fg)}",
    ".where{display:grid;gap:6px 24px;margin-top:12px;border-top:1px solid var(--tg-line);padding-top:12px;font-size:15px;line-height:1.75;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))}",
    ".where div{display:flex;gap:8px} .where dt{flex:none;font-family:ui-monospace,Consolas,monospace;font-weight:600;color:var(--tg-ink)} .where dd{color:var(--fg-85)}",
    // worked example and steps
    ".band .title{flex:1;min-width:0;font-size:15px;font-weight:700;line-height:1.6}",
    ".givens{display:grid;gap:6px;border-radius:12px;background:var(--tg-softer);padding:12px 14px;font-size:15px;line-height:1.75;color:var(--fg-85)}",
    ".steps{list-style:none;padding:0;display:grid;gap:12px} .steps li{display:flex;gap:12px} .steps .mini{margin-top:2px}",
    ".steps b{display:block;font-size:15px;line-height:1.75} .steps p{font-size:15px;line-height:1.75;color:var(--fg-85)}",
    ".result{border-left:4px solid var(--tg);border-radius:12px;background:var(--tg-softer);padding:12px 14px} .result p{margin-top:4px;font-size:15px;font-weight:600;line-height:1.75}",
    ".reveal{display:flex;width:100%;justify-content:flex-start;border:0;border-top:1px solid var(--tg-line);border-radius:0;background:var(--tg-softer);padding:12px 16px;font-size:15px}",
    ".reveal:hover:not(:disabled){transform:none;box-shadow:none;background:var(--tg-soft)}",
    // code
    ".code-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px;border-bottom:1px solid var(--tg-line);background:var(--tg-softer)}",
    ".tag{border-radius:999px;padding:2px 9px;background:var(--tg-soft);color:var(--tg-ink);font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase}",
    ".code-head button{padding:4px 10px;font-size:12px}",
    ".code{margin:0;padding:16px 18px;background:#fff;color:#2c3a33;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13.5px;line-height:1.7;white-space:pre;tab-size:4}",
    ".code .ln{display:inline-block;min-width:2.2em;padding-right:1em;text-align:right;color:rgba(44,58,51,.35);user-select:none}",
    ".code .kw{color:#1c5d8f;font-weight:600} .code .str{color:#1f7a4d} .code .nm{color:#a04a1a} .code .cm{color:#6b706c;font-style:italic}",
    ".code-cap{border-top:1px solid var(--tg-line);padding:10px 16px;font-size:14px;color:var(--muted)}",
    // callout
    ".callout{display:flex;gap:12px;align-items:flex-start;border:1px solid var(--tg-line);border-left:4px solid var(--tg);border-radius:16px;background:var(--tg-softer);padding:16px}",
    ".callout p{margin-top:4px;font-size:15px;line-height:1.75;color:var(--fg-85)}",
    ".callout.trap{--tg:#b4480c;--tg-2:#e0742f;--tg-ink:#8a3608;--tg-line:#f1c9ad;--tg-softer:#fff6ef}",
    ".callout .badge{flex:none}",
    // hotspots
    ".hs-frame{display:flex;justify-content:center;border:1px solid var(--tg-line);border-radius:16px;background:var(--tg-softer);padding:8px}",
    ".hs-board{position:relative;display:inline-block;max-width:100%} .hs-board img{border-radius:10px;width:auto;max-width:100%}",
    ".hs-pin{position:absolute;z-index:1;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:50%;transform:translate(-50%,-50%);background:#fff;color:var(--tg-ink);font-size:14px;font-weight:800;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--tg),0 4px 8px rgba(16,22,47,.2)}",
    ".hs-pin:hover:not(:disabled){transform:translate(-50%,-50%) scale(1.1);background:#fff;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--tg),0 4px 8px rgba(16,22,47,.2)}",
    ".hs-pin[aria-pressed=true]{background:var(--tg);color:#fff;transform:translate(-50%,-50%) scale(1.1)}",
    ".hs-pin.fresh::after{content:'';position:absolute;inset:-4px;z-index:-1;border-radius:50%;background:var(--tg);opacity:.4;animation:ping 1.4s cubic-bezier(0,0,.2,1) infinite}",
    "@keyframes ping{75%,100%{transform:scale(1.8);opacity:0}} @media (prefers-reduced-motion:reduce){.hs-pin.fresh::after{animation:none}}",
    ".hs-pop{position:absolute;z-index:2;width:272px;max-width:calc(100% - 16px);border:1px solid var(--tg);border-radius:16px;background:#fff;padding:16px;box-shadow:0 10px 30px rgba(16,22,47,.18)}",
    ".hs-pop::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:16px;background:var(--tg-wash)}",
    ".hs-pop .row{flex-wrap:nowrap;align-items:flex-start;gap:10px} .hs-pop h3{flex:1;font-size:16px;font-weight:600}",
    ".hs-pop .n{display:grid;place-items:center;flex:none;width:24px;height:24px;margin-top:1px;border-radius:50%;background:var(--tg);color:#fff;font-size:12px;font-weight:800}",
    ".hs-pop .x{width:24px;height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--muted);box-shadow:none} .hs-pop .x:hover:not(:disabled){transform:none;box-shadow:none;background:rgba(16,22,47,.08)}",
    ".hs-pop p{margin-top:8px;max-height:176px;overflow-y:auto;font-size:15px;line-height:1.6;color:var(--fg-85)}",
    ".hs-hint{text-align:center;font-size:14px;color:var(--muted)}",
    // timeline, sections, flow, graph, misc
    ".timeline{list-style:none;padding:0 0 0 24px;border-left:2px solid var(--tg-line);display:grid;gap:18px} .timeline li{position:relative}",
    ".timeline li::before{content:'';position:absolute;left:-31px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--tg);box-shadow:0 0 0 3px #fff,0 0 0 4px var(--tg-line)}",
    ".timeline .when{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tg-ink)} .timeline b{display:block;margin-top:2px;font-size:16px} .timeline p{margin-top:4px;font-size:15px;line-height:1.7;color:var(--fg-85)}",
    "svg{width:100%;height:auto;display:block;border-radius:16px;background:var(--tg-softer);border:1px solid var(--tg-line)} .graph{touch-action:pan-y}",
    "details{border:1px solid var(--tg-line);border-radius:16px;background:#fff;padding:12px 16px} details>summary{font-weight:700} details[open]>summary{margin-bottom:10px}",
    ".pin-board{position:relative;width:fit-content;max-width:100%;margin:auto}.pin-board img{width:auto;max-width:100%;object-fit:fill}",
    ".pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;padding:2px 8px;background:#fff;border:2px solid var(--tg)}.target{cursor:crosshair}",
    ".choice{display:flex;flex-direction:row;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--tg-line);border-radius:12px;background:#fff}",
    ".feedback{background:var(--tg-softer);padding:12px 14px;border-radius:12px}.right{color:#0f6b5a}.wrong{color:#9a3412}",
    ".order{padding:0;list-style:none}.order li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-bottom:1px solid var(--tg-line)}",
    "figure{display:grid;gap:8px} figcaption{font-size:14px;color:var(--muted);text-align:center}",
    ".table-wrap{overflow-x:auto;border:1px solid var(--tg-line);border-radius:16px;background:var(--card)} .table-wrap table{min-width:0} .table-wrap.wide table{min-width:34rem}",
    ".media-empty{display:flex;align-items:center;justify-content:center;aspect-ratio:16/9;width:100%;border:2px dashed var(--tg-line);border-radius:16px;background:var(--tg-softer);color:var(--muted);font-size:14px}",
    ".video video,.video iframe{display:block;width:100%;aspect-ratio:16/9;max-height:none;border:1px solid var(--tg-line);border-radius:16px;background:#10162f}",
    ".muted{color:var(--muted)!important} .note{margin-top:12px} .sr{font-size:12px;color:var(--muted)} .img-link{display:block} .steps.pad{padding:16px} .band .kicker{line-height:1.6}",
    ".chev-r{width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .2s} .reveal[aria-expanded=true] .chev-r{transform:rotate(45deg)}",
    ".step-body{flex:1;min-width:0;display:grid;gap:12px}",
    ".step-image{margin:0;overflow:hidden;border:1px solid var(--tg-line);border-radius:12px;background:var(--tg-softer)} .step-image img{width:100%;max-height:260px;border-radius:0;object-fit:contain}",
    ".steps:has(.has-image){gap:16px} .steps:has(.has-image) li+li{border-top:1px solid var(--tg-line);padding-top:16px}",
    ".ba{--pos:50%;position:relative;overflow:hidden;aspect-ratio:16/10;border:1px solid var(--tg-line);border-radius:16px;background:var(--tg-softer);user-select:none}",
    ".ba img{position:absolute;inset:0;width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0;margin:0}",
    ".ba-top{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--pos)) 0 0)}",
    ".ba-handle{position:absolute;top:0;bottom:0;left:var(--pos);width:3px;margin-left:-1.5px;background:var(--tg);box-shadow:0 0 0 1px #fff;pointer-events:none}",
    ".ba-knob{position:absolute;top:50%;left:50%;display:grid;place-items:center;width:40px;height:40px;transform:translate(-50%,-50%);border-radius:50%;background:var(--tg);color:#fff;font-size:16px;font-weight:800;letter-spacing:-1px;box-shadow:0 0 0 3px #fff,0 4px 12px rgba(16,22,47,.25)}",
    ".ba-tag{position:absolute;top:12px;max-width:45%;padding:4px 10px;border-radius:999px;background:rgba(16,22,47,.72);color:#fff;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".ba-credit{margin-top:-8px;text-align:center;font-size:12px;color:var(--muted)}",
    ".ba-tag.left{left:12px} .ba-tag.right{right:12px}",
    ".ba-range{position:absolute;inset:0;width:100%!important;height:100%;margin:0;padding:0;border:0;opacity:0;cursor:ew-resize;-webkit-appearance:none;appearance:none}",
    ".ba:has(.ba-range:focus-visible) .ba-knob{outline:3px solid var(--tg-2);outline-offset:3px}",
    "figure.card{display:block} figcaption.band,.code-cap{text-align:left} .band figcaption{text-align:left}",
    ".pills+.tab-card{margin-top:12px} .formula .band{gap:10px;align-items:center} .before .pad{padding:12px}",
    ".sim{display:grid;gap:14px} .sim svg{touch-action:none;user-select:none;-webkit-user-select:none} .sim svg.dragging{cursor:grabbing} .sim .handle{cursor:grab} .sim>.sr{margin:-6px 0 0}",
    ".readouts{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))} .readout{background:var(--tg-softer);border:1px solid var(--tg-line);border-radius:12px;padding:8px 12px} .readout span{display:block;font-size:12px;color:var(--muted)} .readout b{font-size:15px;color:var(--tg-ink)} .readout.key{background:var(--tg-soft);border-color:var(--tg-2)}",
    ".flow{fill:none;stroke:#f5a524;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:1 16;animation:flow var(--dur,1s) linear infinite;pointer-events:none} @keyframes flow{to{stroke-dashoffset:-17}} @media (prefers-reduced-motion:reduce){.flow{animation:none}}",
    ":host([kind=lesson]:not([mode=edit])) > section.panel{padding:0;border:0;background:transparent;border-radius:0}"
  ].join("\n");
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (key === "value" || key === "checked") node[key] = value;
      else node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...children.flat().filter(child => child != null && child !== false).map(child => child instanceof Node ? child : String(child)));
    return node;
  }
  const para = value => value && el("p", {}, value);
  const button = (label, onclick, attrs = {}) => el("button", { type: "button", onclick, ...attrs }, label);
  const label = (name, node, hint) => {
    if (!node.hasAttribute("aria-label")) node.setAttribute("aria-label", name);
    return el("label", {}, name, node, hint && el("small", {}, hint));
  };
  const options = choices => choices.map(choice => el("option", { value: choice }, choice));
  const select = (choices, value = "", attrs = {}) => {
    const node = el("select", attrs, options(choices));
    node.value = value;
    return node;
  };
  const details = (title, ...body) => el("details", {}, el("summary", {}, title), ...body);
  const stack = (...children) => el("div", { class: "stack" }, ...children);
  const note = () => el("output", { "aria-live": "polite" });
  const safeMedia = (value, type) => {
    const uri = String(value || "").trim();
    if (new RegExp("^data:" + (type === "image" ? "image/(?:png|jpeg|gif|webp|avif)" : "video/(?:mp4|webm|ogg)") + ";base64,", "i").test(uri)) return uri;
    try {
      const url = new URL(uri, location.href);
      if (uri && ["https:", "http:"].includes(url.protocol)) return url.href;
    } catch {}
    return "";
  };
  const imageNode = (value, alt) => {
    const src = safeMedia(value, "image");
    return src && el("img", { src, alt: alt || "Lesson image", loading: "lazy" });
  };
  const videoNode = value => {
    const src = safeMedia(value, "video");
    if (!src) return null;
    const url = new URL(src);
    const youtube = ["youtube.com", "www.youtube.com", "youtu.be", "www.youtube-nocookie.com"].includes(url.hostname);
    const ytID = youtube && (url.searchParams.get("v") || url.pathname.split("/").filter(Boolean).at(-1));
    const vimeo = ["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(url.hostname);
    const vimeoID = vimeo && url.pathname.split("/").filter(Boolean).at(-1);
    const embed = ytID && /^[a-zA-Z0-9_-]{11}$/.test(ytID) ? "https://www.youtube-nocookie.com/embed/" + ytID
      : vimeoID && /^\d+$/.test(vimeoID) ? "https://player.vimeo.com/video/" + vimeoID : "";
    if (embed) return el("iframe", { src: embed, title: "Lesson video", loading: "lazy", allowfullscreen: true,
      referrerpolicy: "strict-origin-when-cross-origin", style: "width:100%;aspect-ratio:16/9;border:0;border-radius:8px" });
    return el("video", { src, controls: true, preload: "metadata" }, "Your browser does not support inline video.");
  };
  const coordinates = (event, image) => {
    const rect = image.getBoundingClientRect();
    return [100 * (event.clientX - rect.left) / rect.width, 100 * (event.clientY - rect.top) / rect.height];
  };
  const picture = (data, pins = [], pick) => {
    const image = imageNode(data.image, data.alt);
    if (!image) return para("No image has been added.");
    const caption = note();
    const board = el("div", { class: "pin-board" }, image, pins.map(([x, y, title, body], i) => {
      if (![x, y].every(v => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100)) return null;
      return button(i + 1, () => { caption.textContent = [title, body].filter(Boolean).join(" — "); },
        { class: "pin", style: "left:" + Number(x) + "%;top:" + Number(y) + "%", "aria-label": "Label " + (i + 1) });
    }));
    if (pick) {
      image.classList.add("target");
      image.addEventListener("click", event => pick(...coordinates(event, image)));
    }
    return stack(board, caption);
  };

  // Parse arithmetic only. Formula text never executes JavaScript.
  const mathFunctions = new Map(Object.entries({
    abs: Math.abs, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan,
    log: Math.log10, ln: Math.log, exp: Math.exp, min: Math.min, max: Math.max, round: Math.round
  }));
  function expression(source) {
    const input = String(source || "").replace(/^[a-z]+ *=(?!=)\s*/i, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    if (input.length > 400) throw Error("Use a formula under 400 characters.");
    const tokens = input.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z_]\w*|[^\s]/gi) || [];
    let pos = 0;
    const consume = token => tokens[pos] === token && ++pos;
    const expect = token => { if (!consume(token)) throw Error("Expected " + token + " in the formula."); };
    function atom() {
      if (consume("(")) { const nested = sum(); expect(")"); return nested; }
      const token = tokens[pos++];
      if (token && /^\d|^\.\d/.test(token)) return () => Number(token);
      if (!token || !/^[a-z_]\w*$/i.test(token)) throw Error("Enter a valid formula.");
      if (consume("(")) {
        const fn = mathFunctions.get(token);
        if (!fn) throw Error("Unknown function: " + token);
        const args = [sum()];
        while (consume(",")) args.push(sum());
        expect(")");
        return values => fn(...args.map(arg => arg(values)));
      }
      return values => {
        if (Object.hasOwn(values, token)) return values[token];
        if (token === "pi") return Math.PI;
        if (token === "e") return Math.E;
        throw Error("Define the variable " + token + ".");
      };
    }
    function unary() {
      if (consume("-")) { const next = unary(); return values => -next(values); }
      if (consume("+")) return unary();
      const base = atom();
      if (!consume("^")) return base;
      const power = unary();
      return values => base(values) ** power(values);
    }
    function binary(next, operations) {
      let left = next();
      while (Object.hasOwn(operations, tokens[pos])) {
        const op = operations[tokens[pos++]];
        const previous = left, right = next();
        left = values => op(previous(values), right(values));
      }
      return left;
    }
    const product = () => binary(unary, { "*": (a, b) => a * b, "/": (a, b) => a / b, "%": (a, b) => a % b });
    const sum = () => binary(product, { "+": (a, b) => a + b, "-": (a, b) => a - b });
    const fn = sum();
    if (pos !== tokens.length) throw Error("Use explicit operators, for example 2 * x.");
    return fn;
  }
  const validNum = value => String(value ?? "").trim() !== "" && Number.isFinite(Number(value));
  const precision = value => Math.max(0, Math.min(10, validNum(value) ? Number(value) : 2));
  const format = (value, digits) => Number.isFinite(value) ? value.toFixed(precision(digits)) : "";
  function calculator(data, layout) {
    const convert = layout === "convert";
    const variables = convert ? [["value", "Value", "1", data.from]] : rows(data.variables);
    const result = note(), solution = el("p"), substituted = el("p");
    const fields = variables.map(([key, title, initial, unit, min, max, step]) => {
      const slider = layout === "model" && validNum(min) && validNum(max) && Number(min) < Number(max);
      const input = el("input", {
        type: slider ? "range" : "number", value: initial || "0", step: validNum(step) && Number(step) > 0 ? step : "any",
        min: validNum(min) ? min : null, max: validNum(max) ? max : null
      });
      const name = title || key;
      const caption = el("span");
      input.addEventListener("input", () => { caption.textContent = slider ? input.value + (unit ? " " + unit : "") : ""; update(); });
      caption.textContent = slider ? input.value + (unit ? " " + unit : "") : "";
      return { key, input, field: label(name + (!slider && unit ? " (" + unit + ")" : ""), input, caption) };
    });
    function update() {
      try {
        if (fields.some(({ input }) => !validNum(input.value) || !input.validity.valid)) throw Error("Enter values within the displayed range.");
        const values = Object.fromEntries(fields.map(({ key, input }) => [key, Number(input.value)]));
        const value = convert ? values.value * Number(data.factor || 1) + Number(data.offset || 0) : expression(data.formula)(values);
        const shown = format(value, data.precision);
        if (!shown) throw Error("These inputs do not produce a finite result.");
        result.textContent = shown + (data.unit ? " " + data.unit : "");
        substituted.textContent = data.formula ? data.formula.replace(/\b[a-z_]\w*\b/gi, name => Object.hasOwn(values, name) ? "(" + values[name] + ")" : name) + " = " + shown : "";
        solution.textContent = (data.steps || "").replace(/\{(\w+)\}/g, (_, name) => name === "result" ? shown : (values[name] ?? "{" + name + "}"));
      } catch (error) {
        result.textContent = error.message;
        solution.textContent = "";
        substituted.textContent = "";
      }
    }
    update();
    return stack(para(data.instructions), data.formula && el("code", {}, data.formula), para(data.rules),
      el("div", { class: "grid" }, fields.map(field => field.field)), result, substituted, solution, para(data.explanation),
      layout === "model" && imageNode(data.image, data.alt));
  }
  const svgNS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, text) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    return node;
  }
  function graph(data) {
    const draw = svg("svg", { class: "graph", viewBox: "0 0 480 240", role: "img", "aria-label": "Graph of " + (data.yLabel || "y") + " versus " + (data.xLabel || "x") });
    const info = note();
    const update = equation => {
      draw.replaceChildren();
      try {
        const min = Number(data.minimum || -5), max = Number(data.maximum || 5);
        if (!(Number.isFinite(min) && Number.isFinite(max) && min < max)) throw Error("The start must be less than the end.");
        let points = rows(data.rows).filter(row => row.length > 1 && row.slice(0, 2).every(validNum)).map(row => row.slice(0, 2).map(Number));
        if (equation.trim()) {
          const evaluate = expression(equation);
          points = Array.from({ length: 161 }, (_, i) => {
            const x = min + (max - min) * i / 160;
            return [x, evaluate({ x })];
          });
        }
        const finite = points.filter(p => Number.isFinite(p[1]));
        if (!finite.length) throw Error("Add an equation or data points.");
        const x0 = equation.trim() ? min : Math.min(...finite.map(p => p[0]));
        const x1 = equation.trim() ? max : Math.max(...finite.map(p => p[0]));
        const y0 = Math.min(0, ...finite.map(p => p[1])), y1 = Math.max(0, ...finite.map(p => p[1]));
        const px = x => 42 + (x - x0) / (x1 - x0 || 1) * 400;
        const py = y => 201 - (y - y0) / (y1 - y0 || 1) * 167;
        draw.append(svg("path", { d: "M42 18V201H458", fill: "none", stroke: "#4a5270" }),
          svg("text", { x: 48, y: 17, "font-size": 13 }, (data.yLabel || "y") + " (" + Number(y0.toPrecision(3)) + "–" + Number(y1.toPrecision(3)) + ")"),
          svg("text", { x: 48, y: 224, "font-size": 13 }, (data.xLabel || "x") + " (" + x0 + "–" + x1 + ")"));
        const path = points.map(([x, y], i) => Number.isFinite(y)
          ? (i && Number.isFinite(points[i - 1][1]) ? "L" : "M") + px(x) + " " + py(y) : "").join(" ");
        draw.append(svg("path", { d: path, fill: "none", stroke: "#3b3fd8", "stroke-width": 2.5 }));
        const dot = svg("circle", { r: 5, fill: "#0f6b5a", visibility: "hidden" });
        draw.append(dot);
        draw.onpointermove = event => {
          const bounds = draw.getBoundingClientRect();
          const target = (event.clientX - bounds.left) / bounds.width * 480;
          const [x, y] = finite.reduce((a, b) => Math.abs(px(a[0]) - target) <= Math.abs(px(b[0]) - target) ? a : b);
          dot.setAttribute("cx", px(x)); dot.setAttribute("cy", py(y)); dot.setAttribute("visibility", "visible");
          info.textContent = (data.xLabel || "x") + " = " + format(x, 2) + ", " + (data.yLabel || "y") + " = " + format(y, 2);
        };
        info.textContent = "Point to the graph to read a value.";
      } catch (error) { draw.onpointermove = null; info.textContent = error.message; }
    };
    const equation = el("input", { type: "text", value: data.formula || "", oninput: event => update(event.target.value) });
    update(equation.value);
    return stack(label("Equation in x", equation), draw, info);
  }
  // Interactive math and engineering simulators. Each draws an SVG the learner can drag, plus sliders and live readouts.
  const ink = "#1d2140", soft = "#c7caf2", indigo = "#3b3fd8";
  const palette = ["#e07a1f", "#0f8a6a", "#c2416b", "#2b7bd6", "#7a52c7"];
  const numOr = (value, fallback) => validNum(value) ? Number(value) : fallback;
  const fmt = (value, digits = 2) => Number.isFinite(value)
    ? (Math.abs(value) < 10 ** -digits / 2 ? 0 : value).toLocaleString("en-US", { maximumFractionDigits: digits }) : "—";
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const snap = (value, step) => Math.round(value / step) * step;
  function slider(name, value, min, max, step, unit, onchange) {
    const input = el("input", { type: "range", min, max, step, value: String(value) });
    const caption = el("span");
    const sync = () => { caption.textContent = fmt(Number(input.value), 2) + (unit ? " " + unit : ""); };
    input.addEventListener("input", () => { sync(); onchange(Number(input.value)); });
    sync();
    return { node: label(name, input, caption), set(next) { input.value = String(next); sync(); } };
  }
  function readouts() {
    const node = el("div", { class: "readouts", "aria-live": "polite" });
    return { node, set: items => node.replaceChildren(...items.map(([name, value, strong]) =>
      el("div", { class: "readout" + (strong ? " key" : "") }, el("span", {}, name), el("b", {}, value)))) };
  }
  const point = (draw, event, w, h) => {
    const box = draw.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width * w, (event.clientY - box.top) / box.height * h];
  };
  // Drag the nearest handle: handles() returns [[x, y], ...] in viewBox units; move(index, x, y) updates state.
  function dragHandles(draw, w, h, handles, move) {
    let active = -1;
    draw.addEventListener("pointerdown", event => {
      const [x, y] = point(draw, event, w, h);
      const list = handles();
      let best = -1, bestDistance = 26;
      list.forEach(([hx, hy], i) => { const d = Math.hypot(hx - x, hy - y); if (d < bestDistance) { best = i; bestDistance = d; } });
      if (best < 0) return;
      active = best;
      draw.setPointerCapture(event.pointerId);
      draw.classList.add("dragging");
      event.preventDefault();
    });
    draw.addEventListener("pointermove", event => {
      if (active < 0) return;
      const [x, y] = point(draw, event, w, h);
      move(active, x, y);
    });
    const stop = () => { active = -1; draw.classList.remove("dragging"); };
    draw.addEventListener("pointerup", stop);
    draw.addEventListener("pointercancel", stop);
  }
  const txt = (x, y, value, attrs = {}) => svg("text", { x, y, "font-size": 13, fill: ink, ...attrs }, value);
  const line = (x1, y1, x2, y2, stroke, width = 2, extra = {}) => svg("line", { x1, y1, x2, y2, stroke, "stroke-width": width, "stroke-linecap": "round", ...extra });
  function arrow(x1, y1, x2, y2, color, width = 3) {
    const g = svg("g", {});
    const angle = Math.atan2(y2 - y1, x2 - x1), size = 10 + width;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const back = Math.max(0, length - size * 0.8);
    g.append(line(x1, y1, x1 + Math.cos(angle) * back, y1 + Math.sin(angle) * back, color, width));
    if (length > 2) g.append(svg("polygon", { fill: color, points: [
      [x2, y2],
      [x2 - size * Math.cos(angle - 0.4), y2 - size * Math.sin(angle - 0.4)],
      [x2 - size * Math.cos(angle + 0.4), y2 - size * Math.sin(angle + 0.4)]
    ].map(p => p.join(",")).join(" ") }));
    return g;
  }
  const knob = (x, y, color = indigo) => svg("circle", { cx: x, cy: y, r: 8, fill: "#fff", stroke: color, "stroke-width": 3, class: "handle" });
  const simFrame = (data, draw, controls, out, ...extra) => stack(para(data.instructions),
    el("div", { class: "sim" }, draw, el("p", { class: "sr" }, controls ? "Drag the round handles, or use the sliders." : "Drag the round handles."), controls, out.node, ...extra),
    data.explanation && lessonParagraph(data.explanation, "body muted"));

  // Unit circle: drag the point around the circle; sine and cosine are drawn as the legs of a right triangle.
  function unitCircle(data) {
    const W = 480, H = 300, cx = 140, cy = 150, r = 110;
    let deg = clamp(numOr(data.angle, 30), 0, 360);
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Unit circle" });
    const out = readouts();
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const radians = d => {
      if (!Number.isInteger(d)) return fmt(d * Math.PI / 180, 3);
      if (d === 0) return "0";
      const g = gcd(d, 180), n = d / g, m = 180 / g;
      return (n === 1 ? "" : n) + "π" + (m === 1 ? "" : "/" + m);
    };
    const render = () => {
      const t = deg * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t);
      const px = cx + r * cos, py = cy - r * sin;
      draw.replaceChildren(
        line(cx - r - 18, cy, cx + r + 18, cy, soft, 1.5), line(cx, cy - r - 18, cx, cy + r + 18, soft, 1.5),
        svg("circle", { cx, cy, r, fill: "none", stroke: ink, "stroke-width": 2 }),
        svg("path", { d: `M${cx + 26} ${cy} A26 26 0 ${deg > 180 ? 1 : 0} 0 ${cx + 26 * cos} ${cy - 26 * sin}`, fill: "none", stroke: indigo, "stroke-width": 2 }),
        line(cx, cy, px, cy, palette[3], 4), line(px, cy, px, py, palette[0], 4), line(cx, cy, px, py, ink, 2),
        txt(cx + 30, cy - 8, deg + "°", { fill: indigo, "font-weight": 700 }),
        txt((cx + px) / 2 - 14, cy + (sin >= 0 ? 18 : -8), "cos", { fill: palette[3], "font-weight": 700 }),
        txt(px + (cos >= 0 ? 6 : -30), (cy + py) / 2 + 4, "sin", { fill: palette[0], "font-weight": 700 }),
        txt(cx + r + 4, cy + 14, "1", { "font-size": 11 }), txt(px + (cos >= 0 ? 10 : -60), py + (sin >= 0 ? -10 : 20), `(${fmt(cos, 2)}, ${fmt(sin, 2)})`, { "font-size": 12 }),
        knob(px, py)
      );
      // Sine wave with the current angle marked.
      const gx = x => 290 + x / 360 * 170, gy = y => cy - y * 70;
      const wave = Array.from({ length: 73 }, (_, i) => (i ? "L" : "M") + gx(i * 5) + " " + gy(Math.sin(i * 5 * Math.PI / 180))).join(" ");
      draw.append(line(285, cy, 466, cy, soft, 1.5), line(290, cy - 80, 290, cy + 80, soft, 1.5),
        svg("path", { d: wave, fill: "none", stroke: palette[0], "stroke-width": 2 }),
        line(gx(deg), cy, gx(deg), gy(sin), palette[0], 2, { "stroke-dasharray": "4 4" }),
        svg("circle", { cx: gx(deg), cy: gy(sin), r: 5, fill: palette[0] }),
        line(px, py, gx(deg), gy(sin), soft, 1, { "stroke-dasharray": "3 5" }),
        txt(296, cy - 84, "y = sin θ", { "font-size": 12, fill: palette[0] }), txt(440, cy + 18, "360°", { "font-size": 11 }));
      const quadrant = [0, 90, 180, 270, 360].includes(deg) ? "On an axis" : "Quadrant " + ["I", "II", "III", "IV"][Math.floor(deg / 90)];
      out.set([["Angle", deg + "° = " + radians(deg) + " rad", true], ["sin θ", fmt(sin, 4)], ["cos θ", fmt(cos, 4)],
        ["tan θ", Math.abs(cos) < 1e-9 ? "undefined" : fmt(sin / cos, 4)], ["Where", quadrant]]);
    };
    const angle = slider("Angle θ", deg, 0, 360, 1, "°", value => { deg = value; render(); });
    dragHandles(draw, W, H, () => [[cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)]], (_, x, y) => {
      let next = Math.atan2(cy - y, x - cx) * 180 / Math.PI;
      if (next < 0) next += 360;
      deg = Math.round(next) % 360;
      for (const nice of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]) if (Math.abs(deg - nice) <= 2) deg = nice;
      angle.set(deg); render();
    });
    render();
    return simFrame(data, draw, el("div", { class: "grid" }, angle.node), out);
  }

  // Triangle explorer: drag the corners on a grid; sides, angles, area and type update.
  function triangleExplorer(data) {
    const W = 480, H = 300, unit = data.unit || "cm";
    const px = x => 30 + x * 35, py = y => 275 - y * 35;
    let pts = rows(data.points).filter(row => row.slice(0, 2).every(validNum)).slice(0, 3).map(row => row.slice(0, 2).map(Number));
    if (pts.length < 3) pts = [[1, 1], [9, 1], [9, 7]];
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Triangle on a grid" });
    const out = readouts();
    const render = () => {
      const [A, B, C] = pts;
      const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const a = dist(B, C), b = dist(A, C), c = dist(A, B);
      const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
      const angleAt = (opp, s1, s2) => Math.acos(clamp((s1 * s1 + s2 * s2 - opp * opp) / (2 * s1 * s2), -1, 1)) * 180 / Math.PI;
      const angles = area ? [angleAt(a, b, c), angleAt(b, a, c), angleAt(c, a, b)] : [NaN, NaN, NaN];
      const grid = [];
      for (let x = 0; x <= 12; x++) grid.push(line(px(x), py(0), px(x), py(7), "#e2e3f9", 1));
      for (let y = 0; y <= 7; y++) grid.push(line(px(0), py(y), px(12), py(y), "#e2e3f9", 1));
      const center = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
      const away = (p, d = 0.55) => { const dx = p[0] - center[0], dy = p[1] - center[1], n = Math.hypot(dx, dy) || 1; return [p[0] + dx / n * d, p[1] + dy / n * d]; };
      const sideLabel = (p, q, name, value) => {
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [x, y] = away(mid, 0.45);
        return txt(px(x), py(y) + 4, name + " = " + fmt(value, 2), { "text-anchor": "middle", "font-size": 12, fill: indigo, "font-weight": 700 });
      };
      const marks = [];
      angles.forEach((angle, i) => {
        if (Math.abs(angle - 90) < 0.05) {
          const p = pts[i], q = pts[(i + 1) % 3], s = pts[(i + 2) % 3];
          const u = [(q[0] - p[0]) / dist(p, q) * 0.4, (q[1] - p[1]) / dist(p, q) * 0.4], v = [(s[0] - p[0]) / dist(p, s) * 0.4, (s[1] - p[1]) / dist(p, s) * 0.4];
          marks.push(svg("path", { d: `M${px(p[0] + u[0])} ${py(p[1] + u[1])} L${px(p[0] + u[0] + v[0])} ${py(p[1] + u[1] + v[1])} L${px(p[0] + v[0])} ${py(p[1] + v[1])}`, fill: "none", stroke: ink, "stroke-width": 1.5 }));
        }
      });
      draw.replaceChildren(...grid,
        svg("polygon", { points: pts.map(p => px(p[0]) + "," + py(p[1])).join(" "), fill: "rgba(59,63,216,.12)", stroke: indigo, "stroke-width": 2.5, "stroke-linejoin": "round" }),
        ...marks, sideLabel(B, C, "a", a), sideLabel(A, C, "b", b), sideLabel(A, B, "c", c),
        ...pts.map((p, i) => { const [x, y] = away(p, 1.05); return txt(px(x), py(y) + 5, "ABC"[i] + (Number.isFinite(angles[i]) ? " " + fmt(angles[i], 1) + "°" : ""), { "text-anchor": "middle", "font-weight": 700 }); }),
        ...pts.map(p => knob(px(p[0]), py(p[1]))));
      const sorted = [a, b, c].sort((m, n) => m - n), same = (m, n) => Math.abs(m - n) < 1e-9;
      const bySide = same(a, b) && same(b, c) ? "equilateral" : same(a, b) || same(b, c) || same(a, c) ? "isosceles" : "scalene";
      const largest = Math.max(...angles);
      const byAngle = Math.abs(largest - 90) < 0.05 ? "Right" : largest > 90 ? "Obtuse" : "Acute";
      out.set(area ? [["Type", byAngle + " " + bySide, true], ["Sides a, b, c", [a, b, c].map(s => fmt(s, 2)).join(", ") + " " + unit],
        ["Angles A + B + C", angles.map(x => fmt(x, 1) + "°").join(" + ") + " = 180°"], ["Perimeter", fmt(a + b + c, 2) + " " + unit],
        ["Area", fmt(area, 2) + " " + unit + "²"], ["Pythagoras check", byAngle === "Right" ? fmt(sorted[0] ** 2, 2) + " + " + fmt(sorted[1] ** 2, 2) + " = " + fmt(sorted[2] ** 2, 2) : "Only for right triangles"]]
        : [["Type", "Not a triangle: the corners are in a line.", true]]);
    };
    dragHandles(draw, W, H, () => pts.map(p => [px(p[0]), py(p[1])]), (i, x, y) => {
      const next = [clamp(snap((x - 30) / 35, 0.5), 0, 12), clamp(snap((275 - y) / 35, 0.5), 0, 7)];
      if (pts.some((p, j) => j !== i && p[0] === next[0] && p[1] === next[1])) return;
      pts[i] = next; render();
    });
    render();
    return simFrame(data, draw, null, out);
  }

  // Normal distribution: drag the two bounds; the shaded area is the probability.
  function normalCurve(data) {
    const W = 480, H = 260, mean = numOr(data.mean, 0), sd = Math.max(1e-9, numOr(data.sd, 1)), name = data.variable || "X";
    let lo = numOr(data.lower, mean - sd), hi = numOr(data.upper, mean + sd);
    const x0 = mean - 4 * sd, x1 = mean + 4 * sd;
    const px = x => 30 + (x - x0) / (x1 - x0) * 420, py = y => 215 - y * 180;
    const erf = x => { const s = Math.sign(x), t = 1 / (1 + 0.3275911 * Math.abs(x));
      return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
    const cdf = x => 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)));
    const pdf = x => Math.exp(-0.5 * ((x - mean) / sd) ** 2);
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Normal distribution curve" });
    const out = readouts();
    const curve = (from, to) => Array.from({ length: 121 }, (_, i) => { const x = from + (to - from) * i / 120; return px(x) + " " + py(pdf(x)); });
    const render = () => {
      if (lo > hi) [lo, hi] = [hi, lo];
      const ticks = [];
      for (let k = -3; k <= 3; k++) ticks.push(line(px(mean + k * sd), 215, px(mean + k * sd), 221, ink, 1),
        txt(px(mean + k * sd), 236, fmt(mean + k * sd, 2), { "text-anchor": "middle", "font-size": 11 }),
        txt(px(mean + k * sd), 251, (k > 0 ? "+" : "") + k + "σ", { "text-anchor": "middle", "font-size": 10, fill: "#6b7090" }));
      draw.replaceChildren(
        svg("path", { d: "M" + px(lo) + " 215 L" + curve(lo, hi).join(" L") + " L" + px(hi) + " 215 Z", fill: "rgba(59,63,216,.22)" }),
        svg("path", { d: "M" + curve(x0, x1).join(" L"), fill: "none", stroke: indigo, "stroke-width": 2.5 }),
        line(30, 215, 450, 215, ink, 1.5), ...ticks,
        line(px(lo), 30, px(lo), 215, palette[0], 2, { "stroke-dasharray": "5 4" }), line(px(hi), 30, px(hi), 215, palette[0], 2, { "stroke-dasharray": "5 4" }),
        knob(px(lo), 30, palette[0]), knob(px(hi), 30, palette[0]),
        txt((px(lo) + px(hi)) / 2, 150, fmt((cdf(hi) - cdf(lo)) * 100, 2) + "%", { "text-anchor": "middle", "font-weight": 700, "font-size": 16, fill: indigo }));
      const z = x => (x - mean) / sd;
      out.set([["P(" + fmt(lo, 2) + " < " + name + " < " + fmt(hi, 2) + ")", fmt((cdf(hi) - cdf(lo)) * 100, 2) + "%", true],
        ["z-scores", "z₁ = " + fmt(z(lo), 2) + ", z₂ = " + fmt(z(hi), 2)],
        ["P(" + name + " < " + fmt(lo, 2) + ")", fmt(cdf(lo) * 100, 2) + "%"], ["P(" + name + " > " + fmt(hi, 2) + ")", fmt((1 - cdf(hi)) * 100, 2) + "%"]]);
    };
    const step = Number((sd / 10).toPrecision(2));
    const lower = slider("Lower bound", lo, x0, x1, step, "", value => { lo = value; render(); });
    const upper = slider("Upper bound", hi, x0, x1, step, "", value => { hi = value; render(); });
    dragHandles(draw, W, H, () => [[px(lo), 30], [px(hi), 30]], (i, x) => {
      const value = clamp(snap(x0 + (x - 30) / 420 * (x1 - x0), step), x0, x1);
      if (i === 0) { lo = Math.min(value, hi); lower.set(lo); } else { hi = Math.max(value, lo); upper.set(hi); }
      render();
    });
    render();
    return simFrame(data, draw, el("div", { class: "grid" }, lower.node, upper.node), out);
  }

  // Force vectors: drag each arrow tip; the resultant and its components update.
  function forceVectors(data) {
    const W = 480, H = 320, cx = 240, cy = 160, unit = data.unit || "N";
    let forces = rows(data.rows).filter(row => validNum(row[1]) && validNum(row[2])).slice(0, 5).map(([name, m, a]) => ({ name, m: Number(m), a: Number(a) }));
    if (!forces.length) forces = [{ name: "F1", m: 50, a: 30 }, { name: "F2", m: 80, a: 135 }];
    const scale = 130 / Math.max(...forces.map(f => f.m), 1);
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Force vectors and their resultant" });
    const out = readouts();
    const holder = el("div");
    const tip = f => [cx + f.m * scale * Math.cos(f.a * Math.PI / 180), cy - f.m * scale * Math.sin(f.a * Math.PI / 180)];
    const render = () => {
      const fx = forces.map(f => f.m * Math.cos(f.a * Math.PI / 180)), fy = forces.map(f => f.m * Math.sin(f.a * Math.PI / 180));
      const sx = fx.reduce((s, v) => s + v, 0), sy = fy.reduce((s, v) => s + v, 0);
      const R = Math.hypot(sx, sy);
      let theta = Math.atan2(sy, sx) * 180 / Math.PI; if (theta < 0) theta += 360;
      const rx = cx + sx * scale, ry = cy - sy * scale;
      draw.replaceChildren(line(20, cy, 460, cy, soft, 1.5), line(cx, 14, cx, 306, soft, 1.5),
        txt(452, cy - 6, "x", { "font-size": 12 }), txt(cx + 6, 22, "y", { "font-size": 12 }),
        ...forces.flatMap((f, i) => { const [x, y] = tip(f); return [arrow(cx, cy, x, y, palette[i % 5], 3),
          txt(x + 26 * Math.cos(f.a * Math.PI / 180), y - 26 * Math.sin(f.a * Math.PI / 180) + (Math.sin(f.a * Math.PI / 180) < -0.7 ? 14 : 4), f.name + " " + fmt(f.m, 1) + " " + unit, { "font-size": 12, fill: palette[i % 5], "font-weight": 700, "text-anchor": Math.abs(Math.cos(f.a * Math.PI / 180)) < 0.3 ? "middle" : Math.cos(f.a * Math.PI / 180) > 0 ? "start" : "end" })]; }),
        R > 1e-9 ? arrow(cx, cy, rx, ry, indigo, 4) : svg("g", {}),
        line(cx, cy, rx, cy, indigo, 1, { "stroke-dasharray": "4 4" }), line(rx, cy, rx, ry, indigo, 1, { "stroke-dasharray": "4 4" }),
        R > 1e-9 ? txt(rx + (rx >= cx ? 6 : -6), ry + (ry >= cy ? 14 : -6), "R", { fill: indigo, "font-weight": 700, "text-anchor": rx >= cx ? "start" : "end" }) : svg("g", {}),
        svg("circle", { cx, cy, r: 4, fill: ink }), txt(16, 306, "R = " + fmt(R, 1) + " " + unit + " at " + fmt(theta, 1) + "°", { fill: indigo, "font-weight": 700 }),
        ...forces.map((f, i) => { const [x, y] = tip(f), a = f.a * Math.PI / 180; return knob(x + 13 * Math.cos(a), y - 13 * Math.sin(a), palette[i % 5]); }));
      out.set([["Resultant R", fmt(R, 2) + " " + unit + " at " + fmt(theta, 1) + "°", true], ["ΣFx", fmt(sx, 2) + " " + unit], ["ΣFy", fmt(sy, 2) + " " + unit],
        ["To balance (equilibrant)", fmt(R, 2) + " " + unit + " at " + fmt((theta + 180) % 360, 1) + "°"]]);
      holder.replaceChildren(table(["Force", "Magnitude", "Angle", "Fx = F cos θ", "Fy = F sin θ"],
        forces.map((f, i) => [f.name, fmt(f.m, 2) + " " + unit, fmt(f.a, 1) + "°", fmt(fx[i], 2), fmt(fy[i], 2)]), "Components", ["Sum: ΣFx = " + fmt(sx, 2) + ", ΣFy = " + fmt(sy, 2) + " " + unit]));
    };
    dragHandles(draw, W, H, () => forces.map(tip), (i, x, y) => {
      let a = Math.atan2(cy - y, x - cx) * 180 / Math.PI; if (a < 0) a += 360;
      forces[i].a = Math.round(a) % 360;
      forces[i].m = clamp(Math.round(Math.hypot(x - cx, y - cy) / scale), 1, Math.round(150 / scale));
      render();
    });
    render();
    return simFrame(data, draw, null, out, holder);
  }

  // Simply supported beam with point loads: reactions, shear and moment diagrams.
  function beamDiagram(data) {
    const W = 480, H = 450, L = Math.max(1, numOr(data.span, 10)), force = data.unit || "kN", len = data.lengthUnit || "m";
    let loads = rows(data.rows).filter(row => validNum(row[1]) && validNum(row[2])).slice(0, 4).map(([name, P, a]) => ({ name, P: Number(P), a: clamp(Number(a), 0, L) }));
    if (!loads.length) loads = [{ name: "P1", P: 20, a: L * 0.3 }];
    const loadColors = [palette[0], palette[2], palette[3], palette[4]];
    const px = x => 50 + x / L * 380;
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Beam with loads, shear and moment diagrams" });
    const out = readouts();
    const maxP = Math.max(...loads.map(l => l.P)) * 2;
    const render = () => {
      const sorted = [...loads].sort((m, n) => m.a - n.a);
      const total = loads.reduce((s, l) => s + l.P, 0);
      const RB = loads.reduce((s, l) => s + l.P * l.a, 0) / L, RA = total - RB;
      const shear = [[0, 0], [0, RA]], moment = [[0, 0]], segments = [];
      let V = RA, M = 0, prev = 0, Mmax = 0, xMax = 0;
      for (const l of sorted) {
        segments.push([prev, l.a, V]);
        M += V * (l.a - prev); prev = l.a;
        moment.push([l.a, M]);
        if (Math.abs(M) > Math.abs(Mmax)) { Mmax = M; xMax = l.a; }
        shear.push([l.a, V], [l.a, V - l.P]); V -= l.P;
      }
      segments.push([prev, L, V]);
      shear.push([L, V], [L, 0]); moment.push([L, 0]);
      const Vabs = Math.max(1e-9, ...shear.map(p => Math.abs(p[1]))), Mabs = Math.max(1e-9, ...moment.map(p => Math.abs(p[1])));
      const vy = v => 280 - v / Vabs * 40, my = m => 430 - m / Mabs * 62;
      const diagram = (pts, y, color, fill) => svg("path", { d: "M" + pts.map(([x, v]) => px(x) + " " + y(v)).join(" L") + " Z", fill, stroke: color, "stroke-width": 2, "stroke-linejoin": "round" });
      draw.replaceChildren(
        txt(10, 18, "Loading", { "font-weight": 700, "font-size": 12 }),
        ...loads.flatMap((l, i) => [arrow(px(l.a), 44, px(l.a), 98, loadColors[i], 3),
          txt(px(l.a) + (l.a > L * 0.8 ? -10 : 10), 66, l.name + " = " + fmt(l.P, 1) + " " + force, { "font-size": 12, "font-weight": 700, fill: loadColors[i], "text-anchor": l.a > L * 0.8 ? "end" : "start" }),
          knob(px(l.a), 40, loadColors[i])]),
        svg("rect", { x: px(0), y: 100, width: 380, height: 12, rx: 3, fill: "#dcdff7", stroke: ink, "stroke-width": 1.5 }),
        svg("polygon", { points: `${px(0)},112 ${px(0) - 12},134 ${px(0) + 12},134`, fill: "#fff", stroke: ink, "stroke-width": 1.5 }),
        svg("polygon", { points: `${px(L)},112 ${px(L) - 12},128 ${px(L) + 12},128`, fill: "#fff", stroke: ink, "stroke-width": 1.5 }),
        svg("circle", { cx: px(L) - 6, cy: 132, r: 3.5, fill: "#fff", stroke: ink }), svg("circle", { cx: px(L) + 6, cy: 132, r: 3.5, fill: "#fff", stroke: ink }),
        arrow(px(0), 176, px(0), 140, palette[1], 3), arrow(px(L), 176, px(L), 140, palette[1], 3),
        txt(px(0) + 10, 172, "RA = " + fmt(RA, 2) + " " + force, { "font-size": 12, fill: palette[1], "font-weight": 700 }),
        txt(px(L) - 10, 172, "RB = " + fmt(RB, 2) + " " + force, { "font-size": 12, fill: palette[1], "font-weight": 700, "text-anchor": "end" }),
        line(px(0), 150, px(L), 150, soft, 1, { "stroke-dasharray": "2 4" }),
        txt(px(L / 2), 154, "L = " + fmt(L, 2) + " " + len, { "text-anchor": "middle", "font-size": 11, fill: "#6b7090" }),
        txt(10, 214, "Shear (" + force + ")", { "font-weight": 700, "font-size": 12 }),
        line(px(0), vy(0), px(L), vy(0), ink, 1), diagram(shear, vy, indigo, "rgba(59,63,216,.18)"),
        ...segments.filter(([from, to, v]) => to - from > 1e-9 && Math.abs(v) > 1e-9).map(([from, to, v]) =>
          txt(px((from + to) / 2), vy(v) + (v >= 0 ? -6 : 15), fmt(v, 2), { "font-size": 11, fill: indigo, "text-anchor": "middle", "font-weight": 700 })),
        txt(10, 352, "Moment (" + force + "·" + len + ")", { "font-weight": 700, "font-size": 12 }),
        line(px(0), my(0), px(L), my(0), ink, 1), diagram(moment, my, palette[0], "rgba(224,122,31,.18)"),
        ...moment.slice(1, -1).map(([x, m]) => txt(px(x), my(m) + (m >= 0 ? -7 : 15), fmt(m, 2), { "font-size": 11, fill: palette[0], "text-anchor": "middle", "font-weight": x === xMax ? 700 : 400 })));
      out.set([["Reactions", "RA = " + fmt(RA, 2) + " " + force + ", RB = " + fmt(RB, 2) + " " + force, true],
        ["Maximum shear", fmt(Math.max(...shear.map(p => Math.abs(p[1]))), 2) + " " + force],
        ["Maximum moment", fmt(Mmax, 2) + " " + force + "·" + len + " at x = " + fmt(xMax, 2) + " " + len, true],
        ["Check ΣFy", fmt(RA + RB, 2) + " = " + fmt(total, 2) + " " + force]]);
    };
    const controls = el("div", { class: "grid" });
    const sliders = loads.map(l => {
      const position = slider(l.name + " position", l.a, 0, L, L / 40, len, value => { l.a = value; render(); });
      const size = slider(l.name + " load", l.P, 1, Math.max(10, Math.round(maxP)), 1, force, value => { l.P = value; render(); });
      controls.append(size.node, position.node);
      return position;
    });
    dragHandles(draw, W, H, () => loads.map(l => [px(l.a), 40]), (i, x) => {
      loads[i].a = clamp(snap((x - 50) / 380 * L, L / 40), 0, L); sliders[i].set(loads[i].a); render();
    });
    render();
    return simFrame(data, draw, controls, out);
  }

  // DC circuit: resistors in series or parallel with a battery; current, voltage and power for each resistor.
  function dcCircuit(data) {
    const W = 480, H = 260;
    let volts = numOr(data.voltage, 12), mode = data.connection === "Parallel" ? "Parallel" : "Series";
    const resistors = rows(data.rows).filter(row => validNum(row[1]) && Number(row[1]) > 0).slice(0, 4).map(([name, R]) => ({ name, R: Number(R) }));
    if (!resistors.length) resistors.push({ name: "R1", R: 10 }, { name: "R2", R: 20 });
    const draw = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Circuit diagram" });
    const out = readouts();
    const holder = el("div");
    const zig = (x, y, w, vertical) => {
      const n = 6, step = w / n, pts = [];
      for (let i = 0; i <= n; i++) {
        const offset = i === 0 || i === n ? 0 : (i % 2 ? -8 : 8);
        pts.push(vertical ? [x + offset, y + i * step] : [x + i * step, y + offset]);
      }
      return svg("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: ink, "stroke-width": 2.5, "stroke-linejoin": "round" });
    };
    const flow = (d, current) => svg("path", { d, class: "flow", style: "--dur:" + clamp(1.2 / Math.max(current, 1e-6), 0.35, 6).toFixed(2) + "s" });
    const render = () => {
      const series = mode === "Series";
      const Req = series ? resistors.reduce((s, r) => s + r.R, 0) : 1 / resistors.reduce((s, r) => s + 1 / r.R, 0);
      const I = volts / Req;
      const each = resistors.map(r => series ? { V: I * r.R, I } : { V: volts, I: volts / r.R });
      const wire = d => svg("path", { d, fill: "none", stroke: ink, "stroke-width": 2 });
      const parts = [];
      // Battery on the left, positive terminal on top.
      parts.push(wire("M60 60 V118 M60 142 V200"), line(42, 118, 78, 118, ink, 3), line(51, 142, 69, 142, ink, 5),
        txt(84, 116, "+", { "font-size": 15, "font-weight": 700 }), txt(30, 134, fmt(volts, 1) + " V", { "text-anchor": "end", "font-weight": 700, fill: indigo }));
      if (series) {
        const n = resistors.length, slot = 320 / n;
        let d = "M60 60";
        resistors.forEach((r, i) => {
          const x = 90 + i * slot + (slot - 60) / 2;
          d += " H" + x + " M" + (x + 60) + " 60";
          parts.push(zig(x, 60, 60, false), txt(x + 30, 42, r.name + " " + fmt(r.R, 1) + " Ω", { "text-anchor": "middle", "font-size": 12, "font-weight": 700 }),
            txt(x + 30, 86, fmt(each[i].V, 2) + " V", { "text-anchor": "middle", "font-size": 11, fill: palette[0] }));
        });
        parts.push(wire(d + " H420 V200 H60"), flow("M60 60 H420 V200 H60 V60", I),
          txt(420, 230, "I = " + fmt(I, 3) + " A everywhere", { "text-anchor": "end", "font-size": 12, fill: palette[1], "font-weight": 700 }));
      } else {
        const n = resistors.length, xs = resistors.map((_, i) => 170 + i * (250 / Math.max(1, n - 1 || 1)) * (n > 1 ? 1 : 0) + (n === 1 ? 80 : 0));
        const last = Math.max(...xs);
        parts.push(wire(`M60 60 H${last} M60 200 H${last}`), flow(`M60 60 H${last}`, I), flow(`M${last} 200 H60 V60`, I));
        resistors.forEach((r, i) => {
          const x = xs[i];
          parts.push(wire(`M${x} 60 V100 M${x} 160 V200`), zig(x, 100, 60, true), flow(`M${x} 60 V200`, each[i].I),
            txt(x + 14, 122, r.name, { "font-size": 12, "font-weight": 700 }), txt(x + 14, 137, fmt(r.R, 1) + " Ω", { "font-size": 11 }),
            txt(x + 14, 152, fmt(each[i].I, 3) + " A", { "font-size": 11, fill: palette[1], "font-weight": 700 }));
        });
        parts.push(txt(66, 230, "Total I = " + fmt(I, 3) + " A splits between the branches", { "font-size": 12, fill: palette[1], "font-weight": 700 }));
      }
      draw.replaceChildren(...parts);
      out.set([["Equivalent resistance", fmt(Req, 3) + " Ω", true], ["Total current", fmt(I, 3) + " A", true], ["Total power", fmt(volts * I, 2) + " W"],
        ["Rule", series ? "Same current; voltages add up" : "Same voltage; currents add up"]]);
      holder.replaceChildren(table(["Resistor", "R (Ω)", "Voltage (V)", "Current (A)", "Power (W)"],
        resistors.map((r, i) => [r.name, fmt(r.R, 2), fmt(each[i].V, 2), fmt(each[i].I, 3), fmt(each[i].V * each[i].I, 2)]), "Each resistor"));
    };
    const tabs = el("div", { class: "pills", role: "tablist", "aria-label": "Connection" }, ["Series", "Parallel"].map(name =>
      el("button", { type: "button", role: "tab", "aria-selected": String(name === mode), onclick: event => {
        mode = name; tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b === event.currentTarget))); render();
      } }, name)));
    const controls = el("div", { class: "grid" }, slider("Battery voltage", volts, 1, 48, 0.5, "V", value => { volts = value; render(); }).node,
      ...resistors.map(r => slider(r.name, r.R, 1, 100, 1, "Ω", value => { r.R = value; render(); }).node));
    render();
    return stack(para(data.instructions), el("div", { class: "sim" }, tabs, draw, controls, out.node, holder), data.explanation && lessonParagraph(data.explanation, "body muted"));
  }
  function table(headers, body, caption, foot, rowLabels = false, wide = false) {
    const row = (tag, values) => el("tr", {}, values.map(value => el(tag, tag === "th" ? { scope: "col" } : {}, value)));
    return el("div", { class: wide ? "table-wrap wide" : "table-wrap", tabindex: "0", role: "region", "aria-label": caption || "Table" }, el("table", {},
      caption && el("caption", {}, caption), el("thead", {}, row("th", headers)),
      el("tbody", {}, body.map(values => el("tr", {}, values.map((value, i) =>
        rowLabels && i === 0 ? el("th", { scope: "row" }, value) : el("td", {}, value))))),
      foot && el("tfoot", {}, el("tr", {}, el("td", { colspan: headers.length }, foot.join(" "))))));
  }
  const totals = data => data.reduce((sum, values) => [sum[0] + (Number(values.at(-2)) || 0), sum[1] + (Number(values.at(-1)) || 0)], [0, 0]);

  function connections(data, map) {
    const entries = lines(data.rows).slice(0, 40);
    const links = rows(data.connections);
    if (!links.length && !map) entries.slice(1).forEach((_, i) => links.push([i + 1, i + 2]));
    const cols = map ? 2 : 1, height = Math.max(100, Math.ceil(entries.length / cols) * 92 + 10);
    const panel = svg("svg", { viewBox: "0 0 500 " + height, role: "img", "aria-label": map ? "Concept map" : "Flowchart" });
    const point = i => [cols === 1 ? 250 : (i % cols ? 375 : 125), 45 + Math.floor(i / cols) * 92];
    const list = [];
    for (const [from, to, title] of links) {
      const a = Number(from) - 1, b = Number(to) - 1;
      if (![a, b].every(i => Number.isInteger(i) && i >= 0 && i < entries.length) || a === b) continue;
      const [x, y] = point(a), [x1, y1] = point(b);
      const angle = Math.atan2(y1 - y, x1 - x);
      const inset = Math.min(88 / Math.max(0.01, Math.abs(Math.cos(angle))), 22 / Math.max(0.01, Math.abs(Math.sin(angle))));
      const tipX = x1 - inset * Math.cos(angle), tipY = y1 - inset * Math.sin(angle);
      panel.append(svg("line", { x1: x, y1: y, x2: tipX, y2: tipY, stroke: "#3b3fd8", "stroke-width": 2 }),
        svg("path", { d: "M 0 0 L -8 -4 L -8 4 Z", fill: "#3b3fd8", transform: "translate(" + tipX + " " + tipY + ") rotate(" + angle * 180 / Math.PI + ")" }));
      list.push(el("li", {}, entries[a] + " → " + entries[b] + (title ? " (" + title + ")" : "")));
    }
    entries.forEach((entry, i) => {
      const [x, y] = point(i);
      panel.append(svg("rect", { x: x - 88, y: y - 22, width: 176, height: 44, rx: 9, fill: "#ecedff", stroke: "#b9bef5" }),
        svg("text", { x, y: y + 5, "font-size": 13, "text-anchor": "middle", fill: "#10162f" }, entry.length > 23 ? entry.slice(0, 22) + "…" : entry));
    });
    return stack(panel, list.length ? details("Read connections", el("ul", {}, list)) : el("ul", {}, entries.map(entry => el("li", {}, entry))));
  }

  function numericControl(value, update, attrs = {}) {
    return el("input", { type: "number", value, step: "any", oninput: update, ...attrs });
  }
  function network(data) {
    const nodes = lines(data.rows);
    const links = rows(data.connections);
    const palette = rows(data.palette).map(([device]) => device).filter(Boolean);
    const added = select(palette, palette[0]);
    const start = select([], ""), end = select([], "");
    const diagram = el("div");
    const feedback = note();
    function redraw() {
      for (const selectNode of [start, end]) {
        const old = selectNode.value;
        selectNode.replaceChildren(...options(["", ...nodes.map((_, i) => String(i + 1))]));
        [...selectNode.options].slice(1).forEach((option, i) => { option.textContent = (i + 1) + ". " + nodes[i]; });
        selectNode.value = old;
      }
      diagram.replaceChildren(connections({ rows: nodes.join("\n"), connections: links.map(link => link.join("|")).join("\n") }, true));
    }
    const add = () => {
      if (!added.value || nodes.length >= 24) { feedback.textContent = "Choose a device. The diagram supports up to 24 devices."; return; }
      nodes.push(added.value); feedback.textContent = "Added " + added.value + "."; redraw();
    };
    const connect = () => {
      const a = start.value, b = end.value;
      if (!a || !b || a === b) { feedback.textContent = "Select two different devices."; return; }
      if (links.some(([x, y]) => (String(x) === a && String(y) === b) || (String(x) === b && String(y) === a))) {
        feedback.textContent = "These devices are already linked."; return;
      }
      links.push([a, b]); feedback.textContent = "Link added."; redraw();
    };
    redraw();
    return stack(para(data.instructions), diagram, label("Device type", added), button("Add device", add),
      el("div", { class: "grid" }, label("From device", start), label("To device", end)), button("Connect devices", connect), feedback);
  }
  function circuit(data) {
    const result = note();
    const output = el("div");
    const mode = select(["Series", "Parallel"], "Series", { onchange: () => update() });
    const voltage = numericControl(data.voltage, () => update(), { min: 0 });
    const resistors = rows(data.rows).map(([name, resistance]) => ({
      name, input: numericControl(resistance, () => update(), { min: 0.001 })
    }));
    function update() {
      if (![voltage, ...resistors.map(r => r.input)].every(input => validNum(input.value) && input.validity.valid) || !resistors.length) {
        result.textContent = "Enter a voltage and positive resistance for each resistor."; output.replaceChildren(); return;
      }
      const series = mode.value === "Series";
      const values = resistors.map(resistor => Number(resistor.input.value));
      const total = series ? values.reduce((a, b) => a + b, 0) : 1 / values.reduce((a, b) => a + 1 / b, 0);
      const current = Number(voltage.value) / total;
      result.textContent = "Total: " + format(total, 2) + " Ω · " + format(current, 2) + " A";
      output.replaceChildren(table(["Resistor", "Voltage drop", "Current"], resistors.map((resistor, i) => [
        resistor.name, format(series ? current * values[i] : Number(voltage.value), 2) + " V",
        format(series ? current : Number(voltage.value) / values[i], 2) + " A"
      ])));
    }
    update();
    return stack(para(data.instructions), el("div", { class: "grid" }, label("Connection", mode), label("Voltage (V)", voltage),
      resistors.map(({ name, input }) => label(name + " (Ω)", input))), result, output);
  }
  function route(data) {
    const stops = lines(data.rows);
    const edges = rows(data.connections).map(([from, to, distance]) => [Number(from) - 1, Number(to) - 1, Number(distance)])
      .filter(([a, b, d]) => [a, b].every(i => Number.isInteger(i) && i >= 0 && i < stops.length) && Number.isFinite(d) && d >= 0);
    const start = select(stops, stops[0]), end = select(stops, stops.at(-1));
    const result = note();
    const find = () => {
      const source = start.selectedIndex, target = end.selectedIndex;
      if (source < 0 || target < 0) { result.textContent = "Add stops and connect them with roads."; return; }
      const values = stops.map((_, i) => i === source ? 0 : Infinity);
      const previous = new Map(), unvisited = new Set(stops.map((_, i) => i));
      while (unvisited.size) {
        const current = [...unvisited].reduce((a, b) => values[a] <= values[b] ? a : b);
        if (current === target || !Number.isFinite(values[current])) break;
        unvisited.delete(current);
        for (const [a, b, distance] of edges) {
          const next = a === current ? b : b === current ? a : -1;
          if (unvisited.has(next) && values[current] + distance < values[next]) {
            previous.set(next, current); values[next] = values[current] + distance;
          }
        }
      }
      if (!Number.isFinite(values[target])) { result.textContent = "There is no route between these stops."; return; }
      const path = [target];
      while (previous.has(path[0])) path.unshift(previous.get(path[0]));
      result.textContent = path.map(i => stops[i]).join(" → ") + " · Distance " + format(values[target], 2);
    };
    return stack(para(data.instructions), connections(data, true),
      el("div", { class: "grid" }, label("Departure", start), label("Destination", end)), button("Find shortest route", find), result);
  }
  function inventory(data) {
    const fields = [["Starting stock", data.startStock, 0], ["Reorder point", data.reorder, 0],
      ["Order quantity", data.quantity, 1], ["Lead time", data.leadTime, 1]].map(([name, value, min]) => ({
      name, input: numericControl(value, () => {}, { min, step: 1 })
    }));
    const demand = lines(data.rows).map(Number);
    const result = el("div", { role: "status" });
    const simulate = () => {
      if (fields.some(({ input }) => !validNum(input.value) || !input.validity.valid)
        || !demand.length || demand.some(value => !Number.isInteger(value) || value < 0)) {
        result.textContent = "Enter whole-number settings and nonnegative demand."; return;
      }
      const [start, reorder, quantity, leadTime] = fields.map(({ input }) => Number(input.value));
      const orders = new Map();
      let onHand = start, onOrder = 0, backlog = 0;
      const periods = demand.map((need, index) => {
        const arrived = orders.get(index) || 0;
        onOrder -= arrived;
        const available = onHand + arrived, requested = backlog + need;
        onHand = Math.max(0, available - requested);
        backlog = Math.max(0, requested - available);
        const order = onHand + onOrder - backlog <= reorder ? quantity : 0;
        if (order) { orders.set(index + leadTime, order); onOrder += order; }
        return [index + 1, need, arrived, onHand, backlog, order];
      });
      result.replaceChildren(table(["Period", "Demand", "Received", "Stock", "Backlog", "Ordered"], periods));
    };
    return stack(para(data.instructions), el("div", { class: "grid" }, fields.map(field => label(field.name, field.input))),
      button("Run inventory simulation", simulate), result);
  }
  function forecast(data) {
    const history = rows(data.rows).filter(([, quantity]) => validNum(quantity)).map(([period, quantity]) => [period, Number(quantity)]);
    const period = numericControl(data.periods || "3", () => update(), { min: 1, max: Math.max(1, history.length), step: 1 });
    const result = note();
    function update() {
      if (!history.length || !validNum(period.value) || !period.validity.valid) {
        result.textContent = "Choose a whole number of periods within the available history."; return;
      }
      const size = Number(period.value);
      const average = history.slice(-size).reduce((sum, [, quantity]) => sum + quantity, 0) / size;
      result.textContent = "Next-period forecast: " + format(average, 2) + " (moving average)";
    }
    update();
    return stack(para(data.instructions), table(["Period", "Demand"], history), label("Moving-average window", period), result);
  }
  function reconcile(data) {
    const bank = numericControl(data.bank, () => update()), book = numericControl(data.book, () => update());
    const result = note();
    const adjustments = rows(data.rows).map(([description, source, amount]) => {
      const side = select(["Bank", "Books"], /^books?$/i.test(source) ? "Books" : "Bank", { onchange: () => update() });
      const number = numericControl(amount, () => update(), { "aria-label": "Adjustment for " + description });
      side.setAttribute("aria-label", "Apply " + description + " to");
      return { description, side, number };
    });
    function update() {
      if ([bank, book, ...adjustments.map(item => item.number)].some(input => !validNum(input.value))) {
        result.textContent = "Enter both balances and each adjustment amount."; return;
      }
      const totals = { Bank: Number(bank.value), Books: Number(book.value) };
      for (const { side, number } of adjustments) totals[side.value] += Number(number.value);
      result.textContent = "Adjusted bank " + format(totals.Bank, 2) + " · adjusted books " + format(totals.Books, 2)
        + (Math.abs(totals.Bank - totals.Books) < 0.005 ? " · reconciled" : " · difference " + format(totals.Bank - totals.Books, 2));
    }
    update();
    return stack(para(data.instructions), el("div", { class: "grid" }, label("Bank statement balance", bank), label("Cash book balance", book)),
      table(["Adjustment", "Apply to", "Amount"], adjustments.map(item => [item.description, item.side, item.number])), result);
  }

  function financialStatement(data) {
    const categories = ["Assets", "Liabilities", "Equity", "Revenue", "Expenses"];
    const result = note();
    const entries = rows(data.rows).map(([account, category, amount]) => {
      const type = select(categories, categories.includes(category) ? category : "", { onchange: () => update(), "aria-label": account + " category" });
      const value = numericControl(amount, () => update(), { "aria-label": account + " amount" });
      return { account, type, value };
    });
    function update() {
      if (!entries.length || entries.some(item => !item.type.value || !validNum(item.value.value))) {
        result.textContent = "Assign each account a category and amount.";
        return;
      }
      const sums = Object.fromEntries(categories.map(category => [category, 0]));
      for (const { type, value } of entries) sums[type.value] += Number(value.value);
      const income = sums.Revenue - sums.Expenses;
      const assets = sums.Assets;
      const claims = sums.Liabilities + sums.Equity + income;
      result.textContent = "Net income " + format(income, 2) + " · Assets " + format(assets, 2)
        + " · Liabilities and equity including current income " + format(claims, 2)
        + (Math.abs(assets - claims) < 0.005 ? " · balanced" : " · out of balance");
    }
    update();
    return stack(para(data.instructions), table(["Account", "Category", "Amount"], entries.map(item => [item.account, item.type, item.value])), result);
  }

  let sqlReady;
  function getSql() {
    if (sqlReady) return sqlReady;
    const base = "https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/";
    sqlReady = new Promise((resolve, reject) => {
      const script = el("script", { src: base + "sql-wasm.js" });
      script.onload = () => window.initSqlJs({ locateFile: file => base + file }).then(resolve, reject);
      script.onerror = () => reject(Error("Could not load the SQL practice engine."));
      document.head.append(script);
    }).catch(error => { sqlReady = null; throw error; });
    return sqlReady;
  }
  function sqlTool(data) {
    const query = el("textarea", { rows: 3 }, data.query || "SELECT * FROM practice;");
    const columnNames = cells(data.columns || "name | score");
    const result = note(), resultTable = el("div");
    const run = button("Run query", async () => {
      run.disabled = true;
      result.textContent = "Running…";
      resultTable.replaceChildren();
      let db;
      try {
        if (!/^\s*select\b/i.test(query.value) || query.value.trim().replace(/;$/, "").includes(";") || /\b(?:cross|join|randomblob|zeroblob)\b/i.test(query.value)) {
          throw Error("Use one SELECT on the sample table. Joins and blob generation are unavailable.");
        }
        if (columnNames.some(name => !/^[a-z_]\w*$/i.test(name)) || new Set(columnNames.map(name => name.toLowerCase())).size !== columnNames.length) {
          throw Error("The author must provide unique SQL column names.");
        }
        const SQL = await getSql();
        db = new SQL.Database();
        db.run("CREATE TABLE practice (" + columnNames.map(name => '"' + name + '"').join(",") + ")");
        const insert = db.prepare("INSERT INTO practice VALUES (" + columnNames.map(() => "?").join(",") + ")");
        try {
          for (const row of rows(data.rows).slice(0, 250)) {
            insert.run(columnNames.map((_, i) => validNum(row[i]) ? Number(row[i]) : (row[i] ?? null)));
          }
        } finally { insert.free(); }
        const statement = db.prepare("SELECT * FROM (" + query.value.trim().replace(/;$/, "") + ") LIMIT 100");
        try {
          const values = [];
          while (statement.step()) values.push(statement.get().map(value => value ?? "NULL"));
          resultTable.append(table(statement.getColumnNames(), values));
          result.textContent = values.length + " row(s)";
        } finally { statement.free(); }
      } catch (error) { result.textContent = error.message; }
      finally { if (db) db.close(); run.disabled = false; }
    });
    return stack(para(data.instructions), table(columnNames, rows(data.rows), "Sample table: practice"), label("SQL query", query), run, result, resultTable);
  }
  let mathReady;
  function mathText(value, displayMode = false) {
    const node = el(displayMode ? "div" : "span", {}, value);
    if (!mathReady) {
      mathReady = new Promise((resolve, reject) => {
        const script = el("script", { src: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" });
        script.onload = () => {
          const chemistry = el("script", { src: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/mhchem.min.js" });
          chemistry.onload = chemistry.onerror = () => resolve(window.katex);
          document.head.append(chemistry);
        };
        script.onerror = reject;
        document.head.append(script);
      }).catch(() => { mathReady = null; });
    }
    mathReady.then(katex => {
      if (katex && node.isConnected) katex.render(value, node, { displayMode, throwOnError: false, trust: false });
    });
    return node;
  }
  function lessonParagraph(value, cls) {
    return el("p", cls ? { class: cls } : {}, (value || "").split(/(\\\([\s\S]+?\\\))/).map(text =>
      text.startsWith("\\(") ? mathText(text.slice(2, -2)) : text));
  }
  // Lesson tool kit: the capstone's lesson renderer, rebuilt without React.
  const richText = (value, cls = "body") => lines(value).map(line => lessonParagraph(line, cls));
  const chip = (n, cls = "chip") => el("span", { class: cls, "aria-hidden": "true" }, String(n));
  const kicker = value => value && el("p", { class: "kicker" }, value);
  const mediaEmpty = text => el("div", { class: "media-empty" }, text);
  const pairs = value => lines(value).map(line => {
    const at = line.indexOf(":");
    return at > 0 ? [line.slice(0, at).trim(), line.slice(at + 1).trim()] : ["", line];
  });
  function codeLines(text) {
    const token = /(#.*$|\/\/.*$|--.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[a-z_]\w*\b)/gi;
    const keyword = /^(?:def|return|const|let|var|function|class|if|elif|else|while|for|in|import|from|as|select|where|group|order|by|join|on|insert|into|values|update|set|delete|create|table|print|public|private|static|void|int|new|true|false|none|null|and|or|not|try|except|catch|finally|with|lambda|yield|async|await)$/i;
    const source = String(text || "").replace(/\s+$/, "").split(/\r?\n/);
    const numbered = source.length > 4;
    return source.map((line, i) => {
      const parts = [];
      let last = 0;
      line.replace(token, (match, comment, string, number, word, offset) => {
        parts.push(line.slice(last, offset));
        const cls = comment ? "cm" : string ? "str" : number ? "nm" : keyword.test(word) ? "kw" : "";
        parts.push(cls ? el("span", { class: cls }, match) : match);
        last = offset + match.length;
        return match;
      });
      parts.push(line.slice(last));
      return el("span", { class: "line" }, numbered && el("span", { class: "ln", "aria-hidden": "true" }, String(i + 1)), parts, "\n");
    });
  }
  function hotspots(data, pins) {
    const image = imageNode(data.image, data.alt || "Lesson diagram with labelled points");
    if (!image) return null;
    const visited = new Set();
    let open = -1;
    const hint = el("p", { class: "hs-hint" }, "Select a numbered point on the image to read about it.");
    const board = el("div", { class: "hs-board" }, image);
    const valid = pins.filter(([x, y]) => [x, y].every(v => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100));
    const buttons = valid.map(([x, y, title], i) => el("button", {
      type: "button", class: "hs-pin fresh", "aria-pressed": "false", "aria-label": "Point " + (i + 1) + ": " + (title || ""),
      style: "left:" + Number(x) + "%;top:" + Number(y) + "%", onclick: () => show(open === i ? -1 : i)
    }, String(i + 1)));
    board.append(...buttons);
    let pop = null;
    function show(index) {
      open = index;
      pop?.remove();
      pop = null;
      buttons.forEach((pin, i) => {
        pin.setAttribute("aria-pressed", String(i === index));
        pin.classList.toggle("fresh", i !== index && !visited.has(i));
      });
      hint.hidden = index !== -1;
      if (index === -1) return;
      visited.add(index);
      buttons[index].classList.remove("fresh");
      const [x, y, title, body] = valid[index];
      pop = el("div", {
        class: "hs-pop", role: "group", "aria-label": "Point " + (index + 1) + ": " + (title || ""),
        style: "left:" + x + "%;top:" + y + "%;transform:translate(" + (x > 50 ? "calc(-100% + 1.25rem)" : "-1.25rem") + "," + (y > 50 ? "calc(-100% + 1.25rem)" : "-1.25rem") + ")"
      }, el("div", { class: "row" }, el("span", { class: "n" }, String(index + 1)), el("h3", {}, title || "Point " + (index + 1)),
        el("button", { type: "button", class: "x", "aria-label": "Close this point", onclick: () => show(-1) }, "✕")), body && el("p", {}, body));
      board.append(pop);
    }
    board.addEventListener("keydown", event => { if (event.key === "Escape") show(-1); });
    return stack(el("div", { class: "hs-frame" }, board), hint);
  }
  function lessonImage(data) {
    return imageNode(data.image, data.alt) || mediaEmpty("No image");
  }
  function mediaText(media, title, text, mediaFirst) {
    const copy = el("div", {}, title && el("h3", {}, title), text && lessonParagraph(text, "lead"));
    return el("div", { class: "media-text" }, mediaFirst ? [media, copy] : [copy, media]);
  }
  function lessonVideo(value) {
    const node = videoNode(value);
    return node ? el("div", { class: "video" }, node) : mediaEmpty("No video");
  }
  // Before and after: the after image sits underneath, the before image is clipped
  // on top of it, and a range input moves the divider (drag, click or arrow keys).
  function beforeAfter(data) {
    const beforeLabel = data.beforeLabel || "Before", afterLabel = data.afterLabel || "After";
    const before = imageNode(data.before, beforeLabel), after = imageNode(data.after, afterLabel);
    if (!before || !after) return stack(before || mediaEmpty("No before image"), after || mediaEmpty("No after image"));
    before.loading = after.loading = "eager";
    const top = el("div", { class: "ba-top" }, before);
    const handle = el("span", { class: "ba-handle", "aria-hidden": "true" }, el("span", { class: "ba-knob" }, "‹›"));
    const range = el("input", { type: "range", min: "0", max: "100", value: "50", class: "ba-range", "aria-label": "Slide to compare " + beforeLabel + " and " + afterLabel });
    const frame = el("div", { class: "ba" }, after, top, handle,
      el("span", { class: "ba-tag left" }, beforeLabel), el("span", { class: "ba-tag right" }, afterLabel), range);
    const move = () => frame.style.setProperty("--pos", range.value + "%");
    range.addEventListener("input", move);
    after.addEventListener("load", () => { if (after.naturalWidth) frame.style.aspectRatio = after.naturalWidth + " / " + after.naturalHeight; });
    move();
    return stack(frame, el("p", { class: "hs-hint" }, "Drag the slider to compare."), data.credit && el("p", { class: "ba-credit" }, data.credit));
  }
  function legacyBlock(layout, data, items) {
    switch (layout) {
      case "heading": return el("h2", { class: "h-main" }, data.text);
      case "subheading": return el("h3", { class: "h-sub" }, data.text);
      case "description": return stack(richText(data.text, "lead"));
      case "bullet": case "numbered": {
        const ordered = layout === "numbered";
        return el(ordered ? "ol" : "ul", { class: "list" }, lines(data.rows).map((text, i) => el("li", {},
          ordered ? el("span", { class: "num-sq" }, String(i + 1)) : el("span", { class: "dot", "aria-hidden": "true" }),
          el("span", {}, lessonParagraph(text)))));
      }
      case "image": {
        const src = safeMedia(data.image, "image");
        return src && el("a", { href: src, target: "_blank", rel: "noopener", class: "img-link", "aria-label": "Open image at full size" }, imageNode(src, data.alt));
      }
      case "image-left": case "text-left":
        return mediaText(lessonImage(data), data.mediaTitle, data.text, layout === "image-left");
      case "media-text":
        return mediaText(data.video ? lessonVideo(data.video) : lessonImage(data), data.mediaTitle, data.text, data.side !== "Right");
      case "card-grid": return stack(imageNode(data.image, data.alt), el("div", { class: "tiles" }, items.map(([title, text], i) =>
        el("div", { class: "tile" }, chip(i + 1, "chip sm"), el("h4", {}, title), text && el("p", {}, text)))));
      case "flip": return el("div", { class: "flips" }, items.map(([front, back, text]) => {
        const card = el("button", {
          type: "button", class: "flip", "aria-pressed": "false", "aria-label": front + ". Press to reveal detail.",
          onclick: () => {
            const flipped = card.getAttribute("aria-pressed") !== "true";
            card.setAttribute("aria-pressed", String(flipped));
            card.setAttribute("aria-label", front + ". Press to " + (flipped ? "show front." : "reveal detail."));
          }
        }, el("span", { class: "flip-inner" },
          el("span", { class: "face front" }, el("b", {}, front),
            el("span", { class: "flip-hint" }, el("span", { class: "badge", "aria-hidden": "true" }, "↻"), "Tap to flip")),
          el("span", { class: "face back" },
            back && back !== front ? [el("small", {}, front), el("b", {}, back)] : el("b", {}, front),
            text && el("span", {}, text))));
        return card;
      }));
      case "accordion": {
        const panels = items.map(([title, heading, text], i) => el("details", { class: "acc", open: i === 0 },
          el("summary", {}, chip(i + 1), el("span", { class: "acc-title" }, title), el("span", { class: "chev", "aria-hidden": "true" })),
          el("div", { class: "acc-body" }, heading && el("b", {}, heading), richText(text, ""))));
        panels.forEach(panel => panel.addEventListener("toggle", () => {
          if (panel.open) panels.forEach(other => { if (other !== panel) other.open = false; });
        }));
        return el("div", { class: "acc-list" }, panels);
      }
      case "tabs": {
        const body = el("div", { class: "card tab-card", role: "tabpanel" });
        const tabs = items.map(([title], i) => el("button", { type: "button", role: "tab", "aria-selected": "false", onclick: () => activate(i) }, title || "Tab " + (i + 1)));
        function activate(index) {
          tabs.forEach((tab, i) => tab.setAttribute("aria-selected", String(i === index)));
          const [label, title, text] = items[index];
          body.replaceChildren(el("div", { class: "tab-head" }, chip(index + 1), el("span", {}, title || label)),
            el("div", { class: "split body" }, richText(text, "")));
        }
        if (tabs.length) activate(0);
        return el("div", {}, el("div", { class: "pills", role: "tablist" }, tabs), body);
      }
      case "code": {
        const status = el("span", { class: "sr", "aria-live": "polite" });
        const copy = el("button", { type: "button", onclick: async () => {
          try {
            await navigator.clipboard.writeText(String(data.text || "").replace(/\s+$/, ""));
            copy.textContent = "✓ Copied";
            setTimeout(() => { copy.textContent = "Copy"; }, 1600);
          } catch { status.textContent = "Select the code to copy it."; }
        } }, "Copy");
        return el("figure", { class: "card" },
          el("div", { class: "code-head" }, el("span", { class: "tag" }, data.language || "Code"), el("span", { class: "row" }, status, copy)),
          el("div", { class: "scroll", tabindex: "0", role: "region", "aria-label": (data.language || "Code") + " sample" },
            el("pre", { class: "code" }, el("code", {}, codeLines(data.text)))),
          data.caption && el("figcaption", { class: "code-cap" }, data.caption));
      }
      case "worked": {
        const steps = lines(data.rows).map(cells);
        const solution = el("div", {},
          el("div", { class: "pad stack" },
            steps.length > 0 && el("ol", { class: "steps" }, steps.map(([title, detail], i) => el("li", {}, chip(i + 1, "mini"),
              el("div", {}, detail ? [el("b", {}, title), lessonParagraph(detail)] : lessonParagraph(title))))),
            data.result && el("div", { class: "result" }, el("p", { class: "kicker" }, "Result"), lessonParagraph(data.result))),
          data.takeaway && el("div", { class: "split" }, richText(data.takeaway, "body muted")));
        const hidden = data.hidden === "Yes";
        const reveal = hidden && el("button", { type: "button", class: "reveal", "aria-expanded": "false", onclick: () => {
          const shown = reveal.getAttribute("aria-expanded") !== "true";
          reveal.setAttribute("aria-expanded", String(shown));
          reveal.lastChild.textContent = shown ? "Hide solution" : "Show solution";
          solution.hidden = !shown;
        } }, el("span", { class: "chev-r", "aria-hidden": "true" }), el("span", {}, "Show solution"));
        if (hidden) solution.hidden = true;
        return el("div", { class: "card" },
          el("div", { class: "band" }, el("span", { class: "kicker" }, data.label || "Worked example")),
          (data.text || data.setup) && el("div", { class: "pad stack" }, richText(data.text),
            data.setup && el("div", { class: "givens" }, pairs(data.setup).map(([name, value]) =>
              el("div", {}, name && el("b", {}, name + ": "), value)))),
          reveal, solution);
      }
      case "formula": {
        const numbered = data.numbered === "Yes";
        return stack(items.filter(([, latex]) => latex).map(([name, latex, symbols, note], i) => {
          const where = String(symbols || "").split(";").map(part => part.trim()).filter(Boolean).map(part => {
            const at = part.indexOf(":");
            return at > 0 ? [part.slice(0, at).trim(), part.slice(at + 1).trim()] : [part, ""];
          });
          return el("figure", { class: "card formula" },
            (name || numbered) && el("figcaption", { class: "band" }, numbered && chip(i + 1, "num-sq"), el("span", { class: "kicker" }, name)),
            el("div", { class: "pad" }, el("div", { class: "math" }, mathText(latex, true)),
              where.length > 0 && el("dl", { class: "where" }, where.map(([symbol, meaning]) => el("div", {}, el("dt", {}, symbol), el("dd", {}, meaning)))),
              note && el("p", { class: "body muted note" }, note)));
        }));
      }
      default: return null;
    }
  }

  function renderLesson(tool, data) {
    const layout = tool.layout;
    const contentRows = rows(data.rows);
    switch (layout) {
      case "pins": return stack(para(data.instructions), hotspots(data, contentRows) || para("No image has been added."), para(data.explanation));
      case "flow": case "map": return connections(data, layout === "map");
      case "sort": return stack(para(data.instructions), renderQuestion({ layout: "match", id: "drag-drop" }, { rows: data.rows }, false));
      case "procedure": return el("div", { class: "card" }, el("div", { class: "band" }, el("span", { class: "kicker" }, "Step by step")),
        el("ol", { class: "steps pad" }, contentRows.map(([title, explanation, image, alt], i) => {
          const picture = imageNode(image, alt || title);
          return el("li", { class: picture ? "has-image" : null }, chip(i + 1, "mini"),
            el("div", { class: "step-body" }, el("div", {}, el("b", {}, title), explanation && lessonParagraph(explanation)),
              picture && el("figure", { class: "step-image" }, picture)));
        })));
      case "compare": case "table": return stack(table(cells(data.columns), contentRows, data.caption, data.footer && [data.footer], data.rowLabels === "Yes" || layout === "compare", true));
      case "journal": {
        const headers = cells(data.columns);
        const inputs = contentRows.map(row => row.map((value, i) => el("input", {
          type: i >= headers.length - 2 ? "number" : "text", step: "any", value,
          "aria-label": headers[i], oninput: () => update()
        })));
        const balance = note();
        const update = () => {
          const result = totals(inputs.map(row => row.map(input => input.value)));
          balance.textContent = "Debit " + format(result[0], 2) + " · Credit " + format(result[1], 2) +
            (Math.abs(result[0] - result[1]) < 0.005 ? " · Balanced" : " · Out of balance");
        };
        update();
        return stack(table(headers, inputs, data.caption), balance);
      }
      case "video": return stack(lessonVideo(data.video), data.notes && lessonParagraph(data.notes, "body muted"));
      case "before": return beforeAfter(data);
      case "calc": case "model": case "combinedCalc": case "convert": return calculator(data, layout);
      case "graph": return graph(data);
      case "trig": return unitCircle(data);
      case "triangle": return triangleExplorer(data);
      case "normal": return normalCurve(data);
      case "vectors": return forceVectors(data);
      case "beam": return beamDiagram(data);
      case "dc": return dcCircuit(data);
      case "scenario": return stack(data.scenario && el("div", { class: "card" }, el("div", { class: "band" }, el("span", { class: "kicker" }, "Scenario")),
          el("div", { class: "pad stack" }, richText(data.scenario), imageNode(data.image, data.alt))),
        contentRows.map(([prompt, model], i) => {
          const response = el("textarea", { rows: 2, "aria-label": prompt });
          return el("div", { class: "card" }, el("div", { class: "tab-head" }, chip(i + 1), el("span", {}, prompt)),
            el("div", { class: "split stack" }, response, model && details("Show sample response", para(model))));
        }));
      case "guided": return stack(para(data.instructions), details("Worked example", para(data.worked)),
        renderQuestion({ layout: "exact" }, { prompt: data.prompt, key: data.answer, explanation: data.explanation }, false));
      case "sections": return stack(data.citation && para(data.citation), el("div", { class: "tiles" },
        tool.fields.filter(field => field.key.startsWith("section")).map((field, i) => el("div", { class: "tile" }, chip(i + 1, "chip sm"), el("h4", {}, field.label), para(data[field.key])))));
      case "callout": return el("aside", { class: "callout" + (data.tone === "Board exam trap" ? " trap" : "") },
        el("span", { class: "badge", "aria-hidden": "true" }, data.tone === "Board exam trap" ? "!" : "★"),
        el("div", {}, el("p", { class: "kicker" }, data.label || data.tone || "Remember"), richText(data.body, "")));
      case "timeline": return el("ol", { class: "timeline" }, contentRows.map(([date, title, body]) => el("li", {},
        date && el("span", { class: "when" }, date), title && el("b", {}, title), body && el("p", {}, body))));
      case "network": return network(data);
      case "circuit": return circuit(data);
      case "route": return route(data);
      case "inventory": return inventory(data);
      case "forecast": return forecast(data);
      case "reconcile": return reconcile(data);
      case "statement": return financialStatement(data);
      case "sql": return sqlTool(data);
      default: return legacyBlock(layout, data, contentRows);
    }
  }


  const clean = value => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  const unique = values => [...new Set(values.filter(Boolean))];
  const mix = values => {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    if (result.length > 1 && result.every((v, i) => v === values[i])) result.push(result.shift());
    return result;
  };
  const sameAnswer = (a, b) => clean(a) === clean(b);
  function answerRows(dataRows, choices, draggable) {
    const selects = dataRows.map(([prompt, key]) => {
      const control = select(["", ...choices], "", { required: true });
      const field = label(prompt, control);
      if (draggable) {
        field.addEventListener("dragover", event => event.preventDefault());
        field.addEventListener("drop", event => {
          event.preventDefault();
          const value = event.dataTransfer.getData("text/plain");
          if (choices.includes(value)) control.value = value;
        });
      }
      return { field, control, key };
    });
    const bank = draggable && el("div", { class: "row" }, choices.map(value => el("span", {
      draggable: true, class: "choice", ondragstart: event => event.dataTransfer.setData("text/plain", value)
    }, value)));
    return { ui: stack(bank, selects.map(item => item.field)), grade: () => selects.every(item => sameAnswer(item.control.value, item.key)) };
  }
  function matrixAnswer(contentRows, choices) {
    const group = crypto.randomUUID();
    const controls = contentRows.map(([prompt], i) => choices.map(choice => el("input", {
      type: "radio", required: true, name: group + "-" + i, value: choice, "aria-label": prompt + ": " + choice
    })));
    return {
      ui: table(["Statement", ...choices], contentRows.map(([prompt], i) => [prompt, ...controls[i]]), null, null, true),
      grade: () => controls.every((row, i) => sameAnswer(row.find(input => input.checked)?.value, contentRows[i][1]))
    };
  }
  function orderedAnswer(values) {
    const sequence = mix(values.map((_, i) => i));
    const list = el("ol", { class: "order" });
    const live = note();
    function move(from, to, restoreFocus) {
      if (to < 0 || to >= sequence.length) return;
      sequence.splice(to, 0, ...sequence.splice(from, 1));
      refresh();
      live.textContent = values[sequence[to]] + " moved to position " + (to + 1);
      if (restoreFocus) list.children[to].querySelector("button:not(:disabled)")?.focus();
    }
    function refresh() {
      list.replaceChildren(...sequence.map((value, i) => el("li", {
        draggable: true, ondragstart: event => event.dataTransfer.setData("text/plain", String(i)),
        ondragover: event => event.preventDefault(), ondrop: event => {
          event.preventDefault();
          const value = event.dataTransfer.getData("text/plain");
          const from = Number(value);
          if (/^\d+$/.test(value) && Number.isInteger(from) && from >= 0 && from < sequence.length) move(from, i, false);
        }
      }, values[value], el("span", { class: "row" },
        button("↑", () => move(i, i - 1, true), { disabled: i === 0, "aria-label": "Move " + values[value] + " up" }),
        button("↓", () => move(i, i + 1, true), { disabled: i === sequence.length - 1, "aria-label": "Move " + values[value] + " down" })))));
    }
    refresh();
    return { ui: stack(list, live), grade: () => sequence.every((value, i) => value === i) };
  }

  function questionProblem(tool, data) {
    const contentRows = rows(data.rows);
    switch (tool.layout) {
      case "match": return contentRows.length && contentRows.every(row => row[0] && row[1]) ? "" : "Add at least one complete pair.";
      case "matrix": {
        const choices = cells(data.choices);
        return choices.filter(Boolean).length >= 2 && contentRows.length && contentRows.every(row => row[0] && choices.includes(row[1]))
          ? "" : "Add at least two columns and provide a valid column answer for each statement.";
      }
      case "order": return lines(data.rows).length >= 2 && unique(lines(data.rows)).length === lines(data.rows).length ? "" : "Add at least two distinct items.";
      case "choice": return tool.id === "situational" && lines(data.rows).length !== 4 ? "Add four possible responses." : lines(data.rows).length >= 2 && Number.isInteger(Number(data.key)) && Number(data.key) >= 1 && Number(data.key) <= lines(data.rows).length ? "" : "Add choices and a valid correct choice number.";
      case "case": return tool.id === "patient-case" && (contentRows.length < 3 || contentRows.length > 5) ? "Add three to five questions for the patient." : data.passage?.trim() && contentRows.length && contentRows.every(row => row[0] && row[1] && row.slice(2).some(Boolean))
        ? "" : "Add a shared passage and a correct answer and distractor for each subquestion.";
      case "hotspot": return safeMedia(data.image, "image") &&
        [data.x, data.y].every(v => validNum(v) && Number(v) >= 0 && Number(v) <= 100) &&
        (data.radius === "" || data.radius == null || (validNum(data.radius) && Number(data.radius) > 0 && Number(data.radius) <= 100))
        ? "" : "Add an image, a target from 0 to 100% on each axis, and a positive tolerance.";
      case "numeric": return validNum(data.key) && (!data.tolerance || (validNum(data.tolerance) && Number(data.tolerance) >= 0)) ? "" : "Enter a valid numeric answer and tolerance.";
      case "journal": return contentRows.length && contentRows.every(row => row[0] && row[1] && row.slice(2).length === 2 && row.slice(2).every(validNum)) ? "" : "Enter at least one complete dated journal entry with debit and credit.";
      case "manual": return contentRows.length ? "" : "Add at least one grading criterion.";
      case "exact": return data.key?.trim() ? "" : "Add an accepted answer.";
      default: return "";
    }
  }
  function renderQuestion(tool, data, showPrompt = true) {
    const problem = questionProblem(tool, data);
    if (problem) return para(problem);
    const contentRows = rows(data.rows);
    let response;
    let confidence;
    switch (tool.layout) {
      case "match":
        response = answerRows(contentRows, mix(unique(contentRows.map(row => row[1]))), tool.id === "drag-drop");
        break;
      case "matrix":
        response = matrixAnswer(contentRows, cells(data.choices).filter(Boolean));
        break;
      case "order":
        response = orderedAnswer(lines(data.rows));
        break;
      case "choice": {
        const choices = lines(data.rows);
        const key = choices[Number(data.key) - 1];
        const control = select(["", ...mix(choices)], "", { required: true });
        if (tool.id === "confidence") confidence = select(["", "Low", "Medium", "High"], "", { required: true });
        response = { ui: stack(label("Your answer", control), confidence && label("How confident are you?", confidence)),
          grade: () => sameAnswer(control.value, key) };
        break;
      }
      case "case": {
        const answers = contentRows.map(([prompt, key, ...wrong]) => {
          const control = select(["", ...mix(unique([key, ...wrong]))], "", { required: true });
          return { field: label(prompt, control), correct: () => sameAnswer(control.value, key) };
        });
        response = { ui: stack(answers.map(answer => answer.field)), grade: () => {
          const score = answers.filter(answer => answer.correct()).length;
          return { correct: score === answers.length, score: score + " / " + answers.length + " correct" };
        } };
        break;
      }
      case "hotspot": {
        const x = el("input", { required: true, type: "number", min: 0, max: 100, step: "any" });
        const y = el("input", { required: true, type: "number", min: 0, max: 100, step: "any" });
        const picked = note();
        const view = picture(data, [], (a, b) => {
          x.value = a.toFixed(1); y.value = b.toFixed(1);
          picked.textContent = "Selected " + x.value + "% across, " + y.value + "% down.";
        });
        response = { ui: stack(view, picked, el("div", { class: "grid" },
          label("Horizontal position (%)", x), label("Vertical position (%)", y))),
          grade: () => Math.hypot(Number(x.value) - Number(data.x), Number(y.value) - Number(data.y)) <= Number(data.radius || 10) };
        break;
      }
      case "numeric": {
        const number = el("input", { type: "number", step: "any", required: true });
        const units = cells(data.units).filter(Boolean);
        const unit = units.length && select(["", ...mix(units)], "", { required: true });
        response = { ui: el("div", { class: "grid" }, label("Your answer", number), unit && label("Unit", unit)),
          grade: () => (!unit || unit.value === units[0]) && Math.abs(Number(number.value) - Number(data.key)) <= Number(data.tolerance || 0) + Number.EPSILON * Math.max(1, Math.abs(Number(data.key))) };
        break;
      }
      case "journal": {
        const accountNames = mix(unique([...contentRows.map(row => row[1]), ...cells(data.accounts)]));
        const entries = contentRows.map((_, i) => [
          el("input", { type: "date", required: true, "aria-label": "Date " + (i + 1) }),
          select(["", ...accountNames], "", { required: true, "aria-label": "Account " + (i + 1) }),
          ...["Debit", "Credit"].map(label => el("input", { type: "number", min: 0, step: "any", value: "0", required: true, "aria-label": label + " " + (i + 1) }))
        ]);
        const displayed = note();
        const values = () => entries.map(entry => entry.map(control => control.value));
        const grid = table(["Date", "Account", "Debit", "Credit"], entries);
        const update = () => {
          const [debit, credit] = totals(values());
          displayed.textContent = "Debit " + format(debit, 2) + " · Credit " + format(credit, 2);
        };
        grid.addEventListener("input", update);
        update();
        const normalized = items => items.map(([date, account, debit, credit]) => JSON.stringify([date, clean(account), Number(debit), Number(credit)])).sort();
        response = { ui: stack(grid, displayed), grade: () => JSON.stringify(normalized(values())) === JSON.stringify(normalized(contentRows)) };
        break;
      }
      case "manual": {
        response = { ui: stack(contentRows.map(([criterion]) => label(criterion,
          el("textarea", { rows: 2, required: true })))), grade: () => null };
        break;
      }
      case "exact": {
        const input = el("input", { type: "text", required: true });
        response = { ui: label("Your answer", input), grade: () => sameAnswer(input.value, data.key) };
        break;
      }
      default: return null;
    }
    const check = el("button", { type: "submit" }, "Check answer");
    const resultArea = el("div", { class: "feedback", hidden: true, "aria-live": "polite" });
    const form = el("form", {
      onsubmit: event => {
        event.preventDefault();
        const grade = response.grade();
        const correct = grade?.correct ?? grade;
        resultArea.className = "feedback stack";
        resultArea.hidden = false;
        resultArea.replaceChildren(
          el("b", { class: correct == null ? "" : correct ? "right" : "wrong" },
            grade?.score || (correct == null ? "Compare your response with the model." : correct ? "Correct" : "Try again")),
          confidence && para("Confidence: " + confidence.value),
          correct == null && el("ul", {}, contentRows.map(([criterion, model]) => el("li", {}, [criterion, model].filter(Boolean).join(" — ")))),
          data.explanation && el("p", {}, el("b", {}, "Explanation "), data.explanation),
          data.mistake && el("p", {}, el("b", {}, "Common mistake "), data.mistake)
        );
      }
    }, response.ui, check, resultArea);
    return stack((showPrompt || tool.layout === "exact") && data.prompt && el("h3", {}, data.prompt),
      para(data.passage), tool.layout !== "hotspot" && imageNode(data.image, data.alt), form);
  }

  const questionCommon = [
    { key: "prompt", label: "Question or instructions", type: "area" },
    { key: "explanation", label: "Why the answer is right", type: "area" },
    { key: "mistake", label: "Common mistake", type: "area" }
  ];
  const lessonCommon = [
    { key: "title", label: "Title", type: "text" },
    { key: "intro", label: "Description", type: "area" }
  ];
  function renderFields(tool, kind, data, change) {
    const common = kind === "question" ? questionCommon : lessonCommon;
    const fields = kind === "question" ? [common[0], ...tool.fields, ...common.slice(1)] : [...common, ...tool.fields];
    const controls = {};
    const form = stack(fields.map(field => {
      const { key, type, hint } = field;
      if (type === "image" || type === "video") {
        const status = note();
        const url = el("input", { type: "text", placeholder: "Paste a media URL", value: data[key]?.startsWith("data:") ? "" : data[key] || "" });
        const file = el("input", { type: "file", accept: type === "image" ? "image/png,image/jpeg,image/gif,image/webp,image/avif" : "video/mp4,video/webm,video/ogg" });
        if (data[key]?.startsWith("data:")) status.textContent = "Local file attached.";
        url.addEventListener("change", () => {
          if (url.value && !safeMedia(url.value, type)) { status.textContent = "Enter a valid media URL."; return; }
          change(key, url.value.trim());
          status.textContent = url.value ? "Media URL added." : "Media cleared.";
        });
        let lastFileRequest = 0;
        const clear = button("Remove media", () => {
          lastFileRequest++;
          file.value = ""; url.value = ""; change(key, ""); status.textContent = "Media cleared.";
        });
        file.addEventListener("change", () => {
          const chosen = file.files[0];
          if (!chosen) return;
          if (chosen.size > 1_500_000) { status.textContent = "Use a media URL for files larger than 1.5 MB."; return; }
          const request = ++lastFileRequest;
          const reader = new FileReader();
          reader.onload = () => {
            if (request !== lastFileRequest || !file.isConnected) return;
            if (!safeMedia(reader.result, type)) { status.textContent = "This file format is unsupported."; return; }
            url.value = "";
            change(key, reader.result);
            status.textContent = "Local file attached.";
          };
          reader.onerror = () => { status.textContent = "Could not read the selected file."; };
          reader.readAsDataURL(chosen);
        });
        return stack(label(field.label + " URL", url), label("Upload " + field.label.toLowerCase(), file), clear, status);
      }
      const value = data[key] ?? "";
      const control = Array.isArray(type) ? select(["", ...type], value) : type === "area"
        ? el("textarea", { rows: 3, placeholder: hint }, value)
        : el("input", { type: type === "number" ? "number" : "text", step: type === "number" ? "any" : null, placeholder: hint, value });
      control.addEventListener(Array.isArray(type) ? "change" : "input", () => change(key, control.value));
      controls[key] = control;
      return label(field.label, control);
    }));
    if (tool.layout === "pins" || tool.layout === "hotspot") {
      const pinEditor = el("div");
      const refresh = () => {
        pinEditor.replaceChildren();
        if (!data.image) return;
        const isHotspot = tool.layout === "hotspot";
        pinEditor.append(el("small", {}, isHotspot ? "Click the image to set the answer." : "Click the image to add a label, then edit its text above."),
          picture(data, isHotspot ? [[data.x, data.y, "Correct target"]] : rows(data.rows), (x, y) => {
            if (isHotspot) {
              for (const [key, value] of [["x", x], ["y", y]]) {
                controls[key].value = value.toFixed(1);
                change(key, controls[key].value);
              }
            } else {
              controls.rows.value = [...lines(controls.rows.value), x.toFixed(1) + " | " + y.toFixed(1) + " | New label"].join("\n");
              change("rows", controls.rows.value);
            }
            refresh();
          }));
      };
      form.addEventListener("input", event => { if (event.target === controls.rows || event.target === controls.x || event.target === controls.y) refresh(); });
      form.append(button("Refresh image placement", refresh), pinEditor);
      refresh();
    }
    return form;
  }

  class ContentElement extends HTMLElement {
    static get observedAttributes() { return ["kind", "mode", "tool", "payload"]; }
    constructor() { super(); this.attachShadow({ mode: "open" }); }
    connectedCallback() { this.render(); }
    attributeChangedCallback(name, before, after) {
      if (!this.isConnected || before === after || (name === "payload" && after === this.lastPayload)) return;
      // The DC runtime can update several attributes before the same render completes.
      if (this.pending) return;
      this.pending = true;
      queueMicrotask(() => { this.pending = false; if (this.isConnected) this.render(); });
    }
    render() {
      const kind = this.getAttribute("kind");
      const id = this.getAttribute("tool");
      // A tool merged into another one still renders, as the tool that replaced it.
      const tool = kind === "question" ? questions[id] : lessons[id] || lessons[lessonAliases[id]];
      if (!tool) { this.shadowRoot.replaceChildren(); return; }
      const payload = this.getAttribute("payload") || "{}";
      let data;
      try { data = { ...tool.defaults, ...JSON.parse(payload) }; } catch { data = { ...tool.defaults }; }
      this.lastPayload = payload;
      const render = () => kind === "question" ? renderQuestion(tool, data)
        : stack(data.title && el("h3", {}, data.title), para(data.intro), renderLesson(tool, data));
      const styles = el("style", {}, css);
      const katexStyles = ["formula", "description"].includes(tool.layout) &&
        el("link", { rel: "stylesheet", href: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" });
      const stylesheets = katexStyles ? [styles, katexStyles] : [styles];
      if (this.getAttribute("mode") !== "edit") {
        this.shadowRoot.replaceChildren(...stylesheets, el("section", { class: "panel", "aria-label": tool.name }, render()));
        return;
      }
      const change = (key, value) => {
        data[key] = value;
        this.lastPayload = JSON.stringify(data);
        this.dispatchEvent(new CustomEvent("toolchange", { detail: { ...data }, bubbles: true, composed: true }));
        if (previewDetails.open) preview.replaceChildren(render());
      };
      const preview = el("div", { class: "panel" });
      const previewDetails = details("Preview as learner", preview);
      previewDetails.addEventListener("toggle", () => { if (previewDetails.open) preview.replaceChildren(render()); });
      this.shadowRoot.replaceChildren(...stylesheets, stack(renderFields(tool, kind, data, change), previewDetails));
    }
  }

  function blockData(block) {
    if (block.data) return block.data;
    if (block.type === "table") return {
      columns: "Requirement type | Example",
      rows: "Functional | The system lets a learner reset their password.\nNon-functional | Pages load in under 2 seconds."
    };
    const data = { text: block.text || "" };
    if (block.items) {
      data.rows = block.items.map(item => item.replace(/^(?:[0-9]+\.|•)\s+/, "")).join("\n");
      if (!["bullet", "numbered"].includes(block.type)) data.title = block.text || "";
    }
    return data;
  }
  customElements.define("rebyu-content-tool", ContentElement);
  window.RebyuContent = { lessons, questions, groups, read, save, lessonKey, questionProblem, blockData };
})();

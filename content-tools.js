(() => {
  "use strict";

  const { lessons, questions } = window.RebyuCatalog;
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
    ":host{display:block;color:#10162f;font:inherit;min-width:0;width:100%}",
    "*{box-sizing:border-box} h2,h3,h4,p,figure,pre{margin:0} p,li,dd{white-space:pre-wrap}",
    "section,form,.stack{display:grid;gap:12px} .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(185px,100%),1fr))}",
    ".panel{padding:14px;border:1px solid #e3e7f0;border-radius:14px;background:#fff;overflow-wrap:anywhere}",
    "label{display:grid;gap:4px;font-size:14px;font-weight:650} small{font-weight:400;color:#4a5270}",
    "button,input,textarea,select{font:inherit;color:inherit;max-width:100%} input,textarea,select{border:1px solid #c4cad9;border-radius:8px;background:white;padding:8px;min-width:0}",
    "input:not([type=radio]):not([type=checkbox]),textarea,select{width:100%} textarea{resize:vertical}",
    "button,summary{cursor:pointer} button{background:#ecedff;color:#3436a7;border:1px solid #ccd0fc;border-radius:8px;padding:7px 11px;font-weight:700}",
    "button:disabled{opacity:.55;cursor:default} :focus-visible{outline:2px solid #3b3fd8;outline-offset:2px}",
    "output{display:block;font-weight:700} img,video,canvas{display:block;width:100%;max-height:480px;object-fit:contain;border-radius:8px}",
    "table{width:100%;border-collapse:collapse;text-align:left;font-size:14px} caption{text-align:left;font-weight:700} td,th{padding:8px;border:1px solid #e3e7f0} th{background:#f5f7fb}",
    "pre{overflow:auto;background:#f5f7fb;padding:10px;border-radius:8px} .scroll{overflow:auto}",
    ".pin-board{position:relative;width:fit-content;max-width:100%;margin:auto}.pin-board img{width:auto;max-width:100%;object-fit:fill}",
    ".pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;padding:2px 7px;background:#fff;border:2px solid #3b3fd8}.target{cursor:crosshair}",
    ".choice{display:flex;flex-direction:row;align-items:center;gap:8px;padding:8px;border:1px solid #e3e7f0;border-radius:8px}",
    ".feedback{background:#f5f7fb;padding:12px;border-radius:8px}.right{color:#0f6b5a}.wrong{color:#9a3412}",
    ".timeline{padding-inline-start:20px;border-inline-start:3px solid #ccd0fc}.callout{border-left:5px solid #3b3fd8;background:#ecedff}.trap{border-color:#b4480c;background:#fff4d1}",
    ".order{padding:0;list-style:none}.order li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px;border-bottom:1px solid #e3e7f0}",
    "svg{width:100%;height:auto;display:block;background:#f9fafc;border-radius:8px} .graph{touch-action:pan-y}"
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
  function table(headers, body, caption, foot, rowLabels = false) {
    const row = (tag, values) => el("tr", {}, values.map(value => el(tag, tag === "th" ? { scope: "col" } : {}, value)));
    return el("div", { class: "scroll" }, el("table", {},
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
  function lessonParagraph(value) {
    return el("p", {}, (value || "").split(/(\\\([\s\S]+?\\\))/).map(text =>
      text.startsWith("\\(") ? mathText(text.slice(2, -2)) : text));
  }
  function legacyBlock(layout, data, items) {
    switch (layout) {
      case "heading": return el("h2", {}, data.text);
      case "subheading": return el("h3", {}, data.text);
      case "description": return lessonParagraph(data.text);
      case "bullet": case "numbered": return el(layout === "bullet" ? "ul" : "ol", {}, lines(data.rows).map(text => el("li", {}, text)));
      case "image": {
        const src = safeMedia(data.image, "image");
        return src && el("a", { href: src, target: "_blank", rel: "noopener", "aria-label": "Open image at full size" }, imageNode(src, data.alt));
      }
      case "image-left": case "text-left": case "media-text": {
        const media = videoNode(data.video) || imageNode(data.image, data.alt);
        const supporting = stack(data.mediaTitle && el("h4", {}, data.mediaTitle), para(data.text));
        return el("div", { class: "grid" }, layout === "text-left" || data.side === "Right" ? [supporting, media] : [media, supporting]);
      }
      case "card-grid": return stack(imageNode(data.image, data.alt), el("div", { class: "grid" }, items.map(([title, text]) =>
        el("div", { class: "panel" }, el("b", {}, title), para(text)))));
      case "accordion": case "flip": {
        const panels = items.map(([label, title, text]) => details(label, title && el("b", {}, title), para(text)));
        if (layout === "accordion") panels.forEach(panel => panel.addEventListener("toggle", () => {
          if (panel.open) panels.forEach(other => { if (other !== panel) other.open = false; });
        }));
        return el("div", { class: layout === "flip" ? "grid" : "stack" }, panels);
      }
      case "tabs": {
        const body = el("div", { class: "panel" });
        const tabs = items.map(([title], i) => button(title, () => activate(i), { "aria-pressed": "false" }));
        function activate(index) {
          tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === index)));
          const [, title, text] = items[index];
          body.replaceChildren(...[title && el("h4", {}, title), para(text)].filter(Boolean));
        }
        if (tabs.length) activate(0);
        return stack(el("div", { class: "row" }, tabs), body);
      }
      case "code": {
        const tools = el("span", { class: "row" });
        const status = note();
        const copy = button("Copy", async () => {
          try { await navigator.clipboard.writeText(data.text || ""); status.textContent = "Copied."; }
          catch { status.textContent = "Select the code to copy it."; }
        });
        tools.append(data.language || "Code", copy, status);
        const keyword = /^(?:def|return|const|let|var|function|class|if|else|while|for|import|from|select|where|group|order|by|print|public|static|void|int|new)$/i;
        const code = (data.text || "").split(/\r?\n/).map((line, i) => el("div", {},
          el("span", { style: "color:#52607a;margin-right:12px;user-select:none", "aria-hidden": "true" }, String(i + 1).padStart(2, " ")),
          line.split(/(\b[a-z_]\w*\b)/i).map(token =>
            keyword.test(token) ? el("span", { style: "color:#3b3fd8;font-weight:700" }, token) : token)));
        return stack(tools, el("pre", {}, el("code", {}, code)), para(data.caption));
      }
      case "worked": {
        const solution = stack(el("ol", {}, lines(data.rows).map(step => el("li", {}, step))), para(data.result), para(data.takeaway));
        return stack(data.label && el("b", {}, data.label), para(data.text), para(data.setup),
          data.hidden === "Yes" ? details("Show solution", solution) : solution);
      }
      case "formula": {
        const blocks = items.map(([name, latex, symbols, note]) => stack(el("b", {}, name), latex && mathText(latex, true), para(symbols), para(note)));
        return data.numbered === "Yes" ? el("ol", {}, blocks.map(block => el("li", {}, block))) : stack(blocks);
      }
      default: return null;
    }
  }

  function renderLesson(tool, data) {
    const layout = tool.layout;
    const contentRows = rows(data.rows);
    switch (layout) {
      case "pins": return stack(para(data.instructions), picture(data, contentRows), para(data.explanation));
      case "flow": case "map": return connections(data, layout === "map");
      case "sort": return stack(para(data.instructions), renderQuestion({ layout: "match", id: "drag-drop" }, { rows: data.rows }, false));
      case "procedure": return el("ol", {}, contentRows.map(([title, explanation]) => el("li", {}, el("b", {}, title), para(explanation))));
      case "compare": case "table": return table(cells(data.columns), contentRows, data.caption, data.footer && [data.footer], data.rowLabels === "Yes");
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
      case "video": return stack(videoNode(data.video), para(data.notes));
      case "before": return el("div", { class: "grid" }, ["before", "after"].map(key => el("figure", {},
        imageNode(data[key], data[key + "Label"] || key), el("figcaption", {}, data[key + "Label"] || (key === "before" ? "Before" : "After")))));
      case "calc": case "model": case "combinedCalc": case "convert": return calculator(data, layout);
      case "graph": return graph(data);
      case "scenario": return stack(para(data.scenario), imageNode(data.image, data.alt),
        contentRows.map(([prompt, model]) => {
          const response = el("textarea", { rows: 2 });
          return el("div", { class: "panel stack" }, label(prompt, response), model && details("Show sample response", para(model)));
        }));
      case "guided": return stack(para(data.instructions), details("Worked example", para(data.worked)),
        renderQuestion({ layout: "exact" }, { prompt: data.prompt, key: data.answer, explanation: data.explanation }, false));
      case "sections": return stack(para(data.citation), el("div", { class: "grid" },
        tool.fields.filter(field => field.key.startsWith("section")).map(field => el("div", { class: "panel" }, el("h4", {}, field.label), para(data[field.key])))));
      case "callout": return el("aside", { class: "panel callout " + (data.tone === "Board exam trap" ? "trap" : "") },
        el("b", {}, data.label || data.tone || "Remember"), para(data.body));
      case "timeline": return el("ol", { class: "timeline stack" }, contentRows.map(([date, title, body]) => el("li", {}, el("b", {}, [date, title].filter(Boolean).join(" · ")), para(body))));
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
      const tool = (kind === "question" ? questions : lessons)[this.getAttribute("tool")];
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

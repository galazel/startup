/*
 * Local preview runtime for Claude Design `*.dc.html` screens.
 *
 * Claude Design ships its own runtime when a screen is opened on the canvas;
 * this file only exists so the screens also open in a normal browser
 * (served over http — run `npm start` or `python -m http.server`).
 *
 * Supported: {{ expr }} holes in text and attributes, <sc-for>, <sc-if>,
 * <dc-import name=... prop=...>, <helmet>, onClick / onChange / onInput,
 * class Component extends DCLogic { constructor, renderVals, setState,
 * componentDidMount, componentWillUnmount }.
 */
(function () {
  "use strict";

  // Keep the runtime and its modules on one revision when page templates are fetched fresh.
  const runtimeRevision = new URL(document.currentScript.src).searchParams.get("v") || "3";

  // Hide the raw template until the first render replaces it.
  document.write("<style>x-dc{display:none!important}</style>");

  class DCLogic {
    constructor(props) {
      this.props = props || {};
      this.state = {};
    }
    setState(patch) {
      const next = typeof patch === "function" ? patch(this.state, this.props) : patch;
      this.state = Object.assign({}, this.state, next);
      scheduleRender();
    }
    renderVals() {
      return {};
    }
  }
  window.DCLogic = DCLogic;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const HOLE = /\{\{\s*([\s\S]+?)\s*\}\}/g;
  const ONLY_HOLE = /^\s*\{\{\s*((?:(?!\}\})[\s\S])+?)\s*\}\}\s*$/;
  const BOOL_PROPS = new Set(["checked", "disabled", "selected", "readonly", "required", "open", "hidden", "multiple"]);
  const exprCache = new Map();
  const components = new Map(); // name -> {template, Cls, defaults, styles}

  function evalExpr(expr, scope) {
    let fn = exprCache.get(expr);
    if (!fn) {
      try {
        fn = new Function("__s", "with (__s) { return (" + expr + "); }");
      } catch (e) {
        console.warn("[dc] bad expression", expr, e);
        fn = () => undefined;
      }
      exprCache.set(expr, fn);
    }
    try {
      return fn(scope);
    } catch (e) {
      return undefined;
    }
  }

  function interpolate(str, scope) {
    const only = str.match(ONLY_HOLE);
    if (only) return evalExpr(only[1], scope);
    return str.replace(HOLE, (_, e) => {
      const v = evalExpr(e, scope);
      return v == null || v === false ? "" : String(v);
    });
  }

  // Custom tags inside <table>/<select> get moved by the HTML parser, so the
  // raw source is parsed with loops and conditions turned into <template>s.
  function parseSource(text) {
    const src = text
      .replace(/<sc-(for|if)\b/g, '<template data-sc="$1"')
      .replace(/<\/sc-(for|if)>/g, "</template>")
      .replace(/<dc-import\b([^>]*)>\s*<\/dc-import>/g, '<template data-dc-import$1></template>');
    const doc = new DOMParser().parseFromString(src, "text/html");
    const root = doc.querySelector("x-dc");
    const script = doc.querySelector("script[data-dc-script]");
    const helmet = root && root.querySelector(":scope > helmet");
    const styles = [];
    if (helmet) {
      helmet.querySelectorAll("style, link").forEach((n) => styles.push(n.outerHTML));
      helmet.remove();
    }
    let defaults = {};
    let Cls = DCLogic;
    if (script) {
      try {
        const meta = JSON.parse(script.getAttribute("data-props") || "{}");
        for (const [k, v] of Object.entries(meta)) {
          if (!k.startsWith("$") && v && "default" in v) defaults[k] = v.default;
        }
      } catch (e) {
        /* no props */
      }
      try {
        Cls = new Function("DCLogic", script.textContent + "\n;return Component;")(DCLogic);
      } catch (e) {
        console.error("[dc] script error", e);
      }
    }
    return { template: root ? Array.from(root.childNodes) : [], Cls, defaults, styles };
  }

  async function loadComponent(name) {
    if (components.has(name)) return components.get(name);
    const promise = fetch(name + ".dc.html", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(name + ".dc.html " + r.status);
        return r.text();
      })
      .then(parseSource);
    components.set(name, promise);
    const c = await promise;
    components.set(name, c);
    await preloadImports(c.template);
    return c;
  }

  async function preloadImports(nodes) {
    const names = new Set();
    const walk = (list) =>
      list.forEach((n) => {
        if (n.nodeType !== 1) return;
        if (n.hasAttribute && n.hasAttribute("data-dc-import")) names.add(n.getAttribute("name"));
        walk(Array.from(n.localName === "template" && n.content ? n.content.childNodes : n.childNodes));
      });
    walk(nodes);
    await Promise.all(Array.from(names).map((n) => loadComponent(n).catch((e) => console.error("[dc]", e))));
  }

  // ---------- render to a lightweight virtual tree ----------

  function instanceFor(owner, key, name, props) {
    owner.__children = owner.__children || new Map();
    let inst = owner.__children.get(key);
    const comp = components.get(name);
    if (!inst || inst.__name !== name) {
      inst = new comp.Cls(Object.assign({}, comp.defaults, props));
      inst.__name = name;
      inst.__new = true;
      owner.__children.set(key, inst);
    } else {
      inst.props = Object.assign({}, comp.defaults, props);
    }
    return inst;
  }

  function renderComponent(inst, template, key, mounted) {
    let vals;
    try {
      vals = inst.renderVals() || {};
    } catch (e) {
      console.error("[dc] renderVals failed in", inst.__name, e);
      vals = {};
    }
    const scope = Object.assign({}, vals);
    if (inst.__new) {
      inst.__new = false;
      mounted.push(inst);
    }
    return renderNodes(template, scope, inst, key, mounted);
  }

  function renderNodes(nodes, scope, owner, key, mounted) {
    const out = [];
    nodes.forEach((n, i) => {
      const k = key + "." + i;
      if (n.nodeType === 3) {
        const t = n.nodeValue;
        out.push({
          text:
            t.indexOf("{{") >= 0
              ? t.replace(HOLE, (_, e) => {
                  const v = evalExpr(e, scope);
                  return v == null || v === false ? "" : String(v);
                })
              : t,
        });
        return;
      }
      if (n.nodeType !== 1) return;
      if (n.localName === "template" && (n.hasAttribute("data-sc") || n.hasAttribute("data-dc-import"))) {
        const kind = n.getAttribute("data-sc");
        // Inside <svg> the parser keeps template children inline (no .content).
        const kids = Array.from(n.content ? n.content.childNodes : n.childNodes);
        if (kind === "for") {
          const list = interpolate(n.getAttribute("list") || "", scope);
          const as = n.getAttribute("as") || "item";
          (Array.isArray(list) ? list : []).forEach((item, j) => {
            const s = Object.assign({}, scope, { [as]: item });
            s[as + "Index"] = j;
            out.push(...renderNodes(kids, s, owner, k + "[" + j + "]", mounted));
          });
        } else if (kind === "if") {
          if (interpolate(n.getAttribute("value") || "", scope)) out.push(...renderNodes(kids, scope, owner, k, mounted));
        } else if (n.hasAttribute("data-dc-import")) {
          const name = n.getAttribute("name");
          if (!components.has(name) || components.get(name) instanceof Promise) return;
          const props = {};
          for (const a of Array.from(n.attributes)) {
            if (a.name === "name" || a.name === "data-dc-import" || a.name.startsWith("hint-")) continue;
            props[a.name] = interpolate(a.value, scope);
          }
          const inst = instanceFor(owner, k, name, props);
          out.push(...renderComponent(inst, components.get(name).template, k, mounted));
        }
        return;
      }
      const v = { tag: n.localName, ns: n.namespaceURI, attrs: {}, on: {}, children: null };
      for (const a of Array.from(n.attributes)) {
        const name = a.name;
        if (name.startsWith("on")) {
          const fn = interpolate(a.value, scope);
          if (typeof fn === "function") v.on[name.slice(2)] = fn;
          continue;
        }
        if (name.startsWith("hint-")) continue;
        v.attrs[name] = a.value.indexOf("{{") >= 0 ? interpolate(a.value, scope) : a.value;
      }
      v.children = renderNodes(Array.from(n.childNodes), scope, owner, k, mounted);
      out.push(v);
    });
    return out;
  }

  // ---------- patch the real DOM ----------

  function eventName(el, name) {
    // React semantics: onChange on text fields fires on every keystroke.
    if (name === "change") {
      const t = (el.getAttribute("type") || "").toLowerCase();
      if (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["checkbox", "radio", "file", "range"].includes(t))) return "input";
    }
    if (name === "doubleclick") return "dblclick";
    return name;
  }

  function create(v) {
    if (v.text !== undefined) return document.createTextNode(v.text);
    const el = v.ns === SVG_NS ? document.createElementNS(SVG_NS, v.tag) : document.createElement(v.tag);
    el.__attrs = {};
    el.__on = {};
    patchChildren(el, v.children);
    update(el, v);
    return el;
  }

  function same(el, v) {
    if (v.text !== undefined) return el.nodeType === 3;
    return el.nodeType === 1 && el.localName === v.tag && el.namespaceURI === v.ns;
  }

  function update(el, v) {
    const prev = el.__attrs;
    const next = v.attrs;
    for (const name of Object.keys(prev)) if (!(name in next)) el.removeAttribute(name);
    for (const [name, raw] of Object.entries(next)) {
      if (name === "value" && "value" in el && el.namespaceURI !== SVG_NS) {
        const s = raw == null ? "" : String(raw);
        if (el.value !== s) el.value = s;
        continue;
      }
      if (BOOL_PROPS.has(name)) {
        const on = !(raw === false || raw == null || raw === "false");
        if (name in el) el[name] = on;
        if (on) el.setAttribute(name, "");
        else el.removeAttribute(name);
        continue;
      }
      if (prev[name] === raw) continue;
      if (raw == null || raw === false) el.removeAttribute(name);
      else el.setAttribute(name, raw === true ? "" : String(raw));
    }
    el.__attrs = next;
    for (const [name, fn] of Object.entries(v.on)) {
      const ev = eventName(el, name);
      if (!el.__on[ev]) {
        el.addEventListener(ev, (e) => {
          const h = el.__on[ev];
          if (h) h(e);
        });
      }
      el.__on[ev] = fn;
    }
    for (const ev of Object.keys(el.__on)) {
      if (!Object.entries(v.on).some(([n]) => eventName(el, n) === ev)) el.__on[ev] = null;
    }
  }

  function patchChildren(parent, vnodes) {
    const existing = Array.from(parent.childNodes);
    vnodes.forEach((v, i) => {
      const el = existing[i];
      if (el && same(el, v)) {
        if (v.text !== undefined) {
          if (el.nodeValue !== v.text) el.nodeValue = v.text;
        } else {
          patchChildren(el, v.children);
          update(el, v);
        }
      } else {
        const fresh = create(v);
        if (el) parent.replaceChild(fresh, el);
        else parent.appendChild(fresh);
      }
    });
    for (let i = existing.length - 1; i >= vnodes.length; i--) parent.removeChild(existing[i]);
  }

  // ---------- page bootstrap ----------

  let page = null;
  let queued = false;

  function scheduleRender() {
    if (queued || !page) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      renderPage();
    });
  }

  function renderPage() {
    const mounted = [];
    const tree = renderComponent(page.inst, page.comp.template, "root", mounted);
    patchChildren(page.mount, tree);
    mounted.forEach((inst) => {
      if (typeof inst.componentDidMount === "function") {
        try {
          inst.componentDidMount();
        } catch (e) {
          console.error(e);
        }
      }
    });
  }

  async function boot() {
    if (location.protocol === "file:") {
      document.body.innerHTML =
        '<p style="font:16px Inter,system-ui;padding:40px;max-width:560px">This screen needs a local web server. ' +
        "In this folder run <code>npm start</code> (or <code>python -m http.server 4300</code>) and open " +
        "<code>http://localhost:4300/</code>.</p>";
      return;
    }
    const [,, text] = await Promise.all([
      import("./learner-packages.js?v=" + runtimeRevision),
      import("./shared-resources.js?v=" + runtimeRevision),
      fetch(location.href, { cache: "no-store" }).then((r) => r.text()),
    ]);
    if (await sharedResources.redirectIfLocked()) return;
    const comp = parseSource(text);
    comp.styles.forEach((s) => document.head.insertAdjacentHTML("beforeend", s));
    await preloadImports(comp.template);
    const seen = new Set(comp.styles);
    for (const c of components.values()) {
      if (c instanceof Promise) continue;
      c.styles.forEach((s) => {
        if (!seen.has(s)) {
          seen.add(s);
          document.head.insertAdjacentHTML("beforeend", s);
        }
      });
    }
    const mount = document.createElement("div");
    mount.setAttribute("data-dc-root", "");
    document.body.querySelectorAll("x-dc").forEach((n) => n.remove());
    document.body.prepend(mount);
    const inst = new comp.Cls(Object.assign({}, comp.defaults));
    inst.__name = "page";
    page = { comp, inst, mount };
    renderPage();
    if (location.hash.startsWith("#study-resource-")) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" });
    }
    if (typeof inst.componentDidMount === "function") inst.componentDidMount();
    window.addEventListener("pageshow", async (event) => {
      if (event.persisted && !(await sharedResources.redirectIfLocked())) renderPage();
    });
    window.addEventListener("pagehide", () => {
      const stop = (i) => {
        if (typeof i.componentWillUnmount === "function") i.componentWillUnmount();
        if (i.__children) i.__children.forEach(stop);
      };
      stop(inst);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

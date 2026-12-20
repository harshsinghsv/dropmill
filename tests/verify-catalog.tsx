import React, { Component, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { TOOLS, getLazyToolComponent } from "../src/catalog/tools";
import { AntuikitProvider } from "../src/registry/antuikit/providers/antuikit-provider";
import "../src/styles.css";
const result = document.querySelector("#results"),
  test = document.querySelector("#test"),
  errors = [],
  groups = new Map();
const root = createRoot(test);
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e) {
    errors.push([this.props.id, e.message]);
    this.props.done();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Ready({ done }) {
  useEffect(done, []);
  return null;
}
window.addEventListener("unhandledrejection", (e) => errors.push(String(e.reason)));
window.addEventListener("error", (e) => errors.push(e.message));
async function run() {
  const modules = import.meta.glob("../src/tools/*/*.tsx");
  for (let i = 0; i < TOOLS.length; i += 16) {
    const batch = TOOLS.slice(i, i + 16);
    const loaded = await Promise.all(batch.map((t) => modules["../src/tools/" + t.category + "/" + t.id + ".tsx"]()));
    await new Promise((resolve) => {
      let left = batch.length;
      const done = () => {
        if (--left === 0) resolve();
      };
      root.render(
        <AntuikitProvider>
          {batch.map((t, n) => {
            const Tool = loaded[n].default;
            return (
              <Boundary key={t.id} id={t.id} done={done}>
                <Suspense fallback="Loading">
                  <div data-test={t.id}>
                    <Tool proMode={false} onPipe={() => {}} />
                    <Ready done={done} />
                  </div>
                </Suspense>
              </Boundary>
            );
          })}
        </AntuikitProvider>,
      );
    });
    for (const el of test.querySelectorAll("[data-test]")) {
      const key = el.textContent.slice(0, 180);
      if (!key) errors.push("Empty: " + el.dataset.test);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el.dataset.test);
    }
    result.textContent = Math.min(i + 16, TOOLS.length) + " views mounted. Issues: " + JSON.stringify(errors);
  }
  root.unmount();
  result.textContent +=
    "\nLargest shared interfaces: " +
    JSON.stringify(
      [...groups.values()]
        .sort((a, b) => b.length - a.length)
        .slice(0, 12)
        .map((v) => [v.length, v.slice(0, 4)]),
    );
}
run().catch((e) => (result.textContent = String(e)));

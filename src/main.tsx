import { MotionConfig } from "motion/react";
import { Component, StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AntuikitProvider } from "@/registry/antuikit/providers/antuikit-provider";
import { App } from "./App";
import "./styles.css";

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: "system-ui, sans-serif", maxWidth: 520, margin: "40px auto" }}>
          <h2 style={{ margin: "0 0 8px" }}>Dropmill recovered from an error</h2>
          <p style={{ opacity: 0.75, fontSize: 14 }}>{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: 12,
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              background: "var(--primary-fill)",
              color: "var(--on-accent)",
              cursor: "pointer",
            }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>
      <AntuikitProvider>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </AntuikitProvider>
    </AppErrorBoundary>
  </StrictMode>
);

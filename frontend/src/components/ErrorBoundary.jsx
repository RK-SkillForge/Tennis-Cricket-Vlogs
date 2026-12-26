import { Component } from "react";
import Button from "./Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            padding: "24px",
            textAlign: "center",
            backgroundColor: "var(--tcc-surface)",
            color: "var(--tcc-text)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.35rem" }}>Something went wrong</h1>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--tcc-text-muted)" }}>
            An unexpected display error occurred. Reload to continue.
          </p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </div>
      );
    }

    return this.props.children;
  }
}

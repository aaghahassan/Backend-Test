import { Component } from "react";

/** Keeps the page alive if WebGL / GLB throws */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error("Experience error:", error);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback || (
          <div className="absolute inset-0 flex items-center justify-center bg-mist text-ink p-8">
            <div className="max-w-md text-center">
              <p className="display text-3xl font-semibold">Pixel 10 Pro</p>
              <p className="mt-3 text-slate text-sm">
                3D view failed to load. You can still scroll the story below — refresh to retry the
                model.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

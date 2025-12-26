import React, { useEffect, useMemo, useState } from "react";
import "./Task.css";

/* =========================================================
  2) Basic HOC Structure: log "Component Rendered" on render
========================================================= */
const withRenderLog = (Wrapped) => {
  return function RenderLogged(props) {
    console.log("Component Rendered");
    return <Wrapped {...props} />;
  };
};

/* =========================================================
  3) Props Forwarding in HOCs: pass props to wrapped component
========================================================= */
const withPropsForwarding = (Wrapped) => {
  return function PropsForwarder(props) {
    return (
      <div className="box">
        <div className="smallMuted">Props forwarded by HOC:</div>
        <Wrapped {...props} />
      </div>
    );
  };
};

/* =========================================================
  4) Style Wrapper HOC: adds custom styles
========================================================= */
const withStyleWrapper = (Wrapped, className = "styledWrap") => {
  return function Styled(props) {
    return (
      <div className={className}>
        <Wrapped {...props} />
      </div>
    );
  };
};

/* =========================================================
  5) Conditional Rendering HOC: render only if `show` true
========================================================= */
const withConditionalRender = (Wrapped) => {
  return function Conditional({ show, ...props }) {
    if (!show) return <div className="smallMuted">Hidden (show=false)</div>;
    return <Wrapped {...props} />;
  };
};

/* =========================================================
  6) Authentication HOC: render only if isAuthenticated true
========================================================= */
const withAuth = (Wrapped) => {
  return function AuthGate({ isAuthenticated, ...props }) {
    if (!isAuthenticated) {
      return <div className="errorBox">Access denied: not authenticated.</div>;
    }
    return <Wrapped {...props} />;
  };
};

/* =========================================================
  7) Loading Spinner HOC: show spinner until loading=false
========================================================= */
const withLoadingSpinner = (Wrapped) => {
  return function WithSpinner({ loading, ...props }) {
    if (loading) {
      return (
        <div className="box center">
          <div className="spinner" />
          <div className="smallMuted">Loading...</div>
        </div>
      );
    }
    return <Wrapped {...props} />;
  };
};

/* =========================================================
  8) Logging HOC: log mount/unmount
========================================================= */
const withLifecycleLog = (Wrapped, name = Wrapped.name || "Component") => {
  return function LifecycleLogged(props) {
    useEffect(() => {
      console.log(`${name} mounted`);
      return () => console.log(`${name} unmounted`);
    }, []);

    return <Wrapped {...props} />;
  };
};

/* =========================================================
  9) Data Fetching HOC: fetch API data and pass as props
========================================================= */
const withDataFetching = (Wrapped, url) => {
  return function DataFetcher(props) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
      let alive = true;

      const run = async () => {
        setLoading(true);
        setError("");

        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Request failed (${res.status})`);
          const json = await res.json();
          if (alive) setData(json);
        } catch (e) {
          if (alive) setError(e?.message || "Failed to fetch");
        } finally {
          if (alive) setLoading(false);
        }
      };

      run();
      return () => {
        alive = false;
      };
    }, [url]);

    return <Wrapped {...props} data={data} loading={loading} error={error} />;
  };
};

/* =========================================================
  10) Mouse Hover Tracker HOC: track hover + coordinates
========================================================= */
const withHoverTracker = (Wrapped) => {
  return function HoverTracker(props) {
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [hovering, setHovering] = useState(false);

    return (
      <div
        className="box"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setPos({
            x: Math.round(e.clientX - rect.left),
            y: Math.round(e.clientY - rect.top),
          });
        }}
      >
        <Wrapped {...props} hovering={hovering} x={pos.x} y={pos.y} />
        <div className="smallMuted">
          Hovering: {String(hovering)} | x: {pos.x}, y: {pos.y}
        </div>
      </div>
    );
  };
};

/* =========================================================
  11) Error Boundary HOC: catch errors from wrapped component
========================================================= */
const withErrorBoundary = (Wrapped) => {
  return class ErrorBoundaryHOC extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error) {
      return { hasError: true, message: error?.message || "Unknown error" };
    }

    componentDidCatch(error, info) {
      console.error("ErrorBoundary caught:", error, info);
    }

    render() {
      if (this.state.hasError) {
        return (
          <div className="errorBox">
            <b>Something went wrong:</b> {this.state.message}
          </div>
        );
      }
      return <Wrapped {...this.props} />;
    }
  };
};

/* =========================================================
  12) Title Update HOC: update document title on render
========================================================= */
const withTitleUpdate = (Wrapped, titlePrefix = "HOC Demo") => {
  return function TitleUpdated(props) {
    const name = Wrapped.name || "Component";

    useEffect(() => {
      document.title = `${titlePrefix}: ${name}`;
    });

    return <Wrapped {...props} />;
  };
};

/* =========================================================
  13) Reuse Multiple HOCs: compose multiple HOCs
========================================================= */
const composeHOCs =
  (...hocs) =>
  (Base) =>
    hocs.reduceRight((acc, hoc) => hoc(acc), Base);

/* =========================================================
  Demo Components (simple UI pieces)
========================================================= */
function PlainMessage({ text }) {
  return <div className="box">{text}</div>;
}

function PropsViewer(props) {
  return (
    <div className="box">
      <div>
        <b>name:</b> {props.name}
      </div>
      <div>
        <b>course:</b> {props.course}
      </div>
    </div>
  );
}

function SecretPanel() {
  return <div className="box successBox">Authenticated ✅ Secret content visible.</div>;
}

function DataView({ data, loading, error }) {
  if (loading) return <div className="box">Fetching data...</div>;
  if (error) return <div className="errorBox">Fetch error: {error}</div>;
  return (
    <div className="box">
      <div className="smallMuted">Data fetched from API (first item):</div>
      <pre className="pre">{JSON.stringify(Array.isArray(data) ? data[0] : data, null, 2)}</pre>
    </div>
  );
}

function HoverPanel({ hovering, x, y }) {
  return (
    <div className="hoverPanel">
      <b>Move your mouse here</b>
      <div className="smallMuted">
        hovering={String(hovering)} | x={x}, y={y}
      </div>
    </div>
  );
}

function BuggyComponent({ shouldThrow }) {
  if (shouldThrow) {
    throw new Error("Intentional crash for Error Boundary demo.");
  }
  return <div className="box">No error. Toggle crash to test Error Boundary.</div>;
}

/* =========================================================
  Build task versions using HOCs
========================================================= */
// 2
const RenderLoggedMessage = withRenderLog(PlainMessage);

// 3
const ForwardedPropsViewer = withPropsForwarding(PropsViewer);

// 4
const StyledMessage = withStyleWrapper(PlainMessage, "styledWrap");

// 5
const ConditionalMessage = withConditionalRender(PlainMessage);

// 6
const AuthSecretPanel = withAuth(SecretPanel);

// 7 (wrap DataView with spinner)
const DataViewWithSpinner = withLoadingSpinner(function DataArea({ data }) {
  return (
    <div className="box">
      <div className="smallMuted">Loaded data:</div>
      <pre className="pre">{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
});

// 8
const LifecycleLoggedMessage = withLifecycleLog(PlainMessage, "LifecycleLoggedMessage");

// 9 (fetch posts list)
const PostsFetcher = withDataFetching(DataView, "https://jsonplaceholder.typicode.com/posts");

// 10
const HoverTrackedPanel = withHoverTracker(HoverPanel);

// 11
const SafeBuggy = withErrorBoundary(BuggyComponent);

// 12
const TitleUpdatedMessage = withTitleUpdate(PlainMessage, "Mini Project");

// 13 combine multiple HOCs: style + render log + title update
const MultiHOCMessage = composeHOCs(
  (C) => withStyleWrapper(C, "styledWrap"),
  withRenderLog,
  (C) => withTitleUpdate(C, "Combined")
)(PlainMessage);

/* =========================================================
  Main Task Component (shows all tasks)
========================================================= */
export default function Task() {
  const [show, setShow] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [fakeLoading, setFakeLoading] = useState(true);
  const [crash, setCrash] = useState(false);

  // for spinner demo
  useEffect(() => {
    const t = setTimeout(() => setFakeLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const exampleData = useMemo(
    () => ({ message: "Hello from props!", time: new Date().toLocaleTimeString() }),
    []
  );

  return (
    <div className="page">
      <h2>HOC Tasks (1–13)</h2>
      <p className="smallMuted">
        Open your browser console to see logs for Render / Mount / Unmount tasks.
      </p>

      {/* 2 */}
      <Section title="2) Basic HOC Structure (Render log)">
        <RenderLoggedMessage text="This component logs 'Component Rendered' on render." />
      </Section>

      {/* 3 */}
      <Section title="3) Props Forwarding">
        <ForwardedPropsViewer name="Padma" course="React HOC" />
      </Section>

      {/* 4 */}
      <Section title="4) Style Wrapper HOC">
        <StyledMessage text="I have extra styling from an HOC wrapper." />
      </Section>

      {/* 5 */}
      <Section title="5) Conditional Rendering HOC">
        <div className="row">
          <button className="btn" onClick={() => setShow((s) => !s)}>
            Toggle show (current: {String(show)})
          </button>
        </div>
        <ConditionalMessage show={show} text="You can see me when show=true." />
      </Section>

      {/* 6 */}
      <Section title="6) Authentication HOC">
        <div className="row">
          <button className="btn" onClick={() => setIsAuthenticated((a) => !a)}>
            Toggle Auth (current: {String(isAuthenticated)})
          </button>
        </div>
        <AuthSecretPanel isAuthenticated={isAuthenticated} />
      </Section>

      {/* 7 */}
      <Section title="7) Loading Spinner HOC">
        <DataViewWithSpinner loading={fakeLoading} data={exampleData} />
      </Section>

      {/* 8 */}
      <Section title="8) Logging HOC (mounted/unmounted)">
        <p className="smallMuted">
          Toggle to mount/unmount. Check console logs.
        </p>
        <MountToggle>
          {(mounted, toggle) => (
            <>
              <button className="btn" onClick={toggle}>
                {mounted ? "Unmount" : "Mount"} component
              </button>
              {mounted && <LifecycleLoggedMessage text="I log mount/unmount in console." />}
            </>
          )}
        </MountToggle>
      </Section>

      {/* 9 */}
      <Section title="9) Data Fetching HOC (API)">
        <PostsFetcher />
      </Section>

      {/* 10 */}
      <Section title="10) Mouse Hover Tracker HOC">
        <HoverTrackedPanel />
      </Section>

      {/* 11 */}
      <Section title="11) Error Boundary HOC">
        <div className="row">
          <button className="btn danger" onClick={() => setCrash((c) => !c)}>
            Toggle Crash (current: {String(crash)})
          </button>
        </div>
        <SafeBuggy shouldThrow={crash} />
      </Section>

      {/* 12 */}
      <Section title="12) Title Update HOC">
        <TitleUpdatedMessage text="This updates document.title with component name." />
        <p className="smallMuted">Look at the browser tab title.</p>
      </Section>

      {/* 13 */}
      <Section title="13) Reuse Multiple HOCs (compose)">
        <MultiHOCMessage text="I am wrapped by multiple HOCs (style + render log + title update)." />
      </Section>
    </div>
  );
}

/* =========================================================
  Helpers (UI)
========================================================= */
function Section({ title, children }) {
  return (
    <div className="section">
      <h3 className="sectionTitle">{title}</h3>
      {children}
    </div>
  );
}

function MountToggle({ children }) {
  const [mounted, setMounted] = useState(true);
  return children(mounted, () => setMounted((m) => !m));
}

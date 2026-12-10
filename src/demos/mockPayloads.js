// Fallback events for Alt+1 / Alt+2 / Alt+3 (same shape as Gemini's render_spatial_fix call).
// reticle coords are normalized 0.0 - 1.0 relative to the video frame.
// CONFIRM field names with Member 1 + Member 2 against AetherContext before the demo.

export const mockPayloads = {
  1: {
    id: "checkout",
    speech: "Pay Now overlaps your total. Fixing the grid.",
    reticle: { x: 0.52, y: 0.62, w: 0.36, h: 0.12, label: "GRID OVERLAP" },
    language: "html",
    patchedCode: `<!DOCTYPE html>
<html><head><style>
  *{box-sizing:border-box;font-family:system-ui,sans-serif}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#eef1f6}
  .card{width:420px;background:#fff;border-radius:16px;padding:28px;box-shadow:0 10px 30px rgba(0,0,0,.12)}
  .item{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee}
  .summary{display:grid;grid-template-areas:"total pay";grid-template-columns:1fr auto;align-items:center;margin-top:20px}
  .total{grid-area:total;font-size:28px;font-weight:700}
  .pay{grid-area:pay;background:#4f46e5;color:#fff;border:0;border-radius:10px;padding:14px 20px;font-size:16px}
</style></head><body><div class="card">
  <h1>Your Order</h1>
  <div class="item"><span>Wireless Headphones</span><span>$89.00</span></div>
  <div class="item"><span>USB-C Cable</span><span>$12.00</span></div>
  <div class="item"><span>Shipping</span><span>$5.00</span></div>
  <div class="summary"><div class="total">Total: $106.00</div><button class="pay">Pay Now</button></div>
</div></body></html>`,
    diff: `- grid-template-areas: "total";\n+ grid-template-areas: "total pay";\n+ grid-template-columns: 1fr auto;\n- .pay { grid-area: total; }\n+ .pay { grid-area: pay; }`,
  },

  2: {
    id: "graph",
    speech: "Infinite loop. You never mark nodes visited.",
    reticle: { x: 0.30, y: 0.40, w: 0.40, h: 0.18, label: "UNVISITED NODE LOOP" },
    language: "cpp",
    patchedCode: `<pre style="font:14px monospace;padding:16px;background:#0b1020;color:#e6edf3">visited[0] = true;   // mark start
q.push(0);

while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
        if (!visited[v]) {
            visited[v] = true;      // FIX: mark BEFORE pushing
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
}</pre>`,
    diff: `+ visited[0] = true;\n  if (!visited[v]) {\n+     visited[v] = true;\n      dist[v] = dist[u] + 1;\n      q.push(v);\n  }`,
  },

  3: {
    id: "circuit",
    speech: "Your AND gate's second input is unconnected.",
    reticle: { x: 0.42, y: 0.45, w: 0.20, h: 0.20, label: "FLOATING INPUT" },
    language: "verilog",
    patchedCode: `<pre style="font:14px monospace;padding:16px;background:#0b1020;color:#e6edf3">module and_fix(input a, input b, output y);
  assign y = a & b;   // FIX: both inputs wired
endmodule</pre>`,
    diff: `- assign y = a & ;\n+ assign y = a & b;`,
  },

  // Bonus for the barge-in moment at the end of the pitch
  mobile: {
    id: "mobile",
    speech: "Done. Mobile first layout applied.",
    reticle: null,
    language: "html",
    patchedCode: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  body{margin:0;font-family:system-ui;background:#eef1f6}
  .card{margin:12px;padding:16px;background:#fff;border-radius:14px}
  .item{display:flex;justify-content:space-between;padding:8px 0}
  .total{font-size:24px;font-weight:700;margin:12px 0}
  .pay{width:100%;padding:16px;background:#4f46e5;color:#fff;border:0;border-radius:12px;font-size:18px}
</style></head><body><div class="card">
  <div class="item"><span>Headphones</span><span>$89</span></div>
  <div class="item"><span>USB-C Cable</span><span>$12</span></div>
  <div class="total">Total: $106.00</div><button class="pay">Pay Now</button>
</div></body></html>`,
    diff: `+ .pay { width: 100%; padding: 16px; }\n+ viewport meta + single column layout`,
  },
};

export default mockPayloads;

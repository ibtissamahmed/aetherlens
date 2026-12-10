// Order matters: Alt+1, Alt+2, Alt+3
export const mockPayloads = [
  {
    reticle: { x: 0.3, y: 0.55, w: 0.4, h: 0.15, label: 'Button overlaps total' },
    originalCode: '<p>Total: $40</p>\n<button style="margin-top:-30px">Pay Now</button>',
    patchedCode: '<p>Total: $40</p>\n<button style="margin-top:12px">Pay Now</button>',
  },
  {
    reticle: { x: 0.25, y: 0.35, w: 0.5, h: 0.3, label: 'AND gate input missing' },
    originalCode: 'assign y = a;',
    patchedCode: 'assign y = a & b;',
  },
  {
    reticle: { x: 0.3, y: 0.55, w: 0.4, h: 0.15, label: 'Optimised for mobile' },
    originalCode: '<p>Total: $40</p>\n<button>Pay Now</button>',
    patchedCode: '<p>Total: $40</p>\n<button style="width:100%;padding:16px">Pay Now</button>',
  },
]

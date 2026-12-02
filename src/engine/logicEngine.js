/**
 * Pure Vanilla JS Digital Logic Simulation Engine
 * Handles gate definitions, connection validation, combinational topological evaluation,
 * cycle detection, bistable SR latch relaxation, edge-triggered flip-flops,
 * truth-table generation, Boolean simplification, and circuit equivalence checks.
 */

export const COMPONENT_DEFS = {
  INPUT: {
    type: 'INPUT',
    name: 'Input Switch',
    shortLabel: 'IN',
    category: 'io',
    width: 96,
    height: 48,
    inputs: [],
    outputs: [{ id: 'out', label: 'OUT' }],
    description: 'Provides a manual binary signal (0 LOW or 1 HIGH). Click or toggle to change state.'
  },
  OUTPUT: {
    type: 'OUTPUT',
    name: 'Output Lamp',
    shortLabel: 'OUT',
    category: 'io',
    width: 96,
    height: 48,
    inputs: [{ id: 'in', label: 'IN' }],
    outputs: [],
    description: 'Displays the resulting binary signal at this point in the circuit.'
  },
  NOT: {
    type: 'NOT',
    name: 'NOT Gate',
    shortLabel: 'NOT',
    category: 'basic',
    width: 96,
    height: 54,
    inputs: [{ id: 'a', label: 'A' }],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Inverts its input: outputs 1 when input is 0, and 0 when input is 1.'
  },
  AND: {
    type: 'AND',
    name: 'AND Gate',
    shortLabel: 'AND',
    category: 'basic',
    width: 104,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Outputs 1 only when BOTH inputs A and B are 1.'
  },
  OR: {
    type: 'OR',
    name: 'OR Gate',
    shortLabel: 'OR',
    category: 'basic',
    width: 104,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Outputs 1 when AT LEAST ONE input (A or B, or both) is 1.'
  },
  NAND: {
    type: 'NAND',
    name: 'NAND Gate',
    shortLabel: 'NAND',
    category: 'basic',
    width: 108,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Universal gate: outputs 0 only when both inputs are 1 (inverted AND).'
  },
  NOR: {
    type: 'NOR',
    name: 'NOR Gate',
    shortLabel: 'NOR',
    category: 'basic',
    width: 108,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Universal gate: outputs 1 only when BOTH inputs are 0 (inverted OR).'
  },
  XOR: {
    type: 'XOR',
    name: 'XOR Gate',
    shortLabel: 'XOR',
    category: 'basic',
    width: 108,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Exclusive OR: outputs 1 when inputs A and B are DIFFERENT.'
  },
  XNOR: {
    type: 'XNOR',
    name: 'XNOR Gate',
    shortLabel: 'XNOR',
    category: 'basic',
    width: 112,
    height: 60,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [{ id: 'out', label: 'Q' }],
    description: 'Equivalence gate: outputs 1 when inputs A and B are EQUAL.'
  },
  CLOCK: {
    type: 'CLOCK',
    name: 'Clock Signal',
    shortLabel: 'CLK',
    category: 'advanced',
    width: 96,
    height: 48,
    inputs: [],
    outputs: [{ id: 'out', label: 'CLK' }],
    description: 'Generates periodic 0-to-1 rising edges for sequential circuits. Step manually or run slow auto-pulse.'
  },
  MUX2: {
    type: 'MUX2',
    name: '2:1 Multiplexer',
    shortLabel: 'MUX',
    category: 'advanced',
    width: 114,
    height: 76,
    inputs: [
      { id: 'd0', label: 'D0' },
      { id: 'd1', label: 'D1' },
      { id: 'sel', label: 'SEL' }
    ],
    outputs: [{ id: 'out', label: 'Y' }],
    description: 'Data selector: outputs D0 when SEL=0, or D1 when SEL=1.'
  },
  HALF_ADDER: {
    type: 'HALF_ADDER',
    name: 'Half Adder',
    shortLabel: 'HA',
    category: 'advanced',
    width: 116,
    height: 68,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' }
    ],
    outputs: [
      { id: 'sum', label: 'SUM' },
      { id: 'carry', label: 'CRY' }
    ],
    description: 'Adds two single bits A and B, producing SUM (A XOR B) and CARRY (A AND B).'
  },
  FULL_ADDER: {
    type: 'FULL_ADDER',
    name: 'Full Adder',
    shortLabel: 'FA',
    category: 'advanced',
    width: 118,
    height: 78,
    inputs: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'cin', label: 'CIN' }
    ],
    outputs: [
      { id: 'sum', label: 'SUM' },
      { id: 'cout', label: 'COUT' }
    ],
    description: 'Adds A, B, and Carry-In (CIN), producing SUM and Carry-Out (COUT).'
  },
  SR_LATCH: {
    type: 'SR_LATCH',
    name: 'SR Latch',
    shortLabel: 'SR',
    category: 'advanced',
    width: 116,
    height: 68,
    inputs: [
      { id: 's', label: 'S' },
      { id: 'r', label: 'R' }
    ],
    outputs: [
      { id: 'q', label: 'Q' },
      { id: 'qn', label: 'Q!' }
    ],
    description: '1-bit memory element. S=1 sets Q=1; R=1 resets Q=0; S=0,R=0 holds state; S=1,R=1 is forbidden.'
  },
  D_FF: {
    type: 'D_FF',
    name: 'D Flip-Flop',
    shortLabel: 'D-FF',
    category: 'advanced',
    width: 118,
    height: 72,
    inputs: [
      { id: 'd', label: 'D' },
      { id: 'clk', label: 'CLK' }
    ],
    outputs: [
      { id: 'q', label: 'Q' },
      { id: 'qn', label: 'Q!' }
    ],
    description: 'Captures input D on a rising clock edge (0 to 1) and holds it until the next rising edge.'
  }
};

export function createNode(type, x, y, options = {}) {
  const def = COMPONENT_DEFS[type];
  if (!def) {
    throw new Error(`Unknown component type: ${type}`);
  }
  const id = options.id || `n_${Math.random().toString(36).slice(2, 9)}`;
  return {
    id,
    type,
    x: Math.round(x / 16) * 16,
    y: Math.round(y / 16) * 16,
    label: options.label || def.shortLabel,
    state: options.state ? 1 : 0,
    internal: {
      q: options.initialQ ? 1 : 0,
      prevClk: 0,
      out: 0
    }
  };
}

export function getPinPosition(node, kind, pinId) {
  const def = COMPONENT_DEFS[node.type];
  const pins = kind === 'input' ? def.inputs : def.outputs;
  const idx = pins.findIndex((p) => p.id === pinId);
  const count = pins.length;
  const safeIdx = idx >= 0 ? idx : 0;
  const y = node.y + ((safeIdx + 1) / (count + 1)) * def.height;
  const x = kind === 'input' ? node.x : node.x + def.width;
  return { x, y };
}

export function validateWireConnection(circuit, fromNodeId, fromPinId, toNodeId, toPinId) {
  const fromNode = circuit.nodes.find((n) => n.id === fromNodeId);
  const toNode = circuit.nodes.find((n) => n.id === toNodeId);

  if (!fromNode || !toNode) {
    return { valid: false, message: 'Cannot connect: one of the components no longer exists.' };
  }

  const fromDef = COMPONENT_DEFS[fromNode.type];
  const toDef = COMPONENT_DEFS[toNode.type];

  const isFromOutput = fromDef.outputs.some((p) => p.id === fromPinId);
  const isToInput = toDef.inputs.some((p) => p.id === toPinId);

  if (!isFromOutput || !isToInput) {
    return {
      valid: false,
      message: 'Invalid pin direction: wires must connect from an output pin (right side) to an input pin (left side).'
    };
  }

  if (fromNodeId === toNodeId) {
    return {
      valid: false,
      message: 'Self-connection blocked: a component output cannot wire directly back into its own input.'
    };
  }

  const duplicate = circuit.wires.some(
    (w) => w.fromNodeId === fromNodeId && w.fromPinId === fromPinId && w.toNodeId === toNodeId && w.toPinId === toPinId
  );
  if (duplicate) {
    return { valid: false, message: 'This connection already exists.' };
  }

  const existingDriver = circuit.wires.find(
    (w) => w.toNodeId === toNodeId && w.toPinId === toPinId
  );
  if (existingDriver) {
    const pinObj = toDef.inputs.find((p) => p.id === toPinId);
    const pinName = pinObj ? pinObj.label : toPinId;
    return {
      valid: false,
      message: `Input conflict: pin "${pinName}" on ${toNode.label} is already driven by another wire. Connecting two outputs to one input causes a signal fight. Delete the existing wire first.`
    };
  }

  return { valid: true };
}

function evaluateNodeLogic(node, inputs, prevInternal) {
  const a = inputs.a ?? 0;
  const b = inputs.b ?? 0;

  switch (node.type) {
    case 'INPUT':
    case 'CLOCK':
      return { outputs: { out: node.state ? 1 : 0 }, internal: prevInternal };
    case 'OUTPUT':
      return { outputs: {}, inputEcho: inputs.in ?? 0, internal: prevInternal };
    case 'NOT':
      return { outputs: { out: a ? 0 : 1 }, internal: prevInternal };
    case 'AND':
      return { outputs: { out: a & b }, internal: prevInternal };
    case 'OR':
      return { outputs: { out: a | b }, internal: prevInternal };
    case 'NAND':
      return { outputs: { out: (a & b) ? 0 : 1 }, internal: prevInternal };
    case 'NOR':
      return { outputs: { out: (a | b) ? 0 : 1 }, internal: prevInternal };
    case 'XOR':
      return { outputs: { out: a ^ b }, internal: prevInternal };
    case 'XNOR':
      return { outputs: { out: (a ^ b) ? 0 : 1 }, internal: prevInternal };
    case 'MUX2': {
      const d0 = inputs.d0 ?? 0;
      const d1 = inputs.d1 ?? 0;
      const sel = inputs.sel ?? 0;
      return { outputs: { out: sel ? d1 : d0 }, internal: prevInternal };
    }
    case 'HALF_ADDER':
      return {
        outputs: {
          sum: a ^ b,
          carry: a & b
        },
        internal: prevInternal
      };
    case 'FULL_ADDER': {
      const cin = inputs.cin ?? 0;
      const s1 = a ^ b;
      return {
        outputs: {
          sum: s1 ^ cin,
          cout: (a & b) | (cin & s1)
        },
        internal: prevInternal
      };
    }
    case 'SR_LATCH': {
      const s = inputs.s ?? 0;
      const r = inputs.r ?? 0;
      let q = prevInternal?.q ?? 0;
      let qn = q ? 0 : 1;
      let warning = null;
      if (s === 1 && r === 1) {
        q = 0;
        qn = 0;
        warning = `Forbidden state on ${node.label} (S=1, R=1): both Q and Q' are forced to 0.`;
      } else if (s === 1 && r === 0) {
        q = 1;
        qn = 0;
      } else if (s === 0 && r === 1) {
        q = 0;
        qn = 1;
      }
      return {
        outputs: { q, qn },
        internal: { ...prevInternal, q },
        warning
      };
    }
    case 'D_FF': {
      const d = inputs.d ?? 0;
      const clk = inputs.clk ?? 0;
      const prevClk = prevInternal?.prevClk ?? 0;
      let q = prevInternal?.q ?? 0;
      if (prevClk === 0 && clk === 1) {
        q = d ? 1 : 0;
      }
      return {
        outputs: { q, qn: q ? 0 : 1 },
        internal: { ...prevInternal, q, prevClk: clk }
      };
    }
    default:
      return { outputs: {}, internal: prevInternal };
  }
}

/**
 * Evaluates a circuit safely.
 * Detects combinational cycles while allowing edge-triggered D_FF boundaries
 * and stable cross-coupled NOR/NAND bistable latches.
 */
export function evaluateCircuit(circuit, options = {}) {
  const persistMemory = options.persistMemory !== false;
  const nodes = circuit.nodes || [];
  const wires = circuit.wires || [];

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const nodeOutputs = new Map();
  const inputPinValues = new Map();
  const wireStates = new Map();
  const errors = [];
  const warnings = [];
  const cycleNodes = new Set();
  const cycleWires = new Set();

  // Initialize node outputs from stored internal state (for feedback relaxation / sequential memory)
  for (const node of nodes) {
    const def = COMPONENT_DEFS[node.type];
    const outObj = {};
    for (const outPin of def.outputs) {
      if (node.type === 'INPUT' || node.type === 'CLOCK') {
        outObj[outPin.id] = node.state ? 1 : 0;
      } else if (node.type === 'SR_LATCH' || node.type === 'D_FF') {
        const q = node.internal?.q ? 1 : 0;
        outObj[outPin.id] = outPin.id === 'q' ? q : (q ? 0 : 1);
      } else {
        outObj[outPin.id] = node.internal?.out ? 1 : 0;
      }
    }
    nodeOutputs.set(node.id, outObj);
  }

  // Build combinational adjacency list (D_FF D input breaks combinational cycles; D_FF CLK still triggers)
  const combAdj = new Map(nodes.map((n) => [n.id, []]));
  const inDegree = new Map(nodes.map((n) => [n.id, 0]));

  for (const w of wires) {
    const toNode = nodeMap.get(w.toNodeId);
    if (!toNode || !nodeMap.has(w.fromNodeId)) continue;
    // D_FF data pin 'd' is registered on clock edge, breaking combinational loops
    if (toNode.type === 'D_FF' && w.toPinId === 'd') {
      continue;
    }
    combAdj.get(w.fromNodeId).push(w.toNodeId);
    inDegree.set(w.toNodeId, (inDegree.get(w.toNodeId) || 0) + 1);
  }

  // Kahn's algorithm to detect cycles
  const queue = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const topoOrder = [];
  while (queue.length > 0) {
    const curr = queue.shift();
    topoOrder.push(curr);
    for (const nxt of combAdj.get(curr) || []) {
      const nextDeg = inDegree.get(nxt) - 1;
      inDegree.set(nxt, nextDeg);
      if (nextDeg === 0) queue.push(nxt);
    }
  }

  const hasCycle = topoOrder.length < nodes.length;
  const cyclicIds = nodes.filter((n) => !topoOrder.includes(n.id)).map((n) => n.id);

  // Helper to gather inputs for a single node
  const gatherInputs = (node) => {
    const def = COMPONENT_DEFS[node.type];
    const inputs = {};
    for (const pin of def.inputs) {
      const wire = wires.find((w) => w.toNodeId === node.id && w.toPinId === pin.id);
      const val = wire ? (nodeOutputs.get(wire.fromNodeId)?.[wire.fromPinId] ?? 0) : 0;
      inputs[pin.id] = val;
    }
    inputPinValues.set(node.id, inputs);
    return inputs;
  };

  // First evaluate acyclic combinational nodes in topological order
  for (const nodeId of topoOrder) {
    const node = nodeMap.get(nodeId);
    if (!node) continue;
    const inputs = gatherInputs(node);
    const res = evaluateNodeLogic(node, inputs, node.internal || {});
    nodeOutputs.set(node.id, res.outputs);
    if (res.warning) warnings.push(res.warning);
    if (persistMemory) {
      node.internal = res.internal;
      if (res.outputs.out !== undefined) {
        node.internal.out = res.outputs.out;
      }
    }
  }

  // If cycles exist, attempt bounded relaxation (handles cross-coupled NOR/NAND SR latches!)
  if (hasCycle) {
    let stabilized = false;
    const MAX_ITERS = 12;

    for (let iter = 0; iter < MAX_ITERS; iter++) {
      let changed = false;
      for (const nodeId of cyclicIds) {
        const node = nodeMap.get(nodeId);
        if (!node) continue;
        const inputs = gatherInputs(node);
        const prevOut = JSON.stringify(nodeOutputs.get(nodeId));
        const res = evaluateNodeLogic(node, inputs, node.internal || {});
        const nextOut = JSON.stringify(res.outputs);
        if (prevOut !== nextOut) {
          changed = true;
          nodeOutputs.set(nodeId, res.outputs);
        }
        if (persistMemory && iter === MAX_ITERS - 1) {
          node.internal = res.internal;
        }
      }
      if (!changed) {
        stabilized = true;
        break;
      }
    }

    // Re-evaluate downstream nodes that depend on the cycle
    for (const nodeId of topoOrder) {
      const node = nodeMap.get(nodeId);
      if (!node) continue;
      const inputs = gatherInputs(node);
      const res = evaluateNodeLogic(node, inputs, node.internal || {});
      nodeOutputs.set(node.id, res.outputs);
    }

    // Identify nodes that actually participate in a feedback cycle (have outgoing wires to other cyclic nodes)
    const cyclicSet = new Set(cyclicIds);
    const feedbackNodes = cyclicIds
      .map((id) => nodeMap.get(id))
      .filter((n) => n && wires.some((w) => w.fromNodeId === n.id && cyclicSet.has(w.toNodeId)));

    const isValidNORSRLatch = feedbackNodes.length === 2 && feedbackNodes.every((n) => n.type === 'NOR');
    const isValidNANDSRLatch = feedbackNodes.length === 2 && feedbackNodes.every((n) => n.type === 'NAND');

    if (stabilized && (isValidNORSRLatch || isValidNANDSRLatch)) {
      if (isValidNORSRLatch) {
        const outs = feedbackNodes.map((n) => nodeOutputs.get(n.id)?.out ?? 0);
        if (outs[0] === 0 && outs[1] === 0) {
          warnings.push('NOR SR Latch Forbidden State (S=1, R=1): Both Q and Q\' are forced to 0, breaking complementary outputs.');
        }
      } else if (isValidNANDSRLatch) {
        const outs = feedbackNodes.map((n) => nodeOutputs.get(n.id)?.out ?? 0);
        if (outs[0] === 1 && outs[1] === 1) {
          warnings.push('Active-Low NAND Latch Forbidden State (S\'=0, R\'=0): Both Q and Q\' are forced to 1.');
        }
      }
    } else {
      for (const n of feedbackNodes) cycleNodes.add(n.id);
      for (const w of wires) {
        if (cycleNodes.has(w.fromNodeId) && cycleNodes.has(w.toNodeId)) {
          cycleWires.add(w.id);
        }
      }
      const names = feedbackNodes
        .map((n) => n.label || n.id)
        .slice(0, 4)
        .join(' -> ');
      errors.push(
        `Circular dependency detected (${names}): combinational gates cannot loop back into their own inputs. Break the feedback wire, or use a clocked D Flip-Flop / cross-coupled NOR latch.`
      );
    }

    if (persistMemory && stabilized) {
      for (const nodeId of cyclicIds) {
        const node = nodeMap.get(nodeId);
        if (node) {
          node.internal = {
            ...(node.internal || {}),
            out: nodeOutputs.get(nodeId)?.out ?? 0
          };
        }
      }
    }
  }

  // Final pass to populate wire states and inputPinValues accurately
  for (const node of nodes) {
    gatherInputs(node);
  }
  for (const w of wires) {
    const val = nodeOutputs.get(w.fromNodeId)?.[w.fromPinId] ?? 0;
    wireStates.set(w.id, val);
  }

  return {
    nodeOutputs,
    inputPinValues,
    wireStates,
    errors,
    warnings,
    cycleNodes,
    cycleWires
  };
}

/**
 * Generates a truth table and Boolean expressions for combinational circuits.
 * Limits automatic generation to 6 inputs to prevent exponential blowup (2^n).
 */
export function generateTruthTable(circuit) {
  const inputNodes = circuit.nodes
    .filter((n) => n.type === 'INPUT')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const outputNodes = circuit.nodes
    .filter((n) => n.type === 'OUTPUT')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  if (inputNodes.length === 0 || outputNodes.length === 0) {
    return {
      ready: false,
      reason: 'Place at least one Input Switch and one Output Lamp to generate a truth table.',
      inputNodes,
      outputNodes
    };
  }

  if (inputNodes.length > 6) {
    return {
      ready: false,
      tooManyInputs: true,
      inputCount: inputNodes.length,
      combinations: 2 ** inputNodes.length,
      reason: `Automatic truth tables are capped at 6 inputs (64 rows). Your circuit has ${inputNodes.length} inputs, which requires 2^${inputNodes.length} = ${(2 ** inputNodes.length).toLocaleString()} rows!`,
      inputNodes,
      outputNodes
    };
  }

  // Clone circuit to evaluate combinations without altering live switches
  const clone = JSON.parse(JSON.stringify(circuit));
  const cloneInputs = clone.nodes
    .filter((n) => n.type === 'INPUT')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const cloneOutputs = clone.nodes
    .filter((n) => n.type === 'OUTPUT')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  const n = cloneInputs.length;
  const totalRows = 1 << n;
  const rows = [];
  let hasError = false;

  for (let mask = 0; mask < totalRows; mask++) {
    const inVals = [];
    for (let i = 0; i < n; i++) {
      const bit = (mask >> (n - 1 - i)) & 1;
      cloneInputs[i].state = bit;
      inVals.push(bit);
    }
    const evalRes = evaluateCircuit(clone, { persistMemory: false });
    if (evalRes.errors.length > 0) hasError = true;

    const outVals = cloneOutputs.map((outNode) => evalRes.inputPinValues.get(outNode.id)?.in ?? 0);
    rows.push({ inputs: inVals, outputs: outVals });
  }

  const varNames = makeUniqueVarNames(inputNodes);
  const expressions = outputNodes.map((outNode, outIdx) => {
    const minterms = [];
    rows.forEach((row, rIdx) => {
      if (row.outputs[outIdx] === 1) minterms.push(rIdx);
    });
    return {
      label: outNode.label,
      sop: formatSOP(varNames, minterms, n),
      simplified: simplifyBoolean(varNames, minterms, n)
    };
  });

  return {
    ready: true,
    hasError,
    inputNodes,
    outputNodes,
    varNames,
    rows,
    expressions
  };
}

function makeUniqueVarNames(inputNodes) {
  const used = new Map();
  return inputNodes.map((node, idx) => {
    let base = (node.label || `X${idx + 1}`).replace(/[^A-Za-z0-9_]/g, '') || `X${idx + 1}`;
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}${count + 1}`;
  });
}

function formatSOP(varNames, minterms, n) {
  if (minterms.length === 0) return '0 (always LOW)';
  if (minterms.length === (1 << n)) return '1 (always HIGH)';
  const terms = minterms.map((m) => {
    return varNames
      .map((name, i) => {
        const bit = (m >> (n - 1 - i)) & 1;
        return bit ? name : `${name}'`;
      })
      .join(' · ');
  });
  return terms.join(' + ');
}

/**
 * Quine-McCluskey prime implicant simplifier for <= 4 variables,
 * falling back to clean SOP for 5-6 variables.
 */
function simplifyBoolean(varNames, minterms, n) {
  if (minterms.length === 0) return '0';
  if (minterms.length === (1 << n)) return '1';
  if (n > 4) return formatSOP(varNames, minterms, n);

  const maskAll = (1 << n) - 1;
  let groups = new Map();
  for (const m of minterms) {
    const ones = popcount(m);
    if (!groups.has(ones)) groups.set(ones, []);
    groups.get(ones).push({ value: m, mask: 0, combined: false, minterms: [m] });
  }

  const primes = [];
  while (groups.size > 0) {
    const nextGroups = new Map();
    const seen = new Set();
    const keys = [...groups.keys()].sort((a, b) => a - b);

    for (let ki = 0; ki < keys.length - 1; ki++) {
      const k1 = keys[ki];
      const k2 = keys[ki + 1];
      if (k2 !== k1 + 1) continue;
      for (const a of groups.get(k1)) {
        for (const b of groups.get(k2)) {
          if (a.mask !== b.mask) continue;
          const diff = (a.value ^ b.value) & ~a.mask;
          if (diff !== 0 && (diff & (diff - 1)) === 0) {
            a.combined = true;
            b.combined = true;
            const newMask = a.mask | diff;
            const newVal = a.value & ~newMask;
            const key = `${newVal}:${newMask}`;
            if (!seen.has(key)) {
              seen.add(key);
              const ones = popcount(newVal);
              if (!nextGroups.has(ones)) nextGroups.set(ones, []);
              nextGroups.get(ones).push({
                value: newVal,
                mask: newMask,
                combined: false,
                minterms: [...new Set([...a.minterms, ...b.minterms])]
              });
            }
          }
        }
      }
    }

    for (const list of groups.values()) {
      for (const imp of list) {
        if (!imp.combined) primes.push(imp);
      }
    }
    groups = nextGroups;
  }

  // Greedy essential cover
  const uncovered = new Set(minterms);
  const selected = [];
  while (uncovered.size > 0 && primes.length > 0) {
    let best = null;
    let bestCount = -1;
    for (const p of primes) {
      let c = 0;
      for (const m of p.minterms) {
        if (uncovered.has(m)) c++;
      }
      if (c > bestCount) {
        bestCount = c;
        best = p;
      }
    }
    if (!best || bestCount === 0) break;
    selected.push(best);
    for (const m of best.minterms) uncovered.delete(m);
  }

  // Check for clean XOR / XNOR pattern on 2 variables
  if (n === 2 && minterms.length === 2) {
    if (minterms[0] === 1 && minterms[1] === 2) return `${varNames[0]} ⊕ ${varNames[1]}`;
    if (minterms[0] === 0 && minterms[1] === 3) return `${varNames[0]} ⊙ ${varNames[1]} (XNOR)`;
  }

  const termStrings = selected.map((imp) => {
    const literals = [];
    for (let i = 0; i < n; i++) {
      const bitPos = n - 1 - i;
      if ((imp.mask >> bitPos) & 1) continue;
      const bitVal = (imp.value >> bitPos) & 1;
      literals.push(bitVal ? varNames[i] : `${varNames[i]}'`);
    }
    return literals.length ? literals.join('·') : '1';
  });

  if (selected.length === 0 && maskAll >= 0) return '0';
  return termStrings.join(' + ');
}

function popcount(x) {
  let c = 0;
  while (x) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

/**
 * Compares two circuits by evaluating their truth tables across all input combinations.
 */
export function compareCircuits(circuitA, circuitB) {
  const ttA = generateTruthTable(circuitA);
  const ttB = generateTruthTable(circuitB);

  if (!ttA.ready || !ttB.ready) {
    return {
      comparable: false,
      reason: !ttA.ready ? `Circuit A: ${ttA.reason}` : `Circuit B: ${ttB.reason}`
    };
  }

  if (ttA.inputNodes.length !== ttB.inputNodes.length) {
    return {
      comparable: false,
      reason: `Input count mismatch: Circuit A has ${ttA.inputNodes.length} inputs, while Circuit B has ${ttB.inputNodes.length} inputs.`
    };
  }

  if (ttA.outputNodes.length !== ttB.outputNodes.length) {
    return {
      comparable: false,
      reason: `Output count mismatch: Circuit A has ${ttA.outputNodes.length} outputs, while Circuit B has ${ttB.outputNodes.length} outputs.`
    };
  }

  const mismatches = [];
  for (let i = 0; i < ttA.rows.length; i++) {
    const outA = ttA.rows[i].outputs;
    const outB = ttB.rows[i].outputs;
    const matches = outA.every((v, idx) => v === outB[idx]);
    if (!matches) {
      mismatches.push(i);
    }
  }

  return {
    comparable: true,
    equivalent: mismatches.length === 0 && !ttA.hasError && !ttB.hasError,
    mismatches,
    ttA,
    ttB
  };
}

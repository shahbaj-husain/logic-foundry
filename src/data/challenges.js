import { evaluateCircuit } from '../engine/logicEngine.js';

/**
 * 10 Progressive Guided Challenges ("Learn By Building")
 * Each challenge includes starter template, allowed component rules, progressive hints,
 * automated circuit verification, and solution explanation unlocked upon completion.
 */

export const CHALLENGES = [
  {
    id: 'chal-and',
    difficulty: 'Easy',
    title: 'Build an AND Gate Circuit',
    goal: 'Wire the two Input Switches (A, B) into an AND gate and connect the result to the Output Lamp (Q).',
    allowedTypes: ['INPUT', 'OUTPUT', 'AND'],
    hints: [
      'Drag or click an AND gate from the Basic Logic Gates toolbox onto the workspace.',
      'Connect the right-side output pin of switch A to pin A (top-left) of the AND gate, and switch B to pin B.',
      'Connect the right-side output pin of the AND gate to the left-side input pin of Lamp Q.'
    ],
    solutionExplanation:
      'An AND gate requires both inputs to be HIGH (1) to output HIGH (1). Wiring A and B to the gate inputs and the gate output to Q creates a complete combinational circuit.',
    starterCircuit: {
      name: 'Challenge 1: AND Gate',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 144, y: 160, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 144, y: 272, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 656, y: 216, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) =>
      verifyTruthTableMatch(
        circuit,
        ['A', 'B'],
        ['Q'],
        ([a, b]) => [a & b]
      )
  },
  {
    id: 'chal-not',
    difficulty: 'Easy',
    title: 'Make a NOT Gate (Inverter)',
    goal: 'Invert Input A so Lamp Q outputs 1 when A is 0, and 0 when A is 1. Use a NOT gate or wire a NAND gate as an inverter.',
    allowedTypes: ['INPUT', 'OUTPUT', 'NOT', 'NAND'],
    hints: [
      'You only need one gate between Input A and Output Q.',
      'If using a NOT gate, wire A -> NOT -> Q.',
      'Alternative: tie Input A to BOTH inputs of a NAND gate (fan-out) and wire NAND -> Q.'
    ],
    solutionExplanation:
      'Both a dedicated NOT gate and a NAND gate with its two inputs tied together perform logical inversion: Q = A\'.',
    starterCircuit: {
      name: 'Challenge 2: NOT Gate',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 160, y: 208, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 640, y: 208, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) =>
      verifyTruthTableMatch(circuit, ['A'], ['Q'], ([a]) => [a ? 0 : 1])
  },
  {
    id: 'chal-or-nand',
    difficulty: 'Easy',
    title: 'Build an OR Gate Using Only NAND Gates',
    goal: 'Construct a working OR gate (Q = A + B) using ONLY NAND gates (no OR or NOT gates allowed).',
    allowedTypes: ['INPUT', 'OUTPUT', 'NAND'],
    hints: [
      'Remember De Morgan\'s Law: A + B = (A\' · B\')\' = NAND(A\', B\').',
      'First make two inverters using two NAND gates (tie A to both inputs of NAND1; tie B to both inputs of NAND2).',
      'Feed the outputs of those two NAND inverters into a third NAND gate, then wire its output to Q.'
    ],
    solutionExplanation:
      'By De Morgan\'s Theorem, inverting both inputs with two NAND-inverters and feeding them into a third NAND gate yields (A\' · B\')\' = A + B, proving NAND universality.',
    starterCircuit: {
      name: 'Challenge 3: OR from NAND',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 112, y: 144, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 112, y: 288, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 736, y: 216, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) => {
      const forbidden = circuit.nodes.some((n) => !['INPUT', 'OUTPUT', 'NAND'].includes(n.type));
      if (forbidden) {
        return { passed: false, feedback: 'Constraint violated: only INPUT, OUTPUT, and NAND gates are allowed.' };
      }
      return verifyTruthTableMatch(circuit, ['A', 'B'], ['Q'], ([a, b]) => [a | b]);
    }
  },
  {
    id: 'chal-xor',
    difficulty: 'Medium',
    title: 'Construct an XOR Circuit',
    goal: 'Build an Exclusive-OR circuit (Q = 1 when A != B) using ONLY NOT, AND, OR, or NAND gates (no built-in XOR gate).',
    allowedTypes: ['INPUT', 'OUTPUT', 'NOT', 'AND', 'OR', 'NAND'],
    hints: [
      'XOR means "(A is 1 AND B is 0) OR (A is 0 AND B is 1)".',
      'Invert A and B with NOT gates, then use two AND gates to compute (A · B\') and (A\' · B).',
      'Combine the two AND gate outputs with an OR gate and wire it to Q. (Or build the 4-NAND XOR structure!)'
    ],
    solutionExplanation:
      'XOR outputs HIGH when its two inputs differ: Q = (A · B\') + (A\' · B). Every binary adder relies on this circuit for its Sum bit.',
    starterCircuit: {
      name: 'Challenge 4: Build XOR',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 80, y: 144, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 80, y: 304, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 784, y: 224, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) => {
      const forbidden = circuit.nodes.some((n) => !['INPUT', 'OUTPUT', 'NOT', 'AND', 'OR', 'NAND'].includes(n.type));
      if (forbidden) {
        return { passed: false, feedback: 'Constraint violated: built-in XOR/XNOR blocks are disabled for this challenge.' };
      }
      return verifyTruthTableMatch(circuit, ['A', 'B'], ['Q'], ([a, b]) => [a ^ b]);
    }
  },
  {
    id: 'chal-half-adder',
    difficulty: 'Medium',
    title: 'Build a Half Adder',
    goal: 'Wire A and B using basic gates so SUM computes A + B (mod 2) and CARRY computes the carry-out bit.',
    allowedTypes: ['INPUT', 'OUTPUT', 'NOT', 'AND', 'OR', 'XOR', 'NAND'],
    hints: [
      'You need two gates: one for SUM and one for CARRY.',
      'SUM is 1 only when A and B are different (XOR).',
      'CARRY is 1 only when both A and B are 1 (AND).'
    ],
    solutionExplanation:
      'A Half Adder computes SUM = A XOR B and CARRY = A AND B. For 1 + 1, SUM = 0 and CARRY = 1 (binary 10 = decimal 2).',
    starterCircuit: {
      name: 'Challenge 5: Half Adder',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 128, y: 144, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 128, y: 288, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_s', type: 'OUTPUT', x: 688, y: 144, label: 'SUM', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_c', type: 'OUTPUT', x: 688, y: 288, label: 'CARRY', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) =>
      verifyTruthTableMatch(
        circuit,
        ['A', 'B'],
        ['SUM', 'CARRY'],
        ([a, b]) => [a ^ b, a & b]
      )
  },
  {
    id: 'chal-full-adder',
    difficulty: 'Medium',
    title: 'Complete a Full Adder',
    goal: 'Finish wiring the Full Adder from basic gates (two XORs, two ANDs, one OR) so it adds A + B + Cin.',
    allowedTypes: ['INPUT', 'OUTPUT', 'XOR', 'AND', 'OR'],
    hints: [
      'The first half adder (XOR1 and AND1) already receives A and B.',
      'Add a second XOR gate (XOR2) and second AND gate (AND2) that both take XOR1\'s output and Cin.',
      'Wire XOR2 to SUM, and combine AND1 and AND2 with an OR gate wired to Cout.'
    ],
    solutionExplanation:
      'Two Half Adders + an OR gate handle 3 inputs: SUM = (A XOR B) XOR Cin, and Cout = (A · B) + (Cin · (A XOR B)).',
    starterCircuit: {
      name: 'Challenge 6: Full Adder',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 48, y: 112, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 48, y: 224, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_c', type: 'INPUT', x: 48, y: 368, label: 'Cin', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'xor1', type: 'XOR', x: 240, y: 128, label: 'XOR1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and1', type: 'AND', x: 240, y: 272, label: 'AND1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_s', type: 'OUTPUT', x: 848, y: 128, label: 'SUM', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_co', type: 'OUTPUT', x: 848, y: 288, label: 'Cout', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'xor1', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'xor1', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'and1', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'and1', toPinId: 'b' }
      ]
    },
    verify: (circuit) =>
      verifyTruthTableMatch(
        circuit,
        ['A', 'B', 'Cin'],
        ['SUM', 'Cout'],
        ([a, b, cin]) => {
          const total = a + b + cin;
          return [total & 1, total >> 1];
        }
      )
  },
  {
    id: 'chal-mux2',
    difficulty: 'Hard',
    title: 'Build a 2-to-1 Multiplexer',
    goal: 'Route D0 to Y when SEL=0, and route D1 to Y when SEL=1, using only NOT, AND, and OR gates.',
    allowedTypes: ['INPUT', 'OUTPUT', 'NOT', 'AND', 'OR'],
    hints: [
      'A multiplexer uses SEL to enable one AND gate and disable the other.',
      'Compute (D0 AND NOT(SEL)) with one AND gate and (D1 AND SEL) with a second AND gate.',
      'Combine both AND outputs into an OR gate connected to Y.'
    ],
    solutionExplanation:
      'Y = (D0 · SEL\') + (D1 · SEL). When SEL=0, only D0\'s AND gate is enabled; when SEL=1, only D1\'s AND gate is enabled.',
    starterCircuit: {
      name: 'Challenge 7: 2:1 Mux',
      nodes: [
        { id: 'd0', type: 'INPUT', x: 80, y: 112, label: 'D0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'sel', type: 'INPUT', x: 80, y: 208, label: 'SEL', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'd1', type: 'INPUT', x: 80, y: 304, label: 'D1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_y', type: 'OUTPUT', x: 800, y: 208, label: 'Y', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) =>
      verifyTruthTableMatch(
        circuit,
        ['D0', 'SEL', 'D1'],
        ['Y'],
        ([d0, sel, d1]) => [sel ? d1 : d0]
      )
  },
  {
    id: 'chal-memory',
    difficulty: 'Hard',
    title: 'Create a One-Bit Memory Element (SR Latch)',
    goal: 'Build a NOR-based SR Latch from two cross-coupled NOR gates so Set (S) stores 1, Reset (R) stores 0, and S=0,R=0 remembers the previous bit.',
    allowedTypes: ['INPUT', 'OUTPUT', 'NOR'],
    hints: [
      'Place two NOR gates: top gate outputs Q, bottom gate outputs Q\'.',
      'Wire R to pin A of the top NOR gate, and S to pin B of the bottom NOR gate.',
      'Cross-couple them: wire Q (top NOR output) to pin A of the bottom NOR, and Q\' (bottom NOR output) to pin B of the top NOR.'
    ],
    solutionExplanation:
      'Cross-coupling two NOR gates creates a bistable loop. When S=0 and R=0, whichever gate is outputting 1 keeps the other gate forced to 0 indefinitely.',
    starterCircuit: {
      name: 'Challenge 8: 1-Bit Memory',
      nodes: [
        { id: 'in_r', type: 'INPUT', x: 112, y: 144, label: 'R', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_s', type: 'INPUT', x: 112, y: 304, label: 'S', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 672, y: 144, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_qn', type: 'OUTPUT', x: 672, y: 304, label: 'Q\'', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) => verifySRLatchSequence(circuit)
  },
  {
    id: 'chal-4bit-adder',
    difficulty: 'Hard',
    title: 'Build a 4-Bit Ripple-Carry Adder',
    goal: 'Chain four Full Adder blocks so A[3..0] + B[3..0] outputs S[3..0] and Cout.',
    allowedTypes: ['INPUT', 'OUTPUT', 'FULL_ADDER'],
    hints: [
      'Place 4 FULL_ADDER blocks vertically (FA0 at top for bit 0, down to FA3 for bit 3).',
      'Connect A0, B0 to FA0; A1, B1 to FA1; A2, B2 to FA2; A3, B3 to FA3.',
      'Chain carries: FA0.COUT -> FA1.CIN, FA1.COUT -> FA2.CIN, FA2.COUT -> FA3.CIN. Wire sums to S0..S3 and FA3.COUT to Cout.'
    ],
    solutionExplanation:
      'Chaining carry-out to carry-in propagates carries from the least significant bit (LSB) to the most significant bit (MSB), allowing addition up to 15 + 15 = 30.',
    starterCircuit: {
      name: 'Challenge 9: 4-Bit Adder',
      nodes: [
        { id: 'a0', type: 'INPUT', x: 32, y: 32, label: 'A0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b0', type: 'INPUT', x: 32, y: 96, label: 'B0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a1', type: 'INPUT', x: 32, y: 176, label: 'A1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b1', type: 'INPUT', x: 32, y: 240, label: 'B1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a2', type: 'INPUT', x: 32, y: 320, label: 'A2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b2', type: 'INPUT', x: 32, y: 384, label: 'B2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a3', type: 'INPUT', x: 32, y: 464, label: 'A3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b3', type: 'INPUT', x: 32, y: 528, label: 'B3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's0', type: 'OUTPUT', x: 800, y: 48, label: 'S0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's1', type: 'OUTPUT', x: 800, y: 192, label: 'S1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's2', type: 'OUTPUT', x: 800, y: 336, label: 'S2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's3', type: 'OUTPUT', x: 800, y: 464, label: 'S3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'cout', type: 'OUTPUT', x: 800, y: 544, label: 'Cout', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) => verifyFourBitAdder(circuit)
  },
  {
    id: 'chal-alu',
    difficulty: 'Hard',
    title: 'Construct a Simple 1-Bit ALU Slice',
    goal: 'Use OP as a selector: when OP=0 output Y = A AND B; when OP=1 output Y = A + B (SUM), with CARRY showing A AND B.',
    allowedTypes: ['INPUT', 'OUTPUT', 'AND', 'XOR', 'MUX2', 'HALF_ADDER'],
    hints: [
      'Compute both A AND B (using AND or Half Adder CARRY) and A XOR B (Half Adder SUM).',
      'Place a 2:1 Multiplexer (MUX2). Wire OP to MUX2\'s SEL pin.',
      'Wire (A AND B) to D0, wire (A XOR B) to D1, wire MUX2 output to Y, and wire (A AND B) to CARRY.'
    ],
    solutionExplanation:
      'An ALU computes arithmetic and logic results in parallel, then uses a Multiplexer controlled by the OP signal to select which result exits to the data bus.',
    starterCircuit: {
      name: 'Challenge 10: 1-Bit ALU Slice',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 96, y: 112, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_b', type: 'INPUT', x: 96, y: 224, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_op', type: 'INPUT', x: 96, y: 336, label: 'OP', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_y', type: 'OUTPUT', x: 768, y: 176, label: 'Y', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_c', type: 'OUTPUT', x: 768, y: 304, label: 'CARRY', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: []
    },
    verify: (circuit) =>
      verifyTruthTableMatch(
        circuit,
        ['A', 'B', 'OP'],
        ['Y', 'CARRY'],
        ([a, b, op]) => [op === 0 ? a & b : a ^ b, a & b]
      )
  }
];

function verifyTruthTableMatch(circuit, inputLabels, outputLabels, expectedFn) {
  const clone = JSON.parse(JSON.stringify(circuit));
  const inNodes = inputLabels.map((lbl) =>
    clone.nodes.find((n) => n.type === 'INPUT' && n.label.toUpperCase() === lbl.toUpperCase())
  );
  const outNodes = outputLabels.map((lbl) =>
    clone.nodes.find((n) => n.type === 'OUTPUT' && n.label.toUpperCase() === lbl.toUpperCase())
  );

  if (inNodes.some((n) => !n)) {
    return { passed: false, feedback: `Missing required Input Switches (${inputLabels.join(', ')}). Keep the starter input labels intact.` };
  }
  if (outNodes.some((n) => !n)) {
    return { passed: false, feedback: `Missing required Output Lamps (${outputLabels.join(', ')}). Keep the starter output labels intact.` };
  }

  const n = inNodes.length;
  const total = 1 << n;
  for (let mask = 0; mask < total; mask++) {
    const vec = [];
    for (let i = 0; i < n; i++) {
      const bit = (mask >> (n - 1 - i)) & 1;
      inNodes[i].state = bit;
      vec.push(bit);
    }
    const res = evaluateCircuit(clone, { persistMemory: false });
    if (res.errors.length > 0) {
      return { passed: false, feedback: `Circuit error: ${res.errors[0]}` };
    }
    const actual = outNodes.map((o) => res.inputPinValues.get(o.id)?.in ?? 0);
    const expected = expectedFn(vec);
    for (let j = 0; j < expected.length; j++) {
      if (actual[j] !== expected[j]) {
        const vecDesc = inputLabels.map((l, idx) => `${l}=${vec[idx]}`).join(', ');
        return {
          passed: false,
          feedback: `Test failed for ${vecDesc}: expected ${outputLabels[j]}=${expected[j]}, got ${actual[j]}.`
        };
      }
    }
  }

  return {
    passed: true,
    feedback: `All ${total} input combinations verified successfully!`
  };
}

function verifySRLatchSequence(circuit) {
  const clone = JSON.parse(JSON.stringify(circuit));
  const inS = clone.nodes.find((n) => n.type === 'INPUT' && n.label.toUpperCase().startsWith('S'));
  const inR = clone.nodes.find((n) => n.type === 'INPUT' && n.label.toUpperCase().startsWith('R'));
  const outQ = clone.nodes.find((n) => n.type === 'OUTPUT' && n.label.toUpperCase() === 'Q');
  const outQn = clone.nodes.find((n) => n.type === 'OUTPUT' && n.label.toUpperCase().includes('Q\''));

  if (!inS || !inR || !outQ || !outQn) {
    return { passed: false, feedback: 'Required nodes R, S, Q, and Q\' must be present.' };
  }

  const steps = [
    { s: 1, r: 0, expQ: 1, expQn: 0, desc: 'Set (S=1, R=0)' },
    { s: 0, r: 0, expQ: 1, expQn: 0, desc: 'Hold after Set (S=0, R=0)' },
    { s: 0, r: 1, expQ: 0, expQn: 1, desc: 'Reset (S=0, R=1)' },
    { s: 0, r: 0, expQ: 0, expQn: 1, desc: 'Hold after Reset (S=0, R=0)' }
  ];

  for (const st of steps) {
    inS.state = st.s;
    inR.state = st.r;
    const res = evaluateCircuit(clone, { persistMemory: true });
    if (res.errors.length > 0) {
      return { passed: false, feedback: `Latch error during ${st.desc}: ${res.errors[0]}` };
    }
    const q = res.inputPinValues.get(outQ.id)?.in ?? 0;
    const qn = res.inputPinValues.get(outQn.id)?.in ?? 0;
    if (q !== st.expQ || qn !== st.expQn) {
      return {
        passed: false,
        feedback: `Memory test failed on ${st.desc}: expected Q=${st.expQ}, Q'=${st.expQn}, got Q=${q}, Q'=${qn}.`
      };
    }
  }

  return { passed: true, feedback: 'Set, Hold-1, Reset, and Hold-0 memory transitions all verified!' };
}

function verifyFourBitAdder(circuit) {
  const clone = JSON.parse(JSON.stringify(circuit));
  const aNodes = ['A0', 'A1', 'A2', 'A3'].map((l) => clone.nodes.find((n) => n.type === 'INPUT' && n.label.toUpperCase() === l));
  const bNodes = ['B0', 'B1', 'B2', 'B3'].map((l) => clone.nodes.find((n) => n.type === 'INPUT' && n.label.toUpperCase() === l));
  const sNodes = ['S0', 'S1', 'S2', 'S3'].map((l) => clone.nodes.find((n) => n.type === 'OUTPUT' && n.label.toUpperCase() === l));
  const coutNode = clone.nodes.find((n) => n.type === 'OUTPUT' && n.label.toUpperCase() === 'COUT');

  if (aNodes.some((x) => !x) || bNodes.some((x) => !x) || sNodes.some((x) => !x) || !coutNode) {
    return { passed: false, feedback: 'Keep all starter pins (A0..A3, B0..B3, S0..S3, Cout) intact.' };
  }

  const testPairs = [
    [0, 0],
    [1, 1],
    [5, 3],
    [7, 9],
    [15, 1],
    [15, 15],
    [10, 6],
    [12, 5]
  ];

  for (const [aVal, bVal] of testPairs) {
    for (let i = 0; i < 4; i++) {
      aNodes[i].state = (aVal >> i) & 1;
      bNodes[i].state = (bVal >> i) & 1;
    }
    const res = evaluateCircuit(clone, { persistMemory: false });
    if (res.errors.length > 0) {
      return { passed: false, feedback: res.errors[0] };
    }
    let actualSum = 0;
    for (let i = 0; i < 4; i++) {
      const bit = res.inputPinValues.get(sNodes[i].id)?.in ?? 0;
      actualSum |= bit << i;
    }
    const cout = res.inputPinValues.get(coutNode.id)?.in ?? 0;
    actualSum |= cout << 4;
    const expected = aVal + bVal;
    if (actualSum !== expected) {
      return {
        passed: false,
        feedback: `Failed on ${aVal} + ${bVal}: expected ${expected} (5-bit), got ${actualSum}. Check carry chaining from FA0 to FA3.`
      };
    }
  }

  return { passed: true, feedback: 'All 4-bit addition and carry-propagation test vectors passed!' };
}

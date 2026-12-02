/**
 * 10 Prebuilt Guided Workbench Circuits
 * Each loads directly into the live Circuit Editor with component highlights and connection explanations.
 */

export const WORKBENCH_PRESETS = [
  {
    id: 'preset-and',
    title: 'AND Gate Circuit',
    level: 'Beginner',
    summary: 'Two input switches drive an AND gate and an output lamp. Both inputs must be 1 for the lamp to light.',
    purpose: 'Demonstrates logical conjunction: an action occurs only when every required condition is true simultaneously.',
    annotations: [
      { nodeId: 'in_a', title: 'Input Switch A', note: 'Provides the first binary condition (0 LOW or 1 HIGH).' },
      { nodeId: 'in_b', title: 'Input Switch B', note: 'Provides the second binary condition.' },
      { nodeId: 'g_and', title: 'AND Gate', note: 'Outputs 1 only if both pin A and pin B receive 1 at the same time.' },
      { nodeId: 'out_q', title: 'Output Lamp Q', note: 'Lights up (1 LIT) when the AND gate outputs HIGH.' }
    ],
    connections: [
      'Switch A -> AND pin A: carries the first condition into the gate.',
      'Switch B -> AND pin B: carries the second condition into the gate.',
      'AND output -> Lamp Q: displays the combined logical decision.'
    ],
    circuit: {
      name: 'AND Gate Circuit',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 144, y: 160, label: 'A', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'in_b', type: 'INPUT', x: 144, y: 272, label: 'B', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'g_and', type: 'AND', x: 384, y: 208, label: 'AND', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 640, y: 214, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'g_and', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'g_and', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'g_and', fromPinId: 'out', toNodeId: 'out_q', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-nand-not',
    title: 'NAND-Based NOT Gate',
    level: 'Beginner',
    summary: 'Turns a 2-input NAND gate into a 1-input NOT inverter by tying both NAND inputs to the same switch.',
    purpose: 'Proves why NAND is a universal gate: by fanning out one signal into both NAND inputs, (A AND A)\' simplifies to A\'.',
    annotations: [
      { nodeId: 'in_a', title: 'Input Switch A', note: 'Fans out along two wires to feed both inputs of the NAND gate.' },
      { nodeId: 'g_nand', title: 'NAND Gate', note: 'When A=0, 0 NAND 0 = 1. When A=1, 1 NAND 1 = 0. It behaves identically to NOT.' },
      { nodeId: 'out_q', title: 'Output Lamp Q', note: 'Always displays the opposite of Switch A.' }
    ],
    connections: [
      'Switch A -> NAND pin A and NAND pin B (fan-out): guarantees both inputs always have the exact same bit.',
      'NAND output -> Lamp Q: emits the inverted signal.'
    ],
    circuit: {
      name: 'NAND-Based NOT Gate',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 160, y: 208, label: 'A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'g_nand', type: 'NAND', x: 400, y: 202, label: 'NAND', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 640, y: 208, label: 'NOT A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'g_nand', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'g_nand', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'g_nand', fromPinId: 'out', toNodeId: 'out_q', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-xor',
    title: 'XOR Gate from Basic Gates',
    level: 'Intermediate',
    summary: 'Constructs Exclusive OR using NOT, AND, and OR gates: (A AND B\') OR (A\' AND B).',
    purpose: 'Reveals how an XOR gate works internally before using it as a single block in binary adders.',
    annotations: [
      { nodeId: 'n_a', title: 'NOT A', note: 'Produces A\' so we can test when A is 0 and B is 1.' },
      { nodeId: 'n_b', title: 'NOT B', note: 'Produces B\' so we can test when A is 1 and B is 0.' },
      { nodeId: 'and1', title: 'AND (A · B\')', note: 'Fires 1 only when A=1 and B=0.' },
      { nodeId: 'and2', title: 'AND (A\' · B)', note: 'Fires 1 only when A=0 and B=1.' },
      { nodeId: 'or_out', title: 'OR Gate', note: 'Combines both mismatch cases: outputs 1 whenever A and B differ.' }
    ],
    connections: [
      'A feeds AND1 directly and NOT_A; B feeds AND2 directly and NOT_B.',
      'NOT_A feeds AND2; NOT_B feeds AND1.',
      'Both AND outputs combine into the final OR gate.'
    ],
    circuit: {
      name: 'XOR from Basic Gates',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 64, y: 128, label: 'A', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'in_b', type: 'INPUT', x: 64, y: 320, label: 'B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'n_a', type: 'NOT', x: 240, y: 272, label: 'NOT A', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'n_b', type: 'NOT', x: 240, y: 176, label: 'NOT B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and1', type: 'AND', x: 432, y: 128, label: 'A·B\'', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and2', type: 'AND', x: 432, y: 304, label: 'A\'·B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'or_out', type: 'OR', x: 624, y: 216, label: 'OR', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 816, y: 222, label: 'A XOR B', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'and1', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'n_a', toPinId: 'a' },
        { id: 'w3', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'n_b', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'and2', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'n_b', fromPinId: 'out', toNodeId: 'and1', toPinId: 'b' },
        { id: 'w6', fromNodeId: 'n_a', fromPinId: 'out', toNodeId: 'and2', toPinId: 'a' },
        { id: 'w7', fromNodeId: 'and1', fromPinId: 'out', toNodeId: 'or_out', toPinId: 'a' },
        { id: 'w8', fromNodeId: 'and2', fromPinId: 'out', toNodeId: 'or_out', toPinId: 'b' },
        { id: 'w9', fromNodeId: 'or_out', fromPinId: 'out', toNodeId: 'out_q', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-half-adder',
    title: 'Half Adder',
    level: 'Intermediate',
    summary: 'Adds two 1-bit inputs A and B using an XOR gate for SUM and an AND gate for CARRY.',
    purpose: 'Forms the foundation of binary arithmetic inside every CPU ALU.',
    annotations: [
      { nodeId: 'g_xor', title: 'XOR (SUM)', note: 'Computes the 1s place of A + B (1+1 = 10 in binary, so SUM=0).' },
      { nodeId: 'g_and', title: 'AND (CARRY)', note: 'Detects overflow into the 2s place when both A and B are 1.' }
    ],
    connections: [
      'A and B both fan out to the XOR gate and the AND gate.',
      'XOR output drives the SUM lamp; AND output drives the CARRY lamp.'
    ],
    circuit: {
      name: 'Half Adder',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 128, y: 144, label: 'A', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'in_b', type: 'INPUT', x: 128, y: 288, label: 'B', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'g_xor', type: 'XOR', x: 400, y: 144, label: 'SUM XOR', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'g_and', type: 'AND', x: 400, y: 288, label: 'CRY AND', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_s', type: 'OUTPUT', x: 672, y: 150, label: 'SUM', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_c', type: 'OUTPUT', x: 672, y: 294, label: 'CARRY', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'g_xor', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'g_xor', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'g_and', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'g_and', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'g_xor', fromPinId: 'out', toNodeId: 'out_s', toPinId: 'in' },
        { id: 'w6', fromNodeId: 'g_and', fromPinId: 'out', toNodeId: 'out_c', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-full-adder',
    title: 'Full Adder (Gate Level)',
    level: 'Intermediate',
    summary: 'Combines two Half Adders (two XORs, two ANDs) and an OR gate to add A + B + Cin.',
    purpose: 'Accepts a carry-in bit from a lower bit position, enabling multi-bit binary addition.',
    annotations: [
      { nodeId: 'xor1', title: 'Half Adder 1 XOR', note: 'Computes partial sum A XOR B.' },
      { nodeId: 'xor2', title: 'Half Adder 2 XOR', note: 'Adds Cin to the partial sum: (A XOR B) XOR Cin = final SUM.' },
      { nodeId: 'and1', title: 'Half Adder 1 AND', note: 'Carry generated directly by A AND B.' },
      { nodeId: 'and2', title: 'Half Adder 2 AND', note: 'Carry propagated when Cin=1 and (A XOR B)=1.' },
      { nodeId: 'or1', title: 'OR Gate (Cout)', note: 'Carry-out is 1 if either Half Adder generated a carry.' }
    ],
    connections: [
      'A and B enter XOR1 and AND1 (first half adder).',
      'XOR1 output and Cin enter XOR2 and AND2 (second half adder).',
      'AND1 and AND2 feed OR1 to produce Carry-Out.'
    ],
    circuit: {
      name: 'Full Adder',
      nodes: [
        { id: 'in_a', type: 'INPUT', x: 48, y: 112, label: 'A', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'in_b', type: 'INPUT', x: 48, y: 224, label: 'B', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'in_c', type: 'INPUT', x: 48, y: 368, label: 'Cin', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'xor1', type: 'XOR', x: 240, y: 128, label: 'XOR1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and1', type: 'AND', x: 240, y: 272, label: 'AND1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'xor2', type: 'XOR', x: 480, y: 128, label: 'XOR2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and2', type: 'AND', x: 480, y: 240, label: 'AND2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'or1', type: 'OR', x: 672, y: 272, label: 'OR', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_s', type: 'OUTPUT', x: 848, y: 134, label: 'SUM', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_co', type: 'OUTPUT', x: 848, y: 278, label: 'Cout', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'xor1', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'xor1', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'in_a', fromPinId: 'out', toNodeId: 'and1', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'in_b', fromPinId: 'out', toNodeId: 'and1', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'xor1', fromPinId: 'out', toNodeId: 'xor2', toPinId: 'a' },
        { id: 'w6', fromNodeId: 'in_c', fromPinId: 'out', toNodeId: 'xor2', toPinId: 'b' },
        { id: 'w7', fromNodeId: 'xor1', fromPinId: 'out', toNodeId: 'and2', toPinId: 'a' },
        { id: 'w8', fromNodeId: 'in_c', fromPinId: 'out', toNodeId: 'and2', toPinId: 'b' },
        { id: 'w9', fromNodeId: 'and2', fromPinId: 'out', toNodeId: 'or1', toPinId: 'a' },
        { id: 'w10', fromNodeId: 'and1', fromPinId: 'out', toNodeId: 'or1', toPinId: 'b' },
        { id: 'w11', fromNodeId: 'xor2', fromPinId: 'out', toNodeId: 'out_s', toPinId: 'in' },
        { id: 'w12', fromNodeId: 'or1', fromPinId: 'out', toNodeId: 'out_co', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-mux2',
    title: '2-to-1 Multiplexer',
    level: 'Intermediate',
    summary: 'Selects between data inputs D0 and D1 using a selector bit SEL: Y = (D0 · SEL\') + (D1 · SEL).',
    purpose: 'Acts as a digital railroad switch inside CPUs, routing buses and selecting ALU operands.',
    annotations: [
      { nodeId: 'not_sel', title: 'Inverter (SEL\')', note: 'Enables the D0 channel only when SEL is 0.' },
      { nodeId: 'and0', title: 'Channel 0 Gate', note: 'Passes D0 through when SEL=0, blocks D0 when SEL=1.' },
      { nodeId: 'and1', title: 'Channel 1 Gate', note: 'Passes D1 through when SEL=1, blocks D1 when SEL=0.' },
      { nodeId: 'or_y', title: 'Output Combiner', note: 'Forwards whichever channel is active to output Y.' }
    ],
    connections: [
      'D0 and inverted SEL feed AND0; D1 and SEL feed AND1.',
      'AND0 and AND1 combine in the OR gate to output Y.'
    ],
    circuit: {
      name: '2-to-1 Multiplexer',
      nodes: [
        { id: 'd0', type: 'INPUT', x: 80, y: 112, label: 'D0', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'd1', type: 'INPUT', x: 80, y: 304, label: 'D1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'sel', type: 'INPUT', x: 80, y: 208, label: 'SEL', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'not_sel', type: 'NOT', x: 256, y: 176, label: 'NOT SEL', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and0', type: 'AND', x: 448, y: 128, label: 'CH0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'and1', type: 'AND', x: 448, y: 272, label: 'CH1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'or_y', type: 'OR', x: 640, y: 208, label: 'OR', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_y', type: 'OUTPUT', x: 816, y: 214, label: 'Y', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'd0', fromPinId: 'out', toNodeId: 'and0', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'sel', fromPinId: 'out', toNodeId: 'not_sel', toPinId: 'a' },
        { id: 'w3', fromNodeId: 'not_sel', fromPinId: 'out', toNodeId: 'and0', toPinId: 'b' },
        { id: 'w4', fromNodeId: 'sel', fromPinId: 'out', toNodeId: 'and1', toPinId: 'a' },
        { id: 'w5', fromNodeId: 'd1', fromPinId: 'out', toNodeId: 'and1', toPinId: 'b' },
        { id: 'w6', fromNodeId: 'and0', fromPinId: 'out', toNodeId: 'or_y', toPinId: 'a' },
        { id: 'w7', fromNodeId: 'and1', fromPinId: 'out', toNodeId: 'or_y', toPinId: 'b' },
        { id: 'w8', fromNodeId: 'or_y', fromPinId: 'out', toNodeId: 'out_y', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-sr-latch',
    title: 'SR Latch (Cross-Coupled NOR)',
    level: 'Sequential',
    summary: 'Two cross-coupled NOR gates remember 1 bit of state even after Set (S) or Reset (R) returns to 0.',
    purpose: 'Demonstrates how feedback turns combinational gates into physical 1-bit memory.',
    annotations: [
      { nodeId: 'in_r', title: 'Reset Input (R)', note: 'Pulsing R=1 forces Q to 0 and Q\' to 1.' },
      { nodeId: 'in_s', title: 'Set Input (S)', note: 'Pulsing S=1 forces Q to 1 and Q\' to 0.' },
      { nodeId: 'nor_q', title: 'Top NOR (Output Q)', note: 'Receives R and feeds back from Q\'. Holds Q when S=0, R=0.' },
      { nodeId: 'nor_qn', title: 'Bottom NOR (Output Q\')', note: 'Receives S and feeds back from Q. Setting S=1, R=1 is forbidden (both become 0).' }
    ],
    connections: [
      'Q output feeds back into the bottom NOR gate input.',
      'Q\' output feeds back into the top NOR gate input, locking the bistable pair.'
    ],
    circuit: {
      name: 'SR Latch (Cross-Coupled NOR)',
      nodes: [
        { id: 'in_r', type: 'INPUT', x: 112, y: 144, label: 'R (Reset)', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'in_s', type: 'INPUT', x: 112, y: 304, label: 'S (Set)', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'nor_q', type: 'NOR', x: 384, y: 144, label: 'NOR Q', state: 0, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'nor_qn', type: 'NOR', x: 384, y: 288, label: 'NOR Q\'', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 672, y: 150, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_qn', type: 'OUTPUT', x: 672, y: 294, label: 'Q\'', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_r', fromPinId: 'out', toNodeId: 'nor_q', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'in_s', fromPinId: 'out', toNodeId: 'nor_qn', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'nor_qn', fromPinId: 'out', toNodeId: 'nor_q', toPinId: 'b' },
        { id: 'w4', fromNodeId: 'nor_q', fromPinId: 'out', toNodeId: 'nor_qn', toPinId: 'a' },
        { id: 'w5', fromNodeId: 'nor_q', fromPinId: 'out', toNodeId: 'out_q', toPinId: 'in' },
        { id: 'w6', fromNodeId: 'nor_qn', fromPinId: 'out', toNodeId: 'out_qn', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-dff',
    title: 'Clocked D Flip-Flop',
    level: 'Sequential',
    summary: 'Samples data input D only on a rising clock edge (0 to 1) and ignores D changes between clock ticks.',
    purpose: 'Synchronizes CPU registers so signals change cleanly on deterministic clock boundaries.',
    annotations: [
      { nodeId: 'in_d', title: 'Data Input (D)', note: 'Toggle D freely—notice Q does NOT change until the clock rises from 0 to 1.' },
      { nodeId: 'clk', title: 'Clock Signal', note: 'Use "Step Clock" in the toolbar or click the Clock block to trigger a rising edge.' },
      { nodeId: 'dff', title: 'D Flip-Flop', note: 'Captures D at the exact instant CLK goes 0 -> 1.' }
    ],
    connections: [
      'Data Switch D -> D_FF pin D.',
      'Clock -> D_FF pin CLK; Q and Q\' drive the output lamps.'
    ],
    circuit: {
      name: 'Clocked D Flip-Flop',
      nodes: [
        { id: 'in_d', type: 'INPUT', x: 144, y: 160, label: 'D', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'clk', type: 'CLOCK', x: 144, y: 272, label: 'CLK', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'dff', type: 'D_FF', x: 400, y: 208, label: 'D-FF', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_q', type: 'OUTPUT', x: 672, y: 176, label: 'Q', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'out_qn', type: 'OUTPUT', x: 672, y: 272, label: 'Q\'', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'in_d', fromPinId: 'out', toNodeId: 'dff', toPinId: 'd' },
        { id: 'w2', fromNodeId: 'clk', fromPinId: 'out', toNodeId: 'dff', toPinId: 'clk' },
        { id: 'w3', fromNodeId: 'dff', fromPinId: 'q', toNodeId: 'out_q', toPinId: 'in' },
        { id: 'w4', fromNodeId: 'dff', fromPinId: 'qn', toNodeId: 'out_qn', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-4bit-adder',
    title: '4-Bit Ripple-Carry Adder',
    level: 'Architecture',
    summary: 'Chains four Full Adders so the carry-out of bit i ripples into the carry-in of bit i+1.',
    purpose: 'Adds two 4-bit unsigned numbers (0..15 + 0..15 = 0..30). Currently configured as 0101 (5) + 0011 (3) = 1000 (8).',
    annotations: [
      { nodeId: 'fa0', title: 'Bit 0 Full Adder (LSB)', note: 'Adds A0 + B0 + Cin(0) and passes carry to Bit 1.' },
      { nodeId: 'fa1', title: 'Bit 1 Full Adder', note: 'Receives carry from Bit 0 and passes its carry to Bit 2.' },
      { nodeId: 'fa2', title: 'Bit 2 Full Adder', note: 'Receives carry from Bit 1 and passes its carry to Bit 3.' },
      { nodeId: 'fa3', title: 'Bit 3 Full Adder (MSB)', note: 'Outputs S3 and final Carry-Out (Cout = 16s place).' }
    ],
    connections: [
      'Each FA Cout pin connects directly into the Cin pin of the next higher Full Adder.',
      'S0..S3 and Cout lamps read out the 5-bit binary sum.'
    ],
    circuit: {
      name: '4-Bit Ripple-Carry Adder',
      nodes: [
        { id: 'a0', type: 'INPUT', x: 32, y: 32, label: 'A0', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'b0', type: 'INPUT', x: 32, y: 96, label: 'B0', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'a1', type: 'INPUT', x: 32, y: 176, label: 'A1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b1', type: 'INPUT', x: 32, y: 240, label: 'B1', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'a2', type: 'INPUT', x: 32, y: 320, label: 'A2', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'b2', type: 'INPUT', x: 32, y: 384, label: 'B2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a3', type: 'INPUT', x: 32, y: 464, label: 'A3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b3', type: 'INPUT', x: 32, y: 528, label: 'B3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },

        { id: 'fa0', type: 'FULL_ADDER', x: 304, y: 48, label: 'FA0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa1', type: 'FULL_ADDER', x: 384, y: 192, label: 'FA1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa2', type: 'FULL_ADDER', x: 464, y: 336, label: 'FA2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa3', type: 'FULL_ADDER', x: 544, y: 480, label: 'FA3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },

        { id: 's0', type: 'OUTPUT', x: 800, y: 48, label: 'S0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's1', type: 'OUTPUT', x: 800, y: 192, label: 'S1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's2', type: 'OUTPUT', x: 800, y: 336, label: 'S2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 's3', type: 'OUTPUT', x: 800, y: 464, label: 'S3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'cout', type: 'OUTPUT', x: 800, y: 544, label: 'Cout', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'a0', fromPinId: 'out', toNodeId: 'fa0', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'b0', fromPinId: 'out', toNodeId: 'fa0', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'a1', fromPinId: 'out', toNodeId: 'fa1', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'b1', fromPinId: 'out', toNodeId: 'fa1', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'fa0', fromPinId: 'cout', toNodeId: 'fa1', toPinId: 'cin' },
        { id: 'w6', fromNodeId: 'a2', fromPinId: 'out', toNodeId: 'fa2', toPinId: 'a' },
        { id: 'w7', fromNodeId: 'b2', fromPinId: 'out', toNodeId: 'fa2', toPinId: 'b' },
        { id: 'w8', fromNodeId: 'fa1', fromPinId: 'cout', toNodeId: 'fa2', toPinId: 'cin' },
        { id: 'w9', fromNodeId: 'a3', fromPinId: 'out', toNodeId: 'fa3', toPinId: 'a' },
        { id: 'w10', fromNodeId: 'b3', fromPinId: 'out', toNodeId: 'fa3', toPinId: 'b' },
        { id: 'w11', fromNodeId: 'fa2', fromPinId: 'cout', toNodeId: 'fa3', toPinId: 'cin' },
        { id: 'w12', fromNodeId: 'fa0', fromPinId: 'sum', toNodeId: 's0', toPinId: 'in' },
        { id: 'w13', fromNodeId: 'fa1', fromPinId: 'sum', toNodeId: 's1', toPinId: 'in' },
        { id: 'w14', fromNodeId: 'fa2', fromPinId: 'sum', toNodeId: 's2', toPinId: 'in' },
        { id: 'w15', fromNodeId: 'fa3', fromPinId: 'sum', toNodeId: 's3', toPinId: 'in' },
        { id: 'w16', fromNodeId: 'fa3', fromPinId: 'cout', toNodeId: 'cout', toPinId: 'in' }
      ]
    }
  },
  {
    id: 'preset-4bit-alu',
    title: '4-Bit Add / Subtract ALU',
    level: 'Architecture',
    summary: 'Uses XOR inverters on B0..B3 controlled by SUB to compute either A + B (SUB=0) or A - B via two\'s complement (SUB=1).',
    purpose: 'Shows how a single control bit transforms an adder into a subtractor—one of the core tricks in an ALU.',
    annotations: [
      { nodeId: 'op_sub', title: 'SUB Control Signal', note: '0 = ADD (A + B). 1 = SUBTRACT (A + ~B + 1).' },
      { nodeId: 'x0', title: 'Controlled Inverter XOR', note: 'When SUB=0, B passes unchanged. When SUB=1, B is inverted bitwise.' },
      { nodeId: 'fa0', title: '4-Bit Adder Chain', note: 'Receives SUB as initial Cin (+1 for two\'s complement subtraction).' }
    ],
    connections: [
      'SUB fans out to all four XOR gates and into FA0 Cin.',
      'Currently evaluates 0110 (6) - 0010 (2) = 0100 (4) with Cout=1.'
    ],
    circuit: {
      name: '4-Bit Add/Sub ALU',
      nodes: [
        { id: 'op_sub', type: 'INPUT', x: 32, y: 16, label: 'SUB', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'a0', type: 'INPUT', x: 32, y: 96, label: 'A0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b0', type: 'INPUT', x: 32, y: 160, label: 'B0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a1', type: 'INPUT', x: 32, y: 224, label: 'A1', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'b1', type: 'INPUT', x: 32, y: 288, label: 'B1', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'a2', type: 'INPUT', x: 32, y: 352, label: 'A2', state: 1, internal: { q: 0, prevClk: 0, out: 1 } },
        { id: 'b2', type: 'INPUT', x: 32, y: 416, label: 'B2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'a3', type: 'INPUT', x: 32, y: 480, label: 'A3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'b3', type: 'INPUT', x: 32, y: 544, label: 'B3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },

        { id: 'x0', type: 'XOR', x: 224, y: 144, label: 'INV0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'x1', type: 'XOR', x: 224, y: 272, label: 'INV1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'x2', type: 'XOR', x: 224, y: 400, label: 'INV2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'x3', type: 'XOR', x: 224, y: 528, label: 'INV3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },

        { id: 'fa0', type: 'FULL_ADDER', x: 432, y: 80, label: 'FA0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa1', type: 'FULL_ADDER', x: 496, y: 208, label: 'FA1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa2', type: 'FULL_ADDER', x: 560, y: 336, label: 'FA2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'fa3', type: 'FULL_ADDER', x: 624, y: 464, label: 'FA3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },

        { id: 'r0', type: 'OUTPUT', x: 832, y: 80, label: 'R0', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'r1', type: 'OUTPUT', x: 832, y: 208, label: 'R1', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'r2', type: 'OUTPUT', x: 832, y: 336, label: 'R2', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'r3', type: 'OUTPUT', x: 832, y: 448, label: 'R3', state: 0, internal: { q: 0, prevClk: 0, out: 0 } },
        { id: 'cout', type: 'OUTPUT', x: 832, y: 528, label: 'Cout', state: 0, internal: { q: 0, prevClk: 0, out: 0 } }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'op_sub', fromPinId: 'out', toNodeId: 'x0', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'b0', fromPinId: 'out', toNodeId: 'x0', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'op_sub', fromPinId: 'out', toNodeId: 'x1', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'b1', fromPinId: 'out', toNodeId: 'x1', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'op_sub', fromPinId: 'out', toNodeId: 'x2', toPinId: 'a' },
        { id: 'w6', fromNodeId: 'b2', fromPinId: 'out', toNodeId: 'x2', toPinId: 'b' },
        { id: 'w7', fromNodeId: 'op_sub', fromPinId: 'out', toNodeId: 'x3', toPinId: 'a' },
        { id: 'w8', fromNodeId: 'b3', fromPinId: 'out', toNodeId: 'x3', toPinId: 'b' },

        { id: 'w9', fromNodeId: 'a0', fromPinId: 'out', toNodeId: 'fa0', toPinId: 'a' },
        { id: 'w10', fromNodeId: 'x0', fromPinId: 'out', toNodeId: 'fa0', toPinId: 'b' },
        { id: 'w11', fromNodeId: 'op_sub', fromPinId: 'out', toNodeId: 'fa0', toPinId: 'cin' },

        { id: 'w12', fromNodeId: 'a1', fromPinId: 'out', toNodeId: 'fa1', toPinId: 'a' },
        { id: 'w13', fromNodeId: 'x1', fromPinId: 'out', toNodeId: 'fa1', toPinId: 'b' },
        { id: 'w14', fromNodeId: 'fa0', fromPinId: 'cout', toNodeId: 'fa1', toPinId: 'cin' },

        { id: 'w15', fromNodeId: 'a2', fromPinId: 'out', toNodeId: 'fa2', toPinId: 'a' },
        { id: 'w16', fromNodeId: 'x2', fromPinId: 'out', toNodeId: 'fa2', toPinId: 'b' },
        { id: 'w17', fromNodeId: 'fa1', fromPinId: 'cout', toNodeId: 'fa2', toPinId: 'cin' },

        { id: 'w18', fromNodeId: 'a3', fromPinId: 'out', toNodeId: 'fa3', toPinId: 'a' },
        { id: 'w19', fromNodeId: 'x3', fromPinId: 'out', toNodeId: 'fa3', toPinId: 'b' },
        { id: 'w20', fromNodeId: 'fa2', fromPinId: 'cout', toNodeId: 'fa3', toPinId: 'cin' },

        { id: 'w21', fromNodeId: 'fa0', fromPinId: 'sum', toNodeId: 'r0', toPinId: 'in' },
        { id: 'w22', fromNodeId: 'fa1', fromPinId: 'sum', toNodeId: 'r1', toPinId: 'in' },
        { id: 'w23', fromNodeId: 'fa2', fromPinId: 'sum', toNodeId: 'r2', toPinId: 'in' },
        { id: 'w24', fromNodeId: 'fa3', fromPinId: 'sum', toNodeId: 'r3', toPinId: 'in' },
        { id: 'w25', fromNodeId: 'fa3', fromPinId: 'cout', toNodeId: 'cout', toPinId: 'in' }
      ]
    }
  }
];

/**
 * Curriculum Structure (Modules 0 through 10)
 * Teaches digital electronics and computer hardware from absolute zero.
 */

export const CURRICULUM_MODULES = [
  {
    id: 'mod-0',
    index: '00',
    title: 'Foundations: Electricity to 0 & 1',
    duration: '8 min',
    summary: 'Start from zero: signals, analog vs digital, logical HIGH/LOW abstractions, transistors as switches, and Boolean values.'
  },
  {
    id: 'mod-1',
    index: '01',
    title: 'Binary Fundamentals',
    duration: '10 min',
    summary: 'Bits, bytes, binary place values, decimal-to-binary conversion, Boolean variables, and basic truth tables.'
  },
  {
    id: 'mod-2',
    index: '02',
    title: 'Introduction to Logic Gates',
    duration: '15 min',
    summary: 'Deep dive into NOT, AND, OR, NAND, NOR, XOR, and XNOR with symbols, truth tables, and live experiments.'
  },
  {
    id: 'mod-3',
    index: '03',
    title: 'Build Your Own Circuits',
    duration: 'Interactive',
    summary: 'Design, wire, and test custom circuits in the drag-and-drop laboratory with live signal propagation and error checks.'
  },
  {
    id: 'mod-4',
    index: '04',
    title: 'Truth Tables & Boolean Logic',
    duration: '12 min',
    summary: 'Boolean algebra rules, De Morgan\'s Laws, expression simplification, and circuit equivalence comparison.'
  },
  {
    id: 'mod-5',
    index: '05',
    title: 'Build a Half Adder',
    duration: '8 min',
    summary: 'How computers add two single bits using XOR for Sum and AND for Carry.'
  },
  {
    id: 'mod-6',
    index: '06',
    title: 'Build a Full Adder',
    duration: '10 min',
    summary: 'Adding Carry-In with two Half Adders and an OR gate to enable multi-bit arithmetic.'
  },
  {
    id: 'mod-7',
    index: '07',
    title: 'Multiplexers, Decoders & Comparators',
    duration: '14 min',
    summary: 'Data selectors (2:1 and 4:1 Mux), 2:4 Decoders, Encoders, and Magnitude Comparators inside a CPU.'
  },
  {
    id: 'mod-8',
    index: '08',
    title: 'Sequential Logic & Memory',
    duration: '16 min',
    summary: 'SR Latches, Clocked D Flip-Flops, Registers, Binary Counters, clock edges, and forbidden states.'
  },
  {
    id: 'mod-9',
    index: '09',
    title: 'Build a Small 4-Bit ALU',
    duration: '14 min',
    summary: 'Interactive 4-bit Arithmetic Logic Unit with ADD, SUB, AND, OR, XOR, NOT, COMPARE, and status flags.'
  },
  {
    id: 'mod-10',
    index: '10',
    title: 'From Gates to a Computer',
    duration: '12 min',
    summary: 'Trace the 7-layer hardware stack from transistor switches to a simplified Fetch-Decode-Execute CPU.'
  }
];

export const GATE_LESSONS = [
  {
    type: 'NOT',
    name: 'NOT Gate (Inverter)',
    expr: "Q = A'",
    definition: 'A single-input gate that flips its input signal to the opposite binary state.',
    why: 'Circuits frequently need to know when a condition is false (for example, "door is NOT closed" or creating active-low enable lines).',
    how: 'If input A is 1 (HIGH), output Q becomes 0 (LOW). If input A is 0 (LOW), output Q becomes 1 (HIGH).',
    realWorld: 'Automatic night-light controller: when daylight sensor = 0 (dark), inverter output = 1 (turn streetlamp ON).',
    analogy: 'Think of a "normally closed" push button: pressing it breaks the circuit; releasing it completes the circuit.',
    inputs: ['A'],
    fn: ([a]) => (a ? 0 : 1),
    explain: ([a], out) =>
      a === 1
        ? 'Input A is 1 (HIGH), so the NOT gate inverts it to output 0 (LOW).'
        : 'Input A is 0 (LOW), so the NOT gate inverts it to output 1 (HIGH).'
  },
  {
    type: 'AND',
    name: 'AND Gate',
    expr: 'Q = A · B',
    definition: 'A two-input gate whose output is 1 only when BOTH inputs are 1.',
    why: 'Computers must verify that multiple conditions are true simultaneously before enabling an action.',
    how: 'Checks A and B together. If either input is 0, the output is forced to 0. Only A=1 and B=1 yields 1.',
    realWorld: 'Microwave safety interlock: magnetron turns ON only when Timer Active = 1 AND Door Closed = 1.',
    analogy: 'Two switches wired in series along one wire: electricity reaches the lamp only when Switch A AND Switch B are closed.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => a & b,
    explain: ([a, b], out) =>
      out === 1
        ? 'Both A=1 and B=1, satisfying the AND condition, so Output Q is 1 (HIGH).'
        : `At least one input is 0 (A=${a}, B=${b}), so the AND gate outputs 0 (LOW).`
  },
  {
    type: 'OR',
    name: 'OR Gate',
    expr: 'Q = A + B',
    definition: 'A two-input gate whose output is 1 when AT LEAST ONE input is 1.',
    why: 'Used whenever any single trigger among multiple sources should activate a system.',
    how: 'Outputs 1 if A=1, or B=1, or both A=1 and B=1. Outputs 0 only when both inputs are 0.',
    realWorld: 'Car dome light: turns ON if Driver Door Open = 1 OR Passenger Door Open = 1.',
    analogy: 'Two switches wired in parallel: closing either Switch A OR Switch B lets current reach the lamp.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => a | b,
    explain: ([a, b], out) =>
      out === 1
        ? `At least one input is 1 (A=${a}, B=${b}), so the OR gate outputs 1 (HIGH).`
        : 'Both A=0 and B=0, so neither path is active and Output Q is 0 (LOW).'
  },
  {
    type: 'NAND',
    name: 'NAND Gate (NOT-AND)',
    expr: "Q = (A · B)'",
    definition: 'An AND gate followed by a NOT inverter: outputs 0 only when both inputs are 1.',
    why: 'NAND is a "universal gate" — every other logic gate (NOT, AND, OR, XOR) and even entire processors can be built exclusively from NAND gates. In CMOS silicon, NAND is also simpler and faster than AND.',
    how: 'First computes A AND B, then flips the result. Only A=1, B=1 produces 0.',
    realWorld: 'Flash memory cells (NAND Flash in SSDs) and low-level standard-cell chip libraries.',
    analogy: 'An industrial alarm that stays safe (1) unless BOTH overheat sensor = 1 AND pressure sensor = 1.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => ((a & b) ? 0 : 1),
    explain: ([a, b], out) =>
      out === 0
        ? 'Both A=1 and B=1, so internal AND = 1, which the output bubble inverts to 0 (LOW).'
        : `A AND B is 0 (A=${a}, B=${b}), so inverting it produces Output Q = 1 (HIGH).`
  },
  {
    type: 'NOR',
    name: 'NOR Gate (NOT-OR)',
    expr: "Q = (A + B)'",
    definition: 'An OR gate followed by a NOT inverter: outputs 1 only when BOTH inputs are 0.',
    why: 'Like NAND, NOR is a universal gate. Cross-coupling two NOR gates creates an SR Latch, the simplest memory circuit. Notably, the Apollo Guidance Computer was built entirely from 3-input NOR gates.',
    how: 'Computes A OR B and flips it. Any input equal to 1 forces the output to 0.',
    realWorld: 'Cross-coupled NOR memory latches and system-wide "all systems idle" detectors.',
    analogy: 'A "green light" indicator that stays ON only when Error A = 0 AND Error B = 0.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => ((a | b) ? 0 : 1),
    explain: ([a, b], out) =>
      out === 1
        ? 'Both A=0 and B=0, so internal OR = 0, which the output bubble inverts to 1 (HIGH).'
        : `At least one input is 1 (A=${a}, B=${b}), so OR = 1, inverted to Output Q = 0 (LOW).`
  },
  {
    type: 'XOR',
    name: 'XOR Gate (Exclusive OR)',
    expr: 'Q = A ⊕ B',
    definition: 'Outputs 1 when its two inputs are DIFFERENT (one is 1 and the other is 0).',
    why: 'Essential for binary addition (1+1 = 0 with carry 1) and detecting bit mismatches or parity errors.',
    how: 'Checks inequality: 0⊕1 = 1 and 1⊕0 = 1, while 0⊕0 = 0 and 1⊕1 = 0.',
    realWorld: 'Hallway staircase lights controlled by two wall switches, and single-bit binary adders.',
    analogy: 'Two stairwell switches: flipping either switch changes the light state, regardless of the other switch.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => a ^ b,
    explain: ([a, b], out) =>
      out === 1
        ? `Inputs differ (A=${a}, B=${b}), so Exclusive OR outputs 1 (HIGH).`
        : `Inputs are identical (A=${a}, B=${b}), so Exclusive OR outputs 0 (LOW).`
  },
  {
    type: 'XNOR',
    name: 'XNOR Gate (Equivalence)',
    expr: 'Q = (A ⊕ B)\'',
    definition: 'Outputs 1 when its two inputs are EQUAL (both 0 or both 1).',
    why: 'Forms the heart of digital comparators that check whether two binary numbers match bit-for-bit.',
    how: 'Inverts XOR: 0⊙0 = 1 and 1⊙1 = 1, while mismatched inputs produce 0.',
    realWorld: 'Hardware equality comparators (if A == B in a CPU branch instruction) and password bit-checkers.',
    analogy: 'A "matching vote" detector: lights up whenever both judges cast the exact same vote.',
    inputs: ['A', 'B'],
    fn: ([a, b]) => ((a ^ b) ? 0 : 1),
    explain: ([a, b], out) =>
      out === 1
        ? `Inputs are equal (A=${a}, B=${b}), so XNOR outputs 1 (HIGH).`
        : `Inputs differ (A=${a}, B=${b}), so XNOR outputs 0 (LOW).`
  }
];

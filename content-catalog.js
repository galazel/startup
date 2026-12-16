/* Shared tool definitions for the Rebyu prototype. */
(() => {
  const field = (key, label, hint = "", type = "area") => ({ key, label, hint, type });
  const text = (key, label, hint) => field(key, label, hint, "text");
  const image = field("image", "Image", "", "image");
  const alt = text("alt", "Image description");
  const rows = (label, hint) => field("rows", label, hint);
  const instructions = field("instructions", "Instructions");
  const explanation = field("explanation", "Explanation");
  const formula = [
    text("formula", "Formula", "voltage / resistance"),
    field("variables", "Variables (name | label | initial value | unit | minimum | maximum | step)", "voltage | Voltage | 12 | V | 1 | 24 | 0.1"),
    text("unit", "Result unit"), field("precision", "Decimal places", "2", "number"),
    field("rules", "Calculation rules"), field("steps", "Step-by-step solution", "Divide {voltage} by {resistance} to get {result}."),
    explanation
  ];
  const optional = item => ({ ...item, label: item.label + " (optional)" });
  const table = (columns) => [text("columns", "Column labels (separate with |)", columns), rows("Rows (one per line, cells separated with |)", columns), text("caption", "Caption")];
  const layouts = {
    pins: [image, alt, rows("Pins (horizontal % | vertical % | label | explanation)", "50 | 30 | Label | What this part does")],
    flow: [rows("Steps (one per line)", "Collect requirements"), field("connections", "Connections (from step number | to step number)", "1 | 2")],
    map: [rows("Concepts (one per line)", "Network"), field("connections", "Relationships (from number | to number | relationship)", "1 | 2 | contains")],
    sort: [instructions, rows("Items (item | correct category)", "Eagle | Vertebrates")],
    procedure: [rows("Steps (title | explanation | optional image link | optional image description)", "Isolate the variable | Subtract 6 from both sides. | images/step-1.png | Both sides minus 6")],
    compare: [...table("RAM | ROM")],
    video: [field("video", "Video", "", "video"), field("notes", "Learning notes")],
    before: [field("before", "Before image", "", "image"), text("beforeLabel", "Before label"), field("after", "After image", "", "image"), text("afterLabel", "After label"), optional(text("credit", "Photo credit"))],
    calc: formula,
    model: [...formula, image, alt],
    graph: [text("formula", "Equation in x", "x^2"), text("xLabel", "Horizontal axis", "x"), text("yLabel", "Vertical axis", "y"), text("minimum", "Start", "-5"), text("maximum", "End", "5"), rows("Optional data points (x | y)", "2 | 4")],
    convert: [text("from", "Source unit", "metres"), text("unit", "Target unit", "feet"), text("factor", "Multiplier", "3.28084"), text("offset", "Offset", "0"), field("precision", "Decimal places", "2", "number"), explanation],
    combinedCalc: [instructions, ...formula],
    scenario: [field("scenario", "Scenario"), image, alt, rows("Discussion questions (prompt | suggested answer)", "What should happen next? | Explain your reasoning.")],
    guided: [instructions, field("worked", "Worked example"), field("prompt", "Practice question"), text("answer", "Accepted answer"), explanation],
    table: table("Date | Account | Debit | Credit"),
    journal: table("Date | Account | Debit | Credit"),
    callout: [text("label", "Callout label", "Remember"), field("tone", "Color", "", ["Remember", "Tip", "Board exam trap"]), field("body", "Message")],
    timeline: [rows("Events (date | event | details)", "1898 | Event title | Why it matters")],
    network: [instructions, rows("Starting devices (one per line)", "Router"), field("connections", "Starting links (device number | device number)", "1 | 2"),
      field("palette", "Device palette (one per line)", "Router | A layer-3 device\nSwitch | Connects local devices\nWorkstation | User computer")],
    circuit: [instructions, text("voltage", "Voltage (V)", "12"), rows("Resistors (label | ohms)", "R1 | 10\nR2 | 20")],
    route: [instructions, rows("Stops (one per line)", "Depot\nStop A\nStop B"), field("connections", "Roads (stop number | stop number | distance)", "1 | 2 | 5")],
    inventory: [instructions, text("startStock", "Starting stock"), text("reorder", "Reorder point"), text("quantity", "Order quantity"),
      text("leadTime", "Lead time (periods)"), rows("Demand by period (one quantity per line)", "4\n6\n3")],
    forecast: [instructions, rows("Demand history (period | quantity)", "January | 40\nFebruary | 48"), text("periods", "Periods in the moving average", "3")],
    reconcile: [instructions, text("bank", "Bank statement balance"), text("book", "Cash book balance"), rows("Adjustments (description | Bank or Books | signed amount)", "Deposit in transit | Bank | 400")],
    sql: [instructions, table("name | score")[0], rows("Sample data for the practice table (cells separated with |)", "Ana | 80"), field("query", "Starter query", "SELECT * FROM practice;")]
  };
  const lessons = {};
  function lesson(group, entries, program = "") {
    for (const [id, name, layout, fields, defaults] of entries) {
      lessons[id] = { id, name, group, program, layout, fields: fields || layouts[layout], defaults };
    }
  }

  lesson("Individual tools", [
    ["heading", "Heading", "heading", [text("text", "Heading")]], ["subheading", "Smaller Heading", "subheading", [text("text", "Heading")]],
    ["description", "Description", "description", [field("text", "Lesson text")]],
    ["bullet", "Bullet List", "bullet", [rows("Items (one per line)")]], ["numbered", "Numbered List", "numbered", [rows("Items (one per line)")]],
    ["tabs", "Tabs", "tabs", [rows("Tabs (label | title | description)")]],
    ["accordion", "Accordion", "accordion", [rows("Items (title | content)")]],
    ["flip", "Flip Cards", "flip", [rows("Cards (front title | back title | description)")]],
    ["image", "Image", "image", [image, alt]], ["video", "Video", "video", [layouts.video[0], optional(layouts.video[1])]],
    ["hotspots", "Image with Hotspots", "pins", [optional(instructions), ...layouts.pins, optional(explanation)]]
  ]);
  lesson("Combined tools", [
    ["hd-grid", "Header Description Grid", "card-grid", [optional(image), alt, rows("Cards (title | description)")]],
    ["code", "Code sample", "code", [text("language", "Language"), field("text", "Code"), text("caption", "Caption")]],
    ["formula", "Formula", "formula", [rows("Equations (name | LaTeX | symbols and meanings | note)"), field("numbered", "Number as derivation", "", ["Yes", "No"])]],
    ["worked", "Worked example", "worked", [text("label", "Label"), field("text", "Scenario"), field("setup", "Set-up"), rows("Solution steps (one per line)"), field("result", "Result"), field("takeaway", "Takeaway"), field("hidden", "Hide solution", "", ["Yes", "No"])]],
    ["table", "Table", "table", [...table("Requirement type | Example"), field("rowLabels", "Use first column for row labels", "", ["Yes", "No"]), text("footer", "Footer")]],
    ["media-text", "Image or Video + Text", "media-text", [image, alt, field("video", "Video", "", "video"), text("mediaTitle", "Supporting title"), field("text", "Supporting text"), field("side", "Media position", "", ["Left", "Right"])]]
  ]);
  lesson("General lesson tools", [
    ["flowchart", "Flowchart", "flow"],
    ["procedure", "Step-by-Step Procedure", "procedure"],
    ["before-after", "Before and After Comparison", "before"], ["concept-map", "Concept Map", "map"],
    ["graph", "Graph", "graph"]
  ]);
  lesson("Interactive learning tools", [
    ["interactive-model", "Interactive Model", "model", [optional(instructions), ...layouts.model], { formula: "voltage / resistance", variables: "voltage | Voltage | 12 | V | 1 | 24 | 0.5\nresistance | Resistance | 4 | Ω | 1 | 20 | 0.5", unit: "A" }], ["formula-calculator", "Formula Calculator", "combinedCalc"], ["unit-converter", "Unit Converter", "convert"],
    ["unit-circle", "Unit Circle Explorer", "trig", [optional(instructions), text("angle", "Starting angle (degrees)", "30"), optional(explanation)]],
    ["triangle-explorer", "Triangle Explorer", "triangle", [optional(instructions), field("points", "Corners (x | y, three lines, on a 12 by 7 grid)", "1 | 1"), text("unit", "Length unit", "cm"), optional(explanation)]],
    ["normal-curve", "Normal Distribution", "normal", [optional(instructions), text("variable", "Variable name", "Exam score"), text("mean", "Mean", "75"), text("sd", "Standard deviation", "10"), text("lower", "Starting lower bound", "65"), text("upper", "Starting upper bound", "85"), optional(explanation)]],
    ["force-vectors", "Force Vector Resultant", "vectors", [optional(instructions), rows("Forces (name | magnitude | angle in degrees)", "F1 | 50 | 30"), text("unit", "Force unit", "N"), optional(explanation)]],
    ["beam-diagram", "Beam Shear and Moment", "beam", [optional(instructions), text("span", "Span length", "10"), rows("Point loads (name | load | distance from the left support)", "P1 | 20 | 3"), text("unit", "Force unit", "kN"), text("lengthUnit", "Length unit", "m"), optional(explanation)]],
    ["dc-circuit", "DC Circuit Explorer", "dc", [optional(instructions), text("voltage", "Battery voltage", "12"), rows("Resistors (name | ohms)", "R1 | 10"), field("connection", "Starting connection", "", ["Series", "Parallel"]), optional(explanation)]]
  ]);
  lesson("Combined content blocks", [
    ["guided-practice", "Guided Practice Block", "guided"]
  ]);
  lesson("Shared resources", [["callout", "Callout", "callout"], ["timeline", "Timeline", "timeline"]]);

  const questionLayouts = {
    match: [rows("Correct pairs (prompt | answer)", "RAM | Volatile memory")],
    order: [rows("Items in the correct order (one per line)", "Assess the situation")],
    matrix: [text("choices", "Column choices (separate with |)", "True | False"), rows("Statements (statement | correct column)", "RAM is volatile | True")],
    choice: [rows("Choices (one per line)", "Choice A"), field("key", "Correct choice number", "1", "number")],
    hotspot: [image, alt, field("x", "Target X (%)", "50", "number"), field("y", "Target Y (%)", "50", "number"), field("radius", "Tolerance radius (%)", "10", "number")],
    case: [field("passage", "Shared case or passage"), image, alt, rows("Subquestions (prompt | correct answer | distractor | distractor …)", "What is the priority? | Assess breathing | Record weight")],
    numeric: [text("key", "Expected number"), text("tolerance", "Absolute tolerance", "0.1"), text("units", "Units (correct unit first, then distractors separated with |)", "m | cm")],
    journal: [text("accounts", "Other accounts (separate with |)"), rows("Correct entries (date | account | debit | credit)", "2026-01-01 | Cash | 100 | 0")],
    manual: [field("passage", "Scenario"), rows("Rubric or model response (criterion | model answer)", "Issue | Identify the legal question")]
  };
  const questions = {};
  function question(group, entries, program = "") {
    for (const [id, name, layout, fields, defaults] of entries) {
      questions[id] = { id, name, group, program, layout, fields: fields || questionLayouts[layout], defaults, auto: layout !== "manual" };
    }
  }
  question("Objective questions", [
    ["matching", "Matching Type", "match"], ["ordering", "Ordering / Sequencing", "order"],
    ["drag-drop", "Drag and Drop", "match"], ["ranking", "Ranking", "order"], ["matrix", "Matrix Question", "matrix"]
  ]);
  question("Visual and interactive questions", [
    ["image-id", "Image Identification", "hotspot"], ["hotspot-id", "Hotspot Identification", "hotspot"]
  ]);
  question("Analytical and scenario-based questions", [
    ["case-based", "Case-Based Questions", "case"],
    ["assertion", "Assertion and Reason", "choice", [field("passage", "Assertion and reason"), ...questionLayouts.choice], {
      rows: "Both are true and the reason explains the assertion\nBoth are true but the reason does not explain the assertion\nOnly the assertion is true\nOnly the reason is true\nBoth are false"
    }],
    ["error-id", "Error Identification", "choice"]
  ]);
  question("Self-assessment questions", [["confidence", "Confidence-Based Answer", "choice"]]);
  const programQuestions = {
    "Nursing (NLE)": [
      ["patient-case", "Patient Case Cluster", "case", [field("passage", "Patient chart (details, vitals, orders and complaint)"), ...questionLayouts.case.slice(1)]],
      ["priority", "Priority Ordering", "order"], ["medication", "Medication Calculation", "numeric"],
      ["patient-matrix", "Patient Prioritization Matrix", "matrix"], ["vitals", "Vital Signs Interpretation", "case"]
    ],
    "Teaching (LET)": [
      ["situational", "Situational Judgment", "choice", [field("passage", "Classroom situation"), ...questionLayouts.choice]],
      ["classroom", "Classroom Management Scenario", "case"], ["teaching-strategy", "Teaching Strategy Selector", "case"]
    ],
    "Engineering": [
      ["numeric", "Numeric Answer with Tolerance", "numeric"], ["machine", "Machine Component Identification", "hotspot"],
      ["circuit-fault", "Circuit Fault Diagnosis", "case"]
    ],
    "Accountancy (CPA)": [["journal", "Journal Entry", "journal"], ["adjusting-entries", "Adjusting Entries", "journal"]],
    "Criminology (CLE)": [["evidence", "Evidence Classification", "match"]],
    "Law (Bar)": [["legal-issue", "Legal Issue Spotting", "case"], ["irac", "IRAC Response Builder", "manual", null, { rows: "Issue |\nRule |\nApplication |\nConclusion |" }]],
    "Medical Technology": [["microscope", "Microscopic Image Analysis", "hotspot"], ["lab-results", "Laboratory Result Interpretation", "case"]],
    "Information Technology": [["cybersecurity", "Cybersecurity Scenario", "case"]],
    "Psychology and Psychometrics": [["psychological", "Psychological Assessment Interpretation", "case"], ["behavioral", "Behavioral Case Analysis", "case"]]
  };
  for (const [program, entries] of Object.entries(programQuestions)) question("Program-specific question types", entries, program);
  question("Shared resources", [["reading-passage", "Reading Passage Set", "case"]]);
  // Tools merged into another tool because they drew the same UI. Old ids still render.
  const lessonAliases = {"sorting": "table", "scenario-learning": "accordion", "image-left": "media-text", "text-left": "media-text", "intro-card": "image", "img-grid": "hd-grid", "review-grid": "flip", "acc-block": "accordion", "tabs-block": "tabs", "video-lesson": "video", "label-diagram": "hotspots", "visual-explanation": "hotspots", "interactive-diagram": "hotspots", "machine": "hotspots", "crime-scene": "hotspots", "microscope": "hotspots", "comparison": "table", "patient-matrix": "table", "blueprint": "table", "graphing-calculator": "graph", "thermodynamic": "graph", "interactive-lab": "interactive-model", "interactive-lesson": "interactive-model", "structural": "interactive-model", "surveying": "interactive-model", "interactive-calculator": "formula-calculator", "financial-calculator": "formula-calculator", "estimation": "formula-calculator", "formula-calculation": "formula-calculator", "medication": "formula-calculator", "vitals": "accordion", "classroom": "accordion", "teaching-strategy": "accordion", "circuit-fault": "accordion", "irac": "accordion", "lab-results": "accordion", "cybersecurity": "accordion", "psychological": "accordion", "behavioral": "accordion", "care-plan": "hd-grid", "lesson-plan": "hd-grid", "case-digest": "hd-grid", "codal": "hd-grid", "adjusting-entries": "table", "evidence": "table", "investigation": "timeline", "journal": "table", "financial-statement": "table", "reconciliation": "formula-calculator", "circuit": "formula-calculator", "inventory": "formula-calculator", "network": "concept-map", "route": "concept-map", "sql": "code", "forecast": "graph"};
  window.RebyuCatalog = { lessonAliases, lessons, questions };
})();

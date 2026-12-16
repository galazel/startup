/*
 * Sample content for every lesson tool, so the lesson page can show each tool filled in.
 * Keys match the tool ids in content-catalog.js. Prototype data only.
 */
(function () {
  "use strict";
  const IMG = "lesson-tool-samples/circle.svg";
  const PHOTO = "program-covers/let-math.webp";
  const VIDEO = "videos/rebyu-demo.mp4";
  const PINS = "50 | 13 | Point C | The vertex of the inscribed angle sits on the circle.\n50 | 50 | Center O | The vertex of the central angle sits at the center.\n31 | 74 | Point A | One end of the arc both angles open onto.\n69 | 74 | Point B | The other end of the arc.";
  const area = {
    formula: "length * width", unit: "m²", precision: "2",
    variables: "length | Length | 8 | m | 1 | 30 | 0.5\nwidth | Width | 5 | m | 1 | 30 | 0.5",
    steps: "Multiply {length} by {width} to get {result}.",
    explanation: "Area of a rectangle is length times width."
  };

  window.rebyuLessonToolSamples = {
    heading: { text: "Circles: arcs and inscribed angles" },
    subheading: { text: "The inscribed angle rule" },
    description: { text: "An inscribed angle has its vertex on the circle. It always measures half of the arc it cuts off." },
    bullet: { rows: "Inscribed angle = half its arc\nCentral angle = its arc\nAngles on the same arc are equal" },
    numbered: { rows: "Find the arc the angle opens onto\nHalve the arc\nWrite the angle with its unit" },
    tabs: { rows: "Inscribed | Inscribed angle | Vertex on the circle. Half the arc.\nCentral | Central angle | Vertex at the center. Equal to the arc.\nSemicircle | Semicircle case | An angle in a semicircle is always 90°." },
    accordion: { rows: "What is an inscribed angle? | An angle whose vertex is on the circle and whose sides are chords.\nWhy is it half the arc? | Draw the diameter through C: it makes two isosceles triangles.\nWhat if the arc is 180°? | The angle is 90°, a right angle." },
    flip: { rows: "Inscribed angle | Half its arc | Vertex on the circle, sides are chords.\nCentral angle | Equal to its arc | Vertex at the center of the circle.\nSemicircle | 90° | Any angle inscribed in a semicircle is right." },
    image: { image: IMG, alt: "Circle with a central and an inscribed angle" },
    video: { video: VIDEO },
    hotspots: { image: IMG, alt: "Labelled circle", rows: PINS },
    "hd-grid": { rows: "Inscribed angle | Vertex on the circle. Half its arc.\nCentral angle | Vertex at the center. Equal to its arc.\nChord | A segment joining two points on the circle.\nArc | A part of the circle between two points." },
    code: { language: "python", text: "def inscribed_angle(arc):\n    \"\"\"Return the inscribed angle for an arc in degrees.\"\"\"\n    return arc / 2\n\nprint(inscribed_angle(130))  # 65.0", caption: "The rule as a one-line function." },
    formula: { rows: "Inscribed angle | \\angle ACB = \\tfrac{1}{2}\\,\\overset{\\frown}{AB} | ∠ACB: inscribed angle; AB: the arc | Works for any arc\nCentral angle | \\angle AOB = \\overset{\\frown}{AB} | ∠AOB: central angle | Equal to the arc" },
    worked: { label: "Worked example", text: "An inscribed angle cuts off an arc of 130°.", setup: "Inscribed angle = ½ × arc", rows: "Write the rule: ∠ = ½ × 130°\nMultiply: ½ × 130° = 65°", result: "65°", takeaway: "Always halve the arc, never the angle at the center." },
    table: { columns: "Angle | Vertex | Measure", rows: "Inscribed | On the circle | ½ × arc\nCentral | At the center | = arc\nIn a semicircle | On the circle | 90°", caption: "Angles in a circle" },
    "media-text": { image: IMG, alt: "Circle diagram", mediaTitle: "See it, then say it", text: "Look at the two angles on arc AB. The one at the center is twice the one on the circle.", side: "Left" },
    flowchart: { rows: "Read the question\nFind the arc\nIs the vertex on the circle?\nHalve the arc\nWrite the answer", connections: "1 | 2\n2 | 3\n3 | 4\n4 | 5" },
    procedure: { rows: "Find the arc | Locate the arc the angle opens onto. | lesson-tool-samples/circle-bare.svg | Circle with points A, B and C\nHalve it | Divide the arc's measure by 2. | lesson-tool-samples/circle.svg | Central angle 80°, inscribed angle 40°\nCheck | Angles on the same arc must be equal. This step has no image: images are optional." },
    "before-after": {
      before: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/St_Helens_before_1980_eruption.jpg/1280px-St_Helens_before_1980_eruption.jpg", beforeLabel: "Mount St. Helens, 1979",
      after: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/MSH82_st_helens_spirit_lake_reflection_05-19-82.jpg/1280px-MSH82_st_helens_spirit_lake_reflection_05-19-82.jpg", afterLabel: "After the 1980 eruption, 1982",
      credit: "Photos: US Geological Survey, public domain, via Wikimedia Commons"
    },
    "concept-map": { rows: "Circle\nArc\nInscribed angle\nCentral angle", connections: "1 | 2 | has\n2 | 3 | is twice\n2 | 4 | equals" },
    graph: { formula: "x^2", xLabel: "x", yLabel: "y", minimum: "-5", maximum: "5", rows: "2 | 4\n-3 | 9" },
    "unit-circle": { instructions: "Drag the point around the circle. The blue leg is cos θ and the orange leg is sin θ.", angle: "30", explanation: "Memorize the special angles 30°, 45° and 60°: their sine and cosine come up in almost every trigonometry item." },
    "triangle-explorer": { instructions: "Drag a corner to reshape the triangle. Watch the angles always add up to 180°.", points: "1 | 1\n9 | 1\n9 | 7", unit: "cm", explanation: "This starting triangle is 6-8-10, a multiple of the 3-4-5 right triangle." },
    "normal-curve": { instructions: "Drag the two orange handles. The shaded area is the probability a score falls between them.", variable: "Score", mean: "75", sd: "10", lower: "65", upper: "85", explanation: "About 68% of values fall within one standard deviation of the mean, 95% within two and 99.7% within three." },
    "force-vectors": { instructions: "Drag the tip of any force. The blue arrow is the resultant.", rows: "F1 | 50 | 30\nF2 | 80 | 135\nF3 | 40 | 270", unit: "N", explanation: "Resolve every force into x and y components, add them, then R = √(ΣFx² + ΣFy²) and θ = tan⁻¹(ΣFy / ΣFx)." },
    "beam-diagram": { instructions: "Drag a load along the beam, or change its size. The shear and moment diagrams follow.", span: "10", rows: "P1 | 20 | 3\nP2 | 30 | 7", unit: "kN", lengthUnit: "m", explanation: "The maximum moment is where the shear diagram crosses zero." },
    "dc-circuit": { instructions: "Switch between series and parallel, then change the voltage and the resistors.", voltage: "12", rows: "R1 | 10\nR2 | 20\nR3 | 30", connection: "Series", explanation: "Series: R = R1 + R2 + R3. Parallel: 1/R = 1/R1 + 1/R2 + 1/R3. Then I = V / R." },
    "interactive-model": { ...area, image: IMG, alt: "Model" },
    "formula-calculator": { instructions: "Enter the arc to get the inscribed angle.", formula: "arc / 2", unit: "°", precision: "1", variables: "arc | Arc | 130 | ° | 0 | 360 | 1", steps: "Half of {arc} is {result}." },
    "unit-converter": { from: "degrees", unit: "radians", factor: "0.0174533", offset: "0", precision: "4", explanation: "Multiply degrees by π/180." },
    "guided-practice": { instructions: "Try one on your own after the example.", worked: "Arc 80° → ½ × 80° = 40°.", prompt: "An inscribed angle cuts off an arc of 150°. What is the angle?", answer: "75", explanation: "½ × 150° = 75°." },
    timeline: { rows: "300 BC | Euclid's Elements | Proves the circle theorems still taught today\n1637 | Descartes | Circles get equations on a grid\n1882 | π is transcendental | You cannot square the circle" },
    callout: { label: "Remember", tone: "Remember", body: "Inscribed angle = half the arc. Central angle = the arc." }
  };
})();

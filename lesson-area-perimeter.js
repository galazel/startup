/*
 * A full, detailed sample lesson for designers: "Area and perimeter".
 * Each section lists its blocks as [tool id, sample data]; the lesson page renders them
 * with <rebyu-content-tool>. Tool ids match content-catalog.js. Prototype data only.
 */
(function () {
  "use strict";
  const RECT = "lesson-tool-samples/area-rectangle.svg";
  const TRI = "lesson-tool-samples/area-triangle.svg";
  const COMP = "lesson-tool-samples/area-composite.svg";

  const sections = [
    {
      id: "objectives", title: "Introduction & learning objectives",
      intro: "Area and perimeter show up in almost every entrance exam, usually inside a word problem about a lot, a room or a garden. This lesson gives you the formulas, shows you when to use each one, and trains you to avoid the classic traps.",
      blocks: [
        ["bullet", { rows: "Tell area and perimeter apart and pick the right one for a problem\nUse the formulas for rectangles, squares, triangles and circles\nBreak a composite figure into simple shapes\nConvert between square units without mistakes\nSpot the three traps that cost the most points" }],
        ["callout", { label: "Estimated study time", tone: "Tip", body: "35 minutes. Have paper and a calculator ready for the practice parts." }]
      ]
    },
    {
      id: "meaning", title: "What area and perimeter mean",
      intro: "Perimeter is the distance around a figure. Area is the amount of surface inside it. They answer different questions, so they use different units.",
      blocks: [
        ["media-text", { image: RECT, alt: "An 8 m by 5 m rectangle divided into 40 unit squares", mediaTitle: "Count the squares", text: "This rectangle is 8 m long and 5 m wide. Walking around it covers 8 + 5 + 8 + 5 = 26 m: that is the perimeter. Inside it fit 40 squares of 1 m by 1 m: that is the area, 40 m²." }],
        ["tabs", { rows: "Perimeter | Distance around | Add the lengths of all the sides. The unit is a length: cm, m, km.\nArea | Surface inside | Count the unit squares that cover the figure. The unit is squared: cm², m², km².\nWhich one? | Read the question | Fencing, framing, border, trim: perimeter. Painting, tiling, carpeting, planting: area." }]
      ]
    },
    {
      id: "formulas", title: "The formulas you need",
      intro: "You only need a handful of formulas. Learn what each letter means, not just the letters.",
      blocks: [
        ["formula", { rows: "Rectangle area | A = l \\times w | l: length; w: width | Same units for both\nRectangle perimeter | P = 2(l + w) | l: length; w: width | Add before you double\nTriangle area | A = \\tfrac{1}{2} b h | b: base; h: height | h is perpendicular to b\nCircle area | A = \\pi r^2 | r: radius | Square the radius only\nCircumference | C = 2 \\pi r | r: radius | This is the circle's perimeter", numbered: "No" }],
        ["table", { columns: "Figure | Perimeter | Area", rows: "Square (side s) | 4s | s²\nRectangle (l × w) | 2(l + w) | l × w\nTriangle (base b, height h) | add the 3 sides | ½ × b × h\nParallelogram (base b, height h) | add the 4 sides | b × h\nCircle (radius r) | 2πr | πr²", caption: "Formula sheet", rowLabels: "Yes" }]
      ]
    },
    {
      id: "rectangles", title: "Rectangles and squares",
      intro: "Most problems start here. A square is just a rectangle whose sides are equal.",
      blocks: [
        ["worked", { label: "Worked example", text: "A rectangular lot is 24 m long and 15 m wide. How much fencing goes around it, and how big is the lot?", setup: "Perimeter = 2(l + w); Area = l × w", rows: "Perimeter: 2 × (24 + 15) = 2 × 39 = 78 m\nArea: 24 × 15 = 360 m²", result: "78 m of fencing; the lot is 360 m²", takeaway: "Fencing goes around, so it is perimeter. The lot's size is the surface, so it is area." }],
        ["flip", { rows: "Square, side 6 cm | P = 24 cm, A = 36 cm² | 4 × 6 and 6 × 6.\nRectangle 9 × 4 m | P = 26 m, A = 36 m² | Same area as the square above, different perimeter.\nSquare with P = 20 cm | Side 5 cm, A = 25 cm² | Divide the perimeter by 4 first." }]
      ]
    },
    {
      id: "triangles", title: "Triangles",
      intro: "A triangle is half of a rectangle with the same base and height. The height must meet the base at a right angle.",
      blocks: [
        ["hotspots", { image: TRI, alt: "Triangle with base 10 cm and a dashed perpendicular height of 6 cm", rows: "30 | 82.5 | Base | The side you measure along the bottom: 10 cm.\n59.4 | 38 | Height | The perpendicular distance from the base to the apex: 6 cm. Not a slanted side.\n67 | 73 | Right angle | Shows the height is perpendicular to the base.\n65 | 21 | Apex | The corner opposite the base." }],
        ["procedure", { rows: "Pick a base | Any side can be the base. Choose the one with a height you know. | lesson-tool-samples/triangle-step1.svg | Triangle with its 10 cm base highlighted\nFind the perpendicular height | Drop a straight line from the opposite corner to the base. | lesson-tool-samples/triangle-step2.svg | Dashed 6 cm height meeting the base at a right angle\nMultiply and halve | ½ × 10 × 6 = 30 cm². | lesson-tool-samples/triangle-step3.svg | Triangle filling half of a 10 by 6 rectangle" }]
      ]
    },
    {
      id: "circles", title: "Circles",
      intro: "Circles use π. Keep π as 3.14 unless the question says otherwise, and always check whether you were given the radius or the diameter.",
      blocks: [
        ["formula-calculator", { instructions: "Move the radius and watch the area change. Doubling the radius makes the area four times bigger.", formula: "pi * r ^ 2", unit: "cm²", precision: "2", variables: "r | Radius | 5 | cm | 1 | 20 | 0.5", steps: "π × {r}² = {result}.", explanation: "Area grows with the square of the radius." }],
        ["callout", { label: "Board exam trap", tone: "Board exam trap", body: "The problem gives a diameter of 10 cm. The radius is 5 cm, so the area is π × 5² ≈ 78.5 cm², not π × 10² ≈ 314 cm²." }]
      ]
    },
    {
      id: "composite", title: "Composite figures",
      intro: "A composite figure is made of simple shapes. Split it, find each area, then add (or subtract a hole).",
      blocks: [
        ["image", { image: COMP, alt: "L-shaped figure split by a dashed line into rectangle A (4 m by 3.5 m) and rectangle B (9 m by 3.5 m)" }],
        ["hd-grid", { rows: "Split the figure | Draw a line so each piece is a rectangle, triangle or circle.\nFind each area | A = 4 × 3.5 = 14 m². B = 9 × 3.5 = 31.5 m².\nAdd them up | 14 + 31.5 = 45.5 m².\nPerimeter: outside only | 4 + 3.5 + 5 + 3.5 + 9 + 7 = 32 m. The dashed line is inside, so it does not count." }],
        ["accordion", { rows: "Why not multiply 9 × 7? | That rectangle would include the empty corner. It is 63 m², which is too big by 17.5 m².\nWhat about a figure with a hole? | Find the big area, then subtract the hole: frame area = outer − inner.\nCan I split it another way? | Yes. Any split works if the pieces cover the figure exactly once." }]
      ]
    },
    {
      id: "compare", title: "Same perimeter, different area",
      intro: "Two figures with the same perimeter can have very different areas. For a fixed perimeter, the closer a rectangle is to a square, the bigger its area.",
      blocks: [
        ["table", { rowLabels: "Yes", columns: "Rectangle 9 × 1 | Rectangle 5 × 5", rows: "Perimeter 20 m | Perimeter 20 m\nArea 9 m² | Area 25 m²\nLong and thin | A square: the most area for 20 m of fence", caption: "20 m of fencing, two gardens" }],
        ["graph", { formula: "x * (10 - x)", xLabel: "Width (m)", yLabel: "Area (m²)", minimum: "0", maximum: "10", rows: "1 | 9\n5 | 25" }]
      ]
    },
    {
      id: "units", title: "Units and conversions",
      intro: "Square units convert by the square of the length factor: 1 m = 100 cm, so 1 m² = 100 × 100 = 10,000 cm².",
      blocks: [
        ["unit-converter", { from: "square metres (m²)", unit: "square feet (ft²)", factor: "10.7639", offset: "0", precision: "2", explanation: "1 m² ≈ 10.76 ft². Floor plans in the Philippines often use both." }],
        ["table", { columns: "From | To | Multiply by", rows: "m | cm | 100\nm² | cm² | 10,000\nkm² | m² | 1,000,000\nhectare | m² | 10,000", caption: "Length vs area conversions" }]
      ]
    },
    {
      id: "mistakes", title: "Common mistakes",
      intro: "These three mistakes cause most wrong answers on area and perimeter items.",
      blocks: [
        ["accordion", { rows: "Mixing up area and perimeter | Read the verb: fence, border and frame mean perimeter; paint, tile and cover mean area.\nUsing a slanted side as the height | The height of a triangle or parallelogram must be perpendicular to the base.\nForgetting to square the units | 3 m × 4 m = 12 m², not 12 m. Convert lengths before you multiply.\nUsing the diameter as the radius | Halve the diameter first, then square." }]
      ]
    },
    {
      id: "practice", title: "Practice",
      intro: "Try these before the quiz. The first one is guided; the second checks that you can tell the two ideas apart.",
      blocks: [
        ["guided-practice", { instructions: "Use the example, then solve the practice question.", worked: "A room is 5 m by 4 m. Tiles cover the floor, so area: 5 × 4 = 20 m².", prompt: "A garden is 12 m by 7 m. How many metres of fence go around it?", answer: "38", explanation: "Fence goes around, so perimeter: 2 × (12 + 7) = 38 m." }],
        ["table", { caption: "Does each task need area or perimeter?", columns: "Task | Needs", rowLabels: "Yes", rows: "Putting a fence around a farm | Perimeter\nPainting a wall | Area\nFraming a photo | Perimeter\nCarpeting a bedroom | Area\nRunning laps around a field | Perimeter\nPlanting grass on a lawn | Area" }]
      ]
    },
    {
      id: "strategy", title: "How to solve any area problem",
      intro: "Follow the same steps every time. They keep you from the traps above.",
      blocks: [
        ["flowchart", { rows: "Read the question\nArea or perimeter?\nSketch and label the figure\nSplit into simple shapes\nApply each formula\nCheck the units", connections: "1 | 2\n2 | 3\n3 | 4\n4 | 5\n5 | 6" }],
        ["video", { video: "videos/rebyu-demo.mp4", notes: "Watch how a reviewer works through a composite figure, then try the practice items again." }]
      ]
    },
    {
      id: "terms", title: "Key terms",
      intro: "Tap a card to flip it.",
      blocks: [
        ["flip", { rows: "Perimeter | Distance around | Add every side. Unit: m, cm.\nArea | Surface inside | Count unit squares. Unit: m², cm².\nHeight | Perpendicular distance | From the base to the opposite corner, at 90°.\nCircumference | Perimeter of a circle | C = 2πr.\nComposite figure | Made of simple shapes | Split, solve, add.\nSquare unit | A 1 × 1 square | 1 m² = 10,000 cm²." }]
      ]
    },
    {
      id: "summary", title: "Summary",
      intro: "Perimeter measures the distance around a figure; area measures the surface inside it. Pick the right one from the question's verb, use the formula for each shape, split composite figures into simple pieces, and always finish with the right unit.",
      blocks: [
        ["numbered", { rows: "Decide: around (perimeter) or inside (area)\nUse the shape's formula, with the perpendicular height\nSplit composite figures, then add or subtract\nWrite the unit: m for perimeter, m² for area" }],
        ["callout", { label: "Remember", tone: "Remember", body: "Same perimeter does not mean same area. A square gives the most area for a given perimeter." }]
      ]
    }
  ];

  window.rebyuDetailedLessons = Object.assign(window.rebyuDetailedLessons || {}, {
    area: {
      title: "Area and perimeter",
      position: "Lesson 3 of 5 · Geometry",
      trail: "Unit 3 · Geometry · Lesson 3 of 5",
      topic: "Area and perimeter",
      quizTitle: "Area and perimeter quiz",
      sections: sections.map(s => ({ ...s, blocks: s.blocks.map(([type, data]) => ({ type, payload: JSON.stringify(data) })) }))
    }
  });
})();

(() => {
  const fields = [['concepts', 'Key Concepts'], ['rules', 'Formulas and Rules'], ['example', 'Worked Example']];
  const ink = '#161616', muted = '#454545';
  const fonts = {
    normal: new URL('./vendor/pdfmake/DejaVuSerif.ttf', document.baseURI).href,
    bold: new URL('./vendor/pdfmake/DejaVuSerif-Bold.ttf', document.baseURI).href
  };

  function filename(title) {
    const name = title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim()
      .replace(/\.pdf$/i, '').replace(/[. ]+$/, '');
    return (name || 'Rebyu Reference Sheet') + '.pdf';
  }

  // Keep very long tokens, such as URLs in pasted notes, inside the page.
  const wrap = (text, limit = 30) => text.replace(new RegExp('\\S{' + limit + '}(?=\\S)', 'gu'), '$&\u200b');
  const heading = workspace => workspace.replace(/(^|\s)\p{Ll}/gu, letter => letter.toUpperCase());

  function definition(sheet, workspace) {
    const sources = Array.isArray(sheet.sources) ? sheet.sources : [];
    const { title } = sheet;
    const subject = heading(workspace);
    const content = [{ text: wrap(title, 17), fontSize: 20, bold: true, alignment: 'center', lineHeight: 1.15, marginBottom: 8 }];
    const sections = fields.filter(([field]) => sheet[field]?.trim());
    for (const [i, [field, label]] of sections.entries()) {
      const lines = sheet[field].trim().split(/\r?\n/);
      const examples = field === 'example' && lines.filter(line => /^Example:\s/i.test(line)).length > 1;
      content.push({
        text: ['I.', 'II.', 'III.'][i] + '   ' + (examples ? 'Worked Examples' : label),
        fontSize: 14, bold: true, margin: [0, 19, 0, 11], headlineLevel: 1
      });
      for (const line of lines) {
        const index = sources.findIndex(source => line.endsWith(' [' + source + ']'));
        const text = index < 0 ? line : line.slice(0, -sources[index].length - 3);
        const value = field === 'example' && index >= 0 ? text.replace(/^Example:\s+/i, '') : text;
        const term = field !== 'example' && index >= 0 && value.match(/^(\p{L}[^:]{1,47}):\s+(.+)$/u);
        const formula = field === 'rules' && value.includes('=') && value.length < 100;
        if (formula && term) content.push({ text: wrap(term[1]), bold: true, marginBottom: 8, headlineLevel: 2 });
        const parts = term && !formula ? [{ text: wrap(term[1]) + '. ', bold: true }, { text: wrap(term[2]) }]
          : [{ text: wrap(term ? term[2] : value) }];
        if (index >= 0) parts.push({ text: '\u00a0[' + (index + 1) + ']', fontSize: 9, color: muted });
        content.push({
          text: parts, margin: [0, 0, 0, 9], lineHeight: 1.36,
          alignment: formula ? 'center' : 'left'
        });
      }
    }
    if (sources.length) {
      content.push({ text: 'References', fontSize: 12, bold: true, headlineLevel: 1, margin: [0, 25, 0, 3] });
      sources.forEach((source, i) => content.push({ text: '[' + (i + 1) + ']   ' + wrap(source), color: muted, fontSize: 10, margin: [0, 5, 0, 0] }));
    }
    return {
      info: { title, author: 'Rebyu', subject: workspace },
      pageSize: 'A4', pageMargins: [60, 92, 60, 70],
      defaultStyle: { font: 'DejaVu', fontSize: 12, color: ink },
      header: {
        margin: [60, 39, 60, 0], stack: [
          { columns: [
            { text: 'REBYU', width: 80, bold: true, characterSpacing: 1.4 },
            { text: [...subject].length > 40 ? [...subject].slice(0, 39).join('') + '…' : subject, alignment: 'right' }
          ], color: muted, fontSize: 9, marginBottom: 9 },
          { canvas: [{ type: 'line', x1: 0, x2: 475, y1: 0, y2: 0, lineWidth: 0.6, lineColor: muted }] }
        ]
      },
      footer: (page, pages) => ({ text: 'Page ' + page + ' of ' + pages, alignment: 'center', color: muted, marginTop: 20, fontSize: 9 }),
      pageBreakBefore: (node, context) => !!node.headlineLevel &&
        !context.getFollowingNodesOnPage().some(other => other.text && !other.headlineLevel),
      content
    };
  }

  function build(sheet, workspace) {
    const pdf = window.pdfMake;
    pdf.setFonts({ DejaVu: fonts });
    pdf.setUrlAccessPolicy(url => url === fonts.normal || url === fonts.bold);
    pdf.setUrlResourceCaching(true);
    return pdf.createPdf(definition(sheet, workspace));
  }

  async function create(sheet, workspace) {
    const blob = await build(sheet, workspace).getBlob();
    return { blob, filename: filename(sheet.title) };
  }

  const print = (sheet, workspace) => build(sheet, workspace).print();
  window.rebyuCheatPdf = { create, fields, print, heading };
})();

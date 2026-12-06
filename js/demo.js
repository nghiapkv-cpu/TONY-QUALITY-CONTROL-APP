/* Tony QC — demo data (generic names) so the dashboard has something to show */
(function (root) {
  'use strict';
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }

  async function load() {
    var S = root.Store, T = root.TEMPLATES;
    var fA = await S.put('factories', { name: 'Demo Factory A', address: 'Bình Dương', contact: 'Mr. An', phone: '' });
    var fB = await S.put('factories', { name: 'Demo Factory B', address: 'Đồng Nai', contact: 'Ms. Lan', phone: '' });
    var fC = await S.put('factories', { name: 'Demo Factory C', address: 'TP. HCM', contact: 'Mr. Wang', phone: '' });

    var p1 = await S.put('products', { name: 'Demo 3-Seat Sofa 84"', itemNo: 'SF-084', category: 'upholstery', factoryId: fA.id, customer: 'Demo Retailer',
      material: 'Performance fabric, kiln-dried hardwood frame',
      dims: [{ name: 'Overall width', spec: 2134, tol: 13, unit: 'mm' }, { name: 'Overall depth', spec: 965, tol: 10, unit: 'mm' },
             { name: 'Overall height', spec: 864, tol: 10, unit: 'mm' }, { name: 'Seat height', spec: 470, tol: 6, unit: 'mm' }] });
    var p2 = await S.put('products', { name: 'Demo 6-Drawer Dresser', itemNo: 'DR-606', category: 'casegoods', factoryId: fB.id, customer: 'Demo Retailer',
      material: 'Oak veneer, solid oak', dims: [{ name: 'Width', spec: 1524, tol: 6, unit: 'mm' }, { name: 'Depth', spec: 457, tol: 5, unit: 'mm' }, { name: 'Height', spec: 864, tol: 6, unit: 'mm' }] });
    var p3 = await S.put('products', { name: 'Demo Teak Dining Chair', itemNo: 'OD-210', category: 'outdoor', factoryId: fC.id, customer: 'Demo Outdoor Co.',
      material: 'Teak, stainless hardware', dims: [{ name: 'Seat height', spec: 457, tol: 5, unit: 'mm' }, { name: 'Width', spec: 560, tol: 5, unit: 'mm' }] });
    var p4 = await S.put('products', { name: 'Demo Power Recliner', itemNo: 'RC-330', category: 'upholstery', factoryId: fA.id, customer: 'Demo Retailer',
      material: 'PU leather, steel mechanism', dims: [{ name: 'Width', spec: 940, tol: 10, unit: 'mm' }] });

    var lib = S.all('defects');
    function L(en) { return lib.find(function (d) { return d.text.en === en; }); }
    function D(en, qty, loc) { var r = L(en); return { id: S.uid('df'), libId: r.id, text: r.text, cls: r.cls, qty: qty, location: loc || '', photos: [] }; }

    var specs = [
      { p: p1, f: fA, type: 'PSI', d: 1, lot: 300, status: 'completed', defects: [D('Loose thread / untrimmed', 4, 'Back panel'), D('Crooked seam / skipped stitch', 2, 'Arm front')] },
      { p: p2, f: fB, type: 'PSI', d: 3, lot: 600, status: 'completed', defects: [D('Color shading vs approved sample', 4, 'Drawer fronts'), D('Drawer / door sticks or misaligned', 3, 'Top drawer'), D('Dust nibs / orange peel in finish', 6, 'Top')] },
      { p: p3, f: fC, type: 'DUPRO', d: 5, lot: 1200, status: 'completed', defects: [D('Crack / split in solid wood', 2, 'Back leg'), D('Light scratch (not visible at 1 m)', 5)] },
      { p: p4, f: fA, type: 'PSI', d: 8, lot: 150, status: 'completed', defects: [D('Mechanism does not operate smoothly', 1, 'Footrest'), D('Wrinkle / pucker on cushion', 2)] },
      { p: p1, f: fA, type: 'IQC', d: 10, lot: 500, status: 'completed', defects: [D('Fabric hole / pull / snag', 1, 'Roll #3')] },
      { p: p2, f: fB, type: 'DUPRO', d: 12, lot: 600, status: 'completed', defects: [D('Open joint / gap', 2), D('Sand-through on veneer edge', 3), D('Glue residue / dirty mark', 4)] },
      { p: p3, f: fC, type: 'PSI', d: 14, lot: 800, status: 'completed', defects: [D('Protruding staple / nail / screw', 1, 'Seat underside')] },
      { p: p1, f: fA, type: 'PSI', d: 0, lot: 320, status: 'in_progress', defects: [D('Pattern not aligned', 1, 'Seat cushion')] },
      { p: p2, f: fB, type: 'PSI', d: -2, lot: 600, status: 'planned', defects: [] },
      { p: p4, f: fA, type: 'DUPRO', d: -4, lot: 200, status: 'planned', defects: [] }
    ];

    for (var k = 0; k < specs.length; k++) {
      var s = specs[k];
      var insp = {
        no: 'DEMO-' + String(k + 1).padStart(3, '0'), type: s.type, date: daysAgo(s.d), status: s.status,
        factoryId: s.f.id, productId: s.p.id, productName: s.p.name, itemNo: s.p.itemNo, customer: s.p.customer,
        po: 'PO-' + (4500 + k * 7), category: s.p.category, inspector: 'Tony', orderQty: s.lot, lotSize: s.lot, level: 'II',
        aql: { critical: 0, major: 2.5, minor: 4.0 },
        checklist: s.status === 'planned' ? [] : T.checklistFor(s.p.category), measurements: [], defects: s.defects
      };
      if (s.status !== 'planned') {
        insp.checklist.forEach(function (c, idx) { c.result = s.status === 'completed' || idx < 8 ? 'ok' : ''; });
        insp.measurements = (s.p.dims || []).map(function (dm, j) {
          var base = Number(dm.spec);
          return { id: S.uid('m'), name: dm.name, spec: dm.spec, tol: dm.tol, unit: dm.unit,
            values: [base - 2, base + 1, base + (j === 0 && k === 1 ? Number(dm.tol) + 3 : 3)].join(' ') };
        });
      }
      if (s.status === 'completed') {
        var ev = root.TonyQC.evaluate(insp);
        insp.result = ev.suggested;
        insp.completedAt = new Date().toISOString();
      }
      await S.put('inspections', insp);
    }
  }
  root.DEMO = { load: load };
})(this);

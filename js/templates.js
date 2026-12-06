/* Tony QC — checklist templates and seed defect library (EN / VI / ZH) */
(function (root) {
  'use strict';
  function T(en, vi, zh) { return { en: en, vi: vi, zh: zh }; }

  var SECTIONS = {
    pack:  T('Packaging & marking', 'Đóng gói & ký hiệu', '包装与标识'),
    look:  T('Appearance & finish', 'Ngoại quan & hoàn thiện', '外观与表面'),
    build: T('Construction', 'Kết cấu', '结构'),
    func:  T('Function & safety', 'Chức năng & an toàn', '功能与安全'),
    test:  T('On-site tests', 'Thử nghiệm tại chỗ', '现场测试')
  };

  var COMMON = [
    ['pack', T('Carton shipping marks, item no., PO, qty match PO', 'Ký hiệu thùng, mã hàng, PO, số lượng đúng PO', '外箱唛头、货号、订单号、数量与订单一致')],
    ['pack', T('Carton strength / ply, no damage, correct size', 'Thùng đúng loại lớp sóng, không hư hỏng, đúng kích thước', '纸箱层数/强度符合，无破损，尺寸正确')],
    ['pack', T('Inner protection: foam, corners, poly bag with warning', 'Bảo vệ bên trong: mút, góc, túi PE có cảnh báo', '内包装保护：泡棉、护角、带警示语的胶袋')],
    ['pack', T('Labels: law label, country of origin, warning labels', 'Nhãn: law label, xuất xứ, nhãn cảnh báo', '标签：法律标签、原产地、警示标签')],
    ['pack', T('Barcode / UPC scans correctly', 'Mã vạch / UPC quét đúng', '条码 / UPC 扫描正确')],
    ['look', T('Color matches approved sample / golden sample', 'Màu đúng mẫu duyệt / golden sample', '颜色与确认样一致')],
    ['look', T('No scratches, dents, chips, cracks', 'Không trầy, móp, mẻ, nứt', '无划伤、凹痕、崩缺、开裂')],
    ['look', T('Clean: no dirt, glue marks, oil, pen marks', 'Sạch: không bẩn, vết keo, dầu, vết bút', '清洁：无污渍、胶印、油污、笔迹')],
    ['func', T('No sharp edges, protruding staples or screws', 'Không cạnh sắc, ghim hoặc vít nhô ra', '无锐边、外露钉或螺丝')],
    ['func', T('Hardware pack complete and correct (count vs list)', 'Túi phụ kiện đủ và đúng (đếm theo danh sách)', '五金包齐全正确（按清单清点）')],
    ['func', T('Assembly instruction included, assembles without problem', 'Có hướng dẫn lắp ráp, lắp được không vướng', '附安装说明，可顺利组装')],
    ['test', T('Carton drop test (ISTA 1A/2A style) — no damage', 'Thử rơi thùng (kiểu ISTA 1A/2A) — không hư hỏng', '纸箱跌落测试（ISTA 1A/2A）— 无损坏')]
  ];

  var BY_CAT = {
    upholstery: [
      ['look', T('Fabric/PU: no pulls, holes, shading, wrong grain direction', 'Vải/PU: không sút sợi, lủng, lệch màu, sai chiều vải', '面料/PU：无抽丝、破洞、色差、纹路方向错误')],
      ['look', T('Seams straight, stitch length even, no skipped stitches', 'Đường may thẳng, mũi đều, không bỏ mũi', '缝线顺直、针距均匀、无跳针')],
      ['look', T('Pattern / stripes aligned across cushions', 'Hoa văn / sọc khớp giữa các nệm', '花纹/条纹在坐垫间对齐')],
      ['look', T('Cushions full, no wrinkles, puckers or lumps', 'Nệm đầy, không nhăn, dúm, vón cục', '坐垫饱满，无褶皱、起皱、结块')],
      ['build', T('Frame solid, no wobble, no creaking', 'Khung chắc, không lắc, không kêu cót két', '框架牢固，无晃动、无异响')],
      ['build', T('Suspension (sinuous springs / webbing) correct and fixed', 'Hệ đàn hồi (lò xo zigzag / đai thun) đúng và cố định', '弹性系统（蛇形弹簧/松紧带）正确且固定')],
      ['build', T('Foam density / spec as tech pack (check label)', 'Mút đúng tỷ trọng / quy cách tech pack (xem nhãn)', '海绵密度/规格符合技术资料（查标签）')],
      ['build', T('Legs tight, all same height, glides fitted', 'Chân chắc, cao đều, có đế chống trượt', '脚牢固、高度一致、装有脚垫')],
      ['func', T('Zippers smooth; cushions fit covers', 'Khóa kéo trơn; nệm vừa áo', '拉链顺滑；坐垫与套匹配')],
      ['func', T('Recliner / sleeper mechanism operates smoothly (if any)', 'Cơ cấu ngả / giường hoạt động êm (nếu có)', '躺椅/沙发床机构运行顺畅（如有）')],
      ['test', T('Seat function test — sit 10× each seat, no noise/sag', 'Thử ngồi — ngồi 10 lần mỗi chỗ, không kêu/lún', '坐感测试—每座位坐10次，无异响/塌陷')],
      ['test', T('Fabric rub / crocking spot check', 'Kiểm tra cọ màu vải', '面料摩擦掉色抽查')]
    ],
    casegoods: [
      ['look', T('Finish even: no runs, orange peel, dust nibs, blush', 'Sơn đều: không chảy, da cam, hạt bụi, mờ trắng', '涂装均匀：无流挂、橘皮、颗粒、发白')],
      ['look', T('Veneer: no splits, bubbles, sand-through, glue bleed', 'Veneer: không nứt, phồng, chà lủng, rỉ keo', '木皮：无开裂、起泡、砂穿、渗胶')],
      ['look', T('Wood grain / color consistent between parts', 'Vân gỗ / màu đồng đều giữa các chi tiết', '各部件木纹/颜色一致')],
      ['build', T('Joints tight (mortise, dowel, dovetail), no gaps', 'Mộng chắc (âm dương, chốt, đuôi én), không hở', '榫接牢固（榫卯、木销、燕尾），无缝隙')],
      ['build', T('Drawers square, runners fixed, back panel secured', 'Hộc kéo vuông, ray cố định, hậu tủ chắc', '抽屉方正、滑轨固定、背板牢固')],
      ['build', T('Moisture content within spec (8–12%)', 'Độ ẩm gỗ trong tiêu chuẩn (8–12%)', '木材含水率符合（8–12%）')],
      ['func', T('Drawers & doors open/close smoothly, aligned gaps', 'Hộc & cửa đóng mở êm, khe đều', '抽屉与门开关顺畅，缝隙均匀')],
      ['func', T('Anti-tip kit included (chests/dressers)', 'Có bộ chống lật (tủ ngăn kéo)', '附防倾倒配件（斗柜）')],
      ['test', T('Stability / tip-over check (ASTM F2057 for chests)', 'Kiểm tra độ ổn định / chống lật (ASTM F2057)', '稳定性/防倾倒检查（ASTM F2057）')],
      ['test', T('Finish adhesion (cross-hatch) & cold-check spot test', 'Thử bám dính sơn (cắt ô) & nứt lạnh', '漆膜附着力（划格）与冷热裂抽测')],
      ['test', T('Level test on flat floor — no rocking', 'Kiểm cân bằng trên sàn phẳng — không cập kênh', '平地水平测试—无晃动')]
    ],
    outdoor: [
      ['look', T('Teak/acacia oil finish even, no grey spots', 'Dầu gỗ teak/keo đều, không đốm xám', '柚木/相思木油漆均匀，无灰斑')],
      ['look', T('PE wicker weave tight, ends hidden, no breaks', 'Đan nhựa PE chặt, giấu đầu, không đứt', 'PE藤编织紧密、收头隐藏、无断裂')],
      ['look', T('Powder coat even, no bare spots, rust or bubbles', 'Sơn tĩnh điện đều, không lộ kim loại, rỉ, phồng', '喷粉均匀，无露底、生锈、起泡')],
      ['build', T('Welds full and ground smooth', 'Mối hàn đầy và mài phẳng', '焊缝饱满且打磨平整')],
      ['build', T('Stainless / galvanized hardware used as spec', 'Phụ kiện inox / mạ kẽm đúng quy cách', '按规格使用不锈钢/镀锌五金')],
      ['build', T('Drain holes present in tubes; cushions quick-dry foam', 'Có lỗ thoát nước trong ống; nệm mút khô nhanh', '管材有排水孔；坐垫为速干棉')],
      ['func', T('Folding / reclining parts lock securely', 'Cơ cấu gấp / ngả khóa chắc chắn', '折叠/调节部件锁定可靠')],
      ['test', T('Load / sit test, no deformation', 'Thử tải / thử ngồi, không biến dạng', '承重/坐感测试，无变形')]
    ],
    metal: [
      ['look', T('Plating / powder coat even, no rust or peeling', 'Xi mạ / sơn tĩnh điện đều, không rỉ, bong', '电镀/喷粉均匀，无锈蚀、脱落')],
      ['look', T('Glass / stone top: no chips, scratches; edges polished', 'Mặt kính / đá: không mẻ, trầy; cạnh mài bóng', '玻璃/石材台面：无崩边、划伤，边缘抛光')],
      ['build', T('Welds full, no cracks, spatter removed', 'Mối hàn đầy, không nứt, sạch xỉ', '焊缝饱满、无裂纹、焊渣清除')],
      ['build', T('Tube ends capped; no burrs', 'Đầu ống có nắp bịt; không ba via', '管口有堵头；无毛刺')],
      ['test', T('Tempered glass mark / certificate present', 'Có dấu / chứng nhận kính cường lực', '钢化玻璃标识/证书齐全')],
      ['test', T('Load / stability test, no wobble', 'Thử tải / ổn định, không lắc', '承重/稳定性测试，无晃动')]
    ],
    general: []
  };

  function checklistFor(category) {
    var list = COMMON.concat(BY_CAT[category] || []);
    var order = ['pack', 'look', 'build', 'func', 'test'];
    list = list.slice().sort(function (a, b) { return order.indexOf(a[0]) - order.indexOf(b[0]); });
    return list.map(function (r, i) {
      return { id: 'c' + i, section: r[0], text: r[1], result: '', note: '' };
    });
  }

  var DEFECTS = [
    ['Packaging', 'major', T('Wrong / missing shipping mark', 'Sai / thiếu ký hiệu thùng', '唛头错误/缺失')],
    ['Packaging', 'major', T('Carton damaged / crushed', 'Thùng bị hư / móp', '纸箱破损/压扁')],
    ['Packaging', 'major', T('Missing warning or law label', 'Thiếu nhãn cảnh báo hoặc law label', '缺少警示或法律标签')],
    ['Packaging', 'major', T('Insufficient inner protection', 'Bảo vệ bên trong không đủ', '内包装保护不足')],
    ['Finish', 'minor', T('Light scratch (not visible at 1 m)', 'Trầy nhẹ (không thấy ở 1 m)', '轻微划伤（1米外不可见）')],
    ['Finish', 'major', T('Deep scratch / dent on visible surface', 'Trầy sâu / móp trên bề mặt thấy được', '可见面深划伤/凹痕')],
    ['Finish', 'major', T('Color shading vs approved sample', 'Lệch màu so với mẫu duyệt', '与确认样有色差')],
    ['Finish', 'minor', T('Dust nibs / orange peel in finish', 'Hạt bụi / da cam trên sơn', '漆面颗粒/橘皮')],
    ['Finish', 'major', T('Paint run / sag', 'Sơn chảy', '流挂')],
    ['Finish', 'major', T('Sand-through on veneer edge', 'Chà lủng veneer ở cạnh', '木皮边缘砂穿')],
    ['Finish', 'minor', T('Glue residue / dirty mark', 'Dính keo / vết bẩn', '残胶/污渍')],
    ['Wood', 'major', T('Crack / split in solid wood', 'Nứt / tách gỗ tự nhiên', '实木开裂')],
    ['Wood', 'major', T('Open joint / gap', 'Hở mộng / hở khe', '接缝开裂/缝隙')],
    ['Wood', 'major', T('Veneer bubble / delamination', 'Phồng / bong veneer', '木皮起泡/脱胶')],
    ['Wood', 'major', T('Moisture content out of spec', 'Độ ẩm gỗ vượt tiêu chuẩn', '含水率超标')],
    ['Upholstery', 'minor', T('Loose thread / untrimmed', 'Chỉ thừa chưa cắt', '线头未剪')],
    ['Upholstery', 'major', T('Crooked seam / skipped stitch', 'Đường may lệch / bỏ mũi', '缝线歪斜/跳针')],
    ['Upholstery', 'major', T('Fabric hole / pull / snag', 'Vải lủng / sút sợi / móc', '面料破洞/抽丝/勾丝')],
    ['Upholstery', 'minor', T('Wrinkle / pucker on cushion', 'Nhăn / dúm trên nệm', '坐垫褶皱/起皱')],
    ['Upholstery', 'major', T('Pattern not aligned', 'Hoa văn không khớp', '花纹未对齐')],
    ['Upholstery', 'major', T('Frame noise / wobble', 'Khung kêu / lắc', '框架异响/晃动')],
    ['Function', 'major', T('Drawer / door sticks or misaligned', 'Hộc / cửa kẹt hoặc lệch', '抽屉/门卡滞或错位')],
    ['Function', 'major', T('Product rocks / uneven legs', 'Sản phẩm cập kênh / chân không đều', '产品晃动/脚不平')],
    ['Function', 'major', T('Missing hardware / parts', 'Thiếu phụ kiện / chi tiết', '缺少五金/配件')],
    ['Function', 'major', T('Mechanism does not operate smoothly', 'Cơ cấu hoạt động không êm', '机构运行不顺')],
    ['Safety', 'critical', T('Sharp edge / point', 'Cạnh sắc / mũi nhọn', '锐边/尖点')],
    ['Safety', 'critical', T('Protruding staple / nail / screw', 'Ghim / đinh / vít nhô ra', '钉/螺丝外露')],
    ['Safety', 'critical', T('Unstable — tips over', 'Không ổn định — bị lật', '不稳定—会倾倒')],
    ['Safety', 'critical', T('Mold / insect / live pest', 'Nấm mốc / côn trùng', '霉变/虫害')],
    ['Metal', 'major', T('Rust / corrosion', 'Rỉ sét / ăn mòn', '生锈/腐蚀')],
    ['Metal', 'major', T('Weld crack / incomplete weld', 'Nứt mối hàn / hàn không đầy', '焊缝裂纹/焊接不全')],
    ['Dimension', 'major', T('Dimension out of tolerance', 'Kích thước vượt dung sai', '尺寸超差')]
  ];

  function seedDefects() {
    return DEFECTS.map(function (d, i) {
      return { id: 'd' + (i + 1), group: d[0], cls: d[1], text: d[2] };
    });
  }

  root.TEMPLATES = { SECTIONS: SECTIONS, checklistFor: checklistFor, seedDefects: seedDefects, T: T };
})(this);

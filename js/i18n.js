/* Tony QC — UI strings: English / Tiếng Việt / 中文 */
(function (root) {
  'use strict';
  var S = {
    appName:        ['Tony QC', 'Tony QC', 'Tony QC'],
    tagline:        ['Furniture quality control', 'Kiểm soát chất lượng nội thất', '家具质量控制'],
    dashboard:      ['Dashboard', 'Tổng quan', '仪表板'],
    inspections:    ['Inspections', 'Kiểm hàng', '检验'],
    factories:      ['Factories', 'Nhà máy', '工厂'],
    products:       ['Products', 'Sản phẩm', '产品'],
    defectLibrary:  ['Defect library', 'Thư viện lỗi', '缺陷库'],
    aqlCalc:        ['AQL calculator', 'Tính AQL', 'AQL 计算器'],
    settings:       ['Settings', 'Cài đặt', '设置'],
    more:           ['More', 'Thêm', '更多'],
    newInspection:  ['New inspection', 'Tạo kiểm hàng', '新建检验'],
    save:           ['Save', 'Lưu', '保存'],
    cancel:         ['Cancel', 'Hủy', '取消'],
    delete:         ['Delete', 'Xóa', '删除'],
    edit:           ['Edit', 'Sửa', '编辑'],
    add:            ['Add', 'Thêm', '添加'],
    back:           ['Back', 'Quay lại', '返回'],
    search:         ['Search…', 'Tìm kiếm…', '搜索…'],
    all:            ['All', 'Tất cả', '全部'],
    none:           ['None yet', 'Chưa có dữ liệu', '暂无数据'],
    confirmDelete:  ['Delete this item?', 'Xóa mục này?', '删除此项？'],
    saved:          ['Saved', 'Đã lưu', '已保存'],

    // KPIs
    total:          ['Total inspections', 'Tổng số lần kiểm', '检验总数'],
    passRate:       ['Pass rate', 'Tỷ lệ đạt', '合格率'],
    openInsp:       ['Open', 'Đang mở', '进行中'],
    thisWeek:       ['This week', 'Tuần này', '本周'],
    defectRate:     ['Defect rate', 'Tỷ lệ lỗi', '缺陷率'],
    topDefects:     ['Top defects', 'Lỗi thường gặp', '主要缺陷'],
    byFactory:      ['Pass rate by factory', 'Tỷ lệ đạt theo nhà máy', '各工厂合格率'],
    recent:         ['Recent inspections', 'Kiểm hàng gần đây', '最近检验'],
    upcoming:       ['Upcoming', 'Sắp tới', '即将进行'],
    byType:         ['By inspection type', 'Theo loại kiểm', '按检验类型'],

    // Inspection fields
    type:           ['Inspection type', 'Loại kiểm', '检验类型'],
    IQC:            ['IQC – Incoming', 'IQC – Nguyên liệu đầu vào', 'IQC – 来料检验'],
    DUPRO:          ['DUPRO – During production', 'DUPRO – Trong sản xuất', 'DUPRO – 中期检验'],
    PSI:            ['PSI – Pre-shipment', 'PSI – Trước xuất hàng', 'PSI – 出货前检验'],
    REINSP:         ['Re-inspection', 'Tái kiểm', '复检'],
    po:             ['PO number', 'Số PO', '订单号'],
    factory:        ['Factory', 'Nhà máy', '工厂'],
    product:        ['Product', 'Sản phẩm', '产品'],
    itemNo:         ['Item no.', 'Mã hàng', '货号'],
    customer:       ['Customer', 'Khách hàng', '客户'],
    date:           ['Date', 'Ngày', '日期'],
    inspector:      ['Inspector', 'Người kiểm', '检验员'],
    orderQty:       ['Order qty', 'SL đơn hàng', '订单数量'],
    lotSize:        ['Lot size (pcs presented)', 'Cỡ lô (SL trình kiểm)', '批量（送检数量）'],
    level:          ['Inspection level', 'Mức kiểm tra', '检验水平'],
    aqlCritical:    ['AQL critical', 'AQL nghiêm trọng', 'AQL 致命'],
    aqlMajor:       ['AQL major', 'AQL nặng', 'AQL 主要'],
    aqlMinor:       ['AQL minor', 'AQL nhẹ', 'AQL 次要'],
    notAllowed:     ['0 (not allowed)', '0 (không cho phép)', '0（不允许）'],
    category:       ['Category', 'Nhóm hàng', '类别'],
    status:         ['Status', 'Trạng thái', '状态'],
    result:         ['Result', 'Kết quả', '结果'],
    planned:        ['Planned', 'Đã lên lịch', '已计划'],
    in_progress:    ['In progress', 'Đang kiểm', '检验中'],
    completed:      ['Completed', 'Hoàn tất', '已完成'],
    pass:           ['PASS', 'ĐẠT', '合格'],
    fail:           ['FAIL', 'KHÔNG ĐẠT', '不合格'],
    hold:           ['HOLD', 'CHỜ XỬ LÝ', '待定'],
    pending:        ['Pending', 'Chưa có', '待定'],
    notes:          ['Notes', 'Ghi chú', '备注'],

    // Tabs
    tabInfo:        ['Info', 'Thông tin', '信息'],
    tabChecklist:   ['Checklist', 'Danh mục kiểm', '检查表'],
    tabMeasure:     ['Measurements', 'Đo kích thước', '尺寸测量'],
    tabDefects:     ['Defects', 'Lỗi', '缺陷'],
    tabSummary:     ['Summary', 'Tổng kết', '总结'],

    // Checklist
    ok:             ['OK', 'Đạt', '合格'],
    ng:             ['NG', 'Lỗi', '不良'],
    na:             ['N/A', 'K/A', '不适用'],
    addItem:        ['Add check item', 'Thêm mục kiểm', '添加检查项'],
    progress:       ['Progress', 'Tiến độ', '进度'],

    // Measurements
    mName:          ['Dimension', 'Kích thước', '尺寸'],
    mSpec:          ['Spec', 'Tiêu chuẩn', '规格'],
    mTol:           ['Tol ±', 'Dung sai ±', '公差 ±'],
    mUnit:          ['Unit', 'Đơn vị', '单位'],
    mActual:        ['Actual (samples)', 'Thực đo (mẫu)', '实测（样品）'],
    addMeasure:     ['Add dimension', 'Thêm kích thước', '添加尺寸'],
    loadFromProduct:['Load from product', 'Lấy từ sản phẩm', '从产品载入'],
    outOfTol:       ['out of tolerance', 'vượt dung sai', '超出公差'],

    // Defects
    addDefect:      ['Log defect', 'Ghi lỗi', '记录缺陷'],
    defect:         ['Defect', 'Lỗi', '缺陷'],
    description:    ['Description', 'Mô tả', '描述'],
    cls:            ['Class', 'Phân loại', '等级'],
    critical:       ['Critical', 'Nghiêm trọng', '致命'],
    major:          ['Major', 'Nặng', '主要'],
    minor:          ['Minor', 'Nhẹ', '次要'],
    qty:            ['Qty', 'SL', '数量'],
    location:       ['Location on product', 'Vị trí trên SP', '产品部位'],
    photos:         ['Photos', 'Hình ảnh', '照片'],
    takePhoto:      ['Add photo', 'Thêm ảnh', '添加照片'],
    pickFromLib:    ['Pick from library', 'Chọn từ thư viện', '从缺陷库选择'],
    customDefect:   ['Or type a description', 'Hoặc nhập mô tả', '或输入描述'],

    // Summary
    samplePlan:     ['Sampling plan (ISO 2859-1)', 'Kế hoạch lấy mẫu (ISO 2859-1)', '抽样方案（ISO 2859-1）'],
    codeLetter:     ['Code letter', 'Mã chữ', '样本量字码'],
    sampleSize:     ['Sample size', 'Cỡ mẫu', '样本量'],
    found:          ['Found', 'Phát hiện', '发现'],
    acRe:           ['Ac / Re', 'Ac / Re', 'Ac / Re'],
    aqlResult:      ['AQL result', 'Kết quả AQL', 'AQL 结果'],
    suggested:      ['Suggested result', 'Kết quả đề xuất', '建议结果'],
    finalResult:    ['Final result', 'Kết quả cuối', '最终结果'],
    checklistNG:    ['Checklist NG items', 'Mục kiểm lỗi', '检查表不良项'],
    measureFail:    ['Dimensions out of tolerance', 'Kích thước vượt dung sai', '超差尺寸'],
    comment:        ['Inspector comment', 'Nhận xét của QC', '检验员意见'],
    complete:       ['Complete inspection', 'Hoàn tất kiểm hàng', '完成检验'],
    reopen:         ['Reopen', 'Mở lại', '重新打开'],
    start:          ['Start inspection', 'Bắt đầu kiểm', '开始检验'],
    viewReport:     ['Report / PDF', 'Báo cáo / PDF', '报告 / PDF'],
    print:          ['Print / Save PDF', 'In / Lưu PDF', '打印 / 保存 PDF'],
    fullInsp:       ['100% inspection (sample ≥ lot)', 'Kiểm 100% (mẫu ≥ lô)', '全检（样本 ≥ 批量）'],
    signQC:         ['QC Inspector', 'Nhân viên QC', '质检员'],
    signFactory:    ['Factory representative', 'Đại diện nhà máy', '工厂代表'],
    signManager:    ['QC Manager', 'Trưởng phòng QC', '质检经理'],
    reportTitle:    ['Inspection Report', 'Báo cáo kiểm hàng', '检验报告'],

    // Masters
    name:           ['Name', 'Tên', '名称'],
    address:        ['Address', 'Địa chỉ', '地址'],
    contact:        ['Contact', 'Liên hệ', '联系人'],
    phone:          ['Phone', 'Điện thoại', '电话'],
    addFactory:     ['Add factory', 'Thêm nhà máy', '添加工厂'],
    addProduct:     ['Add product', 'Thêm sản phẩm', '添加产品'],
    dimensions:     ['Standard dimensions', 'Kích thước chuẩn', '标准尺寸'],
    dimHint:        ['One per line: name, spec, tolerance, unit — e.g. Overall width, 2134, 6, mm',
                     'Mỗi dòng: tên, tiêu chuẩn, dung sai, đơn vị — vd: Rộng tổng, 2134, 6, mm',
                     '每行一个：名称, 规格, 公差, 单位 — 例：总宽, 2134, 6, mm'],
    material:       ['Material / finish', 'Vật liệu / hoàn thiện', '材料 / 表面处理'],
    addLibDefect:   ['Add defect to library', 'Thêm lỗi vào thư viện', '添加缺陷到库'],
    group:          ['Group', 'Nhóm', '分组'],
    usedTimes:      ['logged', 'lần ghi', '次记录'],

    upholstery:     ['Upholstery / sofa', 'Bọc nệm / sofa', '软体 / 沙发'],
    casegoods:      ['Casegoods / wood', 'Đồ gỗ / tủ kệ', '板木家具'],
    outdoor:        ['Outdoor', 'Ngoài trời', '户外家具'],
    metal:          ['Metal / mixed', 'Kim loại / hỗn hợp', '金属 / 混合材质'],
    general:        ['General', 'Chung', '通用'],

    // AQL calculator
    calcHint:       ['Enter lot size and AQLs to get sample size and accept/reject numbers.',
                     'Nhập cỡ lô và AQL để có cỡ mẫu và số chấp nhận/loại bỏ.',
                     '输入批量和 AQL，得出样本量和接收/拒收数。'],
    accept:         ['Accept ≤', 'Chấp nhận ≤', '接收 ≤'],
    reject:         ['Reject ≥', 'Loại ≥', '拒收 ≥'],

    // Settings
    language:       ['Language', 'Ngôn ngữ', '语言'],
    inspectorName:  ['Default inspector name', 'Tên QC mặc định', '默认检验员'],
    company:        ['Company name on reports', 'Tên công ty trên báo cáo', '报告公司名称'],
    defaults:       ['Default AQL', 'AQL mặc định', '默认 AQL'],
    backup:         ['Backup & restore', 'Sao lưu & khôi phục', '备份与恢复'],
    exportData:     ['Export data (JSON)', 'Xuất dữ liệu (JSON)', '导出数据 (JSON)'],
    importData:     ['Import data', 'Nhập dữ liệu', '导入数据'],
    loadDemo:       ['Load demo data', 'Nạp dữ liệu mẫu', '载入示例数据'],
    resetAll:       ['Erase all data', 'Xóa toàn bộ dữ liệu', '清除全部数据'],
    confirmReset:   ['Erase ALL inspections, factories and products on this device?',
                     'Xóa TOÀN BỘ dữ liệu kiểm hàng, nhà máy và sản phẩm trên thiết bị này?',
                     '清除本设备上的全部检验、工厂和产品数据？'],
    storageNote:    ['Data is stored on this device (offline). Export regularly to back up or move to another device.',
                     'Dữ liệu lưu trên thiết bị này (dùng offline). Hãy xuất file thường xuyên để sao lưu hoặc chuyển máy.',
                     '数据保存在本设备（可离线使用）。请定期导出以备份或迁移到其他设备。'],
    installHint:    ['Tip: use "Add to Home Screen" in your phone browser to install Tony QC as an app.',
                     'Mẹo: chọn "Thêm vào màn hình chính" trên trình duyệt điện thoại để cài Tony QC như ứng dụng.',
                     '提示：在手机浏览器中选择"添加到主屏幕"，即可像应用一样安装 Tony QC。'],
    credit:         ['Designed by Huỳnh Trọng Nghĩa (Tony Huỳnh)', 'Thiết kế bởi Huỳnh Trọng Nghĩa (Tony Huỳnh)', '设计：Huỳnh Trọng Nghĩa (Tony Huỳnh)']
  };

  var LANGS = ['en', 'vi', 'zh'];
  var current = 'en';

  function setLang(l) { if (LANGS.indexOf(l) >= 0) current = l; document.documentElement.lang = current; }
  function getLang() { return current; }
  function t(key) {
    var row = S[key];
    if (!row) return key;
    return row[LANGS.indexOf(current)] || row[0];
  }
  /** Pick from a trilingual object {en, vi, zh} */
  function tx(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[current] || obj.en || obj.vi || obj.zh || '';
  }

  root.I18N = { t: t, tx: tx, setLang: setLang, getLang: getLang, LANGS: LANGS };
})(this);

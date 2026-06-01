const screens = document.querySelectorAll('[data-screen]')
const tabButtons = document.querySelectorAll('[data-archive-tab]')
const contents = document.querySelectorAll('[data-content]')
const assistantText = document.querySelector('[data-assistant-text]')
const archiveScreen = document.querySelector('[data-screen="archive"]')
const periodButton = document.querySelector('.period-main-btn')
const detailPeriodButton = document.querySelector('[data-screen="female-detail"] .supplement-btn')
const sheetMask = document.querySelector('.bottom-sheet-mask')
const sheets = document.querySelectorAll('.bottom-sheet')
const recordList = document.querySelector('.record-list')
const confirmMask = document.querySelector('.confirm-mask')
const confirmTitle = document.querySelector('.confirm-dialog h3')
const confirmDesc = document.querySelector('.confirm-dialog p')
const recordTypeTabs = document.querySelectorAll('[data-record-tab]')
const recordPanels = document.querySelectorAll('[data-record-content]')
const uploadProgress = document.querySelector('.upload-progress')
const uploadText = document.querySelector('[data-upload-text]')
const uploadBar = document.querySelector('[data-upload-bar]')
const parseEntry = document.querySelector('.report-processing-entry')
const parseEntryTitle = document.querySelector('[data-parse-entry-title]')
const parseEntryDesc = document.querySelector('[data-parse-entry-desc]')
const processingTitle = document.querySelector('[data-processing-title]')
const processingDesc = document.querySelector('[data-processing-desc]')
const processingCount = document.querySelector('[data-processing-count]')
const processingReportList = document.querySelector('[data-processing-report-list]')
const checkRecordPanel = document.querySelector('[data-record-content="check"]')
const parseDialogMask = document.querySelector('.parse-dialog-mask')
const missingSheetMask = document.querySelector('.missing-sheet-mask')
const missingForm = document.querySelector('.missing-form')
const missingInfoToast = document.querySelector('.missing-info-toast')
const missingCount = document.querySelector('[data-missing-count]')
const missingSheetCount = document.querySelector('[data-missing-sheet-count]')
const missingDateInput = document.querySelector('[data-missing-date-input]')
const missingDateText = document.querySelector('[data-missing-date-text]')
const uploadSheetMask = document.querySelector('.upload-sheet-mask')
const uploadSheet = document.querySelector('.upload-sheet')
const assistantProgress = document.querySelector('.assistant-progress')
const reportDetailScreen = document.querySelector('[data-screen="report-detail"]')
const detailName = document.querySelector('[data-detail-name]')
const reportTimeText = document.querySelector('[data-report-time]')
const reportTypeText = document.querySelector('[data-report-type]')
const reportFieldMask = document.querySelector('.report-field-mask')
const reportFieldSheets = document.querySelectorAll('[data-report-field-sheet]')
const selectedUploadList = document.querySelector('[data-selected-upload-list]')
const reportImageTabs = document.querySelector('[data-report-image-tabs]')
const recognizeText = document.querySelector('.assistant-progress .loading-state p')
const cycleSummary = document.querySelector('[data-cycle-summary]')
const cycleDaysInput = document.querySelector('[data-cycle-days]')
const periodDaysInput = document.querySelector('[data-period-days]')
const periodYearWheel = document.querySelector('[data-wheel-column="year"]')
const periodMonthWheel = document.querySelector('[data-wheel-column="month"]')
const periodDayWheel = document.querySelector('[data-wheel-column="day"]')
const periodStartText = document.querySelector('[data-period-start]')
const periodEndText = document.querySelector('[data-period-end]')
const nextPeriodText = document.querySelector('[data-next-period]')
const periodEditStartInput = document.querySelector('[data-period-edit-start]')
const periodEditEndInput = document.querySelector('[data-period-edit-end]')
const femaleDetailContent = document.querySelector('.female-detail-content')
const femaleDetailVisual = document.querySelector('.detail-status-card .cycle-visual')
const femaleDetailIcon = document.querySelector('.detail-status-card .cycle-visual span')
const femaleDetailTitle = document.querySelector('.detail-status-card b')
const femaleDetailLines = document.querySelectorAll('.detail-status-card p')

let periodState = 'empty'
let hasPeriodRecord = false
let pendingDeleteRecord = null
let cycleDays = 28
let periodDays = 5
let periodStartDate = '2026-05-31'
let uploadTimer = null
let latestUploadedReport = null
let pendingDeleteReport = false
let currentReportCard = null
let currentReportParsed = true
let selectedUploadCount = 0
let currentReportImages = []
let currentImageIndex = 0
let pendingIncompleteCount = 0
let selectedPeriodParts = { year: 2026, month: 5, day: 31 }
let periodPickerMode = 'start'
let editingPeriodRecord = null
let parsingReports = []
let parsingTimer = null
let pendingParseReportId = null
let editingReportDate = false
const prototypeToday = new Date(2026, 4, 31)

const assistantCopy = {
  history: '最近血压偏高哦 最近血压偏高哦 最近血压你好',
  metrics: '最近血压略高哦 血压略高近血压略高血压略最近血',
  medical: '最近血压偏高哦 最近血压偏高哦 最近血压你好',
  female: '月经来了吗？可以快捷记录月经'
}

function showScreen(name) {
  screens.forEach((screen) => {
    screen.classList.toggle('active', screen.dataset.screen === name)
  })
}

function setArchiveTab(name) {
  if (!name) return
  tabButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.archiveTab === name)
  })
  contents.forEach((content) => {
    content.classList.toggle('active', content.dataset.content === name)
  })
  archiveScreen.dataset.state = name
  assistantText.textContent = hasPeriodRecord ? (assistantCopy[name] || assistantCopy.history) : assistantCopy.female
}

function setPeriodState(state) {
  periodState = state
  archiveScreen.dataset.period = state
  periodButton.textContent = state === 'active' ? '经期结束' : '经期来了'
  periodButton.dataset.action = state === 'active' ? 'open-period-end-picker' : 'open-period-picker'
  if (detailPeriodButton && !document.querySelector('[data-screen="female-detail"].active')) {
    detailPeriodButton.textContent = state === 'active' ? '经期结束' : '记录经期'
    detailPeriodButton.dataset.action = state === 'active' ? 'open-period-end-picker' : 'open-period-picker'
  }
}

function openSheet(name) {
  sheets.forEach((sheet) => sheet.classList.toggle('active', sheet.dataset.sheet === name))
  sheetMask.hidden = false
}

function closeSheet() {
  sheetMask.hidden = true
  sheets.forEach((sheet) => sheet.classList.remove('active'))
}

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDisplayDate(value) {
  return value.replaceAll('-', '.')
}

function formatChineseDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return `${year}年${month}月${day}日`
}

function todayDate() {
  return new Date(prototypeToday)
}

function padDatePart(value) {
  return String(value).padStart(2, '0')
}

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function isFutureDate(year, month, day) {
  const target = new Date(year, month - 1, day)
  const today = todayDate()
  today.setHours(23, 59, 59, 999)
  return target > today
}

function parseDateParts(value) {
  const [year, month, day] = value.split('-').map(Number)
  return { year, month, day }
}

function clampPeriodDate(parts) {
  const today = todayDate()
  const maxYear = today.getFullYear()
  const next = { ...parts }
  next.day = Math.min(next.day, daysInMonth(next.year, next.month))
  if (isFutureDate(next.year, next.month, next.day)) {
    next.year = maxYear
    next.month = today.getMonth() + 1
    next.day = today.getDate()
  }
  return next
}

function renderWheelColumn(column, type, values) {
  column.innerHTML = ''
  let activeButton = null
  values.forEach((item) => {
    const button = document.createElement('button')
    button.dataset.action = 'select-period-date'
    button.dataset.dateType = type
    button.dataset.dateValue = String(item.value)
    button.classList.toggle('active', item.active)
    button.classList.toggle('disabled', item.disabled)
    button.disabled = item.disabled
    button.textContent = item.label
    column.appendChild(button)
    if (item.active) activeButton = button
  })
  window.setTimeout(() => activeButton?.scrollIntoView({ block: 'center' }), 0)
}

function renderPeriodWheel() {
  selectedPeriodParts = clampPeriodDate(selectedPeriodParts)
  const today = todayDate()
  const currentYear = today.getFullYear()
  const years = []
  for (let year = currentYear - 10; year <= currentYear + 1; year += 1) {
    years.push({
      value: year,
      label: String(year),
      active: selectedPeriodParts.year === year,
      disabled: year > currentYear
    })
  }
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1
    return {
      value: month,
      label: padDatePart(month),
      active: selectedPeriodParts.month === month,
      disabled: isFutureDate(selectedPeriodParts.year, month, 1)
    }
  })
  const totalDays = daysInMonth(selectedPeriodParts.year, selectedPeriodParts.month)
  const days = Array.from({ length: totalDays }, (_, index) => {
    const day = index + 1
    return {
      value: day,
      label: padDatePart(day),
      active: selectedPeriodParts.day === day,
      disabled: isFutureDate(selectedPeriodParts.year, selectedPeriodParts.month, day)
    }
  })
  renderWheelColumn(periodYearWheel, 'year', years)
  renderWheelColumn(periodMonthWheel, 'month', months)
  renderWheelColumn(periodDayWheel, 'day', days)
}

function openPeriodPicker(defaultDate) {
  periodPickerMode = 'start'
  selectedPeriodParts = parseDateParts(defaultDate || formatDate(todayDate()))
  renderPeriodWheel()
  openSheet('period-picker')
}

function openPeriodEndPicker(defaultDate) {
  periodPickerMode = 'end'
  selectedPeriodParts = parseDateParts(defaultDate || formatDate(todayDate()))
  renderPeriodWheel()
  openSheet('period-picker')
}

function openReportDatePicker(defaultDate) {
  periodPickerMode = 'report'
  selectedPeriodParts = parseDateParts(defaultDate || formatDate(todayDate()))
  renderPeriodWheel()
  openSheet('period-picker')
}

function addDays(value, days) {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return formatDate(date)
}

function updatePeriodTexts() {
  cycleSummary.textContent = `周期 ${cycleDays} 天 · 经期 ${periodDays} 天`
  periodStartText.textContent = `开始日期：${formatDisplayDate(periodStartDate)}`
  periodEndText.textContent = `预计结束：${formatDisplayDate(addDays(periodStartDate, periodDays - 1))}`
  nextPeriodText.textContent = `预计下次经期：${formatDisplayDate(addDays(periodStartDate, cycleDays))}`
}

function startPeriod() {
  hasPeriodRecord = true
  archiveScreen.classList.add('has-period')
  setPeriodState('active')
  setArchiveTab('female')
  archiveScreen.classList.remove('show-guide')
  closeSheet()
  updatePeriodTexts()
}

function endPeriod() {
  setPeriodState('follicular')
  if (document.querySelector('[data-screen="female-detail"].active')) {
    setFemaleDetailPhase('follicular')
  }
  archiveScreen.classList.remove('show-guide')
}

function setFemaleDetailPhase(phase) {
  const phaseCopy = {
    active: {
      visual: 'period-visual',
      icon: '经',
      title: '经期第 1 天',
      lines: ['预计 5 天后结束', '本次开始日：6月1日'],
      button: '经期结束',
      action: 'open-period-end-picker'
    },
    follicular: {
      visual: 'luteal-visual',
      icon: '黄',
      title: '当前阶段（黄体期）',
      lines: ['预计 8 天后经期开始', '预测经期开始日：6月9日'],
      button: '记录经期',
      action: 'open-period-picker'
    },
    luteal: {
      visual: 'luteal-visual',
      icon: '黄',
      title: '当前阶段（黄体期）',
      lines: ['预计 8 天后经期开始', '预测经期开始日：6月9日'],
      button: '记录经期',
      action: 'open-period-picker'
    }
  }
  const copy = phaseCopy[phase] || phaseCopy.active

  femaleDetailContent.dataset.detailPhase = phase
  if (femaleDetailVisual) femaleDetailVisual.className = `cycle-visual ${copy.visual}`
  if (femaleDetailIcon) femaleDetailIcon.textContent = copy.icon
  if (femaleDetailTitle) femaleDetailTitle.textContent = copy.title
  femaleDetailLines.forEach((line, index) => {
    line.textContent = copy.lines[index] || ''
  })
  if (detailPeriodButton) {
    detailPeriodButton.textContent = copy.button
    detailPeriodButton.dataset.action = copy.action
  }
}

function setRecordTab(name) {
  recordTypeTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.recordTab === name)
  })
  recordPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.recordContent === name)
  })
}

function buildReportImages(count, status, options = {}) {
  return Array.from({ length: count }, (_, index) => ({
    status,
    name: status === 'parsed' ? `彩色超声检查报告单${count > 1 ? `（第${index + 1}张）` : ''}` : '新上传检查报告',
    reportTime: options.missingBasic && index === 0 ? '待补充' : (index === 0 ? '2025.01.02' : `2025.01.0${index + 2}`),
    reportType: '检查报告',
    missingBasic: Boolean(options.missingBasic && index === 0)
  }))
}

function getReportImages(card) {
  if (card?._reportImages) return card._reportImages
  const count = Number(card?.dataset.imageCount || 1)
  const status = card?.dataset.aiStatus === 'parsed' ? 'parsed' : 'empty'
  return buildReportImages(count, status, { missingBasic: card?.dataset.incomplete === 'true' })
}

function updateMissingNotice(count) {
  pendingIncompleteCount = count
  if (missingInfoToast) missingInfoToast.hidden = count <= 0
  if (missingCount) missingCount.textContent = String(count)
  if (missingSheetCount) missingSheetCount.textContent = String(Math.max(count, 1))
}

function createReportCard(report) {
  const article = document.createElement('article')
  article.className = 'report-card'
  article.dataset.action = 'open-report-detail'
  article.dataset.aiStatus = 'parsed'
  article.dataset.reportName = report.name
  article.dataset.imageCount = '1'
  article.dataset.incomplete = 'false'
  article._reportImages = [{
    status: 'parsed',
    name: report.name,
    reportTime: report.reportTime,
    reportType: report.reportType,
    missingBasic: false
  }]
  article.innerHTML = `
    <div class="report-card-top">
      <b>报告单</b>
      <span>检查时间：${report.reportTime}</span>
    </div>
    <div class="report-card-main">
      <div>
        <h3>${report.name}</h3>
        <p>来源：自动上传</p>
      </div>
      <div class="report-thumb"></div>
    </div>
  `
  return article
}

function insertParsedReport(report) {
  if (report.inserted || report.status !== 'complete' || report.missingBasic) return
  const panelName = report.category || 'check'
  ;['all', panelName].forEach((name) => {
    const panel = document.querySelector(`[data-record-content="${name}"]`)
    const monthTitle = panel?.querySelector('.month-title')
    if (monthTitle) monthTitle.insertAdjacentElement('afterend', createReportCard(report))
  })
  report.inserted = true
}

function updateParsingSummary() {
  const total = parsingReports.length
  const done = parsingReports.filter((report) => report.status !== 'processing').length
  const unresolved = parsingReports.filter((report) => report.status === 'failed' || report.missingBasic).length
  const processing = parsingReports.some((report) => report.status === 'processing')
  if (parseEntryTitle) parseEntryTitle.textContent = total === 0 ? '暂无任务' : (processing ? `正在解析：${done}/${total}` : (unresolved ? `待处理：${unresolved}份` : '解析完成'))
  if (parseEntryDesc) parseEntryDesc.textContent = total === 0 ? '' : (processing ? '后台解析中' : (unresolved ? '点击处理' : `${total}份完成`))
  if (processingTitle) processingTitle.textContent = parseEntryTitle?.textContent || '报告解析'
  if (processingDesc) processingDesc.textContent = total === 0 ? '当前没有正在解析的报告' : (processing ? '解析完成后将自动归入对应分类' : (unresolved ? '请处理失败或待补充的报告' : '所有报告已处理完成'))
  if (processingCount) processingCount.textContent = `${done}/${total}`
}

function renderParsingReports() {
  if (!processingReportList) return
  processingReportList.innerHTML = ''
  if (parsingReports.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'processing-empty'
    empty.textContent = '暂无解析任务'
    processingReportList.appendChild(empty)
    updateParsingSummary()
    return
  }

  const groups = [
    { key: 'processing', title: '解析中', match: (report) => report.status === 'processing' },
    { key: 'pending', title: '待补充', match: (report) => report.status === 'complete' && report.missingBasic },
    { key: 'complete', title: '已完成', match: (report) => report.status === 'complete' && !report.missingBasic },
    { key: 'failed', title: '已失败', match: (report) => report.status === 'failed' }
  ]

  groups.forEach((group) => {
    const reports = parsingReports
      .map((report, index) => ({ report, index }))
      .filter((item) => group.match(item.report))
    if (reports.length === 0) return
    const section = document.createElement('section')
    section.className = 'processing-section'
    section.innerHTML = group.key === 'processing' ? '' : `<h2>${group.title}</h2>`
    reports.forEach(({ report, index }) => {
    const item = document.createElement('article')
    item.className = 'processing-report-item'
    const statusCopy = {
      processing: ['解析中', 'tag-processing', '模型正在后台识别报告内容，请稍候。'],
      failed: ['解析失败', 'tag-failed', '图片清晰度不足或内容不完整，请重新解析。'],
      complete: report.missingBasic
        ? ['待补充', 'tag-incomplete', '未识别到报告时间，请补充后归档。']
        : ['已完成', 'tag-ai', `报告时间：${report.reportTime}`]
    }[report.status]
    const actions = report.status === 'processing'
      ? '<button disabled>解析中</button>'
      : report.status === 'failed'
        ? `<button class="danger" data-action="retry-parse-report" data-parse-id="${report.id}">重新解析</button><button data-action="delete-parse-report" data-parse-id="${report.id}">删除</button>`
        : report.missingBasic
          ? `<button class="primary" data-action="supplement-parse-date" data-parse-id="${report.id}">补充</button>`
          : `<button data-action="open-parsed-report-detail" data-parse-id="${report.id}">查看报告</button>`
    const displayName = report.status === 'complete' ? report.name : `image${index + 1}`
    item.innerHTML = `
      <div class="report-thumb"></div>
      <div class="processing-report-main">
        <div class="processing-report-top">
          <h3>${displayName}</h3>
          <em class="tag ${statusCopy[1]}">${statusCopy[0]}</em>
        </div>
        <p>${statusCopy[2]}</p>
        <div class="processing-report-actions">${actions}</div>
      </div>
    `
      section.appendChild(item)
    })
    processingReportList.appendChild(section)
  })
  updateParsingSummary()
}

function finishParsingReport(report, nextStatus) {
  report.status = nextStatus
  if (nextStatus === 'complete' && !report.missingBasic) {
    insertParsedReport(report)
  }
  renderParsingReports()
}

function startBackgroundParsing(total) {
  clearInterval(parsingTimer)
  const reportNames = ['彩色超声检查报告单', '血常规检验报告单', '腹部超声检查报告单', '年度体检报告', '门(急)诊病历']
  const categories = ['check', 'lab', 'check', 'exam', 'outpatient']
  parsingReports = Array.from({ length: total }, (_, index) => ({
    id: `parse-${Date.now()}-${index}`,
    status: 'processing',
    name: reportNames[index % reportNames.length],
    reportType: index % 3 === 1 ? '检验报告' : '检查报告',
    reportTime: index === 0 ? '待补充' : `2026.05.${padDatePart(18 + index)}`,
    category: categories[index % categories.length],
    missingBasic: index === 0,
    inserted: false
  }))
  renderParsingReports()
  let index = 0
  parsingTimer = window.setInterval(() => {
    const report = parsingReports[index]
    if (!report) {
      clearInterval(parsingTimer)
      updateParsingSummary()
      return
    }
    if (index === 1) {
      finishParsingReport(report, 'failed')
    } else {
      finishParsingReport(report, 'complete')
    }
    index += 1
    if (index >= parsingReports.length) {
      clearInterval(parsingTimer)
      updateParsingSummary()
    }
  }, 900)
}

function openParsedReportDetail(report) {
  currentReportCard = null
  currentReportImages = [{
    status: 'parsed',
    name: report.name,
    reportTime: report.reportTime,
    reportType: report.reportType,
    missingBasic: false
  }]
  currentImageIndex = 0
  setReportDetail(currentReportImages[0])
  showScreen('report-detail')
}

function completeParseReportDate(dateValue) {
  const report = parsingReports.find((item) => item.id === pendingParseReportId)
  if (!report) return
  report.reportTime = formatDisplayDate(dateValue)
  report.missingBasic = false
  report.status = 'complete'
  insertParsedReport(report)
  pendingParseReportId = null
  renderParsingReports()
}

function fillReportEditForm() {
  const image = currentReportImages[currentImageIndex] || {}
  const nameInput = document.querySelector('[data-edit-report-name]')
  const orgInput = document.querySelector('[data-edit-report-org]')
  const typeText = document.querySelector('[data-edit-report-type]')
  const dateText = document.querySelector('[data-edit-report-date]')
  if (nameInput) nameInput.value = image.name || '超声检查报告单'
  if (orgInput) orgInput.value = image.organization || '杭州市富阳区妇幼保健院'
  if (typeText) typeText.textContent = image.reportType || '检查报告'
  if (dateText) dateText.textContent = (image.reportTime || '2026.05.31').replaceAll('.', '-')
}

function saveReportEditForm() {
  const nameInput = document.querySelector('[data-edit-report-name]')
  const orgInput = document.querySelector('[data-edit-report-org]')
  const typeText = document.querySelector('[data-edit-report-type]')
  const dateText = document.querySelector('[data-edit-report-date]')
  const next = {
    ...(currentReportImages[currentImageIndex] || {}),
    name: nameInput?.value?.trim() || '超声检查报告单',
    organization: orgInput?.value?.trim() || '杭州市富阳区妇幼保健院',
    reportType: typeText?.textContent || '检查报告',
    reportTime: (dateText?.textContent || '2026-05-31').replaceAll('-', '.')
  }
  currentReportImages[currentImageIndex] = next
  if (currentReportCard) currentReportCard._reportImages = currentReportImages
  setReportDetail(next)
}

function renderUploadThumbs() {
  selectedUploadList.innerHTML = ''
  for (let index = 0; index < selectedUploadCount; index += 1) {
    const thumb = document.createElement('div')
    thumb.className = 'selected-thumb'
    thumb.dataset.action = 'preview-report-image'
    thumb.innerHTML = `<button data-action="remove-upload-file" data-upload-index="${index}">×</button>`
    selectedUploadList.appendChild(thumb)
  }
  const addButton = document.createElement('button')
  addButton.className = 'add-upload-card'
  addButton.dataset.action = 'choose-upload-image'
  addButton.textContent = '+'
  selectedUploadList.appendChild(addButton)
}

function renderReportImageTabs() {
  reportImageTabs.innerHTML = ''
  if (currentReportImages.length <= 1) {
    reportImageTabs.hidden = true
    return
  }
  reportImageTabs.hidden = false
  currentReportImages.forEach((_, index) => {
    const button = document.createElement('button')
    button.dataset.action = 'switch-report-image'
    button.dataset.imageIndex = String(index)
    button.classList.toggle('active', index === currentImageIndex)
    button.textContent = `第 ${index + 1} 张`
    reportImageTabs.appendChild(button)
  })
}

function setReportDetail(image) {
  if (!image) {
    image = { status: 'empty', name: '新上传检查报告', reportTime: '2025.01.02' }
  }
  const parsed = image.status === 'parsed'
  const failed = image.status === 'failed'
  currentReportParsed = parsed
  reportDetailScreen.dataset.imageIndex = String(currentImageIndex + 1)
  reportDetailScreen.classList.toggle('parsed', parsed)
  reportDetailScreen.classList.toggle('unparsed', image.status === 'empty')
  reportDetailScreen.classList.toggle('failed', failed)
  reportDetailScreen.classList.toggle('needs-basic-info', parsed && image.missingBasic)
  reportDetailScreen.classList.toggle('from-upload-submit', currentReportCard?.dataset.detailSource === 'upload-submit')
  detailName.textContent = image.name
  const reportTimeNode = reportTimeText
  if (reportTimeNode) reportTimeNode.textContent = image.reportTime
  if (reportTypeText) reportTypeText.textContent = image.reportType || '检查报告'
  const emptyTitle = document.querySelector('.ai-empty-card h3')
  const emptyDesc = document.querySelector('.ai-empty-card p')
  if (failed) {
    emptyTitle.textContent = '该图片识别失败'
    emptyDesc.textContent = '请重新上传清晰报告照片'
  } else {
    emptyTitle.textContent = '暂时没有解读内容'
    emptyDesc.textContent = '点击下方 AI 解读按钮，查看详细解读和健康建议'
  }
  renderReportImageTabs()
}

function openReportDetail(card) {
  currentReportCard = card
  currentReportImages = getReportImages(card)
  currentImageIndex = 0
  setReportDetail(currentReportImages[currentImageIndex])
  showScreen('report-detail')
}

function markCurrentReportParsed() {
  currentReportParsed = true
  currentReportImages[currentImageIndex] = {
    ...currentReportImages[currentImageIndex],
    status: 'parsed',
    name: `彩色超声检查报告单${currentReportImages.length > 1 ? `（第${currentImageIndex + 1}张）` : ''}`
  }
  if (currentReportCard) {
    currentReportCard._reportImages = currentReportImages
    currentReportCard.dataset.aiStatus = currentReportImages.every((item) => item.status === 'parsed') ? 'parsed' : 'empty'
    currentReportCard.dataset.reportName = currentReportImages[0].name
    const title = currentReportCard.querySelector('h3')
    const tag = currentReportCard.querySelector('.tag')
    if (title) title.textContent = currentReportImages[0].name
    if (tag) {
      tag.remove()
    }
  }
  setReportDetail(currentReportImages[currentImageIndex])
}

function cancelCurrentInterpretation() {
  currentReportParsed = false
  currentReportImages[currentImageIndex] = {
    ...currentReportImages[currentImageIndex],
    status: 'empty',
    name: currentReportImages.length > 1 ? `新上传检查报告（第${currentImageIndex + 1}张）` : '新上传检查报告'
  }
  if (currentReportCard) {
    currentReportCard._reportImages = currentReportImages
    currentReportCard.dataset.aiStatus = currentReportImages.every((item) => item.status === 'parsed') ? 'parsed' : 'empty'
    currentReportCard.dataset.reportName = currentReportImages[0].name
    const title = currentReportCard.querySelector('h3')
    const tag = currentReportCard.querySelector('.tag')
    if (title) title.textContent = currentReportImages[0].name
    if (tag && currentReportCard.dataset.aiStatus !== 'parsed') {
      tag.className = 'tag'
      tag.textContent = '待解析'
    }
  }
  setReportDetail(currentReportImages[currentImageIndex])
}

function addUploadedReport(parsed = false, options = {}) {
  const count = Math.max(selectedUploadCount, 1)
  const incomplete = Boolean(options.incomplete)
  const article = document.createElement('article')
  article.className = 'report-card'
  article.dataset.action = incomplete && !parsed ? 'open-missing-sheet' : 'open-report-detail'
  article.dataset.aiStatus = parsed ? 'parsed' : 'empty'
  article.dataset.reportName = parsed ? '彩色超声检查报告单' : (incomplete ? '待补充资料' : '新上传检查报告')
  article.dataset.imageCount = String(count)
  article.dataset.incomplete = String(incomplete)
  article._reportImages = buildReportImages(count, parsed ? 'parsed' : 'empty', { missingBasic: incomplete })
  article.innerHTML = `
    <div class="report-card-top">
      <b>报告单 ${incomplete ? '<em class="tag tag-incomplete">信息不全</em>' : (parsed ? '' : '<em class="tag tag-new">新增</em>')}</b>
      <span>检查时间：${incomplete ? '待补充' : '2026.05.31'}</span>
    </div>
    <div class="report-card-main">
      <div>
        <h3>${parsed ? '彩色超声检查报告单' : (incomplete ? '待补充资料' : '新上传检查报告')}</h3>
        <p>${incomplete ? '资料类型：检查报告' : `来源：${parsed ? '自动上传' : '手动上传'}`}</p>
      </div>
      <div class="report-thumb">${count > 1 ? `<em class="image-count-badge">共 ${count} 张</em>` : ''}</div>
    </div>
  `
  const monthTitle = checkRecordPanel.querySelector('.month-title')
  monthTitle.insertAdjacentElement('afterend', article)
  latestUploadedReport = article
}

function closeUploadSheet() {
  uploadSheetMask.hidden = true
}

function resetUploadSheet() {
  uploadSheet.dataset.uploadState = 'empty'
  selectedUploadCount = 0
  renderUploadThumbs()
}

function chooseUploadFile() {
  selectedUploadCount = Math.min(selectedUploadCount + 1, 9)
  uploadSheet.dataset.uploadState = 'selected'
  renderUploadThumbs()
}

function submitUpload() {
  const total = Math.max(selectedUploadCount, 1)
  closeUploadSheet()
  resetUploadSheet()
  setArchiveTab('medical')
  setRecordTab('check')
  updateMissingNotice(0)
  startBackgroundParsing(total)
}

function submitAndRecognize() {
  submitUpload()
}

function openMissingSheet() {
  if (missingForm) missingForm.hidden = true
  missingSheetMask.hidden = false
}

function openReportFieldSheet(name) {
  if (!reportFieldMask) return
  reportFieldSheets.forEach((sheet) => {
    sheet.classList.toggle('active', sheet.dataset.reportFieldSheet === name)
  })
  reportFieldMask.hidden = false
}

function closeReportFieldSheet() {
  if (reportFieldMask) reportFieldMask.hidden = true
}

function updateCurrentReportField(key, value) {
  if (currentReportImages[currentImageIndex]) {
    currentReportImages[currentImageIndex] = {
      ...currentReportImages[currentImageIndex],
      [key]: value
    }
  }
  if (currentReportCard) {
    currentReportCard._reportImages = currentReportImages
  }
}

function completeMissingInfo(dateValue = missingDateInput?.value || '2026-05-31') {
  const displayDate = formatDisplayDate(dateValue)
  const chineseDate = formatChineseDate(dateValue)
  const card = currentReportCard || latestUploadedReport
  if (missingDateText) missingDateText.textContent = `检查时间：${chineseDate}`
  if (typeof basicDateText !== 'undefined' && basicDateText) basicDateText.textContent = displayDate
  if (card) {
    card.dataset.action = 'open-report-detail'
    card.dataset.incomplete = 'false'
    card._reportImages = getReportImages(card).map((image) => ({
      ...image,
      missingBasic: false,
      reportTime: displayDate
    }))
    const time = card.querySelector('.report-card-top span')
    const title = card.querySelector('h3')
    const desc = card.querySelector('.report-card-main p')
    const tag = card.querySelector('.tag')
    if (time) time.textContent = `检查时间：${displayDate}`
    if (title && title.textContent === '待补充资料') title.textContent = card.dataset.aiStatus === 'parsed' ? '彩色超声检查报告单' : '超声检查报告单'
    if (desc) desc.textContent = `来源：${card.dataset.aiStatus === 'parsed' ? '自动上传' : '手动上传'}`
    if (tag) {
      if (card.dataset.aiStatus === 'parsed') {
        tag.remove()
      } else {
        tag.className = 'tag tag-new'
        tag.textContent = '新增'
      }
    }
  }
  updateMissingNotice(0)
  if (currentReportImages[currentImageIndex]) {
    currentReportImages[currentImageIndex] = {
      ...currentReportImages[currentImageIndex],
      missingBasic: false,
      reportTime: displayDate
    }
    setReportDetail(currentReportImages[currentImageIndex])
  }
}

function simulateUpload() {
  clearInterval(uploadTimer)
  let completed = 0
  uploadProgress.hidden = false
  uploadText.textContent = '上传中 0/3'
  uploadBar.style.width = '0%'
  setRecordTab('check')
  uploadTimer = setInterval(() => {
    completed += 1
    const percentage = Math.round((completed / 3) * 100)
    uploadText.textContent = `上传中 ${completed}/3`
    uploadBar.style.width = `${percentage}%`
    if (completed >= 3) {
      clearInterval(uploadTimer)
      uploadText.textContent = '上传完成 3/3'
      uploadProgress.hidden = true
      addUploadedReport()
      parseDialogMask.hidden = false
    }
  }, 500)
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button, [data-action]')
  if (!button) return

  if (button.dataset.action === 'open-archive') {
    showScreen('archive')
    setArchiveTab('history')
    setPeriodState(periodState)
    return
  }

  if (button.dataset.action === 'back-home') {
    showScreen('home')
    return
  }

  if (button.dataset.action === 'back-archive') {
    showScreen('archive')
    return
  }

  if (button.dataset.action === 'back-medical') {
    showScreen('archive')
    setArchiveTab('medical')
    setRecordTab('all')
    return
  }

  if (button.dataset.archiveTab) {
    setArchiveTab(button.dataset.archiveTab)
    return
  }

  if (button.dataset.recordTab) {
    setRecordTab(button.dataset.recordTab)
    return
  }

  if (button.dataset.action === 'quick-period') {
    setArchiveTab('female')
    openPeriodPicker(formatDate(todayDate()))
    return
  }

  if (button.dataset.action === 'open-period-picker') {
    setArchiveTab('female')
    openPeriodPicker(formatDate(todayDate()))
    return
  }

  if (button.dataset.action === 'confirm-period') {
    selectedPeriodParts = clampPeriodDate(selectedPeriodParts)
    const selectedDate = `${selectedPeriodParts.year}-${padDatePart(selectedPeriodParts.month)}-${padDatePart(selectedPeriodParts.day)}`
    if (periodPickerMode === 'report') {
      if (pendingParseReportId) {
        completeParseReportDate(selectedDate)
        closeSheet()
        showScreen('report-processing')
      } else if (editingReportDate) {
        const dateText = document.querySelector('[data-edit-report-date]')
        if (dateText) dateText.textContent = selectedDate
        editingReportDate = false
        closeSheet()
        showScreen('report-edit')
      } else {
        completeMissingInfo(selectedDate)
        missingSheetMask.hidden = true
        closeSheet()
        showScreen('archive')
        setArchiveTab('medical')
        setRecordTab('check')
      }
    } else if (periodPickerMode === 'end') {
      periodEndText.textContent = `结束日期：${formatDisplayDate(selectedDate)}`
      endPeriod()
      closeSheet()
    } else {
      periodStartDate = selectedDate
      startPeriod()
      setFemaleDetailPhase('active')
    }
    return
  }

  if (button.dataset.action === 'open-period-end-picker') {
    openPeriodEndPicker(formatDate(todayDate()))
    return
  }

  if (button.dataset.action === 'select-period-date') {
    const type = button.dataset.dateType
    const value = Number(button.dataset.dateValue)
    selectedPeriodParts[type] = value
    selectedPeriodParts.day = Math.min(selectedPeriodParts.day, daysInMonth(selectedPeriodParts.year, selectedPeriodParts.month))
    renderPeriodWheel()
    return
  }

  if (button.dataset.action === 'open-records') {
    setFemaleDetailPhase(periodState)
    showScreen('female-detail')
    return
  }

  if (button.dataset.action === 'open-female-detail') {
    const phase = button.closest('.female-luteal') ? 'luteal' : button.closest('.female-follicular') ? 'follicular' : 'active'
    setFemaleDetailPhase(phase)
    showScreen('female-detail')
    return
  }

  if (button.dataset.action === 'open-cycle-settings') {
    openSheet('cycle-form')
    return
  }

  if (button.dataset.action === 'save-settings') {
    showScreen('archive')
    return
  }

  if (button.dataset.action === 'open-supplement-picker') {
    openPeriodPicker(periodStartDate)
    return
  }

  if (button.dataset.action === 'delete-record') {
    confirmTitle.textContent = '确认删除这条经期记录？'
    confirmDesc.textContent = '删除后将影响后续经期预测，建议仅在记录错误时删除。'
    pendingDeleteRecord = button.closest('article')
    confirmMask.hidden = false
    return
  }

  if (button.dataset.action === 'cancel-delete') {
    confirmMask.hidden = true
    pendingDeleteRecord = null
    return
  }

  if (button.dataset.action === 'confirm-delete') {
    if (pendingDeleteReport) {
      ;(currentReportCard || latestUploadedReport)?.remove()
      pendingDeleteReport = false
      currentReportCard = null
      showScreen('archive')
      setArchiveTab('medical')
      setRecordTab('all')
    } else {
      pendingDeleteRecord?.remove()
    }
    pendingDeleteRecord = null
    confirmMask.hidden = true
    return
  }

  if (button.dataset.action === 'open-cycle-form') {
    openSheet('cycle-form')
    return
  }

  if (button.dataset.action === 'open-period-edit-sheet') {
    editingPeriodRecord = button.closest('article')
    const recordText = editingPeriodRecord?.querySelector('p')?.textContent || '6月1日 - 6月5日'
    const match = recordText.match(/(\d+)月(\d+)日\s*-\s*(\d+)月(\d+)日/)
    if (match && periodEditStartInput && periodEditEndInput) {
      periodEditStartInput.value = `2026-${padDatePart(Number(match[1]))}-${padDatePart(Number(match[2]))}`
      periodEditEndInput.value = `2026-${padDatePart(Number(match[3]))}-${padDatePart(Number(match[4]))}`
    }
    openSheet('period-edit')
    return
  }

  if (button.dataset.action === 'save-period-edit') {
    if (editingPeriodRecord && periodEditStartInput && periodEditEndInput) {
      const start = parseDateParts(periodEditStartInput.value)
      const end = parseDateParts(periodEditEndInput.value)
      const days = Math.max(1, Math.round((new Date(periodEditEndInput.value) - new Date(periodEditStartInput.value)) / 86400000) + 1)
      const title = editingPeriodRecord.querySelector('p')
      const duration = editingPeriodRecord.querySelectorAll('em')[1]
      if (title) title.textContent = `${start.month}月${start.day}日 - ${end.month}月${end.day}日`
      if (duration) duration.textContent = `经期时长：${days} 天`
    }
    editingPeriodRecord = null
    closeSheet()
    return
  }

  if (button.dataset.action === 'save-cycle') {
    cycleDays = Number(cycleDaysInput.value) || 28
    periodDays = Number(periodDaysInput.value) || 5
    updatePeriodTexts()
    archiveScreen.classList.remove('show-guide')
    closeSheet()
    return
  }

  if (button.dataset.action === 'close-sheet') {
    closeSheet()
    return
  }

  if (button.dataset.action === 'dismiss-guide') {
    archiveScreen.classList.remove('show-guide')
  }

  if (button.dataset.action === 'simulate-upload') {
    simulateUpload()
    return
  }

  if (button.dataset.action === 'open-upload-sheet') {
    resetUploadSheet()
    uploadSheetMask.hidden = false
    return
  }

  if (button.dataset.action === 'choose-upload-image' || button.dataset.action === 'choose-upload-file') {
    chooseUploadFile()
    return
  }

  if (button.dataset.action === 'remove-upload-file') {
    const index = Number(button.dataset.uploadIndex)
    selectedUploadCount = Math.max(selectedUploadCount - 1, 0)
    if (selectedUploadCount === 0) {
      resetUploadSheet()
    } else {
      uploadSheet.dataset.uploadState = 'selected'
      renderUploadThumbs()
    }
    return
  }

  if (button.dataset.action === 'submit-upload') {
    submitUpload()
    return
  }

  if (button.dataset.action === 'submit-and-recognize') {
    submitAndRecognize()
    return
  }

  if (button.dataset.action === 'open-report-processing') {
    showScreen('report-processing')
    window.scrollTo(0, 0)
    renderParsingReports()
    return
  }

  if (button.dataset.action === 'retry-parse-report') {
    const report = parsingReports.find((item) => item.id === button.dataset.parseId)
    if (report) {
      report.status = 'processing'
      renderParsingReports()
      window.setTimeout(() => {
        report.status = 'complete'
        report.missingBasic = false
        if (report.reportTime === '待补充') report.reportTime = '2026.05.31'
        insertParsedReport(report)
        renderParsingReports()
      }, 1200)
    }
    return
  }

  if (button.dataset.action === 'delete-parse-report') {
    parsingReports = parsingReports.filter((item) => item.id !== button.dataset.parseId)
    renderParsingReports()
    return
  }

  if (button.dataset.action === 'supplement-parse-date') {
    pendingParseReportId = button.dataset.parseId
    openReportDatePicker('2026-06-01')
    return
  }

  if (button.dataset.action === 'open-parsed-report-detail') {
    const report = parsingReports.find((item) => item.id === button.dataset.parseId)
    if (report) openParsedReportDetail(report)
    return
  }

  if (button.dataset.action === 'open-report-detail') {
    openReportDetail(button)
    return
  }

  if (button.dataset.action === 'switch-report-image') {
    currentImageIndex = Number(button.dataset.imageIndex)
    setReportDetail(currentReportImages[currentImageIndex])
    return
  }

  if (button.dataset.action === 'delete-report') {
    pendingDeleteReport = true
    confirmTitle.textContent = '确认删除报告？'
    confirmDesc.textContent = '删除后该报告及 AI 解读内容将无法恢复'
    confirmMask.hidden = false
    return
  }

  if (button.dataset.action === 'preview-report-image') {
    return
  }

  if (button.dataset.action === 'retry-upload') {
    showScreen('archive')
    setArchiveTab('medical')
    setRecordTab('check')
    resetUploadSheet()
    uploadSheetMask.hidden = false
    return
  }

  if (button.dataset.action === 'modify-report') {
    fillReportEditForm()
    showScreen('report-edit')
    window.scrollTo(0, 0)
    return
  }

  if (button.dataset.action === 'back-report-detail') {
    showScreen('report-detail')
    window.scrollTo(0, 0)
    return
  }

  if (button.dataset.action === 'save-report-edit') {
    saveReportEditForm()
    showScreen('report-detail')
    window.scrollTo(0, 0)
    return
  }

  if (button.dataset.action === 'open-edit-report-date-picker') {
    editingReportDate = true
    const dateText = document.querySelector('[data-edit-report-date]')
    openReportDatePicker(dateText?.textContent || '2026-05-31')
    return
  }

  if (button.dataset.action === 'recognize-current-report') {
    assistantProgress.dataset.recognizeState = 'loading'
    recognizeText.textContent = `正在识别第 ${currentImageIndex + 1}/${currentReportImages.length || 1} 张报告`
    showScreen('report-loading')
    window.setTimeout(() => {
      if (assistantProgress.dataset.recognizeState === 'loading') {
        markCurrentReportParsed()
        showScreen('report-detail')
      }
    }, 2400)
    return
  }

  if (button.dataset.action === 'cancel-interpretation') {
    cancelCurrentInterpretation()
    return
  }

  if (button.dataset.action === 'reinterpret-current-report') {
    assistantProgress.dataset.recognizeState = 'loading'
    recognizeText.textContent = `正在重新解读第 ${currentImageIndex + 1}/${currentReportImages.length || 1} 张报告`
    showScreen('report-loading')
    window.setTimeout(() => {
      if (assistantProgress.dataset.recognizeState === 'loading') {
        markCurrentReportParsed()
        showScreen('report-detail')
      }
    }, 1800)
    return
  }

  if (button.dataset.action === 'confirm-interpretation') {
    showScreen('archive')
    setArchiveTab('medical')
    setRecordTab('check')
    return
  }

  if (button.dataset.action === 'open-report-type-picker') {
    openReportFieldSheet('type')
    return
  }

  if (button.dataset.action === 'open-edit-report-type-picker') {
    openReportFieldSheet('type')
    return
  }

  if (button.dataset.action === 'close-report-field-sheet') {
    closeReportFieldSheet()
    return
  }

  if (button.dataset.action === 'choose-report-type') {
    const value = button.dataset.reportTypeValue
    const editTypeText = document.querySelector('[data-edit-report-type]')
    if (document.querySelector('[data-screen="report-edit"].active') && editTypeText) {
      editTypeText.textContent = value
    } else if (reportTypeText) {
      reportTypeText.textContent = value
    }
    button.parentElement.querySelectorAll('button').forEach((item) => {
      item.classList.toggle('active', item === button)
    })
    updateCurrentReportField('reportType', value)
    closeReportFieldSheet()
    return
  }

  if (button.dataset.action === 'close-parse-dialog') {
    parseDialogMask.hidden = true
    return
  }

  if (button.dataset.action === 'start-ai-parse') {
    const tag = latestUploadedReport?.querySelector('.tag')
    if (tag) {
      tag.remove()
    }
    parseDialogMask.hidden = true
    return
  }

  if (button.dataset.action === 'open-missing-sheet') {
    const card = button.closest('.report-card')
    if (card) currentReportCard = card
    openMissingSheet()
    return
  }

  if (button.dataset.action === 'close-missing-sheet') {
    missingSheetMask.hidden = true
    return
  }

  if (button.dataset.action === 'open-missing-date-picker') {
    const card = button.closest('.report-card')
    if (card) currentReportCard = card
    openReportDatePicker('2026-06-01')
    return
  }

  if (button.dataset.action === 'expand-missing-form') {
    missingForm.hidden = false
    return
  }

  if (button.dataset.action === 'save-missing-info') {
    completeMissingInfo()
    missingSheetMask.hidden = true
  }
})

sheetMask.addEventListener('click', (event) => {
  if (event.target === sheetMask) {
    closeSheet()
  }
})

uploadSheetMask.addEventListener('click', (event) => {
  if (event.target === uploadSheetMask) {
    closeUploadSheet()
    resetUploadSheet()
  }
})

if (reportFieldMask) {
  reportFieldMask.addEventListener('click', (event) => {
    if (event.target === reportFieldMask) {
      closeReportFieldSheet()
    }
  })
}

showScreen('home')
setPeriodState('empty')
updatePeriodTexts()
renderUploadThumbs()
updateMissingNotice(0)
updateParsingSummary()

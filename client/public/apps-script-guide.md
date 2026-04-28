# دليل ربط نظام البلاغات مع Google Sheets

## الخطوة 1: فتح Google Sheet
افتح ملف Google Sheet الخاص بك

## الخطوة 2: فتح محرر السكربت
من القائمة العلوية اختر: **Extensions > Apps Script**

## الخطوة 3: لصق الكود التالي

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString('ar-SA'),
      data.email || '',
      data.name || '',
      data.shift || '',
      data.hasReport || '',
      data.reportSource || '',
      data.report || '',
      data.location || '',
      data.reportType || '',
      data.actionTaken || '',
      data.notes || '',
      data.imageUrl || '',
      data.contactNumber || '',
      data.isProcessed || '',
      data.timeSpent || ''
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'active' }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

## الخطوة 4: نشر السكربت
1. اضغط على **Deploy > New deployment**
2. اختر **Web app**
3. في **Execute as**: اختر **Me**
4. في **Who has access**: اختر **Anyone**
5. اضغط **Deploy**
6. انسخ رابط الـ Web App

## الخطوة 5: إضافة الرابط في النظام
1. ادخل لوحة التحكم
2. اذهب للإعدادات > إعدادات النظام
3. الصق رابط Google Apps Script في الحقل المخصص
4. اضغط حفظ

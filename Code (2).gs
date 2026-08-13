/**
 * ไฟล์ Code.gs — ตัวหลังบ้านของโปรเจกต์ Google Apps Script
 * ทำหน้าที่ 2 อย่าง:
 * 1) doGet()          -> เสิร์ฟไฟล์ Index.html เป็นเว็บแอป
 * 2) sendManualAlert() -> รับข้อมูลจากฟอร์ม แล้วยิงข้อความเข้า Discord ผ่าน Webhook
 *
 * วิธีตั้งค่า:
 * 1. ไปที่ Project Settings (ไอคอนเฟือง) > Script Properties
 * 2. เพิ่มคีย์ชื่อ  DISCORD_WEBHOOK_URL  ค่าเป็น URL ของ Discord Webhook ที่สร้างไว้
 * 3. Deploy > New deployment > เลือก "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone (หรือ Anyone with the link)
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('แจ้งสภาพอากาศเข้า Discord')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * รับ payload จากฝั่งหน้าเว็บ แล้วส่งข้อความเข้า Discord Webhook
 * @param {Object} payload - {place, conditionLabel, conditionEmoji, temp, desc, message}
 * @return {Object} {success: boolean, error?: string}
 */
function sendManualAlert(payload) {
  try {
    if (!payload || !payload.message) {
      return { success: false, error: 'ไม่มีข้อความที่จะส่ง' };
    }

    var webhookUrl = PropertiesService.getScriptProperties().getProperty('DISCORD_WEBHOOK_URL');
    if (!webhookUrl) {
      return {
        success: false,
        error: 'ยังไม่ได้ตั้งค่า DISCORD_WEBHOOK_URL ใน Script Properties (Project Settings)'
      };
    }

    var options = {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({ content: payload.message }),
      muteHttpExceptions: true
    };

    var response = UrlFetchApp.fetch(webhookUrl, options);
    var code = response.getResponseCode();

    // Discord webhook ปกติตอบ 204 No Content เมื่อสำเร็จ
    if (code >= 200 && code < 300) {
      return { success: true };
    }

    return {
      success: false,
      error: 'Discord ตอบกลับรหัส ' + code + ': ' + response.getContentText()
    };

  } catch (err) {
    return { success: false, error: err.message };
  }
}

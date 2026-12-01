/**
 * 展示会 特別お見積り 受信用 Google Apps Script
 * 使い方：
 * 1. https://script.google.com で新規プロジェクト → このコードを貼り付け
 * 2. setup() を1回実行（権限を許可）→ 回答用スプレッドシートが作成されます
 * 3. デプロイ → 新しいデプロイ → 種類「ウェブアプリ」
 *    実行ユーザー：自分 / アクセスできるユーザー：全員 → URLをコピー
 * 4. estimate-expo/app.js の GAS_ENDPOINT にそのURLを貼り付けて push
 */
const NOTIFY_TO = "nishio@selei.co.jp";
const SHEET_NAME = "展示会 見積り依頼（回答）";
const HEADERS = ["受付日時","会社名・施設名","お名前","メールアドレス","電話番号","設置予定の場所・時期","ご相談内容","ご希望の製品"];

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("SS_ID")) return;
  const ss = SpreadsheetApp.create(SHEET_NAME);
  ss.getSheets()[0].setName("回答").appendRow(HEADERS);
  props.setProperty("SS_ID", ss.getId());
  Logger.log(ss.getUrl());
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SS_ID"));
  ss.getSheetByName("回答").appendRow([new Date(), d.company, d.name, d.email, d.tel, d.place, d.memo, d.items]);
  const body = ["展示会特別お見積りのご依頼がありました。", "",
    "■ご希望の製品", d.items, "", "■お客様情報",
    "会社名・施設名：" + d.company, "お名前：" + d.name, "メール：" + d.email,
    "電話：" + d.tel, "設置予定：" + d.place, "ご相談：" + d.memo].join("\n");
  GmailApp.sendEmail(NOTIFY_TO, "【展示会特別お見積り依頼】" + d.name + " 様", body, { replyTo: d.email });
  GmailApp.sendEmail(d.email, "【SENSE Product Company】お見積りのご依頼を受け付けました",
    d.name + " 様\n\nこのたびはお見積りをご依頼いただき、ありがとうございます。\n内容を確認のうえ、担当よりご連絡いたします。\n\n■ご依頼内容\n" + d.items +
    "\n\nSENSE Product Company\n株式会社セレクトイノベーション\nTEL 0798-52-8188 / nishio@selei.co.jp");
  return ContentService.createTextOutput("ok");
}

import fs from 'node:fs';

const ROOT = '/app';
let failures = [];

function edit(rel, pairs) {
  const p = ROOT + rel;
  let s = fs.readFileSync(p, 'utf8');
  for (const [from, to] of pairs) {
    if (!s.includes(from)) { failures.push(rel + ' :: ' + from.slice(0, 40)); continue; }
    s = s.split(from).join(to);
  }
  fs.writeFileSync(p, s, 'utf8');
}

edit('/public/index.html', [
  ['<h3 style="margin-top:12px">ترتيب منفصل للجوائز</h3>', '<h3 style="margin-top:12px">بلا جوائز، ترتيب وأرقام فقط</h3>'],
  ['المشتركون في التطبيق يظهرون في الترتيب الحقيقي، لكنهم لا يستهلكون مراكز الجوائز. <span class="en small">rank</span> و<span class="en small">prizeRank</span> حسابان مستقلان.',
   'هذه نسخة تدريبية بلا جوائز: يُرتّب المشاركون حسب الدرجة ثم الزمن، ويُعلن أعلى خمسين نتيجة في القناة، وكل مشارك يرى درجته وترتيبه برقم هاتفه.']
]);

edit('/public/register.html', [
  ['يدخل الترتيب العام وترتيب الجوائز.', 'يدخل الترتيب العام حسب درجته وزمنه.'],
  ['يظهر في الترتيب الحقيقي فقط، ولا يستهلك مراكز الجوائز.', 'يظهر في الترتيب العام مثل الجميع، بلا أي امتياز.']
]);

edit('/db/seed.sql', [
  ['البيانات الخاطئة قد تُلغي أهليتك للجوائز.', 'البيانات الخاطئة قد تُلغي أهليتك للتصنيف.']
]);


edit('/public/assets/js/app.js', [
  ['غير مؤهل لترتيب الجوائز (مشترك)', 'مشترك — يظهر في الترتيب العام'],
  ['مؤهل — ترتيب الجوائز ', 'نعم — المركز '],
  ['الأهلية للجوائز', 'ضمن أعلى 50'],
  ["'غير مؤهل'", "'يُعلن في القناة'"]
]);

if (failures.length) console.log('PATCH WARNINGS:', JSON.stringify(failures));
else console.log('PATCH OK: prize wording removed');

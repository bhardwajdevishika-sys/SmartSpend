(function(root,factory){const v=factory(typeof module==='object'&&module.exports?require('./model.js'):root.SmartModel);if(typeof module==='object'&&module.exports)module.exports=v;else root.SmartExtras=v})(globalThis,function(M){
'use strict';
function daily(state,m){
 const [y,n]=m.split('-').map(Number),days=new Date(y,n,0).getDate(),items=M.byMonth(state,m),out=[];
 for(let i=1;i<=days;i++){const date=m+'-'+String(i).padStart(2,'0'),tx=items.filter(t=>t.date===date),bills=state.bills.filter(b=>!b.paid&&b.date===date);out.push({date,day:i,income:M.sum(tx.filter(t=>t.type==='income')),expense:M.sum(tx.filter(t=>t.type==='expense')),count:tx.length,bills,transactions:tx})}
 return {firstDay:(new Date(y,n-1,1).getDay()+6)%7,days:out};
}
function forecast(target,saved,monthly){
 if(![target,saved,monthly].every(Number.isFinite)||target<=0||saved<0||monthly<0)throw Error('Enter valid amounts.');
 target=M.round(target);saved=M.round(saved);monthly=M.round(monthly);if(target<=0)throw Error('Target must be at least one paise.');const left=M.round(Math.max(0,target-saved)),months=left===0?0:monthly>0?Math.ceil(Math.round(left*100)/Math.round(monthly*100)):null;
 return {left,months,isReached:left===0,points:Array.from({length:7},(_,i)=>({month:i,amount:M.round(Math.min(target,saved+monthly*i))}))};
}
const challengeDefs=[
 {id:'track',title:'Money journal',target:10,unit:'transactions',description:'Record 10 income or expense transactions in the selected month.',color:'mint',icon:'transactions'},
 {id:'budget',title:'Budget builder',target:3,unit:'categories',description:'Set spending limits for 3 different categories this month.',color:'lilac',icon:'budget'},
 {id:'checkin',title:'Mindful money',target:5,unit:'check-in days',description:'Check in on your finances on 5 separate days. One check-in per day.',color:'gold',icon:'calendar'},
 {id:'cashflow',title:'Build a cushion',target:15,unit:'% savings rate',description:'Keep at least 15% of recorded income unspent. Your plan, not a transfer.',color:'blue',icon:'goals'}
];
function challengeProgress(s,m,id,entry){
 const counts={track:M.byMonth(s,m).length,budget:new Set(M.budgetStats(s,m).map(b=>b.category)).size,checkin:new Set((entry?.days||[]).filter(x=>x.slice(0,7)===m)).size,cashflow:Math.max(0,M.totals(s,m).rate)};
 const def=challengeDefs.find(x=>x.id===id);const value=Math.floor(counts[id]||0);return {value,target:def.target,percent:Math.min(100,Math.round(value/def.target*100)),done:value>=def.target}
}
function csvRows(text){
 text=String(text).replace(/^\uFEFF/,'');const header=text.split(/\r?\n/,1)[0]||'';
 let q=false,counts={',':0,';':0,'\t':0};for(const c of header){if(c==='"')q=!q;else if(!q&&c in counts)counts[c]++}const delim=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
 let rows=[],row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else if(!quoted&&field.trim()===''){field='';quoted=true}else if(quoted){quoted=false}else field+=c}else if(!quoted&&c===delim){row.push(field.trim());field=''}else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field=''}else field+=c}
 if(quoted)throw Error('The CSV has an unclosed quote.');row.push(field.trim());if(row.some(Boolean))rows.push(row);return rows
}
function statementDate(raw){const v=String(raw).trim(),iso=v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T].*)?$/),dmy=v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);let d;if(iso)d=iso.slice(1);else if(dmy)d=[dmy[3],dmy[2],dmy[1]];else return null;const result=d.map((x,i)=>i?x.padStart(2,'0'):x).join('-');return M.validDate(result)?result:null}
function parseAmount(raw){let s=String(raw??'').trim();if(!s||s==='-')return 0;let negative=/^\(.*\)$/.test(s);s=s.replace(/[(),₹\s]/g,'').replace(/^INR/i,'').replace(/(?:CR|DR)$/i,'');if(!/^[+-]?\d+(\.\d{1,2})?$/.test(s))return NaN;let n=Number(s);return negative?-Math.abs(n):n}
function smartCategory(name,type){const v=name.toLowerCase();if(type==='income'){if(/salary|payroll/.test(v))return 'Salary';if(/refund|reversal/.test(v))return 'Refund';if(/freelance|invoice/.test(v))return 'Freelance';return 'Other income'}if(/rent|housing|landlord/.test(v))return 'Housing';if(/grocer|swiggy|zomato|restaurant|coffee|cafe|food|supermarket|blinkit|zepto|bigbasket/.test(v))return 'Food & groceries';if(/uber|ola|metro|fuel|petrol|rail|bus|transport/.test(v))return 'Transport';if(/electric|water bill|wifi|internet|airtel|jio|utility/.test(v))return 'Bills & utilities';if(/netflix|spotify|cinema|movie|prime video/.test(v))return 'Entertainment';if(/amazon|flipkart|myntra|shop|clothing/.test(v))return 'Shopping';if(/pharmacy|hospital|clinic|medical/.test(v))return 'Health';if(/course|college|school|tuition|book/.test(v))return 'Education';return 'Other'}
const signature=t=>[t.date,String(t.name).trim().toLowerCase(),t.type,Math.round(t.amount*100)].join('|');
function parseStatement(text,existing=[]){
 const rows=csvRows(text);if(rows.length<2)throw Error('Include a header and at least one transaction row.');if(rows.length>1001)throw Error('Import up to 1,000 transactions at a time.');
 const headers=rows.shift().map(s=>s.toLowerCase().replace(/[^a-z]/g,''));
 const find=(names)=>headers.findIndex(h=>names.includes(h)),di=find(['date','transactiondate','txndate','valuedate','postingdate','bookingdate']),ni=find(['description','narration','particulars','transactiondescription','merchant','name','details','remarks']),de=find(['debit','debitamount','withdrawal','withdrawalamount','withdrawals','moneyout','debitinr']),cr=find(['credit','creditamount','deposit','depositamount','deposits','moneyin','creditinr']),am=find(['amount','amountinr','transactionamount','transactionamountinr']),ty=find(['type','transactiontype','drcr','crdr','creditdebit','direction']),ca=find(['category']);
 if(di<0||ni<0||((de<0||cr<0)&&am<0))throw Error('Use Date and Description/Narration, plus Debit and Credit columns, or a signed Amount column.');
 const seen=new Set(existing.map(signature)),valid=[],invalid=[];
 rows.forEach((r,i)=>{try{
 const date=statementDate(r[di]),name=String(r[ni]||'').trim().slice(0,100);if(!date||!name)throw Error('Missing or invalid date/description');
 let type,amount;if(de>=0&&cr>=0){let d=parseAmount(r[de]),c=parseAmount(r[cr]);if(!Number.isFinite(d)||!Number.isFinite(c)||d<0||c<0||((d>0)===(c>0)))throw Error('Enter exactly one positive debit or credit');type=d?'expense':'income';amount=d||c}else{let n=parseAmount(r[am]);if(!Number.isFinite(n)||n===0)throw Error('Invalid amount');let direction=String(r[ty]||'').toLowerCase().trim(),raw=String(r[am]||'');if(!direction&&/dr\s*$/i.test(raw))direction='dr';if(!direction&&/cr\s*$/i.test(raw))direction='cr';if(direction){if(['debit','dr','expense','withdrawal'].includes(direction))type='expense';else if(['credit','cr','income','deposit'].includes(direction))type='income';else throw Error('Unknown transaction type')}else type=n<0?'expense':'income';amount=Math.abs(n)}
 if(amount>1e8)throw Error('Amount is over the supported limit');const provided=String(r[ca]||''),cats=type==='expense'?M.cats:M.incCats,category=cats.includes(provided)?provided:smartCategory(name,type),tx={date,name,type,amount:M.round(amount),category,note:'Imported from statement'};const sig=signature(tx),duplicate=seen.has(sig);seen.add(sig);valid.push({...tx,duplicate,row:i+2,selected:!duplicate});
 }catch(e){invalid.push({row:i+2,reason:e.message})}});
 return {valid,invalid}
}
function monthRecap(s,m){const t=M.totals(s,m),p=M.totals(s,M.offsetMonth(m,-1)),days=daily(s,m).days,spendingDays=days.filter(d=>d.expense>0).length;return {t,p,spendingDays,delta:M.round(t.expense-p.expense),top:M.categories(s,m)[0]||null,largest:days.slice().sort((a,b)=>b.expense-a.expense)[0],count:M.byMonth(s,m).length}}
return {daily,forecast,challengeDefs,challengeProgress,csvRows,statementDate,parseAmount,smartCategory,parseStatement,signature,monthRecap};
});

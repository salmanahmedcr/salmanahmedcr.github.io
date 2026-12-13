const money = v => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v);
function valid(v,name,min=0,max=Infinity) { if (!Number.isFinite(v)||v<min||v>max) throw new Error(`${name} is outside the supported range.`); return v; }
export function mortgage({price,down,rate,years,tax=0,insurance=0,pmi=0,hoa=0,extra=0}) {
  valid(price,'Price');valid(down,'Down payment',0,price);valid(rate,'Rate',0,100);valid(years,'Years',1,100);
  for (const [k,v] of Object.entries({tax,insurance,pmi,hoa,extra})) valid(v,k);
  const principal=price-down,r=rate/1200,n=Math.round(years*12);
  const payment=r ? principal*r/-Math.expm1(-n*Math.log1p(r)) : principal/n;
  const rows=[]; let balance=principal,interest=0;
  while(balance>0.000001 && rows.length<n) {
    const charge=balance*r,paid=Math.min(balance+charge,payment+extra),repaid=paid-charge;
    balance=Math.max(0,balance-repaid);interest+=charge;
    rows.push([rows.length+1,paid,charge,repaid,balance]);
  }
  const baseline=payment*n-principal;
  return {text:`Monthly principal and interest: ${money(payment)}\nMonthly housing costs: ${money(payment+tax/12+insurance/12+pmi+hoa)}\nMonthly payment with extra: ${money(payment+extra)}\nLoan amount: ${money(principal)}\nPayoff: ${rows.length} months\nTotal interest: ${money(interest)}\nInterest saved with extra payments: ${money(Math.max(0,baseline-interest))}\nAssumes fixed rate and constant housing costs. PMI remains constant; verify cancellation with your lender. Closing costs are excluded.`,headers:['Month','Payment','Interest','Principal','Balance'],rows,status:'Mortgage and amortization calculated.'};
}
export function investment({start,monthly,rate,years,inflation=0,timing='end',fee=0}) {
  valid(start,'Starting balance');valid(monthly,'Monthly contribution');valid(rate,'Rate',-99,100);valid(years,'Years',0,100);valid(inflation,'Inflation',-99,100);valid(fee,'Annual fee',0,10);
  const months=Math.round(years*12),r=rate/1200,feeRate=fee/1200;
  let balance=start; const rows=[];
  for(let m=1;m<=months;m++) {
    if(timing==='begin')balance+=monthly;
    balance=balance*(1+r)*(1-feeRate);
    if(timing!=='begin')balance+=monthly;
    if(m%12===0||m===months) rows.push([m/12,balance,start+monthly*m,balance/Math.pow(1+inflation/100,m/12)]);
  }
  const real=balance/Math.pow(1+inflation/100,months/12);
  if(!Number.isFinite(balance)||!Number.isFinite(real))throw new Error('Result exceeds supported numeric range.');
  return {text:`Future value: ${money(balance)}\nPurchasing power in today's dollars: ${money(real)}\nTotal contributions: ${money(start+monthly*months)}\nEstimated growth: ${money(balance-start-monthly*months)}\nMonths invested: ${months}\nConstant nominal monthly return and fee assumptions; taxes excluded. Returns are not guaranteed.`,headers:['Year','Nominal value','Contributions','Inflation-adjusted value'],rows,status:'Investment scenario calculated.'};
}
export function payoff(debts,budget,strategy) {
  valid(budget,'Monthly budget',0.01);
  if(!debts.length || debts.length>30)throw new Error('Enter between 1 and 30 debts.');
  const list=debts.map((d,i)=>({balance:valid(d.balance,`Debt ${i+1} balance`),rate:valid(d.rate,`Debt ${i+1} APR`,0,100),minimum:valid(d.minimum,`Debt ${i+1} minimum`,0.01),id:i}));
  if(list.filter(d=>d.balance>0).reduce((s,d)=>s+d.minimum,0)>budget)throw new Error('Budget must cover all active minimum payments.');
  let interest=0;const rows=[];
  for(let m=1;m<=1200 && list.some(d=>d.balance>0.000001);m++) {
    let available=budget,charge=0;
    for(const d of list){const c=d.balance*d.rate/1200;d.balance+=c;charge+=c;}
    interest+=charge;
    for(const d of list){const paid=Math.min(d.balance,d.minimum);d.balance-=paid;available-=paid;}
    const ordered=list.filter(d=>d.balance>0.000001).sort((a,b)=>strategy==='snowball'?a.balance-b.balance||a.id-b.id:b.rate-a.rate||a.id-b.id);
    for(const d of ordered){const paid=Math.min(d.balance,Math.max(0,available));d.balance-=paid;available-=paid;}
    const balance=list.reduce((s,d)=>s+d.balance,0);
    rows.push([m,budget-available,charge,balance]);
  }
  if(list.some(d=>d.balance>0.01))throw new Error('This budget does not clear the debts within 100 years. Increase the payment.');
  return {months:rows.length,interest,rows};
}
export function debtComparison(debts,budget) {
  const snow=payoff(debts,budget,'snowball'),avalanche=payoff(debts,budget,'avalanche');
  return {text:`Snowball: ${snow.months} months; interest ${money(snow.interest)}\nAvalanche: ${avalanche.months} months; interest ${money(avalanche.interest)}\nMonthly budget: ${money(budget)}\nConstant APR and minimum payment assumptions. No new borrowing, fees or promotional rate changes.`,headers:['Month','Payment','Interest','Remaining balance'],rows:avalanche.rows,status:'Debt strategies compared. Schedule shows avalanche.'};
}

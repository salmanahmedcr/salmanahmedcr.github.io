export function calculateBusiness(kind, values) {
  const number = (key, positive = false) => {
    const raw = values[key];
    if (raw === undefined || raw === null || String(raw).trim() === '') throw new Error(`Enter ${key}.`);
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || (positive && value === 0) || value > 1e12) throw new Error(`${key} must be ${positive ? 'greater than zero' : 'zero or greater'} and no more than 1 trillion.`);
    return value;
  };
  let result;
  if (kind === 'break-even-calculator') {
    const fixed = number('fixed costs'), price = number('unit price', true), variable = number('variable cost');
    const contribution = price - variable;
    if (contribution <= 0) throw new Error('Unit price must exceed variable cost. There is no finite break-even point with these assumptions.');
    const units = fixed / contribution;
    result = {'Contribution per unit': contribution, 'Break-even units (continuous)': units, 'Whole units needed': Math.ceil(units), 'Revenue at whole-unit break-even': Math.ceil(units) * price};
  } else if (kind === 'roas-calculator') {
    const revenue = number('attributed revenue'), spend = number('ad spend', true);
    result = {'ROAS (times)': revenue / spend, 'ROAS (%)': revenue / spend * 100, 'Revenue less ad spend (not profit)': revenue - spend};
  } else if (kind === 'inventory-turnover-calculator') {
    const cost = number('cost of goods sold', true), beginning = number('beginning inventory'), ending = number('ending inventory'), days = number('period days', true);
    const average = (beginning + ending) / 2;
    if (average === 0) throw new Error('Average inventory must be greater than zero.');
    result = {'Average inventory at cost': average, 'Inventory turnover (times per period)': cost / average, 'Days inventory estimate': days * average / cost};
  } else throw new Error('Unknown calculator.');
  if (Object.values(result).some(value => !Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER)) throw new Error('The result exceeds the supported precision. Use less extreme inputs.');
  return result;
}

import skijson from './out.json';

const values = Object.values(skijson);
const valuesSet = new Set();
const valueMap = [];

for (const i of values) {
  if (!valuesSet.has(i.location)) {
    valueMap.push(i.force);
    valuesSet.add(i.location);
  }
}

const W = 70,
  H = 160;

const Fd = valueMap.reduce((a, b) => a + b) / valueMap.length;
console.log(Fd);
const BSA = 0.007184 * W ** 0.425 * H ** 0.725;
console.log(BSA);
const vsquared = (2 * Fd) / (1.225 * BSA * 1);
console.log(Math.sqrt(vsquared));

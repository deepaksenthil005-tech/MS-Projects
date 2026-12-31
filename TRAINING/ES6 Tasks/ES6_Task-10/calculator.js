import sum from "./add.js"
import { sub } from "./sub.js";
import { mul } from "./mul.js";
import { div } from "./div.js";
import { max as findMax, min as findMin, floor as findFloor } from "./aggregatedFunctions.js";

console.log(sum(12, 45))
console.log(sub(12, 45))
console.log(mul(12, 45))
console.log(div(24, 12))
console.log(findMax(12, 16))
console.log(findMin(12, 13))
console.log(findFloor(12.5345))
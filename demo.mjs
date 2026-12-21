import {analyze} from "./engine.mjs";
console.log(JSON.stringify(analyze(2, [[1], [-1,2], [-2], [-1,-2]]), null, 2));

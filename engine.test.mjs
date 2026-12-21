import test from "node:test";
import assert from "node:assert/strict";
import {analyze} from "./engine.mjs";
test("two conflicts share two cheapest repairs", () => {
  assert.deepEqual(analyze(2, [[1],[-1,2],[-2],[-1,-2]]),
    {minimum:1,options:[{remove:[1],values:[false,false]},{remove:[2],values:[true,false]}]});
});
test("empty, tautological and duplicate rules", () => {
  assert.equal(analyze(1, []).minimum,0);
  assert.equal(analyze(1, [[1,-1]]).minimum,0);
  assert.deepEqual(analyze(1, [[1],[1],[-1]]).options[0].remove,[3]);
});
test("reject invalid input", () => {
  for (const arg of [[0,[]],[9,[]],[2,null],[1,[[]]],[1,[[2]]],[1,[[0]]],
    [1,[['1']]],[1,[[NaN]]],[1,Array(13).fill([1])],[1,[Array(17).fill(1)]]])
    assert.throws(()=>analyze(...arg), /Expected|Invalid|Each/);
});
test("upper bounds and independent conflicts", () => {
  const result=analyze(8, [1,2,3,4,5,6].flatMap(x=>[[x],[-x]]));
  assert.equal(result.minimum,6);
  assert.equal(result.options.length,64);
});
test("independent deletion oracle for all 256 subsets of eight clauses", () => {
  const pool=[[1],[-1],[2],[-2],[1,2],[-1,2],[1,-2],[-1,-2]];
  const truth=[[1,2],[1,-2],[-1,2],[-1,-2]];
  for(let k=0;k<256;k++){
    const rows=pool.filter((_,i)=>k & 2**i);
    const possible=[[]];
    rows.forEach((_,i)=>possible.push(...possible.map(ids=>ids.concat(i+1))));
    const valid=possible.filter(ids=>truth.some(t=>rows.every((r,i)=>
      ids.includes(i+1)||r.some(x=>t.includes(x)))));
    const size=Math.min(...valid.map(ids=>ids.length));
    const expected=valid.filter(ids=>ids.length===size).map(String).sort();
    const {minimum,options}=analyze(2,rows);
    assert.equal(minimum,size);
    assert.deepEqual(options.map(o=>String(o.remove)).sort(),expected);
    for(const {remove,values} of options){
      const signed=values.map((v,i)=>v?i+1:-i-1);
      rows.forEach((r,i)=>assert.equal(r.some(x=>signed.includes(x)),!remove.includes(i+1)));
    }
  }
});

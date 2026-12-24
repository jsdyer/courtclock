import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../web/model.mjs';
test('preserve missing and zero',()=>{assert.equal(m.share(null,4),null);assert.equal(m.share(0,4),0);assert.equal(m.share(2,0),null)})
test('new fiscal year',()=>{assert.equal(m.prev('2026/2027'),'2025/2026');assert.equal(m.metric([32,8,4],'long'),50)})

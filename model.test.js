import assert from 'node:assert/strict';
import test from 'node:test';
import { sample, atTime } from './model.js';

for (const id of ['reserve', 'rv', 'stiff']) {
  test(id + ': baseline, plateau and full reversal', () => {
    const baseline = sample(id, 0);
    const plateau = sample(id, 1);
    for (const t of [0, 9, 10, 53, 60]) assert.deepEqual(atTime(id, t), baseline);
    for (const t of [23, 30, 40]) assert.deepEqual(atTime(id, t), plateau);
    assert.ok(atTime(id, 12).rap > baseline.rap);
    assert.equal(atTime(id, 12).vti, baseline.vti);
    assert.ok(atTime(id, 42).rap < plateau.rap);
    assert.equal(atTime(id, 42).vti, plateau.vti);
  });

  test(id + ': bounded display indices and consistent Doppler SV', () => {
    for (let t = 0; t <= 60; t += 0.5) {
      const state = atTime(id, t);
      for (const key of ['rvSize', 'lvSize', 'congestion', 'perfusion']) {
        assert.ok(state[key] >= 0 && state[key] <= 1);
      }
      assert.equal(state.sv, 3 * state.vti);
    }
  });
}

test('separate scripted responses to the same maneuver', () => {
  assert.ok(sample('reserve', 1).sv > 1.15 * sample('reserve', 0).sv);
  assert.ok(sample('rv', 1).sv < sample('rv', 0).sv);
  assert.ok(sample('stiff', 1).sv < 1.05 * sample('stiff', 0).sv);
});

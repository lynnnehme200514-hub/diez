import test from 'node:test';
import assert from 'node:assert/strict';
import '../escritura/puente.js';

const { extraeJSON } = globalThis;
const R = { comentario: 'Qué idea tan "rara" {me gusta}', errores: [{ fragmento: 'yo fue', correccion: 'yo fui' }] };

test('the correction is found however it was copied from the chat', () => {
  const bare = JSON.stringify(R, null, 2);
  for (const text of [bare, '```json\n' + bare + '\n```', 'Aquí tienes la corrección:\n\n' + bare + '\n\n¿Quieres que te explique algo?', '\uFEFF  ' + bare + '  ', 'json\nCopiar código\n' + bare])
    assert.deepEqual(extraeJSON(text), R);
});

test('a comma too many does not spoil it', () => {
  assert.deepEqual(extraeJSON('{"comentario":"a, }","errores":[{"fragmento":"x","correccion":"y",},],}'), { comentario: 'a, }', errores: [{ fragmento: 'x', correccion: 'y' }] });
});

test('something that is not a correction is refused', () => {
  for (const text of ['', 'Hola', '{', '{"a":1}', '[1,2]', JSON.stringify(R).slice(0, -8), null]) assert.equal(extraeJSON(text), null, String(text));
});

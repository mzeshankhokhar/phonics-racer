const expoTransformer = require('@expo/metro-config/build/babel-transformer');
const path = require('path');

const RN_SRC_RE = /node_modules[/\\]react-native[/\\]src[/\\]/;

function patchSource(src) {
  // RN 0.85 ships Flow source files using standard utility types (Readonly,
  // ReadonlyArray) but the @react-native/babel-plugin-codegen Flow parser only
  // understands the Flow-internal equivalents ($ReadOnly, $ReadOnlyArray).
  // Replace them globally across all react-native/src files so codegen can parse.
  src = src.replace(/\bReadonlyArray</g, '$ReadOnlyArray<');
  src = src.replace(/\bReadonly</g, '$ReadOnly<');
  return src;
}

module.exports.transform = function (params) {
  if (RN_SRC_RE.test(params.filename)) {
    params = { ...params, src: patchSource(params.src) };
  }
  return expoTransformer.transform(params);
};

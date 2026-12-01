// Legacy API — will be removed in a future major version

export { default as apply } from './legacy/operations/apply.js'
export { concat, concatRev } from './legacy/operations/concat.js'
export { default as alt } from './legacy/operations/alt.js'
export { fwd, rev, divide } from './legacy/operations/directionals.js'
export { default as filter } from './legacy/operations/filter.js'
export { get, set } from './legacy/operations/getSet.js'
export { default as ifelse } from './legacy/operations/ifelse.js'
export { lookup, lookdown } from './legacy/operations/lookup.js'
export { default as merge } from './legacy/operations/merge.js'
export { default as modify } from './legacy/operations/modify.js'
export { default as plug } from './legacy/operations/plug.js'
export { default as root } from './legacy/operations/root.js'
export { default as transform } from './legacy/operations/transform.js'
export { default as iterate } from './legacy/operations/iterate.js'

export { default as transformers } from './legacy/transformers/index.js'

export { pathGetter, pathSetter } from './legacy/createPathMapper.js'

export { default } from './legacy/index.js'

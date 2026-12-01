import preparePipeline, { TransformDefinition, Options } from './prep/index.js'
import runPipeline, { runPipelineAsync, PreppedPipeline } from './run/index.js'
import {
  sync as syncTransformers,
  async as asyncTransformers,
} from './transformers/index.js'
import State from './state.js'
import { createInternalOptions } from './internalOptions.js'
import { isObject } from './utils/is.js'
import type { Transformer, AsyncTransformer } from './typesNext.js'
import type { Mode } from './internalOptions.js'

export { syncTransformers, asyncTransformers, State, mapTransformAsync }
export { pathGetter, pathSetter } from './createPathMapper.js'

export interface InitialState {
  context?: unknown[]
  target?: unknown
  rev?: boolean
  noDefaults?: boolean
}

// Set paths write to the target, so we hand the pipeline a copy
const cloneTarget = (target: unknown): unknown =>
  Array.isArray(target)
    ? target.map(cloneTarget)
    : isObject(target)
      ? Object.fromEntries(
          Object.entries(target).map(([key, value]) => [
            key,
            cloneTarget(value),
          ]),
        )
      : target

const createState = (
  state: Partial<State> | undefined,
  stateProps: Partial<State>,
) =>
  state?.target
    ? { ...state, ...stateProps, target: cloneTarget(state.target) }
    : { ...state, ...stateProps }

// Create a synchronous transform function. It will run the given prepared
// the given state props added to the state object.
function createTransformFunction(
  pipeline: PreppedPipeline,
  stateProps: Partial<State>,
) {
  return (value: unknown, state?: Partial<State>) =>
    runPipeline(value, pipeline, createState(state, stateProps))
}

// Create an asynchronous transform function. It will run the given prepared
// the given state props added to the state object.
function createTransformFunctionAsync(
  pipeline: PreppedPipeline,
  stateProps: Partial<State>,
) {
  return async (value: unknown, state?: Partial<State>) =>
    runPipelineAsync(value, pipeline, createState(state, stateProps))
}

function preparePipelinesAndStateProps(
  def: TransformDefinition,
  options: Options,
  transformers: Record<string, Transformer | AsyncTransformer>,
  mode: Mode,
): [PreppedPipeline, Partial<State>] {
  const internalOptions = createInternalOptions(options, mode, transformers)
  const pipeline = preparePipeline(def, internalOptions)
  return [
    pipeline,
    {
      nonvalues: options.nonvalues,
      pipelines: internalOptions.preparedPipelines,
    },
  ]
}

/**
 * Prepare the transform definition and return a function that can be used to
 * transform data. The returned function takes two arguments: the data to
 * transform and a state object. Set `rev: true` on the state object to run the
 * transform pipeline in reverse.
 *
 * Use `mapTransformAsync()` if you need to transform data asynchronously.
 */
export function mapTransformSync(
  def: TransformDefinition,
  options: Options = {},
): (data: unknown, state?: InitialState) => unknown {
  const [pipeline, stateProps] = preparePipelinesAndStateProps(
    def,
    options,
    syncTransformers,
    'sync',
  )
  return createTransformFunction(pipeline, stateProps)
}

/**
 * Prepare the transform definition and return an _async_ function that can be
 * used to transform data. The returned function takes two arguments: the data
 * to transform and a state object. Set `rev: true` on the state object to run
 * the transform pipeline in reverse.
 *
 * Use `mapTransformSync()` if you don't need to transform data asynchronously.
 */
export default function mapTransformAsync(
  def: TransformDefinition,
  options: Options = {},
): (data: unknown, state?: InitialState) => Promise<unknown> {
  const [pipeline, stateProps] = preparePipelinesAndStateProps(
    def,
    options,
    asyncTransformers,
    'async',
  )
  return createTransformFunctionAsync(pipeline, stateProps)
}

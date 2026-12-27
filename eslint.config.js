// eslint.config.js
import { tanstackConfig } from '@tanstack/eslint-config'
import pluginQuery from '@tanstack/eslint-plugin-query'
import pluginRouter from '@tanstack/eslint-plugin-router'
import reactHooks from 'eslint-plugin-react-hooks'

// https://eslint.org/docs/latest/use/configure/flat-config
export default [
    // base shared config
    ...tanstackConfig,

    // tanstack router rules (flat)
    ...pluginRouter.configs['flat/recommended'],

    // cache keys must include everything the query depends on
    ...pluginQuery.configs['flat/recommended'],

    // hooks are called correctly and rendering has no side effects
    reactHooks.configs.flat.recommended,
]

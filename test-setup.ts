import { GlobalRegistrator } from '@happy-dom/global-registrator'

// DOM pour les tests de composants MUI (scheduler, uploader) sous `bun test`.
GlobalRegistrator.register({ url: 'http://localhost' })

// React 19 refuse `act()` sans cet indicateur.
;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true

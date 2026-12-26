import { expect, mock, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const showError = mock(() => null)
mock.module('@components/Objects/StyledElements/Error/BoundaryError', () => ({
  default: showError,
}))
const { default: MenuError } = await import('../app/orgs/[orgslug]/(withmenu)/error')

function clickRetry(error) {
  const reset = mock()
  const retry = mock()
  renderToStaticMarkup(createElement(MenuError, { error, reset, retry }))
  showError.mock.lastCall[0].reset()
  return { reset, retry }
}

test('Retry requests fresh server data after a Learning Paths render fails', () => {
  const { reset, retry } = clickRetry(Object.assign(new Error('Server render failed'), { digest: '1234' }))
  expect(retry).toHaveBeenCalledTimes(1)
  expect(reset).not.toHaveBeenCalled()
})

test('Retry keeps client-only errors local', () => {
  const { reset, retry } = clickRetry(new Error('Client render failed'))
  expect(reset).toHaveBeenCalledTimes(1)
  expect(retry).not.toHaveBeenCalled()
})

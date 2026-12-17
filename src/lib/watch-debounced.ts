import { onScopeDispose, watch, type WatchSource } from 'vue'

/** Como `watch`, pero espera `delay` ms sin cambios antes de llamar al callback. */
export function watchDebounced<T>(
  source: WatchSource<T>,
  callback: (value: T) => void,
  delay = 250,
) {
  let timeout: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(timeout))

  return watch(source, (value) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => callback(value), delay)
  })
}

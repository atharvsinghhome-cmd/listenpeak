// eslint-disable-next-line
import '../src/styles/globals.css'

import type { AppType } from 'next/app'
import type { ReactNode } from 'react'

function MyApp({ Component, pageProps }: AppType) {
  return <Component {...pageProps} />
}

export default MyApp
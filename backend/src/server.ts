import 'dotenv/config'
import { app } from './app.js'

const port = Number(process.env.PORT ?? 4000)

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('PORT must be a whole number between 1 and 65535.')
}

app.listen(port, () => {
  console.log(`FlowGuard API listening on port ${port}`)
})

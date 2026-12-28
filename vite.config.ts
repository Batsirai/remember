import { defineConfig } from 'vite'
import { mock } from './tools/harness'
// A local-only test fixture. It is never bundled into the static web app.
export default defineConfig({
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  plugins: [
    {
      name: 'convex-local-fixture',
      apply: 'serve',
      configureServer(server) {
        const t = mock.createTest()
        const { api } = mock
        server.middlewares.use('/_local', async (req, res) => {
          if (
            req.method !== 'POST' ||
            !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '') ||
            req.headers.origin !== 'http://' + req.headers.host ||
            !req.headers['content-type']?.includes('application/json')
          ) {
            res.writeHead(403)
            res.end()
            return
          }
          try {
            let buf = ''
            for await (const piece of req) {
              buf += piece
              if (buf.length > 4096) throw Error('Too long')
            }
            const { call, args } = JSON.parse(buf)
            let data
            switch (call) {
              case 'bank:shelf':
                data = await t.query(api.bank.shelf, args)
                break
              case 'bank:places':
                data = await t.query(api.bank.places, args)
                break
              case 'bank:suggest':
                data = await t.mutation(api.bank.suggest, args)
                break
              case 'bank:withdraw':
                data = await t.mutation(api.bank.withdraw, args)
                break
              case 'play:play':
                data = await t.action(api.play.play, args)
                break
              default:
                throw Error('Unknown fixture')
            }
            res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
            res.end(JSON.stringify(data))
          } catch {
            res.writeHead(400)
            res.end('Invalid request')
          }
        })
      },
    },
  ],
})

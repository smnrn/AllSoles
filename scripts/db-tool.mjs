import fs from 'fs'
import { createRequire } from 'module'

for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([^#=]+)=(.*)$/)
  if (m && !process.env[m[1].trim()]) process.env[m[1].trim()] = m[2].trim()
}

const require = createRequire(import.meta.url)
const pg = require(require.resolve('pg', { paths: [require.resolve('@payloadcms/db-postgres')] }))
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

const list = async () =>
  (
    await pool.query(
      "select table_name from information_schema.tables where table_schema='public' order by 1",
    )
  ).rows.map((r) => r.table_name)

if (process.argv[2] === 'reset') {
  console.log('BEFORE:', (await list()).length, 'tables')
  await pool.query(
    'DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO postgres; GRANT ALL ON SCHEMA public TO public;',
  )
  console.log('Schema dropped and recreated.')
} else {
  const tables = await list()
  console.log('AFTER:', tables.length, 'tables ->', tables.join(', '))
}
await pool.end()
